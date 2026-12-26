// What `naive disclose` does with a document whose section reads every party's records (EE-334, build section-filter),
// on a business folder of Magnanimity with two test partners. The partner program is drafted for Test Partner A while
// both partners have a referred sale on record. The draft is refused by name and leaves nothing behind: no disclosure,
// no bytes. A document that reads nothing about a party is still drafted for the same reader.
//
// Every party here is a test party and says so in its name.
//   node packages/naive/src/interfaces/tests/disclose-refused-test.ts

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { runVenture } from "../../core/effect/run.ts";
import { draft } from "../../router/orchestration/disclose.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 900)}`}`); if (!ok) failed++; };
const ws = mkdtempSync(join(tmpdir(), "disclose-refused-"));
const dir = join(ws, "ventures/magnanimity");
const PERSON = "test-person-owner";
const write = (rel: string, body: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(body)); };
/** Every file of the business whose text holds these words, so nothing a refused draft kept goes unseen. */
const holding = (words: string): string[] => (readdirSync(dir, { recursive: true, withFileTypes: true }))
  .filter((e) => e.isFile() && readFileSync(join(e.parentPath, e.name), "utf8").includes(words)).map((e) => join(e.parentPath, e.name).slice(dir.length + 1)).sort();

try {
  write("venture.json", { id: "magnanimity", name: "Magnanimity", parent: null, phase: "discovery", owner: PERSON, status: "active", layers: {} });
  write("people/people.json", { people: [{ id: PERSON, name: "Test Person Owner" }] });
  for (const x of ["a", "b"]) {
    const X = x.toUpperCase();
    write(`parties/test-partner-${x}.json`, { id: `test-partner-${x}`, kind: "organization", name: `Test Partner ${X} (a test party)` });
    write(`sales/opportunities/test-referral-${x}.json`, { id: `test-referral-${x}`, title: `Test Client ${X} (a test party), referred by Test Partner ${X}`, source: "partner", pipeline_stage: "qualified", customer: `test-client-${x}` });
    write(`sales/opportunities/test-referral-${x}.visibility.json`, { fields: Object.fromEntries(["title", "source", "pipeline_stage"].map((f) => [f, { visibility: "partner", approved_by: "Test Person Owner" }])) });
  }
  const before = holding("Test Client B");
  const tried = await runVenture(dir, draft(dir, "test-partner-a", "partner-program", { by: PERSON, audience: "partner" }).pipe(
    Effect.map((d) => ({ rule: null as string | null, message: d.id })), Effect.catchTag("Refused", (r) => Effect.succeed({ rule: r.rule as string | null, message: r.message }))));
  console.log(`refused (${tried?.rule}): ${tried?.message}`);
  expect("the partner program is refused for Test Partner A, by the rule that no section may show another party's records", tried?.rule === "unbound-outside-section", tried);
  expect("the refusal names the section and no party", !!tried?.message.includes("referrals") && !/Test Partner|Test Client/.test(tried.message), tried);
  expect("a refused draft keeps no bytes that name Test Partner B's sale", JSON.stringify(holding("Test Client B")) === JSON.stringify(before), holding("Test Client B"));
  expect("a refused draft writes no disclosure", holding("partner-program").length === 0, holding("partner-program"));
  const memo = await runVenture(dir, draft(dir, "test-partner-a", "one-pager", { by: PERSON, audience: "partner" }));
  expect("a document that reads nothing about a party is drafted for the same reader", memo?.party === "test-partner-a", memo);
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
