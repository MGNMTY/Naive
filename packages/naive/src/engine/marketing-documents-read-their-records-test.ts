// The marketing plan, the brand guide and the messaging guide show what a business's own records say in six sections,
// leave each section out when no record says it, and keep the founder's own words beside what the records say.
//   node packages/naive/src/engine/marketing-documents-read-their-records-test.ts
import { readDataModel, schemaNameOf } from "../records/index.ts";
import { validateValue } from "../records/validate.ts";
import { catalog, kind, renderSections, type Read } from "./documents.ts";

let failed = 0;
const expect = (name: string, ok: boolean, saw: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(saw).slice(0, 700)}`}`); if (!ok) failed++; };

type Held = Readonly<Record<string, unknown>>;
/** Records by their logical path, as a render reads them. */
const readOf = (held: Held): Read => (from) => Object.entries(held)
  .filter(([path]) => new RegExp(`^${from.split("*").map((x) => x.replace(/[.\\/]/g, "\\$&")).join("[^/]*")}$`).test(path))
  .map(([path, body]) => ({ path, body }));
const sectionsOf = (document: string, held: Held) => renderSections(catalog(), document, readOf(held));
const sectionOf = (document: string, id: string, held: Held) => sectionsOf(document, held).find((s) => s.id === id);

const PLAN = "marketing/plans/test-spring.json", CAMPAIGN = "marketing/campaigns/test-bread-week.json", BRAND = "marketing/brand.json", MESSAGE = "marketing/message/test-line.json";
const objectives = [{ id: "test-orders", statement: "Win forty test orders" }];
const plan = { id: "test-spring", period: "Test spring", objectives }, campaign = { id: "test-bread-week", name: "Test bread week", kind: "promotion" };
const brand = { version: "1.0.0", venture: "test-business" }, message = { version: "1.0.0", id: "test-line", kind: "positioning", text: "Test bread, baked the same morning.", cites: [{ record: "strategy/problem" }] };

/** The records as they were before the fields of these sections existed. */
const BARE: Held = { [PLAN]: plan, [CAMPAIGN]: campaign, [BRAND]: brand, [MESSAGE]: message };
const FULL: Held = {
  [PLAN]: { ...plan, status: "draft", owner: "Test Ana", controls: "Test Ana counts the orders every Monday", budget_request: { value: 1200, currency: "EUR" }, channels: [{ channel: "test-market-stall", role: "primary", job: "Bring the first orders" }, { channel: "test-newsletter", role: "test" }] },
  [CAMPAIGN]: { ...campaign, status: "proposed", offer: "A second test loaf at half price", starts: "2026-04-06", ends: "2026-04-12", budget: { value: 300, currency: "EUR" } },
  [BRAND]: { ...brand, associations: [{ id: "fresh", statement: "Baked the same morning", kind: "difference" }, { id: "safe", statement: "Safe to eat", kind: "parity" }] },
  [MESSAGE]: { ...message, positioning: { category: "bakeries", difference: "The only test bakery open before six" } },
};
const TYPES: Readonly<Record<string, string>> = { [PLAN]: "marketing-plan", [CAMPAIGN]: "campaign", [BRAND]: "marketing-brand", [MESSAGE]: "marketing-message" };

const records = readDataModel().records;
for (const [path, value] of [...Object.entries(BARE), ...Object.entries(FULL)]) {
  const schema = records.find((r) => r.id === TYPES[path])?.schema;
  expect(`${path} is a record the schema takes`, schema !== undefined && schema !== null && validateValue(schemaNameOf(schema), value).status === 0);
}

/** Each section: the document, the section, the record it reads, and exactly what it shows of the full records. */
const SHOWS: readonly (readonly [string, string, string, unknown])[] = [
  ["marketing-plan", "channel-roles", PLAN, [["Test spring", "draft", "test-market-stall", "primary", "Bring the first orders"], ["Test spring", "draft", "test-newsletter", "test", null]]],
  ["marketing-plan", "campaign-offers", CAMPAIGN, [["Test bread week", "promotion", "A second test loaf at half price", "2026-04-06", "2026-04-12", 300, "EUR", "proposed"]]],
  ["marketing-plan", "budget-request", PLAN, [["Test spring", "draft", 1200, "EUR"]]],
  ["marketing-plan", "plan-reviews", PLAN, [["Test spring", "draft", "Test Ana", "Test Ana counts the orders every Monday"]]],
  ["brand-guide", "associations", BRAND, ["Baked the same morning", "Safe to eat"]],
  ["messaging-guide", "difference", MESSAGE, ["The only test bakery open before six"]],
];
for (const [document, id, from, shown] of SHOWS) {
  const s = sectionOf(document, id, FULL);
  expect(`${document}: ${id} shows exactly what the record says`, JSON.stringify(s?.value) === JSON.stringify(shown), s?.value);
  expect(`${document}: ${id} names the record it comes from`, s !== undefined && s.sources.length > 0 && s.sources.every((x) => x.path === from), s?.sources);
  const none = sectionOf(document, id, {});
  expect(`${document}: ${id} is left out when the business has no such record`, none !== undefined && none.markdown === "", none?.markdown);
}

/** A record is there and says nothing of it yet: a list in it adds nothing, and a plan or campaign keeps its own row with the rest empty. */
const EMPTY: readonly (readonly [string, string, unknown])[] = [
  ["marketing-plan", "channel-roles", null], ["brand-guide", "associations", null], ["messaging-guide", "difference", null],
  ["marketing-plan", "campaign-offers", [["Test bread week", "promotion", null, null, null, null, null, null]]],
  ["marketing-plan", "budget-request", [["Test spring", null, null, null]]], ["marketing-plan", "plan-reviews", [["Test spring", null, null, null]]],
];
for (const [document, id, shown] of EMPTY) {
  const s = sectionOf(document, id, BARE);
  expect(`${document}: ${id} makes nothing up when its record says nothing of it`, s !== undefined && JSON.stringify(s.value) === JSON.stringify(shown) && (shown !== null || s.markdown === ""), [s?.value, s?.markdown]);
}

const WORDS = { "documents/marketing-plan.md": "<!-- naive:section controls -->\n## How the plan is reviewed\n\nI look at the plan with Test Ben on the first of each month.\n<!-- naive:end -->\n" };
const reviewed = sectionsOf("marketing-plan", { ...FULL, ...WORDS }), own = reviewed.findIndex((s) => s.id === "controls"), held = reviewed.findIndex((s) => s.id === "plan-reviews");
expect("the founder's own words on how the plan is reviewed stay, with what the records say right after them", own >= 0 && held === own + 1 && (reviewed[own]?.markdown.includes("on the first of each month") ?? false) && (reviewed[held]?.markdown.includes("every Monday") ?? false), [own, held, reviewed[own]?.markdown]);

const holeOf = (document: string, id: string): string => { const s = kind(catalog(), document)?.sections.find((x) => x.id === id); return s && "hole" in s && typeof s.hole === "string" ? s.hole : ""; };
expect("the note on the budget by channel says what the plan and finance's budget do hold", /holds only the one sum/.test(holeOf("marketing-plan", "budget")) && /no channel/.test(holeOf("marketing-plan", "budget")), holeOf("marketing-plan", "budget"));
expect("the note on taxes and payment says what a price list does hold", /holds discounts and payment terms/.test(holeOf("price-sheet", "terms")), holeOf("price-sheet", "terms"));

console.log(failed ? `${failed} failed` : "marketing documents read their records: all pass");
process.exitCode = failed ? 1 : 0;
