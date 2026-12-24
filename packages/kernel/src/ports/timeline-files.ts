// The timeline in a folder: the adapter for a laptop and for tests over real files. Each line is one file named by its
// sequence, written under another name and then linked to its own. A link never replaces a file, so of two writers at
// one sequence, in one process or two, exactly one lands. There is no lock to leave behind and no counter to repair.
//
// Once a block of lines is full, one file takes the place of its line files: the segment of the timeline view, signed
// with the host's key. A line is placed only after every full block before it has its segment, so whatever stops when,
// no more than one block of lines is ever without one, and a start reads that many files and the segments
// (docs/master/kernel/models/sealed-lines, checked with two writers that may stop between any two steps).
//
//   lines   checks what this process has not read yet. A segment the host signed is taken whole, by its hash. One it did
//           not sign is refused, and the line that changed is named where the chain shows it. A line that has no segment
//           yet is checked against the chain
//   read    checks every line of the store against the chain, and every segment's signature
//
// Neither can tell a whole folder put back as it was earlier: only a checkpoint kept outside the host shows that.

import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { Effect, Layer, Schema, Stream, SubscriptionRef } from "effect";
import { Files } from "./fs.ts";
import { openText, signText, type Signs } from "./timeline-proofs.ts";
import { brokenAt, ChainBroken, Line, planAppend, snapshotOf, StoreFailed, Timeline } from "./timeline.ts";

/** Fixed width, so the folder lists in order. */
const named = (seq: number): string => String(seq).padStart(12, "0");
export const lineFile = (seq: number): string => `${named(seq)}.json`;
/** The segment that ends at this sequence. */
export const segmentFile = (end: number): string => `${named(end)}.segment`;
const segmentName = (end: number): string => `segment ${end}`;
export const segmentText = (lines: readonly Line[], signs: Signs | null): string => signText(signs, segmentName(lines.at(-1)!.seq), lines.map((l) => `${JSON.stringify(l)}\n`).join(""));
const decode = Schema.decodeUnknownOption(Schema.fromJsonString(Line), { onExcessProperty: "error" });

/** How many lines a segment holds. */
export const SEGMENT = 1_000;
/** How many files are read at once. 5,000 take 360 ms one by one and 110 ms at 32, and more at once gains little. */
const AT_ONCE = 32;
/** How often a process that waits asks the folder what another process wrote. Its own lines it hears of at once. */
const ASK_EVERY = "250 millis";

/** `signs` is the host's key. Without it no segment is believed, so every start checks every line, which is right for a few thousand and slow after. */
export const filesTimeline = (dir: string, { signs = null, block = SEGMENT }: { readonly signs?: Signs | null; readonly block?: number } = {}) => Layer.effect(Timeline, Effect.gen(function* () {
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
      const at = known.length + found.length, from = at - (end - block), { body, ours } = openText(signs, segmentName(end), text);
      if (!whole && ours) {
        const lines = (JSON.parse(`[${body.trimEnd().replaceAll("\n", ",")}]`) as Line[]).slice(from);
        if (lines[0]!.prev !== ((found.at(-1) ?? known.at(-1))?.hash ?? null)) return yield* new ChainBroken({ seq: at + 1 });
        for (const l of lines) found.push(l);
        return;
      }
      const texts = body.split("\n").slice(0, -1);
      yield* take(texts.slice(from));
      if (texts.length !== block) return yield* new ChainBroken({ seq: end - block + texts.length + 1 });
      // Every line follows, and still this host never sealed them so.
      if (signs && !ours) return yield* new ChainBroken({ seq: end - block + 1 });
    });
    for (;;) {
      const next = known.length + found.length + 1, end = endOf(next), texts: string[] = [];
      // Line files that a stopped writer left under a segment are nothing, and a segment never goes, so none is opened.
      const covered = there.has(segmentFile(end));
      let ahead = next;
      while (!covered && ahead <= end && there.has(lineFile(ahead))) ahead++;
      for (const text of yield* Effect.forEach(Array.from({ length: ahead - next }, (_, i) => next + i), (seq) => textOf(lineFile(seq)), { concurrency: AT_ONCE })) { if (text === null) break; texts.push(text); }
      while (!covered && next + texts.length <= end) { const text = yield* textOf(lineFile(next + texts.length)); if (text === null) break; texts.push(text); }
      // Asked after its lines were read, because a segment is there before the first of its line files goes, and before
      // a writer that was behind could put another line where one was.
      const sealed = yield* textOf(segmentFile(end));
      if (sealed !== null) { yield* segment(sealed, end); continue; }
      yield* take(texts);
      if (next + texts.length <= end) return next + texts.length <= highest ? yield* new ChainBroken({ seq: next + texts.length }) : found;
    }
  });

  // What this process has read and checked. An append reads only what landed since.
  let known: readonly Line[] = [], sealedTo = 0, swept = false;
  const landed = yield* SubscriptionRef.make(0);
  const keep = (lines: readonly Line[]) => Effect.suspend(() => { known = lines; return SubscriptionRef.set(landed, lines.length); });
  const current = Effect.fnUntraced(function* () {
    const base = known, more = yield* after(base, false);
    if (!more.length) return base;
    const lines = [...base, ...more];
    if (lines.length > known.length) yield* keep(lines);
    return lines;
  });
  /** Gives every full block its segment. Its line files go only once the segment is read back whole. */
  const seal = Effect.fnUntraced(function* () {
    // Acts at once share `sealedTo`, so each sets it to the block it saw sealed. Adding one each would count a block nobody sealed, and the sweep below would delete it.
    for (let end = sealedTo + block; end <= known.length; sealedTo = Math.max(sealedTo, end), end += block) {
      if (yield* fs.exists(join(dir, segmentFile(end)))) continue;
      const text = segmentText(known.slice(end - block, end), signs);
      if (!(yield* place(segmentFile(end), text))) continue;
      if ((yield* textOf(segmentFile(end))) !== text) return yield* new StoreFailed({ op: "seal", cause: `${segmentFile(end)} does not read back as it was written` });
      yield* Effect.forEach(Array.from({ length: block }, (_, i) => end - i), (seq) => fs.remove(join(dir, lineFile(seq))), { concurrency: AT_ONCE, discard: true }).pipe(Effect.mapError(failed("seal")));
    }
    if (swept) return;
    // What a writer that stopped while it cleared a block left behind.
    for (const n of yield* fs.list(dir).pipe(Effect.mapError(failed("list")))) if (/^\d{12}\.json$/.test(n) && Number(n.slice(0, 12)) <= sealedTo) yield* fs.remove(join(dir, n)).pipe(Effect.mapError(failed("seal")));
    swept = true;
  });
  const append: (typeof Timeline.Service)["append"] = Effect.fnUntraced(function* (judged, expected) {
    const plan = planAppend(snapshotOf(yield* current()), judged, expected);
    if (plan._tag === "Already") return plan.line;
    if (plan._tag !== "Write") return yield* Effect.fail(plan);
    // Before the line and not after it: a writer that stopped after each line would otherwise never seal one.
    yield* seal();
    const { line } = plan, landed = yield* place(lineFile(line.seq), `${JSON.stringify(line)}\n`);
    // Another writer took the sequence first, so the rules answer again over what it wrote.
    if (!landed) return yield* append(judged, expected);
    // The block was full and sealed while this writer was behind: what it wrote took the place of nothing and no reader takes it.
    const sealed = yield* textOf(segmentFile(endOf(line.seq)));
    if (sealed !== null && !sealed.includes(line.hash)) { yield* fs.remove(join(dir, lineFile(line.seq))).pipe(Effect.mapError(failed("append"))); return yield* append(judged, expected); }
    if (known.length === line.seq - 1) yield* keep([...known, line]);
    return line;
  });
  return {
    append,
    head: current().pipe(Effect.map((lines) => snapshotOf(lines).head)),
    lines: current(),
    past: (seq) => Effect.raceFirst(
      SubscriptionRef.changes(landed).pipe(Stream.filter((n) => n > seq), Stream.take(1), Stream.runDrain),
      current().pipe(Effect.andThen(Effect.sleep(ASK_EVERY)), Effect.forever),
    ),
    read: (seq) => after([], true).pipe(Effect.map((lines) => lines.slice(seq))),
  };
}));
