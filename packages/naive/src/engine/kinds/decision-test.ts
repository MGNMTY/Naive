// Tests the decision kind (EE-058, EE-300, EE-306, decision.ts) over every status, event and actor, then the door's
// reading of a decision record's write. The properties are the reference model's (docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/
// decision/Decision.tla): only a person decides, withdraws or reopens, and a reopen past Validation needs a person's
// override with a reason.
//
//   node packages/naive/src/engine/kinds/decision-test.ts

import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { asProgramRun } from "../../core/effect/program-run.ts";
import { theRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { runPromise } from "../../core/effect/run.ts";
import { kindProblems } from "../../platform/graph/naive-words.ts";
import { approve, reopen, withdraw } from "../decisions.ts";
import { EVENTS, PHASES, REGISTERED, decision, decisionAdmission, transition } from "./decision.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };
const ACTORS = ["person", "agent"] as const;
const all = PHASES.flatMap((p) => EVENTS.flatMap((e) => ACTORS.flatMap((a) => [false, true].map((late) => ({ p, e, a, late, r: transition(p, e, a, { late }) })))));
const PERSONS = ["decide", "revise", "withdraw", "reopen"];

expect("the table breaks no rule every kind is held to", kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))).length === 0, kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))));
expect("the machine is total: every status, event and actor gives a status", all.every((x) => PHASES.includes(x.r.to)));
expect("only a person decides: no agent's event ever reaches decided", all.filter((x) => x.a === "agent").every((x) => x.r.to !== "decided" || x.p === "decided"));
expect("an agent's decide, revise, withdraw or reopen is held for a person, never moved", all.filter((x) => x.a === "agent" && PERSONS.includes(x.e) && !x.r.refused).every((x) => x.r.held && x.r.to === x.p));
expect("a person decides an open or deferred decision", transition("open", "decide", "person").to === "decided" && transition("deferred", "decide", "person").to === "decided");
expect("withdrawn is absorbing, for a person too", all.filter((x) => x.p === "withdrawn").every((x) => x.r.to === "withdrawn" && x.r.refused !== null));
expect("in Discovery and Validation a person reopens a decided decision", transition("decided", "reopen", "person", { late: false }).to === "open");
const lateNo = transition("decided", "reopen", "person", { late: true });
expect("a late reopen with no override is refused, and says to give one", lateNo.to === "decided" && /override and a reason/.test(lateNo.refused?.why ?? ""), lateNo);
expect("a late reopen passes with a person's override and reason", transition("decided", "reopen", "person", { late: true }, "The market moved").to === "open");
expect("an agent's override passes nothing", transition("decided", "reopen", "agent", { late: true }, "I think so").refused?.rule === "guard");
expect("anyone proposes, rewords, defers and resumes", ["agent", "person"].every((a) => transition("absent", "propose", a as "agent").to === "open" && transition("open", "amend", a as "agent").to === "open" && transition("open", "defer", a as "agent").to === "deferred" && transition("deferred", "resume", a as "agent").to === "open"));
expect("the record's status is the machine's state", decision.stored?.read({ status: "deferred" })?.s === "deferred" && decision.stored?.read({ status: "maybe" }) === null);

// The door, as the router asks it.
const person = { actor: "person", acting: false, id: "Torian" };
const agent = { actor: "agent", acting: false, id: "strategy-agent" };
const open = { id: "price", question: "What price?", status: "open" };
const decided = { ...open, status: "decided", answer: "$20", provenance: { approved_by: "Torian" } };
const fluid = { late: false, override: null };
const late = { late: true, override: null };
expect("an agent's write that decides is held as a draft", decisionAdmission(open, decided, agent, fluid).then === "hold");
expect("a person's write that decides passes", decisionAdmission(open, decided, person, fluid).then === "pass");
expect("an agent's write that names an approver on an open decision is held", decisionAdmission(open, { ...open, provenance: { approved_by: "Torian" } }, agent, fluid).then === "hold");
expect("an agent rewording an open decision passes", decisionAdmission(open, { ...open, question: "What monthly price?" }, agent, fluid).then === "pass");
expect("an agent proposing a new decision passes", decisionAdmission(null, open, agent, fluid).then === "pass");
expect("an agent creating a decision already decided is held", decisionAdmission(null, decided, agent, fluid).then === "hold");
expect("an agent rewriting a decided decision is held", decisionAdmission(decided, { ...decided, answer: "$25" }, agent, fluid).then === "hold");
expect("an agent's write that withdraws is held", decisionAdmission(open, { ...open, status: "withdrawn" }, agent, fluid).then === "hold");
const back = decisionAdmission({ ...open, status: "withdrawn" }, open, person, fluid);
expect("a person's write that brings a withdrawn decision back is refused", back.then === "refuse" && /stays withdrawn|has no reopen/.test(back.why), back);
expect("a person's late reopen with no override is refused", decisionAdmission(decided, open, person, late).then === "refuse");
expect("a person's late reopen with an override and reason passes", decisionAdmission(decided, open, person, { late: true, override: "The market moved" }).then === "pass");
expect("an unchanged write fires nothing and passes", decisionAdmission(open, open, agent, fluid).then === "pass");

// The rule on a business's own files (OnlyPersonDecides in docs/master/B6-decisions/kinds/decision.json): the real
// router and the commands a person decides with. Maya is the only person of the business; strategy-agent is a role.
// The router is reached by path, so engine does not import router.
await import(join(new URL("../../", import.meta.url).pathname, "router/router.ts"));
for (const v of ["MENTURA_ACTOR", "MENTURA_ACTOR_ID", "MENTURA_MODEL"]) Reflect.deleteProperty(process.env, v);
type Doc = Record<string, unknown>;
const ws = mkdtempSync(join(tmpdir(), "decision-"));
const ask: Doc = { id: "price", question: "What price?", status: "open" };
const settled = (answer: string): Doc => ({ ...ask, status: "decided", answer, provenance: { drafted_by: { kind: "person", id: "maya" }, approved_by: "maya", approved_at: "2026-12-26T00:00:00Z", phase: "discovery" } });
const business = (name: string, stored: Doc) => {
  const dir = join(ws, "ventures", name), file = join(dir, "decisions/price.decision.json");
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  put("venture.json", { id: name, name, parent: null, phase: "discovery", owner: "self", status: "active", layers: {} });
  put("people/people.json", { people: [{ id: "maya", name: "Maya" }] });
  put("decisions/price.decision.json", stored);
  const bytes = (): string => readFileSync(file, "utf8");
  return {
    dir, bytes,
    now: (): Doc => JSON.parse(bytes()) as Doc,
    drafts: (): string[] => (existsSync(join(dir, "_drafts")) ? readdirSync(join(dir, "_drafts")).filter((f) => f.endsWith(".draft")) : []),
    /** What the router did with one write of the decision: landed, held as a draft, or refused. */
    write: async (input: Doc, by: Partial<RouterArgs>): Promise<string> => {
      const a = await runPromise(theRouter()!({ venture: name, workspace: ws, route: "decisions/price", action: "write", input, ...by }));
      return !a.ok ? "refused" : (a.result as { draft?: boolean }).draft === true ? "held" : "landed";
    },
  };
};
const asAgent = { actor: "agent", actor_id: "strategy-agent" }, asRunner = asProgramRun({ actor: "agent", actor_id: "program:1.1.4" }, { run: "run-1", task: "1.1.4.1.N1" }), asMaya = { actor: "person", actor_id: "maya" };
/** Runs one call in a process that says an agent is acting, as every harness session does. */
const marked = async <A>(run: () => A | Promise<A>): Promise<A> => {
  process.env.MENTURA_ACTOR_ID = "strategy-agent";
  try { return await run(); } finally { Reflect.deleteProperty(process.env, "MENTURA_ACTOR_ID"); }
};

const acts: readonly { readonly act: string; readonly from: Doc; readonly to: Doc }[] = [
  { act: "decide", from: ask, to: settled("$20") },
  { act: "revise", from: settled("$20"), to: settled("$25") },
  { act: "withdraw", from: ask, to: { ...ask, status: "withdrawn" } },
  { act: "reopen", from: settled("$20"), to: ask },
];
for (const { act, from, to } of acts) {
  const b = business(act, from), before = b.bytes();
  const tries = [await b.write(to, asAgent), await b.write(to, asAgent), await b.write(to, asRunner), await marked(() => b.write(to, asMaya))];
  expect(`OnlyPersonDecides: an agent's ${act} waits as one draft and moves nothing, sent twice, by a program or in a person's name`,
    tries.join() === "held,held,held,held" && b.bytes() === before && b.drafts().length === 1, { tries, now: b.now(), drafts: b.drafts() });
  const landed = await b.write(to, asMaya);
  expect(`OnlyPersonDecides: the same ${act} from a person lands`, landed === "landed" && b.now()["status"] === to["status"] && b.now()["answer"] === to["answer"], { landed, now: b.now() });
}

const b = business("commands", ask), before = b.bytes();
const refused = [
  await marked(() => approve(b.dir, "price", { by: "maya", answer: "$20" })), await marked(() => withdraw(b.dir, "price", { by: "maya" })),
  approve(b.dir, "price", { by: "strategy-agent", answer: "$20" }), approve(b.dir, "price", { by: "bob", answer: "$20" }), approve(b.dir, "price", { answer: "$20" }),
];
expect("OnlyPersonDecides: the commands refuse an acting agent, a role, a stranger and nobody, and write nothing", refused.every((r) => !r.ok) && b.bytes() === before, refused);
expect("OnlyPersonDecides: a person of the business decides with the command, and reopens what they decided", approve(b.dir, "price", { by: "maya", answer: "$20" }).ok && b.now()["status"] === "decided"
  && !(await marked(() => reopen(b.dir, "price", { by: "maya" }))).ok && b.now()["status"] === "decided" && reopen(b.dir, "price", { by: "maya" }).ok && b.now()["status"] === "open", b.now());

// An agent read the open question; a person decided it; the agent's rewording arrives late, still saying open.
const decidedFirst = business("late", ask);
const wording: Doc = { ...decidedFirst.now(), question: "What monthly price?" };
const allowedEarly = await business("early", ask).write(wording, asAgent);
approve(decidedFirst.dir, "price", { by: "maya", answer: "$20" });
const lateWrite = await decidedFirst.write(wording, asAgent);
expect("OnlyPersonDecides: an agent rewords an open question, and the same words sent after a person decided do not undo the decision", allowedEarly === "landed" && lateWrite === "held" && decidedFirst.now()["status"] === "decided" && decidedFirst.now()["answer"] === "$20", { allowedEarly, lateWrite, now: decidedFirst.now() });
rmSync(ws, { recursive: true, force: true });

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log("\nall passed");
