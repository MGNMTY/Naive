// The timeline in a folder: the adapter for a laptop and for tests over real files. Each line is one file named by its
// sequence, written under another name and then linked to its own. A link never replaces a file, so of two writers at
// one sequence, in one process or two, exactly one lands. There is no lock to leave behind and no counter to repair.

import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { Effect, Layer, Schema } from "effect";
import { Files } from "./fs.ts";
import { brokenAt, ChainBroken, Line, planAppend, snapshotOf, StoreFailed, Timeline } from "./timeline.ts";

/** Fixed width, so the folder lists in order. */
export const lineFile = (seq: number): string => `${String(seq).padStart(12, "0")}.json`;
const decode = Schema.decodeUnknownEffect(Schema.fromJsonString(Line), { onExcessProperty: "error" });

/** How many files are read at once. 5,000 take 360 ms one by one and 110 ms at 32, and more at once gains little. */
const AT_ONCE = 32;

export const filesTimeline = (dir: string) => Layer.effect(Timeline, Effect.gen(function* () {
  const fs = yield* Files;
  const path = (seq: number) => join(dir, lineFile(seq));
  const failed = (op: string) => (cause: unknown) => new StoreFailed({ op, cause });
  const textAt = (seq: number) => fs.readText(path(seq)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed("read")));
  /** The lines after `known`, chained to it. A line lands only after the one before it, so the folder is listed
   *  first: a sequence missing among the listed ones means a line was removed. */
  const after = Effect.fnUntraced(function* (known: readonly Line[]) {
    const listed = known.length > 0 ? [] : (yield* fs.list(dir).pipe(Effect.mapError(failed("list")))).filter((n) => /^\d{12}\.json$/.test(n));
    const gap = listed.findIndex((n, i) => n !== lineFile(i + 1)), whole = gap < 0 ? listed.length : gap;
    const texts = yield* Effect.forEach(listed.slice(0, whole), (_, i) => textAt(i + 1), { concurrency: AT_ONCE }), found: Line[] = [];
    const chained = (ends: number | null) => { const seq = brokenAt(found, known.at(-1)?.hash ?? null) ?? ends; return seq === null ? Effect.succeed(found) : Effect.fail(new ChainBroken({ seq })); };
    for (let seq = known.length + 1; ; seq++) {
      const text = seq <= texts.length ? texts[seq - 1]! : gap < 0 ? yield* textAt(seq) : null;
      if (text === null) return yield* chained(seq <= listed.length ? seq : null);
      const line = yield* decode(text).pipe(Effect.option);
      if (line._tag === "None" || line.value.seq !== seq) return yield* chained(seq);
      found.push(line.value);
    }
  });
  // What this process has read and checked. An append reads only what landed since; `read` checks every file again.
  let known: readonly Line[] = [];
  const current = Effect.fnUntraced(function* () {
    const base = known, lines = [...base, ...(yield* after(base))];
    if (lines.length > known.length) known = lines;
    return lines;
  });
  const append: (typeof Timeline.Service)["append"] = Effect.fnUntraced(function* (judged, expected) {
    const plan = planAppend(snapshotOf(yield* current()), judged, expected);
    if (plan._tag === "Already") return plan.line;
    if (plan._tag !== "Write") return yield* Effect.fail(plan);
    const target = path(plan.line.seq), draft = join(dir, `.${randomUUID()}`);
    const landed = yield* fs.writeText(draft, `${JSON.stringify(plan.line)}\n`).pipe(
      Effect.andThen(fs.link(draft, target)),
      Effect.as(true),
      Effect.catch((e) => fs.exists(target).pipe(Effect.flatMap((taken) => (taken ? Effect.succeed(false) : Effect.fail(failed("append")(e)))))),
      Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)),
    );
    // Another writer took the sequence first, so the rules answer again over what it wrote.
    return landed ? plan.line : yield* append(judged, expected);
  });
  return {
    append,
    head: current().pipe(Effect.map((lines) => snapshotOf(lines).head)),
    lines: current(),
    read: (seq) => after([]).pipe(Effect.map((lines) => lines.slice(seq))),
  };
}));
