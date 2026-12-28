// The report on a site's words says why the person chose to skip approving them (EE-216, copy.ts approvalOf), and an
// approval keeps an agent's reasons on the decision beside the person's (EE-031). Only a reason the provenance log says
// the person gave is shown as theirs.
//
//   node packages/naive/src/functions/marketing-and-sales/marketing/copy-reason-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { runSync } from "../../../core/effect/run.ts";
import { approve, propose } from "../../../engine/decisions.ts";
import { ONE_SHOT, ONE_SHOT_ANSWER, oneShot, report } from "./copy.ts";
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL", "MENTURA_PERSON"]) Reflect.deleteProperty(process.env, v);

const AGENTS = "Nobody reads the text on a first page", HERS = "The page has to go up today";
const business = (reasons: { claim: string; kind: "for" | "against" }[] = [{ claim: AGENTS, kind: "for" }]) => {
  const dir = mkdtempSync(join(tmpdir(), "copy-reason-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: "acme", name: "Acme", parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { venture: "acme", mode: "solo", people: [{ id: "maya", name: "Maya", role: "founder" }] });
  const asked = propose(dir, { id: ONE_SHOT, question: "Approve the site's text element by element, or build the pages in one pass?", class: "public-commitment", options: ["per-element", ONE_SHOT_ANSWER], reasons }, { agentId: "marketing-and-sales-agent", via: "cli" });
  assert.equal(asked.ok, true, asked.error);
  return { dir, said: () => runSync(report(dir)).approval };
};

test("an agent's reason for skipping approval is not shown as Maya's when she gives none", () => {
  const b = business();
  assert.equal(runSync(oneShot(b.dir, { by: "Maya" })).ok, true);
  const said = b.said();
  assert.deepEqual([said.mode, said.chosen_by, said.why], ["one-shot", "Maya", undefined]);
});
test("Maya's own reason is shown, not the agent's that stands before it on the decision", () => {
  const b = business();
  assert.equal(runSync(oneShot(b.dir, { by: "Maya", why: HERS })).ok, true);
  assert.equal(b.said().why, HERS);
});
test("the answer to choosing says the same as the report", () => {
  const b = business();
  assert.equal(runSync(oneShot(b.dir, { by: "Maya" })).approval?.why, undefined);
});
test("a reason Maya gives against her own choice is not shown as why she made it", () => {
  const b = business([]);
  assert.equal(approve(b.dir, ONE_SHOT, { by: "Maya", answer: ONE_SHOT_ANSWER, reasons: [{ claim: "It may read badly", kind: "against" }, { claim: HERS, kind: "for" }] }).ok, true);
  assert.equal(b.said().why, HERS);
});
test("a reason Maya says in the agent's own words is hers", () => {
  const b = business();
  assert.equal(runSync(oneShot(b.dir, { by: "Maya", why: AGENTS })).ok, true);
  assert.equal(b.said().why, AGENTS);
});
