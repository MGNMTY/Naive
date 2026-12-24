// The timeline in a folder: the adapter for a laptop and for tests over real files. Each line is one file named by its
// sequence, written under another name and then linked to its own. A link never replaces a file, so of two writers at
// one sequence, in one process or two, exactly one lands. There is no lock to leave behind and no counter to repair.
//
// Once a block of lines is full, one file takes the place of its line files: the segment of the timeline view. It opens
// with the hash of the rest, so a start checks 1,000 old lines with one read and one hash. A segment edited since it was
// sealed misses that hash, and is then checked line by line against the chain, which names the line that changed.
//
//   lines   checks what this process has not read yet: a segment by its hash, any other line against the chain
//   read    checks every line of the store against the chain, whatever a segment says of itself

import { createHash, randomUUID } from "node:crypto";
import { join } from "node:path";
import { Effect, Layer, Schema } from "effect";
import { Files } from "./fs.ts";
import { brokenAt, ChainBroken, Line, planAppend, snapshotOf, StoreFailed, Timeline } from "./timeline.ts";

/** Fixed width, so the folder lists in order. */
const named = (seq: number): string => String(seq).padStart(12, "0");
export const lineFile = (seq: number): string => `${named(seq)}.json`;
/** The segment that ends at this sequence. */
export const segmentFile = (end: number): string => `${named(end)}.segment`;
const shaOf = (text: string): string => createHash("sha256").update(text).digest("hex");
export const segmentText = (lines: readonly Line[]): string => { const body = lines.map((l) => `${JSON.stringify(l)}\n`).join(""); return `${shaOf(body)}\n${body}`; };
const decode = Schema.decodeUnknownOption(Schema.fromJsonString(Line), { onExcessProperty: "error" });

/** How many lines a segment holds. */
export const SEGMENT = 1_000;
/** How many files are read at once. 5,000 take 360 ms one by one and 110 ms at 32, and more at once gains little. */
const AT_ONCE = 32;

export const filesTimeline = (dir: string, block: number = SEGMENT) => Layer.effect(Timeline, Effect.gen(function* () {
  const fs = yield* Files;
  const failed = (op: string) => (cause: unknown) => new StoreFailed({ op, cause });
  const textOf = (name: string) => fs.readText(join(dir, name)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)), Effect.mapError(failed("read")));
  const endOf = (seq: number): number => Math.ceil(seq / block) * block;
  /** Lands a whole file at its name, or says that another has the name. */
  const place = Effect.fnUntraced(function* (name: string, text: string) {
    const draft = join(dir, `.${randomUUID()}`), target = join(dir, name);
    return yield* fs.writeText(draft, text).pipe(
      Effect.andThen(fs.link(draft, target)), Effect.as(true),
      Effect.catch((e) => fs.exists(target).pipe(Effect.flatMap((taken) => (taken ? Effect.succeed(false) : Effect.fail(failed("append")(e)))))),
      Effect.ensuring(fs.remove(draft).pipe(Effect.ignore)),
    );
  });

  /** The lines after `known`, chained to it. `whole` checks a segment line by line too. */
  const after = Effect.fnUntraced(function* (known: readonly Line[], whole: boolean) {
    // A line lands only after the one before it, so a sequence missing below a listed one means a line was removed.
    const listed = known.length > 0 ? [] : (yield* fs.list(dir).pipe(Effect.mapError(failed("list")))).filter((n) => /^\d{12}\.(json|segment)$/.test(n));
    const there = new Set(listed), highest = listed.reduce((top, n) => Math.max(top, Number(n.slice(0, 12))), 0), found: Line[] = [];
    /** Takes lines on from here, or fails at the first that is not what follows. */
    const take = (texts: readonly string[]) => Effect.suspend(() => {
      const first = known.length + found.length + 1, prev = (found.at(-1) ?? known.at(-1))?.hash ?? null, lines: Line[] = [];
      for (const text of texts) {
        const line = decode(text);
        if (line._tag === "None" || line.value.seq !== first + lines.length) break;
        lines.push(line.value);
      }
      const seq = brokenAt(lines, prev) ?? (lines.length < texts.length ? first + lines.length : null);
      if (seq !== null) return Effect.fail(new ChainBroken({ seq }));
      for (const l of lines) found.push(l);
      return Effect.void;
    });
    const segment = Effect.fnUntraced(function* (text: string, end: number) {
      const at = known.length + found.length, from = at - (end - block), body = text.slice(65);
      if (!whole && text[64] === "\n" && shaOf(body) === text.slice(0, 64)) {
        const lines = (JSON.parse(`[${body.trimEnd().replaceAll("\n", ",")}]`) as Line[]).slice(from), prev = (found.at(-1) ?? known.at(-1))?.hash ?? null;
        if (lines.length === end - at && lines[0]!.seq === at + 1 && lines[0]!.prev === prev) { for (const l of lines) found.push(l); return; }
      }
      const texts = body.split("\n").slice(0, -1);
      yield* take(texts.slice(from));
      if (texts.length !== block) return yield* new ChainBroken({ seq: end - block + texts.length + 1 });
    });
    for (;;) {
      const next = known.length + found.length + 1, end = endOf(next), texts: string[] = [];
      let ahead = next;
      while (ahead <= end && there.has(lineFile(ahead))) ahead++;
      for (const text of yield* Effect.forEach(Array.from({ length: ahead - next }, (_, i) => next + i), (seq) => textOf(lineFile(seq)), { concurrency: AT_ONCE })) { if (text === null) break; texts.push(text); }
      while (next + texts.length <= end) { const text = yield* textOf(lineFile(next + texts.length)); if (text === null) break; texts.push(text); }
      // Asked after its lines were read, because a segment is there before the first of its line files goes, and before
      // a writer that was behind could put another line where one was.
      const sealed = yield* textOf(segmentFile(end));
      if (sealed !== null) { yield* segment(sealed, end); continue; }
      yield* take(texts);
      if (next + texts.length <= end) return next + texts.length <= highest ? yield* new ChainBroken({ seq: next + texts.length }) : found;
    }
  });

  // What this process has read and checked. An append reads only what landed since.
  let known: readonly Line[] = [], sealedTo = 0;
  const current = Effect.fnUntraced(function* () {
    const base = known, more = yield* after(base, false);
    if (!more.length) return base;
    const lines = [...base, ...more];
    if (lines.length > known.length) known = lines;
    return lines;
  });
  /** Puts one segment in the place of the oldest full block of line files. A line file goes only once the segment is read back whole. */
  const seal = Effect.fnUntraced(function* () {
    while (sealedTo + block <= known.length && (yield* fs.exists(join(dir, segmentFile(sealedTo + block))))) sealedTo += block;
    const end = sealedTo + block;
    if (end > known.length) return;
    const text = segmentText(known.slice(end - block, end));
    yield* place(segmentFile(end), text);
    if ((yield* textOf(segmentFile(end))) !== text) return;
    yield* Effect.forEach(Array.from({ length: block }, (_, i) => end - i), (seq) => fs.remove(join(dir, lineFile(seq))), { concurrency: AT_ONCE, discard: true });
    sealedTo = end;
  });
  const append: (typeof Timeline.Service)["append"] = Effect.fnUntraced(function* (judged, expected) {
    const plan = planAppend(snapshotOf(yield* current()), judged, expected);
    if (plan._tag === "Already") return plan.line;
    if (plan._tag !== "Write") return yield* Effect.fail(plan);
    const { line } = plan, landed = yield* place(lineFile(line.seq), `${JSON.stringify(line)}\n`);
    // Another writer took the sequence first, so the rules answer again over what it wrote.
    if (!landed) return yield* append(judged, expected);
    // The block was full and sealed while this writer was behind: what it wrote took the place of nothing and no reader takes it.
    const sealed = yield* textOf(segmentFile(endOf(line.seq)));
    if (sealed !== null && !sealed.includes(line.hash)) { yield* fs.remove(join(dir, lineFile(line.seq))).pipe(Effect.mapError(failed("append"))); return yield* append(judged, expected); }
    if (known.length === line.seq - 1) known = [...known, line];
    // The line has landed whatever becomes of the segment, which the next append tries again.
    yield* seal().pipe(Effect.ignore);
    return line;
  });
  return {
    append,
    head: current().pipe(Effect.map((lines) => snapshotOf(lines).head)),
    lines: current(),
    read: (seq) => after([], true).pipe(Effect.map((lines) => lines.slice(seq))),
  };
}));
