// The questions a founder asks in each phase, against the prerequisites lock (EE-217), in three states of one
// business: nothing recorded, the strategy written but not settled, and the strategy settled. Each question names the
// record that answers it. "waits" is a record the lock refuses until its ground is there, and the refusal names what
// is missing. A question that is open from the start says why, so an open one is a choice and not an oversight.
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runSync } from "../core/effect/run.ts";
import { resolve } from "../records/routes/routes.ts";
import { blockedWrite, gatherFacts, judge, requirementsIn } from "./prerequisites.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = "") => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failed++; };

type Row = { readonly ask: string; readonly route: string; readonly table: string; readonly answer: readonly [Seen, Seen, Seen]; readonly open?: string };
type Seen = "open" | "waits";
const waitsForStrategy = ["waits", "waits", "open"] as const;
const waitsForMore = ["waits", "waits", "waits"] as const;
const always = ["open", "open", "open"] as const;

const QUESTIONS: readonly Row[] = [
  // Discovery
  { ask: "What problem are we solving?", route: "strategy/problem", table: "strategy/problem", answer: always, open: "the first strategy process writes it" },
  { ask: "Who is our customer?", route: "strategy/icp/x", table: "strategy/icp/[id]", answer: always, open: "the first strategy process writes it" },
  { ask: "Who are our competitors?", route: "purpose/competitor/x", table: "purpose/competitor/[id]", answer: always, open: "the first strategy process writes it; its own activity waits for the problem and the customer" },
  { ask: "What are we trying to prove?", route: "strategy/pre-registration/x", table: "strategy/pre-registration/[id]", answer: always, open: "it is the ground the rest stands on" },
  { ask: "What did customers tell us?", route: "validation/interviews/x", table: "validation/interviews/[id]", answer: waitsForStrategy },
  // Validation
  { ask: "What is our solution?", route: "validation/solution", table: "validation/solution", answer: waitsForStrategy },
  { ask: "What should we charge?", route: "validation/pricing", table: "validation/pricing", answer: waitsForStrategy },
  { ask: "What is our product?", route: "product/x", table: "product/[id]", answer: waitsForStrategy },
  { ask: "What do users say?", route: "validation/feedback/x", table: "validation/feedback/[id]", answer: waitsForStrategy },
  { ask: "Do we have product-market fit?", route: "validation/product-market-fit", table: "validation/product-market-fit", answer: waitsForStrategy },
  // Beachhead, scale and platform
  { ask: "Which segment do we win first?", route: "validation/go-to-market", table: "validation/go-to-market", answer: waitsForMore },
  { ask: "Which deals are open?", route: "sales/opportunities/x", table: "sales/opportunities/[id]", answer: waitsForMore },
  { ask: "Do we make money on each account?", route: "purpose/money/summary", table: "purpose/money/summary", answer: always, open: "money is recorded from the first day" },
  { ask: "Can we afford to grow?", route: "finance/budget/x", table: "finance/budget/[id]", answer: always, open: "a budget is kept from the first day" },
  { ask: "Who do we need to hire?", route: "people/team-plan", table: "people/team-plan", answer: always, open: "a person writes the team plan, and agents are deployed from it" },
  { ask: "What are our biggest risks?", route: "legal/risks/x", table: "legal/risks/[id]", answer: always, open: "risks matter from the first day" },
];

const ws = mkdtempSync(join(tmpdir(), "phase-questions-"));
const business = (name: string, records: readonly string[], settled: boolean): string => {
  const dir = join(ws, name);
  const write = (file: string, value: unknown) => { mkdirSync(dirname(join(dir, file)), { recursive: true }); writeFileSync(join(dir, file), JSON.stringify(value) + "\n"); };
  // A typed venture: one with no type is the maker start, which loosens products 2.1.1 (EE-270).
  write("venture.json", { id: name, name, type: "services", phase: "validation", departments: ["strategy", "products", "marketing-and-sales", "customer-service", "service-delivery", "finance", "human-capital", "risk-and-compliance"] });
  for (const route of records) {
    const r = resolve(route).r;
    if (r?.kind !== "record") throw new Error(`${route} is no record route`);
    write(r.files[0].replace("*", "x"), { id: "x", status: route === "strategy/pre-registration" ? "registered" : undefined });
  }
  if (settled) write("operations/meetings/m.json", { id: "m", workflow: "strategy/1.1.1", status: "closed", outcome: { reached: "yes" } });
  return dir;
};
const written = ["strategy/problem", "strategy/icp", "strategy/goals"];
const settledRecords = [...written, "strategy/pre-registration"];
const states = [
  ["with nothing recorded", business("empty", [], false)],
  ["with the strategy written but not settled", business("written", written, false)],
  ["with the strategy settled", business("settled", settledRecords, true)],
] as const;

try {
  for (const q of QUESTIONS) states.forEach(([state, dir], i) => {
    const lock = blockedWrite(dir, q);
    const ok = q.answer[i] === "open" ? lock === null : lock !== null && lock.missing.length > 0 && lock.missing.every((m) => m.why.length > 0);
    expect(`"${q.ask}" ${state}: ${q.answer[i]}`, ok, lock?.missing.map((m) => m.ref) ?? "not locked");
  });
  expect("every question that is always open says why", QUESTIONS.every((q) => q.answer !== always || !!q.open));

  // A finished experiment is a status and not a record, so the checkpoint answers it: a verdict must be there.
  const judged = requirementsIn({ records: ["strategy/pre-registration#judged"] });
  for (const [state, dir] of states) expect(`"Did our experiment work?" ${state}: no verdict yet`, !judge(judged, runSync(gatherFacts(dir, judged))).met);

  // Without strategy, the refusal names the strategy.
  const fit = blockedWrite(states[0][1], { route: "validation/product-market-fit" });
  expect("product-market fit without strategy names the test plan and the strategy meeting", ["strategy/pre-registration", "strategy/1.1.1"].every((ref) => fit?.missing.some((m) => m.ref === ref)), fit);
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failing` : "\nphase questions: all pass");
process.exitCode = failed ? 1 : 0;
