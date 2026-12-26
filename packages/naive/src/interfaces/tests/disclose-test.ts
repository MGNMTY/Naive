#!/usr/bin/env node
// naive disclose end to end (EE-334), on a copy of the coaching example: a disclosure is drafted with its bytes in
// the blob store, only a person approves it (an agent is refused by the command and at the door), nothing is
// delivered before it is logged, a log is refused when the records moved after approval, and a disclosure is
// delivered once. known is the latest delivered disclosure per document kind for a party, and changed lists the
// sections that differ between the bytes sent and the kind rendered now. The snapshot is rendered for the party's
// audience, so a field above its clearance is withheld, and a kind written for the business's own people first is
// drafted only when --audience says who the party is.
//
//   node packages/naive/src/interfaces/tests/disclose-test.ts

import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import type { NaiveError } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { runVenture } from "../../core/effect/run.ts";
import { approve, changed, draft, known, sectionChanges, sent, withdraw } from "../../router/orchestration/disclose.ts";
import { call } from "../../router/router.ts";
import type { Disclosure } from "../../records/types/records.d.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 500)}`}`); if (!ok) failed++; };
const ws = mkdtempSync(join(tmpdir(), "disclose-"));
const dir = join(ws, "ventures/steadfast");
const PERSON = "p-maya";

/** One command, as a success or the refusal's rule and message. */
async function run<A>(effect: Effect.Effect<A, NaiveError, VentureServices>): Promise<{ ok: true; value: A } | { ok: false; rule: string; message: string }> {
  const r = await runVenture(dir, Effect.result(effect));
  if (!r) return { ok: false, rule: "died", message: "the run died" };
  if (r._tag === "Success") return { ok: true, value: r.success };
  const e = r.failure;
  return { ok: false, rule: e._tag === "Refused" ? e.rule : e._tag, message: e.message };
}
const ruleOf = (r: { ok: true } | { ok: false; rule: string }): string | null => ("rule" in r ? r.rule : null);
const stored = (id: string): Disclosure => JSON.parse(readFileSync(join(dir, `governance/disclosures/${id}.json`), "utf8"));
const write = (route: string, input: unknown, person = true) =>
  call({ venture: "steadfast", workspace: dir, route, action: "write", input, ...(person ? { actor: "person" as const, provenance: { agent: { id: PERSON } } } : {}) });
/** A person sets who may read the problem's two fields: an investor is cleared to partner (audiences.json). */
const problemLevels = (cost: "partner" | "confidential"): void => {
  const approved = { approved_by: PERSON, approved_at: "2026-12-14T10:00:00Z" };
  writeFileSync(join(dir, "strategy/problem.visibility.json"), JSON.stringify({ fields: { statement: { visibility: "partner", ...approved }, cost: { visibility: cost, ...(cost === "confidential" ? { level: "C3" } : {}), ...approved } } }));
};
const bytesOf = (d: { artifact: string }): string => readFileSync(join(dir, d.artifact), "utf8");
const asAgent = async <A>(f: () => Promise<A>): Promise<A> => { process.env.MENTURA_ACTOR = "agent"; try { return await f(); } finally { delete process.env.MENTURA_ACTOR; } };

try {
  cpSync(new URL("../../records/examples/coaching", import.meta.url).pathname, ws, { recursive: true });
  const party = await write("parties/northwind-capital", { id: "northwind-capital", kind: "organization", name: "Northwind Capital" });
  expect("the investor party is written through the router", party.ok, party);

  problemLevels("partner");
  // Draft: the reading copy, written for the party, in the blob store.
  const d1 = await run(draft(dir, "northwind-capital", "one-pager", { by: PERSON }));
  expect("a draft is written", d1.ok && stored("northwind-capital-one-pager-1").status === "drafted", d1);
  const rec1 = stored("northwind-capital-one-pager-1");
  const bytes = existsSync(join(dir, rec1.artifact)) ? readFileSync(join(dir, rec1.artifact), "utf8") : "";
  expect("its bytes are the one-pager written for the party, kept in the blob store under their sha256", bytes.startsWith("# One-pager") && bytes.includes("Northwind Capital") && rec1.artifact.endsWith(rec1.sha256), rec1);
  expect("its audience is the kind's first audience by default", rec1.audience === "investor", rec1);
  expect("a draft for a party the business does not name is refused", !(await run(draft(dir, "nobody", "one-pager"))).ok);

  // Approve: a person only.
  const byAgent = await asAgent(() => run(approve(dir, rec1.id, PERSON)));
  expect("an agent's approve is refused by the command", ruleOf(byAgent) === "person-originates", byAgent);
  const door = await write(`governance/disclosures/${rec1.id}`, { ...rec1, status: "approved", approved_by: "strategy-agent", approved_at: "2026-12-14T10:00:00.000Z" }, false);
  expect("an agent's approve is refused at the door", !door.ok && /only a person approves/.test(String(door.error)) && stored(rec1.id).status === "drafted", door);
  expect("approve by someone who is not one of the business's people is refused", !(await run(approve(dir, rec1.id, "someone"))).ok);
  const early = await run(sent(dir, rec1.id, PERSON));
  expect("a drafted disclosure is not sent", ruleOf(early) === "disclosure-unapproved", early);
  const ok1 = await run(approve(dir, rec1.id, PERSON));
  expect("a person approves it", ok1.ok && stored(rec1.id).status === "approved" && stored(rec1.id).approved_by === PERSON, ok1);

  // Deliver before log is impossible: the table has no row from approved to delivered, for a person too.
  const skip = await write(`governance/disclosures/${rec1.id}`, { ...stored(rec1.id), status: "delivered", logged_at: "2026-12-14T10:00:00.000Z", delivered_at: "2026-12-14T10:00:00.000Z", delivered_by: PERSON });
  expect("a write from approved straight to delivered is refused at the door", !skip.ok && stored(rec1.id).status === "approved", skip);

  const s1 = await run(sent(dir, rec1.id, PERSON));
  const after = stored(rec1.id);
  expect("sent logs it, then delivers it", s1.ok && after.status === "delivered" && !!after.logged_at && !!after.delivered_at && after.logged_at <= after.delivered_at && after.delivered_by === PERSON, after);
  const twice = await run(sent(dir, rec1.id, PERSON));
  expect("a second delivery is refused", ruleOf(twice) === "disclosure-delivered", twice);

  const same = await run(changed(dir, rec1.id));
  expect("changed on unchanged records says it renders to the bytes sent", same.ok && same.value.same && same.value.sections.length === 0, same);
  const k1 = await run(known(dir, "northwind-capital"));
  expect("known holds the one-pager delivered", k1.ok && k1.value.map((d) => d.id).join() === rec1.id, k1);

  // The records move after approval: the log is refused, and a person approves new bytes.
  const d2 = await run(draft(dir, "northwind-capital", "one-pager", { by: PERSON }));
  const id2 = d2.ok ? d2.value.id : "";
  expect("a second draft of the same kind takes the next id", id2 === "northwind-capital-one-pager-2", d2);
  await run(approve(dir, id2, PERSON));
  const problem = JSON.parse(readFileSync(join(dir, "strategy/problem.json"), "utf8")) as Record<string, unknown>;
  const moved = await write("strategy/problem", { ...problem, statement: "Every program I try wants more time than my week has, so I stop after two weeks" });
  expect("a record the one-pager reads is changed", moved.ok, moved);
  const mismatch = await run(sent(dir, id2, PERSON));
  expect("a sha256 mismatch is refused, and nothing is logged", ruleOf(mismatch) === "disclosure-bytes-changed" && stored(id2).status === "approved" && !stored(id2).logged_at, mismatch);

  const diff = await run(changed(dir, rec1.id));
  expect("changed names the section that differs from what was sent", diff.ok && !diff.value.same && diff.value.sections.map((s) => `${s.change} ${s.section}`).join() === "changed The problem", diff);
  expect("changed is refused for a disclosure that was not sent", !(await run(changed(dir, id2))).ok);

  const w = await run(withdraw(dir, id2, PERSON));
  expect("a person withdraws the stale approval", w.ok && stored(id2).status === "withdrawn", w);
  const gone = await run(sent(dir, id2, PERSON));
  expect("a withdrawn disclosure is not sent", ruleOf(gone) === "disclosure-withdrawn", gone);

  const d3 = await run(draft(dir, "northwind-capital", "one-pager", { by: PERSON }));
  const id3 = d3.ok ? d3.value.id : "";
  await run(approve(dir, id3, PERSON));
  const s3 = await run(sent(dir, id3, PERSON));
  expect("new bytes a person approved are sent", s3.ok && stored(id3).status === "delivered", s3);
  const k3 = await run(known(dir, "northwind-capital"));
  expect("known holds only the latest delivered one-pager", k3.ok && k3.value.map((d) => d.id).join() === id3, k3);
  const k0 = await run(known(dir, "nobody"));
  expect("known for a party the business does not name is refused", !k0.ok);

  // Nothing withheld leaks (Disclosure.tla, NothingWithheldLeaks): a person marks the cost confidential.
  const words = JSON.parse(readFileSync(join(dir, "strategy/problem.json"), "utf8")) as { statement: string; cost: string };
  const open = await run(draft(dir, "northwind-capital", "one-pager", { by: PERSON, audience: "investor" }));
  await run(approve(dir, open.ok ? open.value.id : "", PERSON));
  problemLevels("confidential");
  const raised = await run(sent(dir, open.ok ? open.value.id : "", PERSON));
  expect("a field made confidential after approval stops the approved bytes that print it", open.ok && bytesOf(open.value).includes(words.cost) && ruleOf(raised) === "disclosure-bytes-changed" && !stored(open.value.id).logged_at, raised);
  for (const [name, o] of [["named with --audience", { by: PERSON, audience: "investor" }], ["the kind's first audience", { by: PERSON }]] as const) {
    const made = await run(draft(dir, "northwind-capital", "one-pager", o));
    const seen = made.ok ? bytesOf(made.value) : "";
    expect(`NothingWithheldLeaks: the field an investor is cleared for is in the bytes (${name})`, seen.includes(words.statement), made);
    expect(`NothingWithheldLeaks: the confidential field is withheld from the investor's bytes (${name})`, made.ok && !seen.includes(words.cost), seen);
    expect(`NothingWithheldLeaks: a field nobody cleared reads as internal and is withheld (${name})`, /## The business\n\n_Withheld for Investor\._/.test(seen), seen);
  }
  // A business plan is written for the founder first, who is cleared to read what an outside party is not.
  const guessed = await run(draft(dir, "northwind-capital", "business-plan", { by: PERSON }));
  expect("a kind written for the business's own people first is not drafted for a party until --audience says who it is", ruleOf(guessed) === "disclosure-audience" && !existsSync(join(dir, "governance/disclosures/northwind-capital-business-plan-1.json")), guessed);
  const said = await run(draft(dir, "northwind-capital", "business-plan", { by: PERSON, audience: "investor" }));
  expect("and it is drafted for the investor once --audience says so", said.ok && said.value.audience === "investor" && bytesOf(said.value).includes("Withheld for Investor"), said);
  const wrong = await run(draft(dir, "northwind-capital", "one-pager", { by: PERSON, audience: "customer" }));
  expect("an audience the kind is not written for is refused", ruleOf(wrong) === "audience-not-for-kind", wrong);

  // The section diff on its own.
  const was = "# T\n\n## A\none\n\n## B\ntwo\n";
  expect("sectionChanges names a changed, an added and a removed section",
    JSON.stringify(sectionChanges(was, "# T\n\n## A\nuno\n\n## C\nthree\n")) === JSON.stringify([{ section: "A", change: "changed" }, { section: "C", change: "added" }, { section: "B", change: "removed" }]));
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
