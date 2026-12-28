// The watcher of a build's state (EE-727, EE-731). A build's state is worked out on every read and never stored
// (./build-things.ts). What is recorded is each change of it, once, with the time it was seen, so that anyone can ask
// when a build reached a state and whether it ever went back.
//
// The changes are appended to `<git folder>/daedalus/states.jsonl`, beside the recorded runs
// (../../scripts/runs.ts): every worktree of the clone shares it and no branch holds it. So each copy of the
// repository has its own log. `statesLog` is the one place that names the file.
import { isAbsolute, join } from "node:path";
import { Effect, Schema } from "effect";
import { Files } from "../../../effect-base/src/fs.ts";
import { git } from "../../scripts/runs.ts";
import { BEFORE } from "../../../statechart/src/alpha.ts";

/** One thing of a build moving from one state to another, and when that was seen. */
export const Change = Schema.Struct({ build: Schema.String, thing: Schema.String, from: Schema.String, to: Schema.String, at: Schema.String });
export type Change = typeof Change.Type;
/** The state of each of a build's things, by the thing's name. */
export type Seen = Readonly<Record<string, string>>;

/** What changed between the last sight of a build and this one. A thing never seen before starts from no state. Pure. */
export const changesOf = (build: string, before: Seen | null, now: Seen, at: string): Change[] =>
  Object.entries(now).flatMap(([thing, to]) => {
    const from = before?.[thing] ?? BEFORE;
    return from === to ? [] : [{ build, thing, from, to, at }];
  });

/** Where a build's things were last seen, from the recorded changes in the order they were recorded; null when it was never seen. Pure. */
export const lastSeen = (changes: readonly Change[], build: string): Seen | null => {
  const seen: Record<string, string> = {};
  for (const c of changes) if (c.build === build) seen[c.thing] = c.to;
  return Object.keys(seen).length === 0 ? null : seen;
};

/** The one place that names the log: beside the recorded runs, in the git folder every worktree shares. */
export const statesLog = Effect.fn("essence.statesLog")(function* (root: string) {
  const dir = (yield* git(root, ["rev-parse", "--git-common-dir"])).trim();
  return join(isAbsolute(dir) ? dir : join(root, dir), "daedalus", "states.jsonl");
});

const decode = Schema.decodeUnknownEffect(Schema.fromJsonString(Change));

/** Every recorded change, in the order recorded, and how many lines could not be read (a recorder that died halfway). */
export const readChanges = Effect.fn("essence.readChanges")(function* (log: string) {
  const fs = yield* Files;
  const text = yield* fs.readText(log).pipe(Effect.catchTag("NotFound", () => Effect.succeed("")));
  const all = yield* Effect.forEach(text.split("\n").filter((l) => l.trim() !== ""), (l) => Effect.option(decode(l)));
  const changes = all.flatMap((c) => (c._tag === "Some" ? [c.value] : []));
  return { changes, unreadable: all.length - changes.length };
});

/** Records what changed since the build was last seen, and returns it. Seeing the same states again records nothing. */
export const watch = Effect.fn("essence.watch")(function* (log: string, build: string, now: Seen, at: string) {
  const fs = yield* Files;
  const { changes } = yield* readChanges(log);
  const moved = changesOf(build, lastSeen(changes, build), now, at);
  if (moved.length > 0) yield* fs.append(log, moved.map((c) => `\n${JSON.stringify(c)}\n`).join(""));
  return moved;
});
