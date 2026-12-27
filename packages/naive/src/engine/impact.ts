#!/usr/bin/env node
// Decision impact. When a decided version of a decision is merged into the records it decides
// (applies_to), every function of the venture that depends on those records is shown what follows:
//
//   1. deterministic: the records that depend on the changed files are found from what is already
//      recorded (provenance derived_from and the where-used list, through stale.ts notify(); and the
//      refs in packages/naive/src/records/data-model.json: a record whose type refers to a changed record's type), and
//      marked stale through the existing revalidation marks;
//   2. each function with affected records gets an open follow-up decision through propose(). Naive
//      proposes; a person decides (EE-058).
//
// merge() runs it at the end and returns the summary. The map itself (packages/naive/src/records/decision-impact.schema.json)
// is worked out by impactOf() when somebody reads governance/decision-impact/<id>, from the decision, what depends on
// the changed records now, the marks and the follow-ups, and is kept nowhere (EE-639). Its note is always null.
//
//   node packages/naive/src/engine/impact.ts <venture dir> <decision id> [--json]
//   mentura impact <decision> --venture <id>

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { decisionFile, decisionFiles, propose, recordOf, type ImpactSummary } from "./decisions.ts";
import { HOME } from "./packages.ts";
import { entries as provenance, type Entry, withoutVersion } from "../core/provenance.ts";
import { LOCAL } from "../store/connectors/index.ts";
import { markedBy, notify, readersOf } from "./stale.ts";
import { isVentureDir, layoutOf, logicalFiles, ventureFile } from "../core/venture-paths.ts";
import { readDataModel } from "../records/index.ts";

import type { DataModel, DecisionImpact, DecisionRecord } from "../records/types/records.d.ts";
import { now } from "../platform/clock.ts";

export type { ImpactSummary };
type FunctionImpact = DecisionImpact["functions"][number];

const MODEL: DataModel = readDataModel();
const load = (p: string) => JSON.parse(readFileSync(p, "utf8"));
const stamp = () => now().toISOString().replace(/\.\d+Z$/, "Z");

/** Every venture function, in the order the impact map lists them. */
export const FUNCTIONS = ["strategy", "validation", "product", "marketing", "finance", "people", "customers", "investors", "money", "operations"] as const satisfies readonly FunctionImpact["function"][];
const NAMES: readonly string[] = FUNCTIONS;
// A record type's function: its core package, with legal records under strategy, relationships under
// customers, and the money and fund records named here.
const EXTRA: Record<string, string | undefined> = { account: "customers", deal: "investors", "fund-thesis": "investors", "fund-terms": "investors", "money-summary": "money", venture: "strategy", "venture-profile": "strategy", founder: "people", people: "people" };
const PKG: Record<string, string | undefined> = { legal: "strategy", relationships: "customers" };
export function functionOf(file: string): string | null {
  const t: string | null = recordOf(file);
  const byType = t && (EXTRA[t] ?? PKG[String(HOME[t])] ?? HOME[t]);
  if (byType) return byType;
  const top = file.split("/")[0];
  return NAMES.includes(top) ? top : PKG[top] ?? null;
}

export { files as ventureRecords };
// Every JSON record in the venture, venture-relative, outside hidden and draft folders and nested ventures.
function files(dir: string, sub = ""): string[] {
  if (!sub && layoutOf(dir) !== "flat") return logicalFiles(dir).filter((f: string) => f.endsWith(".json") && !f.split("/").some((s) => s.startsWith(".") || s.startsWith("_")));
  return readdirSync(join(dir, sub), { withFileTypes: true }).flatMap((e): string[] => {
    const rel = sub ? `${sub}/${e.name}` : e.name;
    if (e.isDirectory()) return e.name.startsWith(".") || e.name.startsWith("_") || e.name === "node_modules" || existsSync(join(dir, rel, "venture.json")) ? [] : files(dir, rel);
    return e.name.endsWith(".json") ? [rel] : [];
  });
}

/** The records that refer, by a data-model ref, to the record types of the changed files. */
function byRefs(dir: string, changed: string[], list?: string[]): string[] {
  const types = new Set(changed.map((f) => recordOf(f)).filter(Boolean));
  const dependents = new Set(MODEL.records.filter((r) => r.level === "venture" && (r.refs ?? []).some((x) => types.has(x.to))).map((r) => r.id));
  if (!dependents.size) return [];
  return (list ?? files(dir)).filter((f) => !changed.includes(f) && !f.endsWith(".decision.json") && !f.endsWith(".impact.json") && dependents.has(recordOf(f) ?? ""));
}

/** The structural impact of any decision, open or decided, without side effects: nothing is marked stale,
 *  nothing proposed, nothing written. The records it would change (applies_to, or the record it decides),
 *  the records that read them (provenance derived_from) or refer to their type (data-model refs), and
 *  the functions those fall in. packages/naive/src/engine/decision-index.ts scores open decisions with it.
 */
export function structural(dir: string, d: Pick<DecisionRecord, "merged" | "applies_to"> & { decides?: { path?: string } }, { all }: { all?: { provenance?: Entry[]; files?: string[] } } = {}) {
  const changed = [...new Set([...(d.merged?.files ?? []), ...(d.applies_to ?? []).map((t) => t.file), ...(d.decides?.path ? [d.decides.path] : [])])];
  if (!changed.length) return { changed, records: [], functions: [] };
  const log: Entry[] = all?.provenance ?? provenance(dir);
  const readers = log.filter((e) => (e.derived_from ?? []).some((x) => changed.includes(withoutVersion(x)))).map((e) => e.entity).filter((f) => !changed.includes(f) && !f.includes("://"));
  const records = [...new Set([...readers, ...byRefs(dir, changed, all?.files)])].sort();
  const functions = [...new Set([...changed, ...records].map(functionOf).filter((f) => f !== null))].sort((a, b) => NAMES.indexOf(a) - NAMES.indexOf(b));
  return { changed, records, functions };
}

type Merged = { readonly version: number; readonly changed: string[] };
/** What a decision's merged version changed, or why there is nothing to follow up. */
function mergedOf(dir: string, id: string): { ok: false; error: string } | ({ ok: true } & Merged) {
  const file: string | undefined = decisionFile(dir, id);
  if (!file) return { ok: false, error: `no decision ${id}` };
  const d: DecisionRecord = load(ventureFile(dir, file));
  if (!d.merged) return { ok: false, error: `${id} was never merged: nothing changed yet (packages/naive/src/engine/impact.ts structural() shows what a merge would touch)` };
  const { version, files: changed = [] } = d.merged;
  return changed.length ? { ok: true, version, changed } : { ok: false, error: `${id} names no applies_to: nothing changed` };
}

/** The id of the follow-up one function gets after a merged version. */
const followUp = (fn: string, id: string, version: number): string => `revise-${fn}-after-${id}-v${version}`.slice(0, 80).replace(/-+$/, "");

/**
 * The impact map of a decision's merged version, worked out from what the records say now: what depends on the changed
 * records, by provenance, the where-used list and data-model refs; which of them the merge marked stale; and the
 * follow-ups that exist. A record the merge marked stays on the map after it stops depending on the change. Null for a
 * decision that was never merged or changed nothing. Marks, proposes and writes nothing.
 */
export function impactOf(dir: string, id: string): DecisionImpact | null {
  const m = mergedOf(dir, id);
  if (!m.ok) return null;
  const marked = new Set(markedBy(dir, id, String(m.version)) ?? []);
  const affected = [...new Set([...readersOf(dir, LOCAL, m.changed).keys(), ...byRefs(dir, m.changed), ...marked])].filter((f) => !f.includes("://")).sort();
  const functions = FUNCTIONS.map((fn): FunctionImpact => {
    const recs = affected.filter((f) => functionOf(f) === fn);
    const fid = followUp(fn, id, m.version);
    return { function: fn, affected_records: recs, stale: recs.filter((f) => marked.has(f)), note: null, proposed_decisions: decisionFile(dir, fid) ? [fid] : [] };
  });
  return { decision: id, version: m.version, changed: m.changed, functions, built_at: stamp() };
}

/** Every decision whose merge has an impact map: the ids, in order. */
export const mergedDecisions = (dir: string): string[] => decisionFiles(dir).map((f): DecisionRecord => load(ventureFile(dir, f))).filter((d) => d.merged?.files?.length).map((d) => d.id).sort();

/** Follows a decision's merged version up, once: marks what depends on it stale, proposes a follow-up for each function
 *  that has such a record, and returns the summary. A second run marks nothing and proposes only a follow-up the first
 *  run did not reach. */
export function impact(dir: string, id: string, { via = "framework", proposeFollowUps = true } = {}): { ok: false; error: string; result?: undefined } | { ok: true; result: ImpactSummary; error?: undefined } {
  const m = mergedOf(dir, id);
  if ("error" in m) return { ok: false, error: m.error };
  const version = String(m.version);
  if (markedBy(dir, id, version) === null) notify(dir, { source: LOCAL, paths: m.changed, version, decision: id, also: { files: byRefs(dir, m.changed), reads: `decision ${id} version ${version}` }, via });
  const marked = markedBy(dir, id, version) ?? [];
  if (proposeFollowUps) for (const fn of FUNCTIONS) {
    const recs = marked.filter((f) => functionOf(f) === fn);
    const fid = followUp(fn, id, m.version);
    if (recs.length && !decisionFile(dir, fid)) propose(dir, { at: fn, id: fid, question: `Revise ${recs.join(", ")} after ${id} version ${version}?`, decides: { path: recs[0] } }, { agentId: "naive-impact", via });
  }
  const map = impactOf(dir, id);
  const functions = (map?.functions ?? []).filter((f) => f.affected_records.length).map((f) => ({ function: f.function, affected: f.affected_records.length, proposed: f.proposed_decisions }));
  return { ok: true, result: { affected: functions.reduce((n, f) => n + f.affected, 0), functions } };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [dir, id] = process.argv.slice(2);
  if (!dir || !id || !isVentureDir(dir)) { console.error("usage: node packages/naive/src/engine/impact.ts <venture dir> <decision id> [--json]"); process.exit(2); }
  const r = impact(dir, id, { via: "cli" });
  if (!r.ok) { console.error(r.error); process.exit(1); }
  const result = r.result;
  if (process.argv.includes("--json")) console.log(JSON.stringify(result, null, 2));
  else console.log(result.functions.length ? result.functions.map((f) => `${f.function.padEnd(11)} ${f.affected} affected${f.proposed.length ? `; proposed ${f.proposed.join(", ")}` : ""}`).join("\n") : `nothing depends on what ${id} changed`);
}
