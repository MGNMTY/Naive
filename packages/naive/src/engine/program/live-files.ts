// The business's files as a program's code step sees them (EE-496; B7,
// docs/master/B7-ownership-and-master-records/record-draft.md, section 7.1). A code step (../element-code) is given
// the business's folder and opens its records itself, so it would see a draft that the runner leaves out of every other
// read. Here it is given a VentureFs on which such a draft is not there: the rule is the runner's own
// (../record-draft.ts, `readsAsMissing`), and it is put in one place instead of in each step. A draft of a type the
// program's own tasks write is its own work, so it stays.
//
//   const seen = withoutDrafts(program, dir, yield* VentureFs)
//   yield* step.run(ctx).pipe(Effect.provideService(VentureFs, seen.fs))
//   seen.left()     why each draft the step would have read was left out

import { join, relative, sep } from "node:path";
import { Effect } from "effect";
import { NotFound, type IoError } from "../../core/effect/errors.ts";
import { VentureFs, readJson, type VentureFsShape } from "../../core/effect/fs.ts";
import { logical } from "../../core/venture-paths.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import { recordTypeMatch, recordTypeOfPattern } from "../folder-files.ts";
import { canBeDraft, readsAsMissing } from "../record-draft.ts";
import { writtenTypes, type Program } from "./program.ts";

/** The ids of the record types a program's own tasks write. Pure. */
const ownTypes = (p: Program): ReadonlySet<string> => new Set([...writtenTypes(p)].flatMap((route) => {
  const files = (() => { try { return resolveRoute(route).r?.files ?? []; } catch { return []; } })();
  return files.flatMap((f) => recordTypeOfPattern(f)?.id ?? []);
}));

/** The business's files with each input in draft gone, and why each one a step came to was left out, in the order met. */
export const withoutDrafts = (p: Program, dir: string, fs: VentureFsShape): { readonly fs: VentureFsShape; readonly left: () => readonly string[] } => {
  const own = ownTypes(p), left = new Map<string, string>();
  const hidden = Effect.fnUntraced(function* (path: string) {
    const rel = relative(dir, path);
    if (!path.endsWith(".json") || rel.startsWith("..")) return false;
    const file = logical(dir, rel.split(sep).join("/")), type = recordTypeMatch(file);
    if (type === null || own.has(type.id) || !canBeDraft(type)) return false;
    const value = yield* readJson(path).pipe(Effect.provideService(VentureFs, fs), Effect.orElseSucceed((): unknown => null));
    const why = readsAsMissing(type, file, value);
    if (why !== null) left.set(file, why);
    return why !== null;
  });
  const gone = (path: string) => new NotFound({ what: "file", path });
  const shown = <T>(all: Effect.Effect<T[], IoError>, at: (x: T) => string) =>
    Effect.flatMap(all, (xs) => Effect.filter(xs, (x) => Effect.map(hidden(at(x)), (h) => !h)));
  return {
    fs: {
      ...fs,
      exists: (path) => Effect.flatMap(hidden(path), (h) => h ? Effect.succeed(false) : fs.exists(path)),
      stat: (path) => Effect.flatMap(hidden(path), (h) => h ? Effect.succeed(null) : fs.stat(path)),
      readText: (path) => Effect.flatMap(hidden(path), (h) => h ? Effect.fail(gone(path)) : fs.readText(path)),
      readBytes: (path) => Effect.flatMap(hidden(path), (h) => h ? Effect.fail(gone(path)) : fs.readBytes(path)),
      list: (at) => shown(fs.list(at), (name) => join(at, name)),
      listEntries: (at) => shown(fs.listEntries(at), (e) => join(at, e.name)),
      listTree: (at) => shown(fs.listTree(at), (name) => join(at, name)),
    },
    left: () => [...left.values()],
  };
};
