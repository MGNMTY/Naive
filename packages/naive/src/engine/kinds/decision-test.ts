// Tests the decision kind (EE-058, EE-300, EE-306, decision.ts) over every status, event and actor, then the door's
// reading of a decision record's write. The properties are the reference model's (docs/master/C5-channels-activities-conversations-identity-and-con/models/plugin-setup/
// decision/Decision.tla): only a person decides, withdraws or reopens, and a reopen past Validation needs a person's
// override with a reason.
//
//   node packages/naive/src/engine/kinds/decision-test.ts

import { kindProblems } from "../../platform/graph/naive-words.ts";
import { readFileSync } from "node:fs";
import { EVENTS, ONE_WAY, PHASES, REGISTERED, decision, decisionAdmission, transition } from "./decision.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };
const EARLY = { phase: "discovery" }, LATER = { phase: "scale" }, at = (late: boolean) => (late ? LATER : EARLY);
const ACTORS = ["person", "agent"] as const;
const all = PHASES.flatMap((p) => ([...EVENTS, "amend", "revise"] as const).flatMap((e) => ACTORS.flatMap((a) => [false, true].map((late) => ({ p, e, a, late, r: transition(p, e, a, at(late)) })))));
const PERSONS = ["decide", "revise", "withdraw", "reopen"];

expect("the table breaks no rule every kind is held to", kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))).length === 0, kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))));
expect("the machine is total: every status, event and actor gives a status", all.every((x) => PHASES.includes(x.r.to)));
expect("only a person decides: no agent's event ever reaches decided", all.filter((x) => x.a === "agent").every((x) => x.r.to !== "decided" || x.p === "decided"));
expect("an agent's decide, revise, withdraw or reopen is held for a person, never moved", all.filter((x) => x.a === "agent" && PERSONS.includes(x.e) && !x.r.refused).every((x) => x.r.held && x.r.to === x.p));
expect("a person decides an open or deferred decision", transition("open", "decide", "person").to === "decided" && transition("deferred", "decide", "person").to === "decided");
expect("withdrawn is absorbing, for a person too", all.filter((x) => x.p === "withdrawn").every((x) => x.r.to === "withdrawn" && x.r.refused !== null));
expect("in Discovery and Validation a person reopens a decided decision", transition("decided", "reopen", "person", EARLY).to === "open");
const lateNo = transition("decided", "reopen", "person", LATER);
expect("a late reopen with no override is refused, and says to give one", lateNo.to === "decided" && /override and a reason/.test(lateNo.refused?.why ?? ""), lateNo);
expect("a late reopen passes with a person's override and reason", transition("decided", "reopen", "person", LATER, "The market moved").to === "open");
expect("an agent's override passes nothing", transition("decided", "reopen", "agent", LATER, "I think so").refused?.rule === "guard");
expect("anyone proposes, rewords, defers and resumes", ["agent", "person"].every((a) => transition("absent", "propose", a as "agent").to === "open" && transition("open", "amend", a as "agent").to === "open" && transition("open", "defer", a as "agent").to === "deferred" && transition("deferred", "resume", a as "agent").to === "open"));
expect("the record's status is the machine's state", decision.stored?.read({ status: "deferred" })?.s === "deferred" && decision.stored?.read({ status: "maybe" }) === null);

// The door, as the router asks it.
const person = { actor: "person", acting: false, id: "Torian" };
const agent = { actor: "agent", acting: false, id: "strategy-agent" };
const open = { id: "price", question: "What price?", status: "open" };
const decided = { ...open, status: "decided", answer: "$20", provenance: { approved_by: "Torian" } };
expect("an agent's write that decides is held as a draft", decisionAdmission(open, decided, agent, EARLY, null).then === "hold");
expect("a person's write that decides passes", decisionAdmission(open, decided, person, EARLY, null).then === "pass");
expect("an agent's write that names an approver on an open decision is held", decisionAdmission(open, { ...open, provenance: { approved_by: "Torian" } }, agent, EARLY, null).then === "hold");
expect("an agent rewording an open decision passes", decisionAdmission(open, { ...open, question: "What monthly price?" }, agent, EARLY, null).then === "pass");
expect("an agent proposing a new decision passes", decisionAdmission(null, open, agent, EARLY, null).then === "pass");
expect("an agent creating a decision already decided is held", decisionAdmission(null, decided, agent, EARLY, null).then === "hold");
expect("an agent rewriting a decided decision is held", decisionAdmission(decided, { ...decided, answer: "$25" }, agent, EARLY, null).then === "hold");
expect("an agent's write that withdraws is held", decisionAdmission(open, { ...open, status: "withdrawn" }, agent, EARLY, null).then === "hold");
const back = decisionAdmission({ ...open, status: "withdrawn" }, open, person, EARLY, null);
expect("a person's write that brings a withdrawn decision back is refused", back.then === "refuse" && /stays withdrawn|has no reopen/.test(back.why), back);
expect("a person's late reopen with no override is refused", decisionAdmission(decided, open, person, LATER, null).then === "refuse");
expect("a person's late reopen with an override and reason passes", decisionAdmission(decided, open, person, LATER, "The market moved").then === "pass");
expect("an unchanged write fires nothing and passes", decisionAdmission(open, open, agent, EARLY, null).then === "pass");

const oneWay = (says: object, doors: string[] = []) => decisionAdmission({ ...decided, ...says }, { ...open, ...says }, person, { phase: "discovery", doors }, null).then;
expect("a one-way door needs the override in every phase: by its own word, by a class every business has, and by one this business names", oneWay({ door: "one-way" }) === "refuse" && ONE_WAY.every((c) => oneWay({ class: c }) === "refuse") && oneWay({ class: "pricing" }, ["pricing"]) === "refuse" && oneWay({ class: "pricing" }) === "pass");
expect("a business whose phase nobody can read is past Validation", decisionAdmission(decided, open, person, { phase: null }, null).then === "refuse");
expect("the one-way doors every business has are the template's", JSON.stringify(ONE_WAY) === JSON.stringify(JSON.parse(readFileSync(new URL("../../../template/governance/delegation.json", import.meta.url), "utf8")).one_way_doors));

if (failed) { console.error(`\n${failed} failed`); process.exit(1); }
console.log("\nall passed");
