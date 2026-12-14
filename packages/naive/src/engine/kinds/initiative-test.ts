// Tests the initiative kind (initiative.ts): an initiative's lifecycle and its suspension on the venture graph's one
// machine, the door's decision on a write of its record, and the phase venture.json shows when initiatives differ.
// The reference is the TLC-checked model Suspension.tla of the APQC fold. Its fixed config (Suspension.cfg) reads
// "a notice came after the last activity" from the timeline and holds NoticeBeforeSuspend; its bug config
// (SuspensionFlag.cfg) keeps a `warned` flag that activity never clears and breaks it. Both run here: the flag
// version is this kind with that one guard, timer and reduce swapped, and every trace below is checked on both.
//
//   node packages/naive/src/engine/kinds/initiative-test.ts

import { readFileSync } from "node:fs";
import type { Actor, EventOf, Instant, NodeKind, NodeState, Occurrence, Timer } from "../../platform/graph/machine.ts";
import { kindProblems, nodeId, replay } from "../../platform/graph/machine.ts";
import { PHASE_IDS } from "./phase.ts";
import {
  NOTICE_DAYS, REGISTERED, STATUSES, SUSPEND_DAYS, initiative, initiativeAdmission, initiativeNode, phaseNode, plusDays, projectPhase,
  type InitiativeData, type InitiativeEvents, type InitiativeState,
} from "./initiative.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail)}`}`); if (!ok) failed++; };

const repo = new URL("../../../../../", import.meta.url).pathname;
const schema = JSON.parse(readFileSync(`${repo}packages/naive/src/records/strategic-initiative.schema.json`, "utf8")) as { properties: { status: { enum: string[] }; phase: { enum: string[] } } };
expect("the kind's statuses are the record's status words", STATUSES.join() === schema.properties.status.enum.join(), [STATUSES, schema.properties.status.enum]);
expect("the record's phase words are the phase kind's", PHASE_IDS.join() === schema.properties.phase.enum.join(), schema.properties.phase.enum);
expect("the table breaks no rule every kind is held to", kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))).length === 0, kindProblems(new Map(REGISTERED.map((k) => [k.id, k]))));
expect("done and dropped are absorbing, active and suspended are not", initiative.states.done.absorbing === true && initiative.states.dropped.absorbing === true && !initiative.states.active.absorbing && !initiative.states.suspended.absorbing);
expect("the phase it owns is the phase kind keyed by the initiative", phaseNode("launch") === "phase/launch" && initiativeNode("launch") === "initiative/launch", phaseNode("launch"));

// The timeline, in days from a start on 2026-01-01.
const DAY0 = "2026-01-01T00:00:00Z" as Instant;
const day = (n: number): Instant => plusDays(DAY0, n);
const person: Actor = { kind: "person", id: "ada", verified: true };
const projector: Actor = { kind: "system", id: "projector" };
const line = (kind: string, n: number, actor: Actor = person): Occurrence => ({ node: nodeId(initiative.id, "launch"), kind, payload: { at: day(n) }, actor, at: day(n), override: null });
const started = [line("propose", 0), line("start", 0)];
type K = NodeKind<InitiativeState, InitiativeData, InitiativeEvents>;
const at = (kind: K, events: readonly Occurrence[], n: number) => replay(kind, events, day(n));

// NoticeBeforeSuspend: every suspended state has a notice at or after its last activity.
const noticeBeforeSuspend = (s: NodeState<InitiativeState, InitiativeData>): boolean =>
  s.s !== "suspended" || (s.data.notice_at !== null && s.data.last_activity !== null && s.data.notice_at >= s.data.last_activity);

// The fixed config, step by step.
const quiet22 = at(initiative, started, 22).state;
expect(`quiet for ${NOTICE_DAYS - 1} days, it is active and owes no notice yet`, quiet22.s === "active" && quiet22.data.notice_at === null, quiet22);
const quiet23 = at(initiative, started, NOTICE_DAYS);
expect(`on day ${NOTICE_DAYS} the notice timer fires, and the suspend timer is owed next`, quiet23.state.s === "active" && quiet23.state.data.notice_at === day(NOTICE_DAYS) && quiet23.next_timer === day(SUSPEND_DAYS), quiet23);
const quiet30 = at(initiative, started, SUSPEND_DAYS).state;
expect(`on day ${SUSPEND_DAYS}, with the notice on the timeline after the last activity, it is suspended`, quiet30.s === "suspended" && noticeBeforeSuspend(quiet30), quiet30);

// The bug path of SuspensionFlag.cfg: quiet 23 days, a notice, a payment on day 25, quiet again.
const paid = [...started, line("activity", 25, projector)];
const fixed30 = at(initiative, paid, 30).state;
expect("a payment on day 25 resets the quiet: on day 30 it is still active", fixed30.s === "active" && fixed30.data.last_activity === day(25), fixed30);
const fixed48 = at(initiative, paid, 25 + NOTICE_DAYS).state;
expect("the next quiet stretch owes its own notice, read from the timeline: on day 48 it is sent", fixed48.s === "active" && fixed48.data.notice_at === day(25 + NOTICE_DAYS), fixed48);
const fixed55 = at(initiative, paid, 25 + SUSPEND_DAYS).state;
expect("on day 55 it is suspended after that notice (NoticeBeforeSuspend holds)", fixed55.s === "suspended" && noticeBeforeSuspend(fixed55), fixed55);

// The flag version: the guard reads a `warned` flag that activity never clears.
type FlagData = InitiativeData & { readonly warned: boolean };
const flagged = initiative as unknown as NodeKind<InitiativeState, FlagData, InitiativeEvents>;
const flagKind: NodeKind<InitiativeState, FlagData, InitiativeEvents> = {
  ...flagged,
  initial: { s: "absent", data: { last_activity: null, notice_at: null, warned: false } },
  guards: {
    unnoticed: ({ state }) => (state.data.warned ? "warned" : null),
    noticed: ({ state }) => (state.data.warned ? null : "not warned"),
  },
  reduce: (data, event, to) => ({ ...(flagged.reduce?.(data, event, to) ?? data), warned: data.warned || event.kind === "notice" }),
  timers: (state): readonly Timer<InitiativeEvents>[] => {
    const last = state.data.last_activity;
    if (state.s !== "active" || last === null) return [];
    const t = (days: number, kind: "notice" | "suspend"): Timer<InitiativeEvents> => ({ at: plusDays(last, days), fire: { kind, payload: { at: plusDays(last, days) } } as EventOf<InitiativeEvents> });
    return state.data.warned ? [t(SUSPEND_DAYS, "suspend")] : [t(NOTICE_DAYS, "notice"), t(SUSPEND_DAYS, "suspend")];
  },
};
const flag55 = at(flagKind as unknown as K, paid, 25 + SUSPEND_DAYS).state;
expect("the flag version suspends on day 55 with no notice after the payment (SuspensionFlag.cfg breaks NoticeBeforeSuspend)", flag55.s === "suspended" && !noticeBeforeSuspend(flag55), flag55);

// Every trace a small horizon allows, on both: activity on any subset of the days below, the clock read each day.
const ACTIVITY_DAYS = [5, 20, 24, 25, 31, 40, 50, 56];
const HORIZON = 100;
const violations = (kind: K): number => {
  let bad = 0;
  for (let mask = 0; mask < 1 << ACTIVITY_DAYS.length; mask++) {
    const events = [...started, ...ACTIVITY_DAYS.filter((_, i) => mask & (1 << i)).map((d) => line("activity", d, projector))];
    for (let n = 0; n <= HORIZON; n++) if (!noticeBeforeSuspend(at(kind, events, n).state)) bad++;
  }
  return bad;
};
expect("NoticeBeforeSuspend holds on every trace of the fixed kind", violations(initiative) === 0, violations(initiative));
expect("the flag version breaks it on some trace, so this test fails on the flag version", violations(flagKind as unknown as K) > 0, violations(flagKind as unknown as K));

// Suspended: activity is logged and moves nothing; only a person resumes, and the resume is activity.
// Quiet from day 0, so suspended from day 30.
const suspended = started;
const opened = at(initiative, [...suspended, line("activity", 35, projector)], 40).state;
expect("opening the app or a payment while suspended does not resume it, and moves no clock", opened.s === "suspended" && opened.data.last_activity === day(0), opened);
const resumed = at(initiative, [...suspended, line("resume", 40)], 40).state;
expect("a person resumes it, and the resume counts as its last activity", resumed.s === "active" && resumed.data.last_activity === day(40), resumed);
expect("after a resume the next quiet stretch owes its own notice", at(initiative, [...suspended, line("resume", 40)], 40 + NOTICE_DAYS).state.data.notice_at === day(40 + NOTICE_DAYS));
const agentResume = REGISTERED[0]!.stepRaw(quiet30 as NodeState<string, unknown>, "resume", { at: day(31) }, { actor: { kind: "agent", id: "strategy-agent", session: null }, at: day(31), depends: () => [], override: null, party: () => false, admitted: false });
expect("an agent's resume is refused, not held", !agentResume.moved && !agentResume.held && agentResume.refused?.refuse_rule === "person-originates", agentResume);
const sysResume = REGISTERED[0]!.stepRaw(quiet30 as NodeState<string, unknown>, "resume", { at: day(31) }, { actor: projector, at: day(31), depends: () => [], override: null, party: () => false, admitted: false });
expect("the projector cannot resume it either", !sysResume.moved && sysResume.refused?.rule === "authority", sysResume);
const ended = at(initiative, [...started, line("finish", 3)], 90).state;
expect("a finished initiative owes no notice and is never suspended", ended.s === "done" && ended.data.notice_at === null, ended);

// The door, on a write of the record.
const agent: Actor = { kind: "agent", id: "strategy-agent", session: null };
const rec = (status: string, extra: Record<string, unknown> = {}) => ({ id: "launch", name: "Launch", serves: ["revenue"], status, ...extra });
expect("anyone proposes an initiative", initiativeAdmission(null, rec("proposed"), agent).then === "pass");
expect("a record with no status reads as proposed", initiativeAdmission(null, { id: "launch", name: "Launch", serves: ["revenue"] }, agent).then === "pass");
expect("an agent's start is held for a person", initiativeAdmission(rec("proposed"), rec("active"), agent).then === "hold");
expect("a person starts it", initiativeAdmission(rec("proposed"), rec("active"), person).then === "pass");
const born = initiativeAdmission(null, rec("active"), person);
expect("a person writes a new initiative active: propose then start", born.then === "pass" && born.events.map((e) => e.kind).join() === "propose,start", born);
const writtenSuspension = initiativeAdmission(rec("active"), rec("suspended"), person);
expect("no write suspends an initiative, a person's included: only the clock does", writtenSuspension.then === "refuse" && /only the clock suspends/.test(writtenSuspension.why), writtenSuspension);
expect("a person resumes it by a write", initiativeAdmission(rec("suspended"), rec("active"), person).then === "pass");
const agentWrite = initiativeAdmission(rec("suspended"), rec("active"), agent);
expect("an agent's resume by a write is refused", agentWrite.then === "refuse" && agentWrite.rule === "person-originates", agentWrite);
expect("done stays done", initiativeAdmission(rec("done"), rec("active"), person).then === "refuse");
expect("a status the kind does not know is refused", initiativeAdmission(rec("active"), rec("paused"), person).then === "refuse");
expect("a new initiative may name its phase", initiativeAdmission(null, rec("proposed", { phase: "validation" }), agent).then === "pass");
const moved = initiativeAdmission(rec("active", { phase: "validation" }), rec("active", { phase: "beachhead" }), person);
expect("a write that moves an initiative's phase is refused until its phase door is built", moved.then === "refuse" && /phase change/.test(moved.why), moved);
expect("a write that keeps the phase passes", initiativeAdmission(rec("active", { phase: "validation" }), rec("active", { phase: "validation", why: "sharper" }), agent).then === "pass");

// Open item 2: venture.json's phase when two initiatives differ is the furthest along, shown with the others.
const two = projectPhase("discovery", [
  { id: "retail", status: "active", phase: "validation" },
  { id: "wholesale", status: "suspended", phase: "beachhead" },
  { id: "export", status: "proposed", phase: "scale" },
  { id: "old", status: "dropped", phase: "platform" },
]);
expect("the furthest along of the started initiatives, with the others beside it; proposed and dropped ones do not count",
  two.phase === "beachhead" && two.primary === "wholesale" && two.others.length === 1 && two.others[0]?.id === "retail" && two.others[0]?.phase === "validation", two);
expect("an initiative with no phase of its own stands where its business stands", projectPhase("validation", [{ id: "a", status: "active", phase: null }]).phase === "validation");
const none = projectPhase("scale", [{ id: "a", status: "proposed", phase: "platform" }]);
expect("with none started, the business keeps its own phase", none.phase === "scale" && none.primary === null, none);
expect("a tie goes to the lower id", projectPhase("discovery", [{ id: "b", status: "active", phase: "scale" }, { id: "a", status: "active", phase: "scale" }]).primary === "a");

if (failed) { console.log(`\n${failed} failed`); process.exit(1); }
console.log("\nall passed");
