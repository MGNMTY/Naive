// Migration service-levels-folder (framework 0.9.0, EE-614): a service level is kept by the business, in
// business/service-levels/, because IT writes it as well as Service Delivery. It was in service-delivery/service-levels/.
//
//   1. Every file of the old folder moves to the same place in the new one: the records, and the decisions that hold
//      two drafts of one record side by side. A record the new folder already holds stops the upgrade before anything
//      moves, so nothing is overwritten and a business never has half of its service levels in each place.
//   2. Every draft of a service level that waits for a person moves with it, and is still tied to the record it was
//      made from, so a yes to it is refused when that record has changed since.
//   3. Every record, draft and draft note that names the old place names the new one.
//
// The provenance log, the timeline and the blob store are history and are not rewritten. On Postgres a record is
// found by its type and id, not by a folder, so there is nothing to move there.
// Every read and change goes through ctx (packages/naive/src/engine/upgrades.ts).

import { logicalFiles } from "../../core/venture-paths.ts";

/** The part of the upgrade context this migration uses. */
type Ctx = {
  mv(from: string, to: string): void;
  read(rel: string): string | null;
  write(rel: string, text: string, opts?: { activity?: string; note?: string; derived_from?: string[] }): void;
  escalate(msg: string): void;
  removeEmpty(rel: string): void;
};

export const id = "service-levels-folder";
export const describe = "Moves service levels, and the drafts of them that wait for a person, from service-delivery/service-levels/ to business/service-levels/ (EE-614)";

/** The old and the new place, as a path, as the name of a waiting draft and as the id of a decision between two drafts. */
const PLACES = [
  ["service-delivery/service-levels", "business/service-levels", "/"],
  ["_drafts/service-delivery__service-levels", "_drafts/business__service-levels", "__"],
  ["variants-service-delivery-service-levels", "variants-business-service-levels", "-"],
] as const;
const OLD = PLACES[0][0];

/** One string with the old place renamed, when it names that place or something in it. Pure. */
export const movedName = (s: string): string => {
  const at = PLACES.find(([old, , next]) => s === old || s.startsWith(old + next));
  return at ? at[1] + s.slice(at[0].length) : s;
};

/** A JSON value with every string and key that names the old place renamed. Pure. */
export function moved(x: unknown): unknown {
  if (typeof x === "string") return movedName(x);
  if (Array.isArray(x)) return x.map(moved);
  if (x && typeof x === "object") return Object.fromEntries(Object.entries(x).map(([k, v]) => [movedName(k), moved(v)]));
  return x;
}

type Line = { readonly entity?: string; readonly activity?: string; readonly derived_from?: readonly string[] };
const parsed = (text: string): unknown => { try { return JSON.parse(text); } catch { return undefined; } };

/** What a draft was made from, as the log's last line about it says, naming the record's new place. Pure. */
export function madeFrom(log: string, draft: string): string[] {
  const lines = log.split("\n").map((l) => parsed(l) as Line | undefined);
  return (lines.findLast((l) => l?.entity === draft && l.activity === "draft")?.derived_from ?? []).map(movedName);
}

/** A file whose words are JSON a person or the box still reads: a record, a waiting draft or the note beside one. */
const live = (rel: string): boolean =>
  (rel.endsWith(".json") && rel !== "naive.config.json" && !rel.startsWith(".naive/") && !rel.startsWith(".release/"))
  || (rel.startsWith("_drafts/") && /\.draft(\.[a-z])?(\.gate)?$/.test(rel));

export function apply(dir: string, ctx: Ctx) {
  const files = logicalFiles(dir), log = ctx.read("provenance.jsonl") ?? "";
  for (const from of files) {
    const to = movedName(from);
    if (to === from) continue;
    ctx.mv(from, to);
    const text = /\.draft(\.[a-z])?$/.test(to) ? ctx.read(to) ?? ctx.read(from) : null, base = madeFrom(log, from);
    if (text !== null && base.length) ctx.write(to, text, { activity: "draft", derived_from: base, note: "still waits, at its record's new place (EE-614)" });
  }
  ctx.removeEmpty(OLD);
  for (const from of files.filter(live)) {
    const rel = movedName(from), text = ctx.read(rel) ?? ctx.read(from);
    if (text === null || !PLACES.some(([old]) => text.includes(old))) continue;
    const value = parsed(text);
    if (value === undefined) { ctx.escalate(`${rel} does not parse, so it was left as it is`); continue; }
    const next = moved(value);
    if (JSON.stringify(next) !== JSON.stringify(value)) ctx.write(rel, `${JSON.stringify(next, null, 2)}\n`, { note: `names ${PLACES[0][1]} (EE-614)` });
  }
}
