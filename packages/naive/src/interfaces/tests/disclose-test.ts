#!/usr/bin/env node
// naive disclose end to end (EE-334), on a copy of the coaching example: a disclosure is drafted with its bytes in
// the blob store, only a person approves it (an agent is refused by the command and at the door), nothing is
// delivered before it is logged, a log is refused when the records moved after approval, and a disclosure is
// delivered once. known is the latest delivered disclosure per document kind for a party, and changed lists the
// sections that differ between the bytes sent and the kind rendered now. The snapshot is rendered for the party's
// audience, so a field above its clearance is withheld, and a kind written for the business's own people first is
// drafted only when --audience says who the party is. A test whose title starts with a rule of
// Disclosure.tla holds the code to that rule, a send whose process is killed halfway included.
//
//   node packages/naive/src/interfaces/tests/disclose-test.ts

import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Effect } from "effect";
import { blobRel } from "../../core/blobs.ts";
import type { NaiveError } from "../../core/effect/errors.ts";
import type { VentureServices } from "../../core/effect/runtime.ts";
import { runVenture } from "../../core/effect/run.ts";
import { approve, changed, draft, known, sectionChanges, sent, withdraw } from "../../router/orchestration/disclose.ts";
import { batch } from "../../router/context.ts";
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
const acting = async <A>(name: string, value: string, f: () => Promise<A>): Promise<A> => { process.env[name] = value; try { return await f(); } finally { Reflect.deleteProperty(process.env, name); } };
const asAgent = <A>(f: () => Promise<A>): Promise<A> => acting("MENTURA_ACTOR", "agent", f);

const routeOf = (id: string): string => `governance/disclosures/${id}`;
const drafted = async (): Promise<Disclosure> => {
  const d = await run(draft(dir, "northwind-capital", "one-pager", { by: PERSON }));
  if (!("value" in d)) throw new Error(`the draft was refused: ${d.message}`);
  return stored(d.value.id);
};
const approved = async (): Promise<Disclosure> => {
  const { id } = await drafted();
  await run(approve(dir, id, PERSON));
  return stored(id);
};
/** Every status a disclosure's record was written with, in order, from the lines of the timeline and the bytes each names. */
const history = (id: string): string[] => readFileSync(join(dir, "provenance.jsonl"), "utf8").trim().split("\n")
  .map((line) => JSON.parse(line) as { entity: string; sha256: string })
  .filter((line) => line.entity === `${routeOf(id)}.json`)
  .map((line) => (JSON.parse(readFileSync(join(dir, blobRel(line.sha256)), "utf8")) as Disclosure).status);
/** `disclose sent` in its own process, killed by the system at the moment it would write the record with this status. */
const killedWriting = (status: Disclosure["status"], id: string): string | null => {
  const preload = `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module";
    const write = fs.writeFileSync, has = (data, text) => String(data).includes(text);
    fs.writeFileSync = (file, data, ...rest) => has(data, '"id": "${id}"') && has(data, '"status": "${status}"') ? process.kill(process.pid, "SIGKILL") : write(file, data, ...rest);
    syncBuiltinESMExports();`;
  return spawnSync(process.execPath, [`--import=data:text/javascript,${encodeURIComponent(preload)}`, new URL("../../router/orchestration/disclose.ts", import.meta.url).pathname, dir, "sent", id, "--by", PERSON], { encoding: "utf8" }).signal;
};
const naive = (args: string[], env: Record<string, string> = {}): number | null =>
  spawnSync(process.execPath, [new URL("../cli/naive.ts", import.meta.url).pathname, ...args], { cwd: dir, encoding: "utf8", env: { ...process.env, ...env } }).status;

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

  // The rules below change one field, so a person opens it to partners again.
  problemLevels("partner");

  // OnlyPersonApproves: an agent is refused by the command and at the door, whatever it says about itself.
  const wanted = await drafted();
  const claims: Disclosure = { ...wanted, status: "approved", approved_by: PERSON, approved_at: "2026-12-14T10:00:00.000Z" };
  for (const [name, value] of [["MENTURA_ACTOR", "agent"], ["MENTURA_ACTOR_ID", "strategy-agent"], ["MENTURA_MODEL", "a-model"]] as const) {
    const no = await acting(name, value, () => run(approve(dir, wanted.id, PERSON)));
    expect(`OnlyPersonApproves: the command refuses an agent that ${name} names, though it passes a person's name`, ruleOf(no) === "person-originates" && stored(wanted.id).status === "drafted", no);
  }
  const unnamed = await run(approve(dir, wanted.id));
  expect("OnlyPersonApproves: the command refuses an approval that names nobody", ruleOf(unnamed) === "disclose-by" && stored(wanted.id).status === "drafted", unnamed);
  type Answer = { ok: boolean; error?: string; result?: { draft?: boolean } };
  // These agents name no role, so what refuses them is the rule about approving and not the reach of a role.
  const byAgentWith = (id: string, input: unknown, over: { via?: string } = {}): Promise<Answer> =>
    call({ venture: "steadfast", workspace: dir, route: routeOf(id), action: "write", actor: "agent", input, ...over }) as Promise<Answer>;
  const listed = { route: routeOf(wanted.id), action: "write", actor: "agent", input: claims };
  const inBatch = await batch({ venture: "steadfast", workspace: dir, via: "cli", calls: [listed] }) as { result: Answer[] };
  const doors: [string, Answer | undefined][] = [
    ["an agent", await byAgentWith(wanted.id, claims)],
    ["an agent whose call says it is a program's", await byAgentWith(wanted.id, claims, { via: "program" })],
    ["an agent in a batch", inBatch.result[0]],
  ];
  for (const [who, no] of doors) {
    expect(`OnlyPersonApproves: the door refuses ${who}, though the record says a person approved it`,
      no?.ok === false && /only a person approves/.test(no.error ?? "") && stored(wanted.id).status === "drafted" && stored(wanted.id).approved_by === undefined, no);
  }
  const posing = await call({ venture: "steadfast", workspace: dir, route: routeOf(wanted.id), action: "write", actor: "person", provenance: { agent: { id: "strategy-agent" } }, input: claims });
  expect("OnlyPersonApproves: the door refuses an agent that makes the call as a person", !posing.ok && stored(wanted.id).status === "drafted", posing);
  const born = await byAgentWith("born-approved", { ...claims, id: "born-approved" });
  expect("OnlyPersonApproves: an agent cannot write a new disclosure that starts approved", !born.ok && /only a person approves/.test(born.error ?? "") && !existsSync(join(dir, `${routeOf("born-approved")}.json`)), born);
  const approveIt = ["disclose", "approve", wanted.id, "--by", PERSON];
  const [agentExit, statusAfterAgent] = [naive(approveIt, { MENTURA_ACTOR: "agent" }), stored(wanted.id).status];
  expect("OnlyPersonApproves: naive disclose approve fails for an agent, and approves for the person", agentExit === 1 && statusAfterAgent === "drafted"
    && naive(approveIt) === 0 && stored(wanted.id).status === "approved" && stored(wanted.id).approved_by === PERSON, { agentExit, statusAfterAgent, now: stored(wanted.id) });
  const second = await run(approve(dir, wanted.id, "p-daniel"));
  expect("OnlyPersonApproves: a second person's approve is refused, so the first person's name stays", ruleOf(second) === "no-row" && stored(wanted.id).approved_by === PERSON, second);
  const race = await drafted();
  await Promise.all([run(approve(dir, race.id, PERSON)), byAgentWith(race.id, { ...race, status: "approved", approved_by: "strategy-agent", approved_at: "2026-12-14T10:00:00.000Z" })]);
  expect("OnlyPersonApproves: a person and an agent approve at once, and the approval is the person's", stored(race.id).status === "approved" && stored(race.id).approved_by === PERSON && history(race.id).join() === "drafted,approved", stored(race.id));

  // NeverUnlogged: the log is written first, and a send that stops between the two is finished, not started over.
  const whole = await approved();
  await run(sent(dir, whole.id, PERSON));
  expect("NeverUnlogged: a send writes the log, then the delivery", history(whole.id).join() === "drafted,approved,logged,delivered", history(whole.id));
  const jump = await approved();
  const jumped: Disclosure = { ...jump, status: "delivered", logged_at: "2026-12-14T10:00:00.000Z", delivered_at: "2026-12-14T10:00:00.000Z", delivered_by: PERSON };
  const skipped = await write(routeOf(jump.id), jumped);
  expect("NeverUnlogged: the door refuses a person who marks an approved disclosure delivered without the log", !skipped.ok && stored(jump.id).status === "approved", skipped);
  const beforeLog = killedWriting("logged", jump.id);
  expect("NeverUnlogged: a process killed as it would write the log has logged nothing and delivered nothing", beforeLog === "SIGKILL" && stored(jump.id).status === "approved" && history(jump.id).join() === "drafted,approved", { beforeLog, now: stored(jump.id) });
  await run(sent(dir, jump.id, PERSON));
  expect("NeverUnlogged: the send started again logs it, then delivers it", history(jump.id).join() === "drafted,approved,logged,delivered", history(jump.id));

  const stopped = await approved();
  const between = killedWriting("delivered", stopped.id);
  const half = stored(stopped.id);
  const heard = await run(known(dir, "northwind-capital"));
  expect("NeverUnlogged: a process killed between the log and the delivery leaves it logged, and the party is not listed as sent it",
    between === "SIGKILL" && half.status === "logged" && !half.delivered_at && heard.ok && heard.value.every((d) => d.id !== stopped.id), { between, half, heard });
  const finished = await run(sent(dir, stopped.id, PERSON));
  expect("NeverUnlogged: the send started again delivers it under the log it already had",
    finished.ok && stored(stopped.id).status === "delivered" && stored(stopped.id).logged_at === half.logged_at && history(stopped.id).join() === "drafted,approved,logged,delivered", { finished, history: history(stopped.id) });
  const pair = await approved();
  await Promise.all([run(sent(dir, pair.id, PERSON)), run(sent(dir, pair.id, "p-daniel"))]);
  const steps = history(pair.id);
  expect("NeverUnlogged: two sends at once write the log before any delivery", steps.includes("delivered") && steps.indexOf("logged") !== -1 && steps.indexOf("logged") < steps.indexOf("delivered"), steps);

  // SentIsApproved: what leaves is byte for byte what the person approved.
  const digest = (file: string): string => createHash("sha256").update(readFileSync(join(dir, file))).digest("hex");
  const agreed = await approved();
  const agreedBytes = readFileSync(join(dir, agreed.artifact), "utf8");
  const edit = await byAgentWith(agreed.id, { ...agreed, sha256: "0".repeat(64) });
  expect("SentIsApproved: an agent that points an approved disclosure at other bytes is held as a draft", edit.ok && edit.result?.draft === true && stored(agreed.id).sha256 === agreed.sha256, edit);
  const before = JSON.parse(readFileSync(join(dir, "strategy/problem.json"), "utf8")) as Record<string, unknown>;
  await write("strategy/problem", { ...before, statement: `${String(before["statement"])}.` });
  const oneMark = await run(sent(dir, agreed.id, PERSON));
  expect("SentIsApproved: one full stop added to a record after approval refuses the send, and nothing is logged",
    ruleOf(oneMark) === "disclosure-bytes-changed" && history(agreed.id).join() === "drafted,approved", { oneMark, history: history(agreed.id) });
  await write("strategy/problem", before);
  const back = await run(sent(dir, agreed.id, PERSON));
  const left = stored(agreed.id);
  expect("SentIsApproved: with the record put back the send passes, and the file sent is the one approved",
    back.ok && left.status === "delivered" && left.sha256 === agreed.sha256 && digest(left.artifact) === agreed.sha256 && readFileSync(join(dir, left.artifact), "utf8") === agreedBytes, { back, left });

  const cut = await approved();
  const cutAt = killedWriting("delivered", cut.id);
  await write("strategy/problem", { ...before, statement: "A different problem, written while the send was stopped" });
  const resumed = await run(sent(dir, cut.id, PERSON));
  expect("SentIsApproved: a record that changes while a logged send is stopped does not change the bytes delivered",
    cutAt === "SIGKILL" && resumed.ok && stored(cut.id).sha256 === cut.sha256 && digest(stored(cut.id).artifact) === cut.sha256 && !readFileSync(join(dir, cut.artifact), "utf8").includes("A different problem"), { cutAt, resumed });

  // SentOnce: a delivered disclosure is refused, and two sends of one deliver once.
  const deliveries = (id: string): number => history(id).filter((s) => s === "delivered").length;
  const once = await approved();
  const inTurn = [await run(sent(dir, once.id, PERSON)), await run(sent(dir, once.id, "p-daniel"))];
  expect("SentOnce: sent twice, one after the other, it is delivered once and the second is refused", inTurn[0]?.ok === true && ruleOf(inTurn[1]!) === "disclosure-delivered" && history(once.id).join() === "drafted,approved,logged,delivered", { inTurn, history: history(once.id) });
  const sameTime = await approved();
  const atOnce = await Promise.all([run(sent(dir, sameTime.id, PERSON)), run(sent(dir, sameTime.id, "p-daniel"))]);
  expect("SentOnce: two people send it at once in one process, and one delivers while the other is refused", atOnce.filter((r) => r.ok).length === 1 && deliveries(sameTime.id) === 1, { atOnce, history: history(sameTime.id) });
  // Two processes, with the overlap made certain: p-daniel's whole send runs between p-maya's check and her first write.
  const across = await approved(), cli = join(new URL("../../", import.meta.url).pathname, "router/orchestration/disclose.ts");
  const slow = `import fs from "node:fs"; import { syncBuiltinESMExports } from "node:module"; import { spawnSync } from "node:child_process";
    const write = fs.writeFileSync; let done = false;
    fs.writeFileSync = (f, data, ...rest) => {
      if (!done && String(data).includes(${JSON.stringify(across.id)}) && String(data).includes('"status": "logged"')) { done = true;
        const r = spawnSync(process.execPath, ${JSON.stringify([cli, dir, "sent", across.id, "--by", "p-daniel"])}, { encoding: "utf8", env: { ...process.env, NODE_OPTIONS: "" } });
        console.log("p-daniel ran", r.status); }
      return write(f, data, ...rest); };
    syncBuiltinESMExports();`;
  const outer = spawnSync(process.execPath, [`--import=data:text/javascript;base64,${Buffer.from(slow).toString("base64")}`, cli, dir, "sent", across.id, "--by", PERSON], { encoding: "utf8" });
  expect("SentOnce: two processes send it at once, and one delivers while the other is refused", /p-daniel ran/.test(outer.stdout) && deliveries(across.id) === 1, { status: outer.status, out: outer.stdout, err: outer.stderr.slice(-300), history: history(across.id) });

  // The section diff on its own.
  const was = "# T\n\n## A\none\n\n## B\ntwo\n";
  expect("sectionChanges names a changed, an added and a removed section",
    JSON.stringify(sectionChanges(was, "# T\n\n## A\nuno\n\n## C\nthree\n")) === JSON.stringify([{ section: "A", change: "changed" }, { section: "C", change: "added" }, { section: "B", change: "removed" }]));
} finally {
  rmSync(ws, { recursive: true, force: true });
}

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
