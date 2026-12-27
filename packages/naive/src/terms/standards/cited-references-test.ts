// The standards and sources the master design cited on 2026-12-17 each have a record, and each record names the views
// that cite it (EE-150, EE-356).
//
// A standard is a record in this folder, and the views that cite it are the view shards in views/, one file per view
// (standards-view-shards). A single source (a paper, a book, a
// law) is a reference record in packages/naive/src/records/layers/*/references/references.json, and its `informs`
// names each view as `view:<folder under docs/master>`. The test checks three things:
//   R1 every id in CITED has a record of its kind;
//   R2 that record names every view CITED gives it;
//   R3 every view any record names is a folder of docs/master with a README.md.
// An entry with no views is a source a draft cites that no view on main cites yet.
//
//   node packages/naive/src/terms/standards/cited-references-test.ts    exit 1 on any failure

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../../../../", import.meta.url).pathname;
const STANDARDS = "packages/naive/src/terms/standards";
const LAYERS = "packages/naive/src/records/layers";
const MASTER = "docs/master";

interface Cited { readonly id: string; readonly kind: "standard" | "reference"; readonly views: readonly string[] }

const s = (id: string, ...views: string[]): Cited => ({ id, kind: "standard", views });
const r = (id: string, ...views: string[]): Cited => ({ id, kind: "reference", views });

/** What the master design and tonight's drafts cite, by record id, with the views on main that cite each. */
export const CITED: readonly Cited[] = [
  s("iso-iec-ieee-42010"),
  s("iso-iec-ieee-15288"),
  s("iso-iec-ieee-42020"),
  s("iso-iec-ieee-42030"),
  s("iso-iec-ieee-15289"),
  s("iso-iec-ieee-12207", "B14-operators"),
  s("iso-iec-ieee-24748-1"),
  s("iso-iec-ieee-24765"),
  s("archimate", "A2-terms", "B14-operators"),
  s("sysml-v2", "daedalus/architecture-standard", "daedalus/interfaces", "daedalus/physical-realization-ports"),
  s("kerml"),
  s("iso-iec-25010"),
  s("iso-9001", "daedalus/architecture-standard"),
  s("iec-60300-1", "daedalus/architecture-standard"),
  s("eia-649"),
  s("iso-10007"),
  s("iso-19650-1"),
  s("iso-15926"),
  s("oslc-core"),
  s("iso-10303", "daedalus", "daedalus/physical-realization-ports"),
  s("reqif", "daedalus/physical-realization-ports"),
  s("fmi", "daedalus/physical-realization-ports"),
  s("iec-62264", "daedalus", "daedalus/physical-realization-ports"),
  s("iec-62541", "daedalus/physical-realization-ports"),
  s("iec-63278-1", "daedalus/physical-realization-ports"),
  s("cloudevents", "D13-hosted-platform"),
  s("prov-o", "A4-how-people-reach-the-box-channels-and-harnesses", "C5-channels-activities-conversations-identity-and-con", "D13-hosted-platform"),
  s("rfc-9162", "D13-hosted-platform", "D13-hosted-platform/models/box-history"),
  s("iso-iec-9075-2", "D13-hosted-platform"),
  s("iso-16290"),
  // The three EE-550 gives one job each, cited since 2026-12-25.
  s("bpmn", "A4-how-people-reach-the-box-channels-and-harnesses"),
  s("dmn", "A4-how-people-reach-the-box-channels-and-harnesses"),
  s("shacl"),
  r("gero-1990-design-prototypes"),
  r("gallai-1967-transitiv-orientierbare-graphen", "daedalus"),
  r("simon-1962-architecture-of-complexity", "daedalus"),
  r("newman-girvan-2004-community-structure", "daedalus"),
  r("lengauer-tarjan-1979-dominators", "daedalus"),
  r("hopcroft-tarjan-1973-graph-manipulation", "daedalus"),
  r("steward-1981-design-structure-system", "daedalus"),
  r("eppinger-browning-2012-dsm", "daedalus"),
  r("stevens-myers-constantine-1974-structured-design", "daedalus"),
  r("martin-2002-agile-software-development", "daedalus"),
  r("pearl-1988-probabilistic-reasoning"),
  r("friston-2013-life-as-we-know-it"),
  r("kunz-rittel-1970-ibis", "B6-decisions"),
  r("toulmin-1958-uses-of-argument", "B6-decisions"),
  r("chesnevar-2006-argument-interchange-format", "B6-decisions"),
  r("aquinas-summa-theologiae", "B6-decisions"),
  r("fellegi-sunter-1969-record-linkage", "B6-decisions"),
  r("rissanen-1978-mdl", "B6-decisions"),
  r("gall-1975-systemantics"),
  r("cockburn-2004-crystal-clear"),
  r("robinson-2006-consumer-driven-contracts"),
  r("fowler-2005-event-sourcing", "A1-the-box-and-its-zones", "A2-terms", "D13-hosted-platform"),
  r("young-2017-versioning-event-sourced"),
  r("dod-2018-digital-engineering-strategy"),
  r("martin-1989-information-engineering", "daedalus/purpose-and-context"),
  r("eu-2024-ai-act"),
];

interface StandardRecord { readonly id: string }
interface ReferenceRecord { readonly id: string; readonly informs: readonly string[] }

const json = (path: string): unknown => JSON.parse(readFileSync(join(root, path), "utf8"));

/** Standard id to the views that cite it, from the view shards in views/, one file per view (standards-view-shards). */
const standardViews = new Map<string, string[]>();
const VIEWS = `${STANDARDS}/views`;
if (existsSync(join(root, VIEWS))) {
  for (const f of readdirSync(join(root, VIEWS)).filter((f) => f.endsWith(".json")).sort()) {
    const shard = json(`${VIEWS}/${f}`) as { view: string; standards: string[] };
    for (const id of shard.standards) standardViews.set(id, [...(standardViews.get(id) ?? []), shard.view]);
  }
}

const standards = new Map<string, StandardRecord>();
for (const f of readdirSync(join(root, STANDARDS)).filter((f) => f.endsWith(".json"))) {
  const rec = json(`${STANDARDS}/${f}`) as StandardRecord;
  standards.set(rec.id, rec);
}
const references = new Map<string, ReferenceRecord>();
for (const layer of readdirSync(join(root, LAYERS))) {
  const path = `${LAYERS}/${layer}/references/references.json`;
  if (!existsSync(join(root, path))) continue;
  for (const ref of (json(path) as { references: ReferenceRecord[] }).references) references.set(ref.id, ref);
}

const viewsOf = (c: Cited): readonly string[] | undefined =>
  c.kind === "standard"
    ? standards.has(c.id) ? standardViews.get(c.id) ?? [] : undefined
    : references.get(c.id)?.informs.filter((i) => i.startsWith("view:")).map((i) => i.slice("view:".length));

const failures: string[] = [];
for (const c of CITED) {
  const named = viewsOf(c);
  if (named === undefined) { failures.push(`R1 ${c.id}: no ${c.kind} record`); continue; }
  for (const v of c.views) if (!named.includes(v)) failures.push(`R2 ${c.id}: its record does not name view ${v}`);
}
const allViews = [
  ...[...standardViews].flatMap(([id, views]) => views.map((v) => [id, v] as const)),
  ...[...references.values()].flatMap((rec) => rec.informs.filter((i) => i.startsWith("view:")).map((i) => [rec.id, i.slice(5)] as const)),
];
for (const [id, v] of allViews) if (!existsSync(join(root, MASTER, v, "README.md"))) failures.push(`R3 ${id}: names view ${v}, which is not a folder of ${MASTER} with a README.md`);

for (const f of failures) console.log(`FAIL  ${f}`);
console.log(`cited references: ${CITED.length} cited, ${allViews.length} view links, ${failures.length} failures`);
process.exitCode = failures.length ? 1 : 0;
