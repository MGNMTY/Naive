// The risk register and the compliance calendar show what the records of Risk and Compliance hold, and nobody types
// a second copy of it: the limits of the risk policy, what each figure rests on, the plan for a risk with its date and
// cost, where a duty applies and what is changing in its rule. Every value below is made up for the test.
//   node packages/naive/src/functions/risk-and-compliance/documents-read-the-fields-test.ts
import { Effect } from "effect";
import { runMain } from "../../core/effect/run.ts";
import { catalog, renderMarkdown } from "../../engine/documents.ts";
import { checkDocumentFetching } from "../../checks/check-document-fetching.ts";

let fail = 0, n = 0;
const ok = (what: string, cond: boolean, saw?: unknown) => {
  n++;
  if (!cond) fail++;
  console.log(`${cond ? "ok" : "not ok"} ${n} - ${what}`);
  if (!cond && saw !== undefined) console.log(`  saw: ${JSON.stringify(saw).slice(0, 1500)}`);
};

const risk = {
  id: "late-parts", title: "Parts arrive late", cause: "One supplier", consequence: "Orders wait", category: "operational", owner: "ana-ruiz",
  likelihood: { low: 0.11, high: 0.37, basis: "four late orders last year", by: "lee-park" },
  impact: { low: 4100, high: 9300, currency: "USD", estimate: { basis: "two weeks of sales", by: "kim-ode" } },
  treatment: "reduce", treatment_plan: "Sign a second supplier", status: "open", review_date: "2027-03-02",
  functions: ["supply-chain"], emerging: true, onset: "within a week", safety: "a driver may rush",
  treatment_due: "2027-02-14", treatment_cost: { value: 1250, currency: "EUR" },
  after_treatment: { likelihood: { low: 0.02, high: 0.08 }, impact: { low: 510, high: 1730, currency: "USD" } },
};
const sourced = { ...risk, id: "leak", title: "A pipe leaks", impact: { low: 1, high: 2, currency: "USD", source: "finance/spend/plumber" } };
const policy = {
  id: "risk", title: "Risk policy", topic: "risk", purpose: "Say how much we carry", scope: "Everyone", owner: "ana-ruiz", rules: [], status: "approved",
  effective_from: "2027-01-01", review_date: "2028-01-01",
  limits: [{ id: "one", name: "The most one risk may cost", amount: { value: 20500, currency: "GBP" } }, { id: "late", name: "Late orders", text: "no more than three a month" }],
};
const duty = {
  id: "annual-report", title: "Annual report", kind: "report", authority: "Secretary of State", basis: "State corporation law", recurrence: "annual",
  due_date: "2027-03-01", prep_days: 14, owner: "ana-ruiz", status: "upcoming", jurisdiction: "US-DE",
  changes: [{ id: "fee", what: "The fee goes up", source: "a state register", proposed_on: "2026-10-04", final_on: "2026-11-05", effective_on: "2027-01-06", withdrawn_on: "2026-12-07" }],
};
type Held = { path: string; body: unknown };
const RECORDS: Record<string, readonly Held[]> = {
  "legal/risks/*.json": [{ path: "legal/risks/late-parts.json", body: risk }, { path: "legal/risks/leak.json", body: sourced }],
  "legal/policies/*.json": [{ path: "legal/policies/risk.json", body: policy }],
  "legal/obligations/*.json": [{ path: "legal/obligations/annual-report.json", body: duty }],
};
const drawn = (kind: string, records = RECORDS) => renderMarkdown(catalog(), kind, (from) => [...(records[from] ?? [])], { at: "2027-01-02T00:00:00Z" });
/** The rows of one section, each as its cells by the column's title, footnote marks left out. */
const rows = (md: string, title: string): Record<string, string>[] => {
  const body = md.split(/^## /m).find((s) => s.startsWith(`${title}\n`)) ?? "";
  const cells = body.split("\n").filter((l) => l.startsWith("|")).map((l) => l.split("|").slice(1, -1).map((c) => c.replace(/\[\^\d+\]/g, "").trim()));
  const [head, , ...rest] = cells;
  return rest.map((r) => Object.fromEntries((head ?? []).map((h, i) => [h, r[i] ?? ""])));
};
const has = (row: Record<string, string> | undefined, want: Record<string, string>) => row !== undefined && Object.entries(want).every(([k, v]) => row[k] === v);

await runMain(Effect.gen(function* () {
  const register = drawn("risk-register");
  const titles = [...register.matchAll(/^## (.*)$/gm)].map((m) => m[1] ?? "");
  const every = titles.flatMap((title) => rows(register, title));
  ok("the register shows the functions a risk touches and that it is not yet understood", every.some((r) => has(r, { "Functions it touches": "supply-chain" }) && !["", undefined].includes(r["Not yet understood"])), titles);
  ok("it shows how fast a risk strikes and how it could hurt someone", every.some((r) => has(r, { "How fast it strikes": "within a week", "How it could hurt someone": "a driver may rush" })), every);
  ok("it shows the plan with its day, its cost and that cost's own currency", every.some((r) => has(r, { Plan: "Sign a second supplier", "Done by": "2027-02-14", Cost: "1250", Currency: "EUR" })), every);
  ok("it shows what the plan should bring the risk down to", every.some((r) => has(r, { "Likelihood low, once done": "0.02", "Likelihood high, once done": "0.08", "Impact low, once done": "510", "Impact high, once done": "1730" })), every);
  const grounds = rows(register, "What each figure rests on");
  ok("it shows what an estimated figure rests on and who judged it", has(grounds.find((r) => r.Risk === "Parts arrive late"), { "What the likelihood rests on": "four late orders last year", "Who judged it": "lee-park", "What an estimated impact rests on": "two weeks of sales", "Who estimated it": "kim-ode" }), grounds);
  ok("it shows the record a sourced figure comes from", has(grounds.find((r) => r.Risk === "A pipe leaks"), { "Where the impact comes from": "finance/spend/plumber" }), grounds);
  const limits = rows(register, "Risk appetite: the limits the business has set");
  ok("its appetite is the policy's own limits, one row each, in money or in words", limits.length === 2
    && has(limits[0], { Limit: "The most one risk may cost", "Most the business will carry": "20,500", Currency: "GBP", Policy: "Risk policy", Status: "approved" })
    && has(limits[1], { Limit: "Late orders", "In words": "no more than three a month" }), limits);
  const appetite = catalog().kinds.find((k) => k.id === "risk-register")?.sections.find((s) => s.id === "appetite");
  ok("nobody types the appetite into the document", appetite !== undefined && appetite.write === undefined && appetite.hole === undefined, appetite);

  const calendar = drawn("compliance-calendar");
  const duties = [...calendar.matchAll(/^## (.*)$/gm)].flatMap((m) => rows(calendar, m[1] ?? ""));
  ok("the calendar shows where a duty applies", duties.some((r) => r["Where it applies"] === "US-DE"), duties);
  const changes = rows(calendar, "Changes to the rules");
  ok("it shows a change in a rule under its duty, with each of its days and where it was read", changes.length === 1
    && has(changes[0], { Obligation: "Annual report", "What changes": "The fee goes up", Proposed: "2026-10-04", Final: "2026-11-05", "Takes effect": "2027-01-06", Withdrawn: "2026-12-07", "Read in": "a state register" }), changes);
  const { changes: _none, ...quiet } = duty;
  const still = drawn("compliance-calendar", { ...RECORDS, "legal/obligations/*.json": [{ path: "legal/obligations/annual-report.json", body: quiet }] });
  ok("a duty whose rule is not changing leaves the calendar without an empty row", rows(still, "Changes to the rules").length === 0, rows(still, "Changes to the rules"));

  const { findings } = yield* checkDocumentFetching();
  const ours = findings.filter((f) => ["risk-register", "compliance-calendar"].includes(f.document));
  ok("every field the two documents take is one the record's schema defines", ours.length === 0, ours);
}));
console.log(`${n - fail} of ${n} pass`);
process.exit(fail ? 1 : 0);
