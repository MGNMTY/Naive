// Sharded shrink-only baselines: one file per subject under a directory, so two pull requests that lower different
// subjects (two views' specs, say) write different files and never conflict. Before this, six monolithic lists
// (design-docs, view-sections, view-links, context-budgets, gap-table, citations) were each edited by 40 or more open
// spec pull requests, and landing them was serial. view-sections reached zero and is retired (view-sections-retired).
//
// A sharded baseline lives in a directory named like the old file without ".json":
//   packages/daedalus/src/checks/design-docs/<subject>.json
// Each shard names its subject (or key) and holds that subject's part of the old list, in the old list's shape.
// The directory may only shrink as a whole, the same as the old file: the check that owns it compares what it finds
// with what the shards list, and preflight-baselines.ts compares the directory's total size with main.
//
// Reads go through Files, so the tests run on an in-memory tree.

import { join } from "node:path";
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { describe } from "../../effect-base/src/run.ts";
import { listAt } from "./where.ts";

/** The baselines split into one file per subject: the old monolithic file, and the directory that replaces it. */
export const SHARDED: readonly { readonly legacy: string; readonly dir: string }[] = [
  { legacy: listAt("packages/daedalus/src/checks/design-docs.json"), dir: listAt("packages/daedalus/src/checks/design-docs") },
  { legacy: listAt("packages/daedalus/src/checks/view-links.json"), dir: listAt("packages/daedalus/src/checks/view-links") },
  { legacy: listAt("packages/daedalus/src/checks/context-budgets.json"), dir: listAt("packages/daedalus/src/checks/context-budgets") },
  { legacy: listAt("packages/daedalus/src/checks/gap-table.json"), dir: listAt("packages/daedalus/src/checks/gap-table") },
  { legacy: listAt("packages/daedalus/src/citations.json"), dir: listAt("packages/daedalus/src/citations") },
];

/** A subject's shard file name: the subject with every character outside [A-Za-z0-9._-] written as ~xx. Pure. */
export function shardName(key: string): string {
  return key.replace(/[^A-Za-z0-9._-]/g, (c) => "~" + c.charCodeAt(0).toString(16).padStart(2, "0")) + ".json";
}

const cannot = (path: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: path + ": " + describe(e), cause: e });

/** Every shard of a directory, as [file name, parsed body], sorted by name. Empty when the directory is gone. */
export const readShards = Effect.fn("baselineShards.readShards")(function* (root: string, dir: string) {
  const fs = yield* Files;
  const names = (yield* fs.list(join(root, dir)).pipe(Effect.mapError(cannot(dir)))).filter((n) => n.endsWith(".json")).sort();
  const out: { name: string; body: Record<string, unknown> }[] = [];
  for (const name of names) {
    const path = dir + "/" + name;
    const text = yield* fs.readText(join(root, path)).pipe(Effect.mapError(cannot(path)));
    const body = yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: (e) => new CannotRun({ message: path + ": " + String(e), cause: e }) });
    if (body === null || typeof body !== "object" || Array.isArray(body)) return yield* new CannotRun({ message: path + ": a shard is a JSON object" });
    out.push({ name, body: body as Record<string, unknown> });
  }
  return out;
});

/** Writes the shards a baseline holds now: one per key, removing shards whose key is gone and rewriting only changed
 *  ones, so a --fix touches only the subjects it lowers. */
export const writeShards = Effect.fn("baselineShards.writeShards")(function* (root: string, dir: string, shards: ReadonlyMap<string, Record<string, unknown>>) {
  const fs = yield* Files;
  yield* fs.makeDirectory(join(root, dir)).pipe(Effect.mapError(cannot(dir)));
  const want = new Map([...shards].map(([key, body]) => [shardName(key), JSON.stringify(body, null, 2) + "\n"]));
  const have = (yield* fs.list(join(root, dir)).pipe(Effect.mapError(cannot(dir)))).filter((n) => n.endsWith(".json"));
  for (const name of have) if (!want.has(name)) yield* fs.remove(join(root, dir, name)).pipe(Effect.mapError(cannot(dir + "/" + name)));
  for (const [name, text] of want) {
    const path = join(root, dir, name);
    const now = (yield* fs.exists(path)) ? yield* fs.readText(path).pipe(Effect.mapError(cannot(dir + "/" + name))) : null;
    if (now !== text) yield* fs.writeText(path, text).pipe(Effect.mapError(cannot(dir + "/" + name)));
  }
});

const strings = (u: unknown): string[] => (Array.isArray(u) ? u.filter((x): x is string => typeof x === "string") : []);

/** A per-key list baseline ({ "<field>": { "<key>": [...] } }), such as view-links and citations. */
export const readKeyedLists = Effect.fn("baselineShards.readKeyedLists")(function* (root: string, dir: string, field: string, keyField: string) {
  const out: Record<string, string[]> = {};
  for (const { body } of yield* readShards(root, dir)) {
    const key = body[keyField];
    if (typeof key === "string") out[key] = strings(body[field]);
  }
  return out;
});

export const writeKeyedLists = Effect.fn("baselineShards.writeKeyedLists")(function* (root: string, dir: string, field: string, keyField: string, lists: Readonly<Record<string, readonly string[]>>) {
  const shards = new Map<string, Record<string, unknown>>();
  for (const [key, list] of Object.entries(lists)) if (list.length > 0) shards.set(key, { [keyField]: key, [field]: [...list] });
  yield* writeShards(root, dir, shards);
});

/** A per-key number baseline ({ "<field>": { "<key>": n } }), such as context-budgets. */
export const readKeyedNumbers = Effect.fn("baselineShards.readKeyedNumbers")(function* (root: string, dir: string, field: string, keyField: string) {
  const out: Record<string, number> = {};
  for (const { body } of yield* readShards(root, dir)) {
    const key = body[keyField];
    if (typeof key === "string" && typeof body[field] === "number") out[key] = body[field] as number;
  }
  return out;
});

export const writeKeyedNumbers = Effect.fn("baselineShards.writeKeyedNumbers")(function* (root: string, dir: string, field: string, keyField: string, sizes: Readonly<Record<string, number>>) {
  yield* writeShards(root, dir, new Map(Object.entries(sizes).map(([key, n]) => [key, { [keyField]: key, [field]: n }])));
});

/** A set baseline ({ "<field>": [...] }), such as gap-table: one shard per member. */
export const readMembers = Effect.fn("baselineShards.readMembers")(function* (root: string, dir: string, field: string) {
  const out: string[] = [];
  for (const { body } of yield* readShards(root, dir)) if (typeof body[field] === "string") out.push(body[field] as string);
  return out.sort();
});

export const writeMembers = Effect.fn("baselineShards.writeMembers")(function* (root: string, dir: string, field: string, members: readonly string[]) {
  yield* writeShards(root, dir, new Map(members.map((m) => [m, { [field]: m }])));
});

/** design-docs: { "<gate>": { "<subject>": n } }, sharded per subject, each shard holding that subject's count per gate. */
export const readGatedCounts = Effect.fn("baselineShards.readGatedCounts")(function* (root: string, dir: string) {
  const out: Record<string, Record<string, number>> = {};
  for (const { body } of yield* readShards(root, dir)) {
    const subject = body.subject, gates = body.gates;
    if (typeof subject !== "string" || gates === null || typeof gates !== "object") continue;
    for (const [gate, n] of Object.entries(gates as Record<string, unknown>)) if (typeof n === "number") (out[gate] ??= {})[subject] = n;
  }
  return out;
});

export const writeGatedCounts = Effect.fn("baselineShards.writeGatedCounts")(function* (root: string, dir: string, listed: Readonly<Record<string, unknown>>) {
  const bySubject = new Map<string, Record<string, number>>();
  for (const [gate, counts] of Object.entries(listed)) {
    if (gate === "says" || counts === null || typeof counts !== "object") continue;
    for (const [subject, n] of Object.entries(counts as Record<string, unknown>)) {
      if (typeof n !== "number" || n <= 0) continue;
      const g = bySubject.get(subject) ?? {};
      g[gate] = n;
      bySubject.set(subject, g);
    }
  }
  const shards = new Map<string, Record<string, unknown>>();
  for (const [subject, gates] of bySubject) shards.set(subject, { subject, gates: Object.fromEntries(Object.entries(gates).sort(([a], [b]) => a.localeCompare(b))) });
  yield* writeShards(root, dir, shards);
});
