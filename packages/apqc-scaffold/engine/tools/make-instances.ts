// SUPERSEDED (Dec 12, 2026, answers update): running this would clobber current data. See tools/make_answers_instances.py.
// Makes the example instances: one empty instance per STORED record (catalog part and tenant part),
// and instances showing the three states.
import { mkdirSync, writeFileSync, rmSync, readFileSync, existsSync } from "node:fs"
import { createHash } from "node:crypto"
import { resolve, join } from "node:path"
import { emptyInstance, viewState, readable } from "../model.ts"
import type { RecordInstance, Cell, StoredSchema } from "../model.ts"
import { schemas, stored } from "../functions/01-develop-vision-and-strategy/01-define-the-business-concept-and-long-term-vision/records/index.ts"

const root = resolve(import.meta.dirname, "..")
// Instances live in the data tree, never in the engine. root is engine/; the tree is beside it.
const scaffold = resolve(root, "..")
const EE = "venture/acme/strategy/business-concept/external-environment"
// where each stored record's empty instance and its filled example live, relative to the scaffold root
const PLACE: Record<string, { empty: string; filled?: string }> = {
  "company-relationship.tenant": { empty: EE + "/companies/_empty.json", filled: EE + "/companies/stripe.json" },
  "comparison-dimensions.tenant": { empty: EE + "/comparison-dimensions.json" },
  "market-analysis.tenant": { empty: EE + "/market-analysis.json" },
  "company.catalog": { empty: "engine/catalog/companies/_empty.json", filled: "engine/catalog/companies/stripe/v1.json" },
  "industry.catalog": { empty: "engine/catalog/industries/_empty.json", filled: "engine/catalog/industries/payments/v1.json" },
  "signals.catalog": { empty: "engine/catalog/signals/_empty.json" },
  "person.catalog": { empty: "engine/catalog/people/_empty.json" },
  "trend.catalog": { empty: "engine/catalog/trends/_empty.json" },
  "demographic-segment.catalog": { empty: "engine/catalog/segments/_empty.json" },
  "trend-relationship.tenant": { empty: EE + "/trends/_empty.json" },
  "segment-relationship.tenant": { empty: EE + "/segments/_empty.json" },
}
const place = (id: string) => { const p = PLACE[id]; if (!p) throw new Error("no place in the tree for " + id); return p }
const out = (rel: string, x: unknown) => { const f = join(scaffold, rel); mkdirSync(resolve(f, ".."), { recursive: true }); writeFileSync(f, json(x)) }
mkdirSync(join(root, "views"), { recursive: true })
const json = (x: unknown) => JSON.stringify(x, null, 2) + "\n"
const byId = new Map(stored.map((s) => [s.id, s]))
const get = (id: string): StoredSchema => { const s = byId.get(id); if (!s) throw new Error("no stored record " + id); return s }

for (const s of stored) out(place(s.id).empty, emptyInstance(s))

const src = { url: "https://example.org/rules", fetched_at: "2026-12-12T14:00:00Z", quote: "licence required", page_hash: "sha256:0000", source_class: "official-primary", basis: "stated" }

// 1. Industry catalog record, part way through a run. 1.1.1.5 wrote regulation and was approved. 1.1.1.4 ran and found no revenue figure.
const industry = get("industry.catalog")
const ind = emptyInstance(industry) as { record: string; scope: string; key: Record<string, unknown>; properties: Record<string, Cell>; review: Record<string, unknown> }
ind.key["id"] = { state: "written", value: "payments" }
ind.properties["regulation"] = { state: "written", value: { rating: "light", evidence: [src], true_on: "2026-12-12" }, writer: "1.1.1.5", at: "2026-12-12T14:05:00Z" }
ind.properties["time_to_revenue_days"] = { state: "written", value: null, writer: "1.1.1.4", at: "2026-12-12T14:10:00Z" }
ind.review = { "1.1.1.5": { state: "approved", by: "founder", at: "2026-12-12T15:00:00Z" }, "1.1.1.4": { state: "draft" } }
out(place("industry.catalog").filled!, ind)

const view: Record<string, { view: string; readByDownstream: string }> = {}
const logicalIndustry = (schemas as readonly import("../model.ts").RecordSchema[]).find((s) => s.id === "1.1.1/industry")!   // superseded tool; the cast keeps it compiling after records became literal-typed
for (const [name, spec] of Object.entries(logicalIndustry.properties)) {
  const c = ind.properties[name] ?? { state: "unwritten" as const }
  const r = readable(ind as unknown as RecordInstance, name)
  view[name] = { view: viewState(spec, c), readByDownstream: r.available ? (r.value === null ? "none (approved)" : "a value (approved)") : "not available" }
}
writeFileSync(join(root, "views/industry.three-states.view.json"), json({ record: "industry.catalog", note: "derived from tree/catalog/industries/payments.json and the schema; not an instance. cost_of_error shows UNDEFINED for its writer; its scope is also UNDEFINED (T01)", properties: view }))

// 2. Company and company relationship, the roles example. The catalog entity Stripe, and acme's relationship to it:
// one competitor-role entry against an example acme product.
const cat = emptyInstance(get("company.catalog")) as typeof ind
cat.key["id"] = { state: "written", value: "stripe" }
cat.properties["id"] = { state: "written", value: "stripe", writer: "naive.catalog-writer", at: "2026-12-12T14:00:00Z" }
cat.properties["name"] = { state: "written", value: "Stripe", writer: "naive.catalog-writer", at: "2026-12-12T14:00:00Z" }
cat.properties["domain"] = { state: "written", value: "stripe.com", writer: "naive.catalog-writer", at: "2026-12-12T14:00:00Z" }
cat.review = { "naive.catalog-writer": { state: "approved", by: "naive", at: "2026-12-12T15:00:00Z" } }
// versioned, append-only: v1, then v2 (positioning found), each chained to the previous file by sha256.
if (existsSync(join(scaffold, "engine/catalog/companies/stripe.json"))) rmSync(join(scaffold, "engine/catalog/companies/stripe.json"))
const v1 = { ...cat, version: 1, previous_sha256: null as string | null }
out(place("company.catalog").filled!, v1)
const sha = (f: string) => createHash("sha256").update(readFileSync(f)).digest("hex")
const v1sha = sha(join(scaffold, "engine/catalog/companies/stripe/v1.json"))
const v2 = structuredClone(v1)
v2.version = 2
v2.previous_sha256 = v1sha
v2.review = { "naive.catalog-writer": { state: "draft" } }   // a new version starts as draft until approved
v2.properties["strategy.positioning"] = { state: "written", value: "Financial infrastructure for the internet", writer: "naive.catalog-writer", at: "2026-12-12T16:00:00Z" }
out("engine/catalog/companies/stripe/v2.json", v2)
const v2sha = sha(join(scaffold, "engine/catalog/companies/stripe/v2.json"))
const lockRest = existsSync(join(scaffold, "engine/catalog/versions.lock.json")) ? JSON.parse(readFileSync(join(scaffold, "engine/catalog/versions.lock.json"), "utf8")) : {}
out("engine/catalog/versions.lock.json", { ...lockRest, companies: { stripe: { latest: 2, tip_sha256: v2sha } } })   // keep the trends and segments sections

const rel = emptyInstance(get("company-relationship.tenant")) as typeof ind & { relationships: Record<string, Cell>[] }
rel.key["tenant"] = { state: "written", value: "acme" }
rel.key["companyId"] = { state: "written", value: "stripe" }
const w = (value: unknown): Cell => ({ state: "written", value, writer: "1.1.1.1", at: "2026-12-12T14:00:00Z" })
rel.relationships = [{
  "against": w("acme-checkout"),            // example acme product
  "role": w("competitor"),
  "status": w("tracked"),
  "dropped_reason": w(null),                // tracked, so none
  "claims[]": { state: "written", value: [{ dimension: "checkout-conversion", against: "acme-checkout", verdict: "better", judged_against_company_version: 2, sources: [src] }], writer: "1.1.1.1", at: "2026-12-12T16:10:00Z" },
  "strategy.target_customers[]": { state: "unwritten" },
  "strategy.price_position": { state: "unwritten" },
  "anticipated_moves[]": { state: "unwritten" },   // optional example: left unwritten
  "company_version_at_entry": w(1),         // catalog stripe v1 was current when the entry was created
}]
rel.review = { "1.1.1.1": { state: "draft" } }
out(place("company-relationship.tenant").filled!, rel)
console.log("wrote " + stored.length + " empty instances, 3 three-state instances, 1 view")
