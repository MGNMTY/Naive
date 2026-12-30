// 13.5.1.6 "Assess IT needs and engage IT function": what it does is agreed in ./writes.ts.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Requisition } from "../../../../records/types/requisition.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { caught, chosen, governed, having, notHaving, PROJECT, show, stepsOf, systems, wayChosen } from "./parts.ts";

export const prompts = {
  onePlace: {
    id: "onePlace",
    text: "Say in one sentence what people can do once the business has one place for what it knows. Work from the way of looking after knowledge that was chosen and from what the process is for. Say what people gain and name no system.",
  },
  systemMust: {
    id: "systemMust",
    text: "Say what the system that holds the business's knowledge must do: one requirement for each step of the process that no system in use serves yet, each as something that can be seen to hold. Apart from those, give the duties on security, privacy and keeping records it must meet, taken from the duties you are given that say something about information the business keeps. Leave out the other duties and any listed as not applying. Say which active goal it serves. When no active goal is given, say that none was found and that one has to be named first. When no duty is on record at all, ask for it to be checked which ones apply, and do not say there are none.",
  },
  helpForUsers: {
    id: "helpForUsers",
    text: "Say who will use the place where answers are kept, and where they turn when they are stuck. Take the users from who does each step, and send them to the owner of the process for help. Name nobody you are not given.",
  },
} as const;

const PROCESSES = placeOf(Process), PLACES = "places-where-knowledge-is-kept", SYSTEM = "system-that-holds-what-we-know", HELP = "help-with-the-place-for-knowledge";
const goals = (f: Facts): readonly Rec[] => having(f, Goal, "active");
/** The duties on record that apply to the business. */
const duties = (f: Facts): readonly Rec[] => notHaving(f, Obligation, "not-applicable");
const steps = (f: Facts) => stepsOf(caught(f)[0]);
const inASystem = (f: Facts, uses: readonly string[] = []): boolean => systems(f, "active").some((s) => uses.includes(s.id));
/** Whether somebody other than the owner of the process does one of its steps. */
const othersUseIt = (f: Facts): boolean => steps(f).some((s) => s.by !== undefined && s.by !== caught(f)[0]?.value["owner"]);
const named = (rs: readonly Rec[]): string => rs.map((r) => String(r.value["name"])).join(", ");
/** The list of systems as the person is shown it. */
const listed = (f: Facts): string => {
  const inUse = systems(f, "active"), old = systems(f, "retired");
  return `${inUse.length ? `On the list and in use: ${named(inUse)}.` : "No system in use is on the list yet."}${old.length ? ` No longer in use: ${named(old)}. Is anything worth keeping still inside?` : ""}`;
};
const stepsWritten: Guard = { says: `${PROCESSES} holds the process for keeping answers, with its steps`, reads: [PROCESSES], holds: (f) => steps(f).length > 0 };

const [placesAsked, placesTold] = requestInTheirWords({
  title: "Prepare the ask for a list of the places", from: "13.5.1.6", wants: ConfigurationItem, subject: PLACES, reads: [Process], mayRead: [ConfigurationItem],
  question: { id: "places", text: "Where is knowledge kept today, in places on this list and places that are not, and is each one to be kept, joined to another or replaced? Say no when the list is right and nothing on it is to change." },
  due: (f) => [{ basis: [...basisOf(Process, caught(f)), ...basisOf(ConfigurationItem, [...systems(f, "active"), ...systems(f, "retired")])] }],
});
const [purchaseAsked, purchaseTold] = requestInTheirWords({
  title: "Prepare the ask to buy a system", from: "13.5.1.6", wants: Requisition, subject: SYSTEM, reads: [DecisionRecord, Process], mayRead: [ConfigurationItem],
  question: { id: "purchase", text: "What may a system for this cost at most, which budget pays, by what day is it needed, and what can the systems you already pay for not do? Say no when one you already pay for will do." },
  due: (f) => [{ basis: [...basisOf(DecisionRecord, governed(f)), ...basisOf(ConfigurationItem, systems(f, "active")), ...basisOf(Process, caught(f))] }],
});

export const itNeeds = activity({
  title: "Assess IT needs and engage IT function",
  entry: both(wayChosen, stepsWritten),
  exit: leftBehind("one project says who sets up the place for what the business knows, and by when", [
    { record: Project, which: (r) => r.id.startsWith(PROJECT) && r.value["status"] !== "cancelled", fields: ["id", "name", "purpose", "kind", "sponsor", "manager", "milestones", "ends", "assumes", "status"] },
    { record: Request, which: requestsFor(ConfigurationItem, PLACES), fields: RAISED, unless: "the list of systems is right as it is" },
    { record: Request, which: requestsFor(Requirement, SYSTEM), fields: RAISED, unless: "a system in use serves every step, and no duty applies" },
    { record: Request, which: requestsFor(Service, HELP), fields: RAISED, unless: "only the owner of the process uses it" },
    { record: Request, which: requestsFor(Requisition, SYSTEM), fields: RAISED, unless: "a system already paid for will do" },
  ], [Goal, ConfigurationItem, Obligation]),
  tasks: {
    "13.5.1.6.N1": leaving(task.worker.generate({
      title: "Propose the one place for what the business knows", act: create(Project, "id", { ids: [PROJECT] }), reads: [DecisionRecord, Process], prompt: prompts.onePlace, fills: ["purpose"],
      each: (f) => [{ about: PROJECT, inputs: { way_chosen: chosen(f), process: show(caught(f), "name", "purpose") }, fixed: { id: PROJECT, name: "Bring in one way of keeping what we know", kind: "process", status: "proposed" } }],
    }), ["sponsor", "manager", "milestones", "ends", "assumes"]),
    "13.5.1.6.N2": task.person({
      title: "Say who sets up the place, and by when", act: create(Project, "id", { ids: [PROJECT] }), reads: [DecisionRecord, Process], only: (r) => r.id === PROJECT,
      asks: { id: "setUp", text: "Who answers for whether this was worth the money and the time, and who sets up the place? By when must the first page be in it, by when everything worth keeping, and by what day must everyone be using it? What do you take for granted, such as everyone being taught in time?" },
      fill: ["sponsor", "manager", "milestones", "ends", "assumes"], confirm: {},
    }),
    "13.5.1.6.N3": placesAsked,
    "13.5.1.6.N4": { ...placesTold, shows: (_r, f) => listed(f) },
    "13.5.1.6.N5": request({
      title: "Ask for what the system must do", from: "13.5.1.6", wants: Requirement, subject: SYSTEM, reads: [Process], mayRead: [Goal, ConfigurationItem, Obligation], prompt: prompts.systemMust,
      due: (f) => (steps(f).some((s) => !inASystem(f, s.uses)) || duties(f).length ? [{
        inputs: {
          steps: steps(f).map((s) => ({ ...s, a_system_in_use_serves_it: inASystem(f, s.uses) })), goals: show(notHaving(f, Goal, "superseded"), "statement", "status"),
          duties: show(duties(f), "title", "basis"), duties_that_do_not_apply: show(having(f, Obligation, "not-applicable"), "title", "basis"),
        },
        basis: [...basisOf(Process, caught(f)), ...basisOf(Goal, goals(f)), ...basisOf(Obligation, duties(f))],
      }] : []),
    }),
    "13.5.1.6.N6": request({
      title: "Ask for help for the people who will use it", from: "13.5.1.6", wants: Service, subject: HELP, reads: [Process], prompt: prompts.helpForUsers,
      due: (f) => (othersUseIt(f) ? [{ inputs: { process: show(caught(f), "name", "owner", "steps") }, basis: basisOf(Process, caught(f)) }] : []),
    }),
    "13.5.1.6.N7": purchaseAsked,
    "13.5.1.6.N8": { ...purchaseTold, shows: (_r, f) => listed(f) },
  },
});
