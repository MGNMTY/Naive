// Which files make up a business folder (B18, docs/master/B18-the-business-folder/README.md), and how one is read.
// A business folder is the platform-independent form of a business: records as files at their routes, with the
// machinery in `.naive/`. The offline checker and the upload read a folder through this module, so both agree on
// what counts as a record of the folder.
//
// What is never part of the folder's records: anything the data model does not call a record (so `.naive/`, every
// derived path, `provenance.jsonl` and every other log, `_private/`, `package.json` and code), any path no record
// route takes writes for (`venture.json`), `.env` files, git internals, a record marked private or sensitive, and a
// nested venture's files. A decision is the one record whose place is not its route's: it lives in the top-level
// `decisions/` folder or in a `decisions/` folder beside what it decides (EE-054), such as `strategy/decisions/`.
//
// This module was cut from the offline sync client (engine/sync.ts), deleted by EE-350 when the one-way folder
// replaced the laptop working copy.

import { Effect } from "effect";
import { IoError } from "../core/effect/errors.ts";
import { VentureFs } from "../core/effect/fs.ts";
import { FUNCTIONS, logicalFiles, PACKAGE_FUNCTION, ventureFile, type FunctionId } from "../core/venture-paths.ts";
import { globRegExp, pathKind, schemaNameOf, VENTURE_PREFIX, venturePaths, readDataModel } from "../records/index.ts";
import { glob as routeGlob, routes, type RecordRoute } from "../records/routes/routes.ts";
import { DecisionRecord } from "../records/types/decision-record.record.ts";
import type { Json } from "../platform/merge.ts";

const ENV = /(^|\/)\.env($|\.)/;
const NEVER = [".git/", ".naive/", ".release/", "_eval/", "_private/", "node_modules/"];

const isObj = (v: unknown): v is { [k: string]: unknown } => typeof v === "object" && v !== null && !Array.isArray(v);

let writable: RegExp[] | null = null;
/**
 * Does a record route that takes writes own this path? The Naive platform writes every record of an upload through
 * its own router, so a path no route owns cannot be written there. Reading the same route table the router reads
 * keeps the folder and the box in agreement.
 */
function routeTakes(path: string): boolean {
  writable ??= routes()
    .filter((r): r is RecordRoute => r.kind === "record" && r.actions.includes("write"))
    .flatMap((r) => (r.files ?? []).map(routeGlob));
  return writable.some((re) => re.test(path));
}

/**
 * Is this path a place a decision may live (EE-054)? The top-level `decisions/` folder, or a `decisions/` folder at
 * any depth beside what the decision decides. A folder whose name starts with `_` or `.` holds drafts, private files
 * or machinery, so a decision under one is in no such place.
 */
export function decisionPlace(path: string): boolean {
  return recordTypeForPath(path) === DecisionRecord.id && !path.split("/").some((s) => /^[_.]/.test(s));
}

/** The function whose folder a path is in (`strategy/decisions/...` is strategy's), or null when no function owns its top folder. */
export function functionOfFolder(path: string): FunctionId | null {
  const top = path.split("/")[0] ?? "";
  return Object.hasOwn(PACKAGE_FUNCTION, top) ? PACKAGE_FUNCTION[top] ?? null : FUNCTIONS.find((f) => f === top) ?? null;
}

/** Is this record kept as JSON? Every other record a route writes is text (form markdown, a brief). */
export const isJsonPath = (path: string): boolean => path.endsWith(".json");

/** A record's bytes in their one canonical form. A text record (a path that is not `.json`) is its own text. */
export const bytesOf = (content: Json, path?: string): Buffer =>
  path !== undefined && !isJsonPath(path) && typeof content === "string" ? Buffer.from(content, "utf8") : Buffer.from(JSON.stringify(content, null, 2) + "\n", "utf8");

/**
 * Is this logical path one of the folder's records? A record the data model owns that a record route takes writes
 * for, JSON or text, or a decision in any of its places, and nothing else. `content` is checked too when it is given,
 * so a record marked private or sensitive never leaves the folder.
 */
export function inFolder(path: string, content?: Json): boolean {
  if (!path || path.startsWith("/") || path.split("/").includes("..")) return false;
  if (ENV.test(path) || NEVER.some((n) => path === n.slice(0, -1) || path.startsWith(n))) return false;
  let kind: string | null = null;
  try { kind = pathKind(path); } catch { return false; }
  if (kind !== "record") return false;
  if (!routeTakes(path) && !decisionPlace(path)) return false;
  if (isObj(content) && (content.private === true || content.sensitive === true)) return false;
  return true;
}

/**
 * Every logical path of a folder. The walk is `logicalFiles` in core/venture-paths.ts, which reads the layout and the
 * folder tree with node:fs and has no Effect version; it runs here inside Effect.sync so the walk stays one rule.
 */
const pathsOf = (dir: string): Effect.Effect<string[]> => Effect.sync(() => logicalFiles(dir));

/** The bytes at a logical path through VentureFs, or null when there is no such file. */
const fileBytes = Effect.fnUntraced(function* (dir: string, path: string): Effect.fn.Return<Buffer | null, IoError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  return yield* Effect.catchTag(fs.readBytes(ventureFile(dir, path)), "NotFound", () => Effect.succeed(null));
});

/**
 * The record at a logical path, through VentureFs, or undefined when the file is missing or a `.json` file is not
 * JSON. A text record is its text.
 */
export const readRecord = Effect.fnUntraced(function* (dir: string, path: string): Effect.fn.Return<Json | undefined, IoError, "naive/VentureFs"> {
  const bytes = yield* fileBytes(dir, path);
  if (bytes === null) return undefined;
  if (!isJsonPath(path)) return bytes.toString("utf8");
  try { return JSON.parse(bytes.toString("utf8")) as Json; } catch { return undefined; }
});

/**
 * Every record of a folder, by logical path, in the order of the paths' characters, so the order is the same on every
 * machine and never the disk's. A decision comes where its path sorts, whichever place it lives in.
 */
export const folderPaths = Effect.fnUntraced(function* (dir: string): Effect.fn.Return<string[], IoError, "naive/VentureFs"> {
  const out: string[] = [];
  for (const p of yield* pathsOf(dir)) if (inFolder(p, yield* readRecord(dir, p))) out.push(p);
  return out.sort();
});

/**
 * The record type that claims a logical path. When more than one type's path matches, the most specific path wins,
 * weighed as `validate.ts`'s recordFiles weighs it: the length of the path with its wildcards taken out.
 */
export function recordTypeMatch(path: string): { readonly id: string; readonly schema: string | null } | null {
  let best: { id: string; schema: string | null; weight: number } | null = null;
  for (const r of readDataModel().records) {
    for (const v of venturePaths(r)) {
      if (!globRegExp(VENTURE_PREFIX + v).test(`instance/${path}`)) continue;
      const weight = v.replace(/\*\*\//g, "").replace(/\*/g, "").length;
      if (!best || weight > best.weight) best = { id: r.id, schema: r.schema ? schemaNameOf(r.schema) : null, weight };
    }
  }
  return best && { id: best.id, schema: best.schema };
}

/** The record type that claims the files a route's pattern names (`strategy/goals/*.json`), or null when none does. */
export const recordTypeOfPattern = (pattern: string): { readonly id: string; readonly schema: string | null } | null => recordTypeMatch(pattern.replace(/\*+/g, "x"));

/** The schema name that governs a logical path, from the data model, or null when no record type claims it. */
export const schemaForPath = (path: string): string | null => recordTypeMatch(path)?.schema ?? null;

/** The record type (its data model id) whose paths claim a logical path, or null when none does. */
export const recordTypeForPath = (path: string): string | null => recordTypeMatch(path)?.id ?? null;

/** The folder's conventions file: the conventions version it was written against, and the business id (B18 section 2). */
export const CONVENTIONS_FILE = ".naive/conventions.json";
/** The folder's optional acts log, one act per line (B18 section 2). */
export const ACTS_FILE = ".naive/acts.jsonl";
/**
 * The conventions versions this Naive knows. Version 1 is the data model, routes and node kinds of this Naive, so
 * a folder written against it is checked against them; a later version is added when they change in a way a folder
 * written earlier would fail.
 */
export const CONVENTIONS_VERSIONS: readonly string[] = ["1"];
