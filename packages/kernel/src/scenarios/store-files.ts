// A scenario's store over a folder.

import { join } from "node:path";
import { Effect, Layer } from "effect";
import { savedFile } from "../door/index.ts";
import { NodeFs, nodeFs as fs } from "../ports/fs.ts";
import { filesTimeline, lineFile, segmentFile, segmentText } from "../ports/timeline-files.ts";
import { StoreFailed } from "../ports/timeline.ts";
import { BLOCK, endOf, forge, type PutBack, type Store } from "./store.ts";

const savedPath = (dir: string): string => join(dir, "saved-state");
const failed = Effect.mapError((cause: unknown) => new StoreFailed({ op: "raw", cause }));
/** Writes a file over, and gives what puts the old one back. */
const over = Effect.fnUntraced(function* (path: string, change: (was: string) => string) {
  const was = yield* fs.readText(path);
  yield* fs.writeText(path, change(was));
  return failed(fs.writeText(path, was)) satisfies PutBack;
}, failed);
export const inFiles: Store = {
  named: "a folder",
  open: (dir, signs, block, mark) => Effect.succeed({ timeline: Layer.provide(filesTimeline(dir, { signs, block }), NodeFs), saved: savedFile(fs, savedPath(dir), mark) }),
  fill: Effect.fnUntraced(function* (dir, lines, signs) {
    const whole = lines.length - (lines.length % BLOCK);
    for (let end = BLOCK; end <= whole; end += BLOCK) yield* fs.writeText(join(dir, segmentFile(end)), segmentText(lines.slice(end - BLOCK, end), signs));
    for (const l of lines.slice(whole)) yield* fs.writeText(join(dir, lineFile(l.seq)), `${JSON.stringify(l)}\n`);
  }, failed),
  edit: Effect.fnUntraced(function* (dir, seq, change, forged = false) {
    const segment = join(dir, segmentFile(endOf(seq))), sealed = yield* fs.exists(segment), at = sealed ? ((seq - 1) % BLOCK) + 1 : 0;
    return yield* over(sealed ? segment : join(dir, lineFile(seq)), (was) => {
      const text = was.split("\n").map((r, i) => (i === at ? change(r) : r)).join("\n");
      return forged ? forge(was, text.slice(text.indexOf("\n") + 1)) : text;
    });
  }),
  swap: Effect.fnUntraced(function* (dir, end, from) {
    const other = yield* failed(fs.readText(join(from.dir, segmentFile(from.end))));
    return yield* over(join(dir, segmentFile(end)), () => other);
  }),
  cut: Effect.fnUntraced(function* (dir, to, last) {
    for (let seq = to + 1; seq <= last; seq++) yield* fs.remove(join(dir, lineFile(seq)));
    for (let end = to + BLOCK; end <= last; end += BLOCK) yield* fs.remove(join(dir, segmentFile(end)));
  }, failed),
  saved: (dir) => failed(fs.readText(savedPath(dir)).pipe(Effect.catchTag("NotFound", () => Effect.succeed(null)))),
  save: (dir, text) => failed(text === null ? fs.remove(savedPath(dir)) : fs.writeText(savedPath(dir), text)),
  copySaved: (from, to) => Effect.flatMap(inFiles.saved(from), (text) => inFiles.save(to, text)),
};
