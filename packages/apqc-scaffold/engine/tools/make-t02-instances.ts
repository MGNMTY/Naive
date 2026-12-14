// SUPERSEDED (Dec 12, 2026, answers update): running this would clobber current data. See tools/make_answers_instances.py.
import { mkdirSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"
import { resolve, join } from "node:path"
import { emptyInstance } from "../model.ts"
import { stored } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/index.ts"
const scaffold = resolve(import.meta.dirname, "../..")
const EE = "venture/acme/strategy/business-concept/external-environment"
const json = (x: unknown) => JSON.stringify(x, null, 2) + "\n"
const out = (rel: string, x: unknown) => { const f = join(scaffold, rel); mkdirSync(resolve(f, ".."), { recursive: true }); writeFileSync(f, json(x)) }
const get = (id: string) => stored.find((s) => s.id === id)!
const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex")
// An instance as this script builds it: its key, properties and review are filled in place.
type Draft = { key: Record<string, unknown>; properties: Record<string, unknown>; review: Record<string, unknown> }
const W = (value: unknown, writer: string) => ({ state: "written", value, writer, at: "2026-12-12T14:30:00Z" })
out("engine/catalog/signals/_empty.json", emptyInstance(get("signals.catalog")))
out("engine/catalog/trends/_empty.json", emptyInstance(get("trend.catalog")))
out("engine/catalog/segments/_empty.json", emptyInstance(get("demographic-segment.catalog")))
out(EE + "/trends/_empty.json", emptyInstance(get("trend-relationship.tenant")))
out(EE + "/segments/_empty.json", emptyInstance(get("segment-relationship.tenant")))
// catalog trend example: two versions, chained
const t1: Draft = emptyInstance(get("trend.catalog"))
t1.key.id = { state: "written", value: "instant-payments-adoption" }
Object.assign(t1.properties, { id: W("instant-payments-adoption", "naive.catalog-writer"), category: W("economic", "naive.catalog-writer"), text: W("Adoption of instant payments keeps rising among small merchants", "naive.catalog-writer"), geography: W("US", "naive.catalog-writer"), true_on: W("2026-12-12", "naive.catalog-writer") })
t1.review = { "naive.catalog-writer": { state: "approved", by: "naive", at: "2026-12-12T15:00:00Z" } }
out("engine/catalog/trends/instant-payments-adoption/v1.json", { ...t1, version: 1, previous_sha256: null })
const t2 = structuredClone(t1)
t2.properties["sources[]"] = W([{ url: "https://example.org/instant-payments", fetched_at: "2026-12-12T16:00:00Z", quote: "instant payments", page_hash: "sha256:0000", source_class: "official-primary", basis: "stated" }], "naive.catalog-writer")
t2.review = { "naive.catalog-writer": { state: "draft" } }
out("engine/catalog/trends/instant-payments-adoption/v2.json", { ...t2, version: 2, previous_sha256: sha(join(scaffold, "engine/catalog/trends/instant-payments-adoption/v1.json")) })
// catalog segment example: one version
const g1: Draft = emptyInstance(get("demographic-segment.catalog"))
g1.key.id = { state: "written", value: "us-adults-25-34" }
Object.assign(g1.properties, { id: W("us-adults-25-34", "naive.catalog-writer"), count: W(45000000, "naive.catalog-writer"), query: W("US residents aged 25 to 34", "naive.catalog-writer"), dataset_id: W("acs-2025-b01001", "naive.catalog-writer"), source: W({ url: "https://example.org/acs", fetched_at: "2026-12-12T14:30:00Z", quote: "45,000,000", page_hash: "sha256:0000", source_class: "official-primary", basis: "stated" }, "naive.catalog-writer"), date: W("2026-12-01", "naive.catalog-writer") })
g1.review = { "naive.catalog-writer": { state: "draft" } }
out("engine/catalog/segments/us-adults-25-34/v1.json", { ...g1, version: 1, previous_sha256: null })
// venture relationships
const tr: Draft = emptyInstance(get("trend-relationship.tenant"))
tr.key.tenant = { state: "written", value: "acme" }
tr.key.trendId = { state: "written", value: "instant-payments-adoption" }
tr.properties.relevance = W("acme's checkout product serves US merchants who take instant payments", "1.1.1.4")
tr.properties.impact = W("positive", "1.1.1.4")
tr.properties.trend_version_at_entry = W(1, "1.1.1.4")
tr.review = { "1.1.1.4": { state: "draft" } }
out(EE + "/trends/instant-payments-adoption.json", tr)
const sr: Draft = emptyInstance(get("segment-relationship.tenant"))
sr.key.tenant = { state: "written", value: "acme" }
sr.key.segmentId = { state: "written", value: "us-adults-25-34" }
sr.properties.icp = W("acme-icp", "1.1.1.9")
sr.properties.why_targeted = W("acme's ICP is early-career buyers in the US", "1.1.1.9")
sr.properties.segment_version_at_entry = W(1, "1.1.1.9")
sr.review = { "1.1.1.9": { state: "draft" } }
out(EE + "/segments/us-adults-25-34.json", sr)
const lock = JSON.parse(readFileSync(join(scaffold, "engine/catalog/versions.lock.json"), "utf8"))
lock.trends = { "instant-payments-adoption": { latest: 2, tip_sha256: sha(join(scaffold, "engine/catalog/trends/instant-payments-adoption/v2.json")) } }
lock.segments = { "us-adults-25-34": { latest: 1, tip_sha256: sha(join(scaffold, "engine/catalog/segments/us-adults-25-34/v1.json")) } }
out("engine/catalog/versions.lock.json", lock)
console.log("written")
