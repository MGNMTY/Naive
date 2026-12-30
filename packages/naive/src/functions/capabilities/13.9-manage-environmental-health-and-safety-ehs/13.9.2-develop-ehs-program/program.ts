// capabilities 13.9.2 "Develop EHS program". packages/naive/importers/generate-programs.ts wrote its skeleton from the element
// tree (B15, EE-340); its guards, checks, tasks and prompts are written by pull request.
//
// All four activities do what ./writes.ts says of them.

import { e13_9_2 } from "./element.ts";
import { create, modify, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { EhsEvent } from "../../../../records/types/ehs-event.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { MaterialTopic } from "../../../../records/types/material-topic.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { all, basisOf, leftBehind, RAISED, request, called, requestsFor } from "../../activity-parts.ts";
import { applying, duties, held, PORTFOLIO, safeguards, show } from "../ehs-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  missingDuties: {
    id: "missingDuties",
    text: "Ask for each duty on health, safety or the environment that the business has and the register lacks. Look at the people who work here, the terms of each place and the substances it holds. For each duty, name the law or contract it comes from as far as the records show it, who sets it, which role must meet it, and the paper that proves it was met. A place whose lease has ended brings no duty any more, apart from how it was to be left. When nobody wrote down how dangerous a substance is, the first duty is to get the maker's safety sheet and read it. Do not ask for a duty the register has, one judged not to apply included. Say plainly when no place or no substance is on record. When the register lacks nothing, say so and ask for that to be confirmed. Where you do not know the law, say what is to be looked up, and make up no law.",
  },
  underOneSubject: {
    id: "underOneSubject",
    text: "You are given one subject, the people, places and substances of a business, and the duties on its register. For the effect, say in one or two plain sentences what the business does on this subject, good and bad, using only what you are given. For the duties, list the id of each one that falls under this subject. Leave out a duty that is about neither people's safety nor the environment, and one you are not sure of. Give an empty list when none falls under it.",
  },
  saferOrCleaner: {
    id: "saferOrCleaner",
    text: "Read the steps of the work, the substances still held and the dangers on record. Find the one change that would make this work safer or cleaner by the most, such as taking a danger away rather than guarding against it. Name the change in a few words, and say who would be safer or what would be cleaner, and how. A person decides whether it is worth keeping, so claim no figure.",
  },
  dangers: {
    id: "dangers",
    text: "Ask for each danger that is not on the register yet to be put there: what could hurt a person or harm the world around the business, what would make it happen, and whether it is so today or comes with something planned. Read the steps of the work, the substances and what went wrong before. A substance that is retired is no danger now, so say that it has left. Something that went wrong and that nobody has looked into counts as having happened, and its cause is still open. Pass over risks that are about neither people's safety nor the environment. Say so when no earlier danger, no substance or nothing that went wrong is on record. When you find no new danger, say so and ask whether the ones on record still hold.",
  },
  safeguardsHeld: {
    id: "safeguardsHeld",
    text: "Ask for what already holds each danger back to be written down as controls: the safeguards on the shelf for each substance, the warnings in the steps of the work, and the role that sees to each. Name only what the records say is there.",
  },
  protectionMissing: {
    id: "protectionMissing",
    text: "The maker of each substance you are given asks for protection, and no protective equipment is on the shelf. Ask for what is to be done: what is got, who gets it, by which day, and what shows that it was done. The owner of the work that uses it acts, unless the records name nobody. Choose a day within two weeks of the day you are given.",
  },
  waysToPromise: {
    id: "waysToPromise",
    text: "List the ways this business could put its promise on safe work and the environment, from meeting the law and no more to going further where people or nature could be hurt. Give at least two, each in one plain sentence that says what it would ask of the team. Rest them on the duties and the dangers you are given. Write nothing for a danger under closed_dangers, because it has gone. Do not say which is best, because a person chooses and signs.",
  },
  whenSomeoneIsHurt: {
    id: "whenSomeoneIsHurt",
    text: "Write what to do when someone is hurt at work, short enough to put on a wall. When dangers to people are given, write it for the worst of them. When none is given, write it for anyone hurt in any way. Write nothing for a danger under closed_dangers, because it has gone. Give it a name, say whom it protects, and say what has happened when someone should start on it. Then give the steps in order: make the place safe, get help, and tell the person in charge the same day. Give each step a short id in lower case with hyphens, what to do, and who does it. Give no medical treatment beyond what any first aid sheet says.",
  },
  promiseAsPolicy: {
    id: "promiseAsPolicy",
    text: "Ask for the policy that states the promise a person signed, in the words of the answer you are given. Say who and what it binds, helpers and people who work at home included, and the least that is done on judging dangers, teaching people, asking them before a change and getting out, each with the law behind it when a duty on record names one. Name what is done about each danger you are given. Write nothing for a danger under closed_dangers, because it has gone. When dangers says that none was ever put on record, say so. Say that it is read again in a year.",
  },
  repairs: {
    id: "repairs",
    text: "Something went wrong at work, and a person has told what happened and what would stop it from happening again. Ask for the steps that are still open. First say what happened before, during and after, and whose word each part rests on, and leave a gap where nobody said. Then give each open step with its owner, its day, what proves it was done and who looks later whether it worked. When a safeguard the maker of a substance asks for is not on the shelf, getting it is the first step. Set what happened beside the written steps of the work, and say when they warn of nothing or when there are none. Say what the duties on record ask about reporting it. When none is on record, or it was judged not to apply, say so, and that the safety authority or that judgment is looked at the same day if anyone turns out to be hurt. Name no person who was hurt and give no medical detail.",
  },
} as const;

const PROCESSES = placeOf(Process), TEAM = placeOf(TeamPlan), DUTIES = placeOf(Obligation);
const idIs = (id: string) => (r: Rec): boolean => r.id === id;

// 13.9.2.1
type Role = { readonly status?: unknown };
const filled = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((p) => (Array.isArray(p.value["roles"]) ? p.value["roles"] as readonly Role[] : [])).filter((r) => r.status === "filled");
const someoneWorks: Guard = { says: `${TEAM} holds a role that somebody fills`, reads: [TEAM], holds: (f) => filled(f).length > 0 };
const CLEAN = "safe-and-clean-work", SAFETY = "health-and-safety-at-work", CARE = "care-for-the-environment";
const SUBJECTS = [{ id: SAFETY, name: "Health and safety at work", pillar: "social" }, { id: CARE, name: "Care for the environment", pillar: "environmental" }] as const;
const isSubject = (r: Rec): boolean => SUBJECTS.some((s) => s.id === r.id);
/** A subject may name only duties that are on the register and apply. */
const strangeDuty = (r: Rec, f: Facts): string | null => {
  const named = Array.isArray(r.value["obligations"]) ? r.value["obligations"] as readonly unknown[] : [], strange = named.filter((id) => !applying(f).some((d) => d.id === id));
  return strange.length ? `${strange.join(", ")} is no duty on the register that applies` : null;
};

// 13.9.2.2
const HARM = "harm-from-our-work", CHANCE = "safer-or-cleaner-work";
const stepsOf = (r: Rec): readonly { readonly caution?: unknown }[] => (Array.isArray(r.value["steps"]) ? r.value["steps"] as readonly { readonly caution?: unknown }[] : []);
const active = (f: Facts): readonly Rec[] => all(f, Process).filter((r) => r.value["status"] === "active");
const work = (f: Facts): readonly Rec[] => active(f).filter((r) => stepsOf(r).length > 0);
const workWritten: Guard = { says: `${PROCESSES} holds work in use that is written down step by step`, reads: [PROCESSES], holds: (f) => work(f).length > 0 };
/** What went wrong at work. The others are about systems, data and decisions. */
const accidents = (f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => r.value["trigger"] === "requested");
/** Money, plans, privacy and good name are other people's risks. */
const DANGERS: readonly unknown[] = ["operational", "legal", "regulatory"];
const dangers = (f: Facts): readonly Rec[] => all(f, Risk).filter((r) => DANGERS.includes(r.value["category"]));
const open = (f: Facts): readonly Rec[] => dangers(f).filter((r) => r.value["status"] !== "closed");
/** The dangers that have gone. A worker is told of them so that it writes no rule for one. */
const closed = (f: Facts): readonly Rec[] => dangers(f).filter((r) => r.value["status"] === "closed");
const guarded = (f: Facts): readonly Rec[] => held(f).filter((r) => safeguards(r).length > 0);
/** The substances whose maker asks for protection, with no protective equipment on the shelf. */
const unprotected = (f: Facts): readonly Rec[] => held(f).filter((r) => r.value["protection"] !== undefined && !safeguards(r).includes("protective-equipment"));

// 13.9.2.3
const PROMISE = "our-promise-on-safe-work", HURT = "what-to-do-when-someone-is-hurt", RULES = "safe-work-and-the-environment";
const bound: Guard = { says: `${DUTIES} holds a law or a contract that applies to how the business works`, reads: [DUTIES], holds: (f) => applying(f).length > 0 };

// 13.9.2.4
const WRONG = "what-went-wrong-at-work";
/** Something can go wrong at any time, so nothing has to be on record first. */
const anytime: Guard = { says: "somebody was hurt or nearly hurt at work, or something spilled", reads: [], holds: () => true };
const ours = (r: Rec): boolean => r.id.startsWith(WRONG);
const accountOf = (f: Facts, event: Rec): Rec | undefined => all(f, Postmortem).find(idIs(event.id));
/** The day and number an event is known by, which its request is named after too. */
const dayOf = (r: Rec): string => r.id.slice(WRONG.length + 1);
const stillToDo = (r: Rec): boolean => Array.isArray(r.value["actions"]) && (r.value["actions"] as readonly { readonly status?: unknown }[]).some((a) => a.status === "open");
/** The accounts with a step still to be done that nobody has asked for yet. */
const toAskFor = (f: Facts): readonly Rec[] => all(f, Postmortem).filter((r) => ours(r) && stillToDo(r) && !all(f, Request).some(idIs(requestIdFor(CorrectiveAction, called(CorrectiveAction, WRONG, dayOf(r))))));
/** The id of a new event: the day it is written down, and a number when it is not the first that day. None while an earlier one has no account or a step nobody asked for, because that one is finished first. */
const newEvent = (f: Facts): string | null => {
  const id = `${WRONG}-${f.today}`, today = all(f, EhsEvent).filter((r) => r.id.startsWith(id));
  if (toAskFor(f).length || today.some((e) => !accountOf(f, e))) return null;
  return today.length ? `${id}-${today.length + 1}` : id;
};
/** What the records show that may have let it happen, for the people there to say yes or no to. */
const mayHaveLetIt = (f: Facts): string => [
  ...(work(f).length ? [] : ["the work has no written steps"]),
  ...work(f).filter((r) => stepsOf(r).every((s) => s.caution === undefined)).map((r) => `the written steps of ${String(r.value["name"])} warn of no danger`),
  ...held(f).filter((r) => !safeguards(r).length).map((r) => `none of the safeguards for ${String(r.value["name"])} is on the shelf`),
].join("; ") || "nothing that may have let it happen";

export const program = process(e13_9_2, {
  title: "Develop EHS program",
  activities: {
    "13.9.2.1": activity({
      title: "Identify regulatory and stakeholder requirements",
      entry: someoneWorks,
      exit: leftBehind("the duties the register lacks are asked for, and the ones it has stand under safe work or care for the environment", [
        { record: Request, which: requestsFor(Obligation, CLEAN), fields: RAISED },
        ...SUBJECTS.map(({ id }) => ({ record: MaterialTopic, which: idIs(id), fields: ["id", "name", "pillar", "value_chain", "effect", "obligations", "reason", "status"] })),
      ], [Lease, HazardousSubstance, Obligation]),
      tasks: {
        "13.9.2.1.N1": request({
          title: "Ask for the duties the register lacks", from: "13.9.2.1", wants: Obligation, subject: CLEAN, reads: [TeamPlan], mayRead: [Lease, HazardousSubstance, Obligation], prompt: prompts.missingDuties,
          due: (f) => {
            const leases = all(f, Lease), substances = all(f, HazardousSubstance);
            return [{
              inputs: { roles: filled(f), places: show(leases, "kind", "counterparty", "insurance_required", "status"), substances: show(substances, "name", "hazard_classes", "quantity", "status"), duties: show(duties(f), "title", "basis", "status") },
              basis: [...basisOf(TeamPlan, all(f, TeamPlan)), ...basisOf(Lease, leases), ...basisOf(HazardousSubstance, substances), ...basisOf(Obligation, duties(f))],
            }];
          },
        }),
        "13.9.2.1.N2": task.worker.generate({
          title: "Put the duties under safe work and under the environment", act: create(MaterialTopic, "id", { ids: [SAFETY, CARE] }), reads: [TeamPlan], mayRead: [Lease, HazardousSubstance, Obligation],
          prompt: prompts.underOneSubject, fills: ["effect", "obligations"], refuse: strangeDuty,
          each: (f) => SUBJECTS.map(({ id, name, pillar }) => ({
            about: id, inputs: { subject: name, roles: filled(f), places: show(all(f, Lease), "kind", "status"), substances: show(all(f, HazardousSubstance), "name", "status"), duties: show(applying(f), "title", "basis") },
            fixed: { id, name, pillar, value_chain: ["own-operations"], status: "proposed" },
          })),
        }),
        "13.9.2.1.N3": task.person({
          title: "Say whether each subject matters enough to manage", act: modify(MaterialTopic, ["reason", "status"], { ids: [SAFETY, CARE] }), reads: [TeamPlan], mayRead: [Lease, HazardousSubstance, Obligation],
          asks: { id: "material", text: "For each of these subjects: is what the business does large enough that you must manage it and tell others about it? If yes, say why. If no, say no and why not, and the subject is closed with that reason." },
          only: isSubject, fill: ["reason"], confirm: { status: "active" }, whyNo: true, reject: (why) => ({ status: "retired", reason: why }),
        }),
      },
    }),
    "13.9.2.2": activity({
      title: "Assess future risks and opportunities",
      entry: workWritten,
      exit: leftBehind("the dangers of the work are asked to be put on the register, with what holds them back and what is missing", [
        { record: Project, which: (r) => r.id.startsWith(CHANCE), fields: ["id", "name", "purpose", "sponsor", "benefits", "portfolio", "status"], unless: "no chance to work more safely or cleanly is worth keeping" },
        { record: Request, which: requestsFor(Risk, HARM), fields: RAISED },
        { record: Request, which: requestsFor(Control, HARM), fields: RAISED, unless: "no safeguard is on the shelf" },
        { record: Request, which: requestsFor(CorrectiveAction, HARM), fields: RAISED, unless: "no protection is missing" },
      ], [Risk, HazardousSubstance, Postmortem]),
      tasks: {
        "13.9.2.2.N1": request({
          title: "Ask for the dangers that are not on the register", from: "13.9.2.2", wants: Risk, subject: HARM, reads: [Process], mayRead: [Risk, HazardousSubstance, Postmortem], prompt: prompts.dangers,
          due: (f) => {
            const substances = all(f, HazardousSubstance);
            return [{
              inputs: { work: show(work(f), "name", "steps"), substances: show(substances, "name", "hazard_classes", "status", "location"), went_wrong: show(accidents(f), "title", "summary", "contributing_causes", "status"), dangers: show(dangers(f), "title", "cause", "status") },
              basis: [...basisOf(Process, work(f)), ...basisOf(HazardousSubstance, substances), ...basisOf(Postmortem, accidents(f)), ...basisOf(Risk, dangers(f))],
            }];
          },
        }),
        "13.9.2.2.N2": request({
          title: "Ask for what already holds the dangers back", from: "13.9.2.2", wants: Control, subject: HARM, reads: [Process], mayRead: [Risk, HazardousSubstance], prompt: prompts.safeguardsHeld,
          due: (f) => (guarded(f).length ? [{
            inputs: { work: show(work(f), "name", "owner", "steps"), substances: show(guarded(f), "name", "controls_held"), dangers: show(dangers(f), "title", "status") },
            basis: [...basisOf(Process, work(f)), ...basisOf(HazardousSubstance, guarded(f)), ...basisOf(Risk, dangers(f))],
          }] : []),
        }),
        "13.9.2.2.N3": request({
          title: "Ask for the protection that is missing", from: "13.9.2.2", wants: CorrectiveAction, subject: HARM, reads: [Process], mayRead: [HazardousSubstance], prompt: prompts.protectionMissing,
          due: (f) => (unprotected(f).length ? [{
            inputs: { today: f.today, work: show(work(f), "name", "owner"), substances: show(unprotected(f), "name", "protection", "controls_held") },
            basis: [...basisOf(Process, work(f)), ...basisOf(HazardousSubstance, unprotected(f))],
          }] : []),
        }),
        "13.9.2.2.N4": leaving(task.worker.generate({
          title: "Find a chance to work more safely or cleanly", act: create(Project, "id", { ids: [CHANCE] }), reads: [Process], mayRead: [Risk, HazardousSubstance], prompt: prompts.saferOrCleaner, fills: ["name", "purpose"],
          each: (f) => { const id = `${CHANCE}-${f.today}`; return [{
            about: id, inputs: { work: show(work(f), "name", "steps"), substances: show(all(f, HazardousSubstance), "name", "protection", "status"), dangers: show(dangers(f), "title", "consequence", "status") },
            fixed: { id, portfolio: PORTFOLIO, status: "proposed" },
          }]; },
        }), ["sponsor", "benefits"]),
        "13.9.2.2.N5": task.person({
          title: "Say whether the chance is worth keeping", act: create(Project, "id", { ids: [CHANCE] }), reads: [Process], mayRead: [Risk, HazardousSubstance],
          asks: { id: "chance", text: "Is this change worth keeping as a piece of work? If so, who would answer for it, and what would it be worth: fewer injuries, less waste, less money spent, how much and to whom? Say no when it is not." },
          only: (r) => r.id.startsWith(CHANCE), fill: ["sponsor", "benefits"], confirm: {},
        }),
      },
    }),
    "13.9.2.3": activity({
      title: "Create EHS policy",
      entry: bound,
      exit: leftBehind("the promise on safe work is signed and the policy that states it is asked for", [
        { record: DecisionRecord, which: idIs(PROMISE), fields: ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "provenance", "status"] },
        { record: Process, which: idIs(HURT), fields: ["id", "name", "purpose", "trigger", "owner", "steps", "status"], unless: "what to do when someone is hurt is written down already" },
        { record: Request, which: requestsFor(Policy, RULES), fields: RAISED },
      ], [Risk]),
      tasks: {
        "13.9.2.3.N1": leaving(task.worker.generate({
          title: "List the ways to put the promise", act: create(DecisionRecord, "id", { ids: [PROMISE] }), reads: [Obligation], mayRead: [Risk], prompt: prompts.waysToPromise, fills: ["options"],
          each: (f) => [{
            about: PROMISE, inputs: { duties: show(applying(f), "title", "basis"), dangers: show(open(f), "title", "treatment", "status"), closed_dangers: show(closed(f), "title", "treatment") },
            fixed: { id: PROMISE, question: "What do we promise about safe work and the environment, and what is the least everyone must do?", status: "open" },
          }],
        }), ["answer", "reasons", "decided_by"]),
        "13.9.2.3.N2": task.person({
          title: "Choose the promise and sign it", act: create(DecisionRecord, "id", { ids: [PROMISE] }), reads: [Obligation], mayRead: [Risk],
          asks: { id: "promise", text: "Which of these will you put your name to, why this much and not more or less, and who signs it for the business? A yes says that you agree to these words as they stand, and puts your name and today's date under them." },
          only: (r) => r.id === PROMISE && r.value["status"] !== "decided", fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
        }),
        "13.9.2.3.N3": leaving(task.worker.generate({
          title: "Write what to do when someone is hurt", act: create(Process, "id", { ids: [HURT] }), reads: [Obligation], mayRead: [Risk], prompt: prompts.whenSomeoneIsHurt, fills: ["name", "purpose", "trigger", "steps"],
          each: (f) => [{
            about: HURT, inputs: { duties: show(applying(f), "title", "basis"), dangers: show(open(f), "title", "cause", "consequence", "treatment_plan", "status"), closed_dangers: show(closed(f), "title", "cause", "consequence") }, fixed: { id: HURT, status: "draft" },
          }],
        }), ["owner"]),
        "13.9.2.3.N4": task.person({
          title: "Say who makes sure everyone knows the steps", act: create(Process, "id", { ids: [HURT] }), reads: [Obligation], mayRead: [Risk],
          asks: { id: "hurt", text: "Are these steps written down already? If they are, say no. If not, who makes sure everyone knows them?" }, only: idIs(HURT), fill: ["owner"], confirm: {},
        }),
        "13.9.2.3.N5": request({
          title: "Ask for the policy that states the promise", from: "13.9.2.3", wants: Policy, subject: RULES, reads: [Obligation, DecisionRecord], mayRead: [Risk], prompt: prompts.promiseAsPolicy,
          due: (f) => all(f, DecisionRecord).filter((r) => r.id === PROMISE && r.value["status"] === "decided").map((promise) => ({
            inputs: { promise: promise.value["answer"], duties: show(applying(f), "title", "basis"), dangers: dangers(f).length ? show(open(f), "title", "treatment_plan", "status") : "none was ever put on record", closed_dangers: show(closed(f), "title", "treatment_plan") }, basis: [...basisOf(Obligation, applying(f)), ...basisOf(Risk, open(f))],
          })),
        }),
      },
    }),
    "13.9.2.4": activity({
      title: "Record and manage EHS events",
      entry: anytime,
      exit: leftBehind("the event is on record with an account of why it happened, and each step still to be done is asked for", [
        { record: EhsEvent, which: ours, fields: ["id", "kind", "happened_on", "place", "what_happened", "recordable", "report", "postmortem", "status"] },
        { record: Postmortem, which: ours, fields: ["id", "title", "date", "trigger", "summary", "contributing_causes", "actions", "status"] },
        { record: Request, which: requestsFor(CorrectiveAction, WRONG), fields: RAISED, unless: "every step against a repeat is done" },
      ], [Process, HazardousSubstance, Obligation]),
      tasks: {
        "13.9.2.4.N1": leaving(task.code.compute({
          title: "Open the record of what happened", act: create(EhsEvent, "id", { ids: [WRONG] }), reads: [], mayRead: [EhsEvent, Postmortem, Request],
          compute: (f) => { const id = newEvent(f); return id === null ? [] : [{ id, value: { id, postmortem: id, status: "open" } }]; },
        }), ["kind", "happened_on", "place", "what_happened", "recordable", "report"]),
        "13.9.2.4.N2": task.person({
          title: "Tell what happened", act: create(EhsEvent, "id", { ids: [WRONG] }), reads: [], mayRead: [Obligation],
          asks: { id: "event", text: "What happened? Say whether it was an injury, an illness, a spill, a near miss, something unsafe that was seen, or damage, and on which day and where. Tell it from just before to just after, name nobody and give no medical detail. Does the law want it in an injury log? Must an authority be told, by when, and has it been done? If anyone was hurt, say how many and how badly. If anything spilled, say how far it got." },
          shows: (_r, f) => { const known = duties(f).filter((d) => d.value["kind"] === "notice" || d.value["kind"] === "report"); return known.length ? `the duties to report on record are ${known.map((d) => `${String(d.value["title"])} (${d.id}, ${String(d.value["status"])})`).join(" and ")}` : "no duty to report is on record, so ask the safety authority today if anyone was hurt"; },
          only: ours, fill: ["kind", "happened_on", "place", "what_happened", "recordable", "report"], mayFill: ["time", "people", "harm", "release_reached", "substance"], confirm: {},
        }),
        "13.9.2.4.N3": leaving(task.code.compute({
          title: "Open the account of why it happened", act: create(Postmortem, "id", { ids: [WRONG] }), reads: [EhsEvent],
          mayRead: [Postmortem],
          compute: (f) => all(f, EhsEvent).filter((e) => ours(e) && !accountOf(f, e)).map((e) => ({ id: e.id, value: { id: e.id, date: e.value["happened_on"], trigger: "requested", summary: e.value["what_happened"], status: "draft" } })),
        }), ["title", "contributing_causes", "actions"]),
        "13.9.2.4.N4": task.person({
          title: "Say why it happened and what would have stopped it", act: create(Postmortem, "id", { ids: [WRONG] }), reads: [EhsEvent], mayRead: [Process, HazardousSubstance],
          asks: { id: "account", text: "What happened, in one line with no names? What about the place, the tools or the way of working let it happen? Name things, and not people. What would have stopped it, who will do that, by when, and is it done already?" },
          shows: (_r, f) => `the records show ${mayHaveLetIt(f)}`,
          only: ours, fill: ["title", "contributing_causes", "actions"], confirm: {},
        }),
        "13.9.2.4.N5": request({
          title: "Ask for the steps that are still to be done", from: "13.9.2.4", wants: CorrectiveAction, subject: WRONG, reads: [Postmortem], mayRead: [EhsEvent, Request, Process, HazardousSubstance, Obligation], prompt: prompts.repairs,
          due: (f) => toAskFor(f).map((account) => ({
            of: dayOf(account),
            inputs: {
              account: show([account], "title", "date", "summary", "contributing_causes", "actions"), event: show(all(f, EhsEvent).filter(idIs(account.id)), "kind", "place", "harm", "recordable", "report"), work: show(active(f), "name", "steps"),
              substances: show(held(f), "name", "protection", "controls_held"), duties: show(duties(f), "title", "basis", "status"),
            },
            basis: [...basisOf(Process, active(f)), ...basisOf(HazardousSubstance, held(f)), ...basisOf(Obligation, duties(f))],
          })),
        }),
      },
    }),
  },
  triggers: [
    { kind: "request" }, changed(TeamPlan, ["roles"]), changed(Lease, ["insurance_required"]), changed(HazardousSubstance, ["quantity", "location", "hazard_classes"]),
    changed(Process, ["steps"]), changed(Postmortem, ["contributing_causes"]), changed(Obligation, ["title", "basis"]),
  ],
});
