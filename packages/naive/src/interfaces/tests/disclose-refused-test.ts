// What `naive disclose` does with a document whose section reads every party's records (EE-334, build section-filter),
// on a business folder of Magnanimity with two test partners, each with a referred sale on record. The relationships
// register names every party and is written for the founder and the board alone, so its draft for Test Partner A is
// refused (EE-775) and leaves nothing behind: no disclosure, no bytes. Composed for that partner, past the draft, it is
// refused by name for the section that reads every party. The partner program ties its referrals to the reader, so it is drafted, and each partner is
// sent their own sale alone. A document that reads nothing about a party is drafted for the same reader.
//
// Every party here is a test party and says so in its name.
//   node packages/naive/src/interfaces/tests/disclose-refused-test.ts

import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect } from "effect";
import { runVenture } from "../../core/effect/run.ts";
import { compose } from "../../engine/render-document.ts";
import { draft, sent as deliver } from "../../router/orchestration/disclose.ts";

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
    write(`relationships/partners/test-relationship-${x}.json`, { id: `test-relationship-${x}`, party: `test-partner-${x}`, kind: "partner", status: "active" });
    write(`sales/opportunities/test-referral-${x}.json`, { id: `test-referral-${x}`, title: `Test Client ${X} (a test party), referred by Test Partner ${X}`, source: "partner", referring_partner: `test-relationship-${x}`, pipeline_stage: "qualified", customer: `test-client-${x}` });
    write(`sales/opportunities/test-referral-${x}.visibility.json`, { fields: Object.fromEntries(["title", "source", "pipeline_stage"].map((f) => [f, { visibility: "partner", approved_by: "Test Person Owner" }])) });
  }
  const before = holding("Test Partner B");
  const register = (audience: string) => runVenture(dir, draft(dir, "test-partner-a", "relationships-register", { by: PERSON, audience }).pipe(
    Effect.map((d) => ({ rule: null as string | null, message: d.id })), Effect.catchTag("Refused", (r) => Effect.succeed({ rule: r.rule as string | null, message: r.message }))));
  // The register is written for the founder and the board, so a draft for a party stops at the audience it names.
  const unwritten = await register("partner");
  expect("the relationships register is refused for an audience it is not written for", unwritten?.rule === "audience-not-for-kind", unwritten);
  const marked = await register("board");
  expect("the relationships register marked for the board is refused for Test Partner A", marked?.rule === "disclosure-audience" && !/Test Partner|Test Client/.test(marked.message), marked);
  const tried = await runVenture(dir, compose(dir, "relationships-register", { at: "2026-12-26T10:00:00.000Z", readers: ["Test Partner A (a test party)"], audience: "board",
    sent: { path: "governance/disclosures/test-partner-a-relationships-register-1.json", readers: ["parties/test-partner-a.json"] } }).pipe(
    Effect.map(({ md }) => ({ rule: null as string | null, message: md })), Effect.catchTag("Refused", (r) => Effect.succeed({ rule: r.rule as string | null, message: r.message }))));
  console.log(`refused (${tried?.rule}): ${tried?.message}`);
  expect("the relationships register composed for Test Partner A is refused, by the rule that no section may show another party's records", tried?.rule === "unbound-outside-section", tried);
  expect("the refusal names the section and no party", !!tried?.message.includes("section parties") && !/Test Partner|Test Client/.test(tried.message), tried);
  expect("a refused draft keeps no bytes that name Test Partner B", JSON.stringify(holding("Test Partner B")) === JSON.stringify(before), holding("Test Partner B"));
  expect("a refused draft writes no disclosure", holding("relationships-register").length === 0, holding("relationships-register"));
  for (const [x, own, other] of [["a", "A", "B"], ["b", "B", "A"]] as const) {
    const sent = await runVenture(dir, draft(dir, `test-partner-${x}`, "partner-program", { by: PERSON, audience: "partner" }));
    const bytes = sent?.artifact ? readFileSync(join(dir, sent.artifact), "utf8") : "";
    expect(`the partner program drafted for Test Partner ${own} shows the sale they referred`, bytes.includes(`| Test Client ${own} (a test party), referred by Test Partner ${own} |`), bytes);
    expect(`and nothing of the sale Test Partner ${other} referred`, bytes !== "" && !bytes.includes(`Test Client ${other}`) && !bytes.includes(`Test Partner ${other}`) && !bytes.includes(`test-referral-${other.toLowerCase()}`), bytes);
  }
  // A draft for a party is never marked for the founder (the rule `disclosure-audience`), so the founder's copy, which
  // lists every partner's sales (EE-659), cannot be sent to one of them by naming that audience.
  const beforeClaim = holding("Test Client B");
  const claimed = await runVenture(dir, draft(dir, "test-partner-a", "partner-program", { by: PERSON, audience: "founder" }).pipe(
    Effect.map((d) => ({ rule: null as string | null, message: d.id })), Effect.catchTag("Refused", (r) => Effect.succeed({ rule: r.rule as string | null, message: r.message }))));
  expect("a draft sent to Test Partner A that claims the founder audience is refused", claimed?.rule === "disclosure-audience", claimed);
  expect("and it writes nothing that names the sale Test Partner B referred", JSON.stringify(holding("Test Client B")) === JSON.stringify(beforeClaim), holding("Test Client B"));
  // A run can stop after a disclosure is logged and before it is delivered. One marked for the board by then is not delivered (EE-775).
  const kept = "governance/disclosures/test-partner-a-partner-program-1.json";
  const logged = { ...JSON.parse(readFileSync(join(dir, kept), "utf8")) as Record<string, unknown>, audience: "board", status: "logged", approved_by: PERSON, approved_at: "2026-12-26T10:00:00.000Z", logged_at: "2026-12-26T10:01:00.000Z" };
  write(kept, logged);
  const late = await runVenture(dir, deliver(dir, "test-partner-a-partner-program-1", PERSON).pipe(
    Effect.map((d) => ({ rule: null as string | null, message: d.status as string })), Effect.catchTag("Refused", (r) => Effect.succeed({ rule: r.rule as string | null, message: r.message }))));
  expect("a disclosure logged for the board before the rule is not delivered to Test Partner A", late?.rule === "disclosure-audience", late);
  expect("and its record stays as it was", readFileSync(join(dir, kept), "utf8") === JSON.stringify(logged), readFileSync(join(dir, kept), "utf8"));
  const memo = await runVenture(dir, draft(dir, "test-partner-a", "one-pager", { by: PERSON, audience: "partner" }));
  expect("a document that reads nothing about a party is drafted for the same reader", memo?.party === "test-partner-a", memo);
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `${failed} failed` : "all passed");
process.exitCode = failed ? 1 : 0;
