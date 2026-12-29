// What a hand-written rule (./code.ts) reads when the business's records are not in a folder. A rule asks for files, by the
// path a record has in a business's folder. This answers from the keeper's records and its run log instead, so one rule
// serves both. A file that holds neither is on no table: it is noted, and the rule's answer is refused by name, because a
// rule takes a file that is not there for "the business has none". So is venture.json while the business has no record of itself.

import { isAbsolute, relative } from "node:path";
import { Effect } from "effect";
import { IoError, NotFound, Refused, type NaiveError } from "../../core/effect/errors.ts";
import { Files, type FilesShape } from "../../core/effect/fs.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { readDataModel } from "../../records/index.ts";
import { RUNS, type WorkflowRun } from "../due.ts";
import type { KeeperShape } from "./keeper.ts";
import type { Rec } from "./program.ts";
import { typeAt } from "./records.ts";

/** The rule a refusal names when a hand-written rule asked for what the business's database does not keep. */
export const NOT_KEPT = "not-kept-here";

/** Where a record type keeps its files: at one path, or one for each record between `before` and `after` its id. */
type Kept = { readonly type: string; readonly before: string; readonly after: string | null };
/** The type a folder holds and no table is ever filled with: the business's settings. */
const FOLDER_ONLY = "naive-config";
/** The business's own record: its phase, the functions it runs. Every business has one, so none here means nobody kept it yet, and never that the business has no phase. */
const OWN = "venture";
const HERE = "instance/**/";
let known: readonly Kept[] | undefined;
/** Every type's files in a business's folder, from the data model, which ships with the code and is read once a process. The longest name around an id comes first, so `*.decision.json` is asked before `*.json`. */
const everyKept = (): readonly Kept[] => known ??= readDataModel().records.filter((r) => r.id !== FOLDER_ONLY).flatMap((r) => (r.paths ?? []).flatMap((p): readonly Kept[] => {
  const parts = p.startsWith(HERE) && p.endsWith(".json") ? p.slice(HERE.length).split("*") : [];
  return parts.length === 1 || parts.length === 2 ? [{ type: r.id, before: parts[0]!, after: parts[1] ?? null }] : [];
})).toSorted((a, b) => Number(a.after !== null) - Number(b.after !== null) || (b.after ?? "").length - (a.after ?? "").length);

const parentOf = (path: string): string => path.slice(0, Math.max(0, path.lastIndexOf("/")));
/** The type that keeps a record at this path, with the record's id, or null when no type does. */
const holderOf = (path: string): { readonly kept: Kept; readonly id: string | null } | null => {
  for (const kept of everyKept()) {
    if (kept.after === null) { if (path === kept.before) return { kept, id: null }; continue; }
    const id = path.startsWith(kept.before) && path.endsWith(kept.after) ? path.slice(kept.before.length, path.length - kept.after.length) : "";
    if (id !== "" && !id.includes("/")) return { kept, id };
  }
  return null;
};
/** The types that keep one file for each record in this folder. */
const inFolder = (path: string): readonly Kept[] => path === "" ? [] : everyKept().filter((k) => k.after !== null && parentOf(k.before) === path);
/** The place the keeper reads a type's records at: its folder or file where the route table names that, else its own id. */
const placeOf = (k: Kept): string => {
  const place = k.after === null ? k.before.replace(/\.json$/, "") : parentOf(k.before);
  return typeAt(place) === k.type ? place : k.type;
};

/** Runs a rule with the business's records and run log as its files, and refuses its answer by name when it asked for anything else of the business. */
export const onRecords = Effect.fnUntraced(function* <A>(read: KeeperShape["read"], dir: string, rule: Effect.Effect<A, NaiveError, "kernel/Files">, runLog: Effect.Effect<readonly WorkflowRun[], NaiveError> = Effect.succeed([])): Effect.fn.Return<A, NaiveError, VentureServices> {
  const notHere = new Set<string>(), services = yield* Effect.context<VentureServices>(), ours = yield* Files;
  let lost: NaiveError | undefined;
  // A rule takes a file it cannot read for one that is not there, so a failure of the store is kept here and given back after it.
  const orLost = <B>(none: B, ask: Effect.Effect<B, NaiveError, VentureServices>): Effect.Effect<B> => ask.pipe(Effect.provideContext(services), Effect.catch((e) => Effect.sync(() => { lost ??= e; return none; })));
  const recordsOf = (k: Kept): Effect.Effect<readonly Rec[]> => orLost([], read(placeOf(k)));
  const missing = (path: string): void => { notHere.add(path === "" ? "the list of its folders" : path); };
  const textAt = Effect.fnUntraced(function* (path: string) {
    if (path === RUNS) { const lines = yield* orLost([], runLog); return lines.length ? lines.map((l) => JSON.stringify(l)).join("\n") : null; }
    const holder = holderOf(path);
    if (holder === null) { missing(path); return null; }
    const records = yield* recordsOf(holder.kept), found = holder.id === null ? records[0] : records.find((r) => r.id === holder.id);
    if (!found && holder.kept.type === OWN) missing(path);
    return found ? JSON.stringify(found.value) : null;
  });
  /** Every file below a folder, by its path from there. */
  const filesIn = Effect.fnUntraced(function* (path: string) {
    const kept = inFolder(path);
    if (!kept.length) missing(path);
    return (yield* Effect.forEach(kept, (k) => Effect.map(recordsOf(k), (rs) => rs.map((r) => `${k.before.slice(path.length + 1)}${r.id}${k.after}`)))).flat();
  });
  /** What stands in the folder itself: a file, or the folder a record has of its own, once. */
  const entriesIn = (path: string) => Effect.map(filesIn(path), (all) => [...new Map(all.map((f) => { const name = f.split("/")[0]!; return [name, { name, isDirectory: name !== f }] as const; })).values()].toSorted((a, b) => (a.name < b.name ? -1 : 1)));
  /** The files below it, with the folders they are in. */
  const treeIn = (path: string) => Effect.map(filesIn(path), (all) => [...new Set(all.flatMap((f) => f.split("/").map((_, i, parts) => parts.slice(0, i + 1).join("/"))))].toSorted());
  const readText = Effect.fnUntraced(function* (path: string) { return (yield* textAt(path)) ?? (yield* new NotFound({ what: "record", path })); });
  const refused = (path: string): Effect.Effect<never, IoError> => Effect.fail(new IoError({ path, op: "write", cause: "a rule only reads" }));
  /** A path in the business's folder is answered here. Any other is the code's own, such as the phases, and is read as it is. */
  const of = <B>(path: string, here: (_rel: string) => B, own: () => B): B => { const rel = relative(dir, path); return rel.startsWith("..") || isAbsolute(rel) ? own() : here(rel); };
  const files: FilesShape = {
    exists: (path) => of(path, (rel) => rel === "" || inFolder(rel).length ? Effect.succeed(true) : Effect.map(textAt(rel), (t) => t !== null), () => ours.exists(path)),
    readText: (path) => of<ReturnType<FilesShape["readText"]>>(path, readText, () => ours.readText(path)),
    readBytes: (path) => of<ReturnType<FilesShape["readBytes"]>>(path, (rel) => Effect.map(readText(rel), (t) => Buffer.from(t)), () => ours.readBytes(path)),
    list: (path) => of<ReturnType<FilesShape["list"]>>(path, (rel) => Effect.map(entriesIn(rel), (all) => all.map((e) => e.name)), () => ours.list(path)),
    listEntries: (path) => of<ReturnType<FilesShape["listEntries"]>>(path, entriesIn, () => ours.listEntries(path)),
    listTree: (path) => of<ReturnType<FilesShape["listTree"]>>(path, treeIn, () => ours.listTree(path)),
    isDirectory: (path) => of(path, (rel) => Effect.succeed(rel === "" || inFolder(rel).length > 0), () => ours.isDirectory(path)),
    stat: (path) => of<ReturnType<FilesShape["stat"]>>(path, (rel) => Effect.sync(() => { missing(`when ${rel} was saved`); return null; }), () => ours.stat(path)),
    writeText: refused, writePrivate: refused, append: refused, createExclusive: refused, makeDirectory: refused, makeTempDirectory: refused, rename: refused, remove: refused, link: refused,
    removeEmptyDir: () => Effect.succeed(false),
  };
  const answer = yield* rule.pipe(Effect.provideService(Files, files), Effect.result);
  if (lost) return yield* Effect.fail(lost);
  if (notHere.size) return yield* new Refused({ rule: NOT_KEPT, message: `the rule reads ${[...notHere].join(" and ")}, which this business's database does not keep, so nobody can say` });
  return yield* Effect.fromResult(answer);
});
