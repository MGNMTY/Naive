// capabilities 13.6.3 "Define content systems of record and storage requirements". packages/naive/importers/generate-programs.ts wrote its
// skeleton from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written here by pull request.
//
// Both activities do what ./writes.ts says of them. The founder decides who may reach content and how long it is kept. The records that
// put those answers into force belong to other functions, so each is asked for with a request. 13.6.4 reads both decisions by their ids.

import { e13_6_3 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { LegalHold } from "../../../../records/types/legal-hold.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";

/** What each prompt says of a map that is not there or not filled in. */
const NO_MAP = "When has_map is false, say that no map of content was read, and speak of the business's own folder as a whole. When there is a map and it lists no kinds, the founder looks after everything until the map names others.";

/** What each prompt says of a law that is on the register and does not bind the business. */
const NOT_OURS = "A law that does not apply closes nothing, so rest nothing on it.";

/** The prompts this program sends (B15 rule 8), each named and read as text. */
export const prompts = {
  waysToShareContent: {
    id: "waysToShareContent",
    text: `List the ways this business could share out who sees and who changes its content. Give at least two, each in one plain sentence, from everyone sees everything to each role sees only its own. Use only the roles and the kinds of content you are given. Leave out of every open way what a law or contract on the list protects, and say so in the sentence. When no law applies, name none. ${NOT_OURS} ${NO_MAP} Do not say which way is best, because a person chooses.`,
  },
  whoSeesWhat: {
    id: "whoSeesWhat",
    text: `Say what a policy on who sees which content must hold: which content it covers, that a person sees what their work needs and no more, the levels of care, and what puts content in each level. Name the law and its section where one closes something. When has_register is false, say that no law was looked at and that the levels rest on the founder's own judgment. When there is a register and no law on it applies, rest them on the founder's judgment. ${NOT_OURS} ${NO_MAP} Do not say that the founder has already agreed to any of it.`,
  },
  whatEachRoleSees: {
    id: "whatEachRoleSees",
    text: `For each role, name the kinds of content it may see. A role sees the kinds it looks after, and another kind only where its work needs it. ${NO_MAP} With no kinds to share out, each role sees only what the founder opens to it.`,
  },
  whatEachRoleChanges: {
    id: "whatEachRoleChanges",
    text: `For each role, name the kinds of content it may add to or change. A role changes the kinds it looks after, and never one it may not see. Say which kinds it may only read. ${NO_MAP} With no kinds to share out, each role changes only what the founder names, until the map says who looks after what.`,
  },
  whoWritesOutside: {
    id: "whoWritesOutside",
    text: `Say who may write something that leaves the business, and what the founder must agree to before it goes out. Name the roles you are given, because they are the ones with the right to promise things in public. Where a law on the list protects something, the founder agrees first to anything that touches it. With no law on the list, the founder agrees first to anything that is not an answer to a customer. ${NOT_OURS}`,
  },
  whoLetsSomeoneIn: {
    id: "whoLetsSomeoneIn",
    text: `Say who may let someone see content that their role does not give them, and who may not do it alone. Name the kinds of content and the roles you are given. ${NO_MAP}`,
  },
  whoCanStillGetIn: {
    id: "whoCanStillGetIn",
    text: `Say what a regular look at who can open the content must be: how often, who does it, what list is read, and what it leaves behind. It is also done on the day someone leaves. Name the kinds of content, the places it is kept in and what each law on the list protects. ${NO_MAP}`,
  },
  waysToKeepContent: {
    id: "waysToKeepContent",
    text: `List the ways this business could settle how long it keeps each kind of content and what happens to it then. Give at least two, each in one plain sentence. None may be shorter than a law or contract on the list demands. Say what a longer one would cost to look after when the records show it. ${NO_MAP} When a dispute has frozen some content, say in one of the ways that it is kept until the dispute is over. Do not say which way is best, because a person chooses.`,
  },
  keepingTimes: {
    id: "keepingTimes",
    text: `Ask for the schedule of how long content is kept. For each kind, say what counts as one, how long it is kept, the event the time runs from, and whether it is then deleted, archived or read by a person first. Name the law and its section where one sets the time. When the map lists no kinds, or there is no map, give one line for everything in the business's own folder and one for each kind a law names. When has_map is false, also say that no map of content was read, so other places were not looked at. Follow the answer in the decision for everything no law covers.`,
  },
  placesToDescribe: {
    id: "placesToDescribe",
    text: "Each place you are given is named on the map of content and not described there. For each one, say what is kept in it and who looks after that. Ask what the place is, and whether anything that a law on the list says must be kept is there too.",
  },
  kindsWithNoLaw: {
    id: "kindsWithNoLaw",
    text: "Say which kinds of content have a law or contract on the list that sets how long they are kept, and which have none. Ask, for each kind that has none, which law or contract sets it, or whether none does. Name every kind you are given, and claim no law that is not on the list.",
  },
  policyOnKeeping: {
    id: "policyOnKeeping",
    text: "Say what a policy on keeping content must hold: the decision it rests on, that it starts once it is approved, that it is read again in a year, and who keeps which kind. Name the person who answers for each law and the keeper of each kind of content. Ask which earlier policy it replaces, or say that it replaces none when the records show none.",
  },
} as const;

const REACH = "who-may-reach-our-content", KEEP = "how-long-we-keep-content";
type Role = { readonly id: string; readonly name?: string; readonly status?: string; readonly authority?: readonly string[] };
type Rule = { readonly record: string; readonly owner?: string; readonly system_of_record?: string };
type Place = { readonly id: string };
/** The map of what is kept where. There is one, or none. */
const maps = (f: Facts): readonly Rec[] => all(f, KnowledgeSources);
const rules = (f: Facts): readonly Rule[] => maps(f).flatMap((r) => (r.value["rules"] as readonly Rule[] | undefined) ?? []);
const places = (f: Facts): readonly Place[] => maps(f).flatMap((r) => (r.value["sources"] as readonly Place[] | undefined) ?? []);
/** The roles somebody fills. Nobody can be let in as a role that stands empty. */
const roles = (f: Facts): readonly Role[] => all(f, TeamPlan).flatMap((r) => (r.value["roles"] as readonly Role[] | undefined) ?? []).filter((r) => r.status === "filled");
/** The laws and contracts that apply to the business. */
const duties = (f: Facts): readonly Rec[] => all(f, Obligation).filter((r) => r.value["status"] !== "not-applicable");
const speaksOutside = (r: Role): boolean => r.authority?.includes("public-commitment") ?? false;
/** Whether some role could be let in to content that is not its own. With no kinds named, every kind is the founder's. */
const someoneToLetIn = (f: Facts): boolean => roles(f).some((r) => !rules(f).length || rules(f).some((x) => x.owner !== r.id));
/** The places that rules name and the map does not describe. The business's own folder needs no description. */
const undescribed = (f: Facts): readonly Rule[] => rules(f).filter((x) => x.system_of_record !== undefined && x.system_of_record !== "venture" && !places(f).some((p) => p.id === x.system_of_record));
/** Whether a kind of content has a keeper who does not answer for any of the laws. */
const anotherKeeper = (f: Facts): boolean => rules(f).some((x) => x.owner !== undefined && !duties(f).some((d) => d.value["owner"] === x.owner));

const kinds = (f: Facts) => ({ has_map: maps(f).length > 0, kinds: rules(f).map((x) => ({ kind: x.record, kept_in: x.system_of_record, looked_after_by: x.owner })) });
const filled = (f: Facts) => roles(f).map((r) => ({ id: r.id, name: r.name, may_promise_in_public: speaksOutside(r) }));
const laws = (f: Facts) => ({
  has_register: all(f, Obligation).length > 0,
  laws: duties(f).map((d) => ({ id: d.id, title: d.value["title"], basis: d.value["basis"], answers_for_it: d.value["owner"] })),
  laws_that_do_not_apply: all(f, Obligation).filter((d) => !duties(f).includes(d)).map((d) => ({ title: d.value["title"], basis: d.value["basis"] })),
});
const map = (f: Facts): readonly string[] => basisOf(KnowledgeSources, maps(f));
const plan = (f: Facts): readonly string[] => basisOf(TeamPlan, all(f, TeamPlan));
const register = (f: Facts): readonly string[] => basisOf(Obligation, duties(f));
const answer = (f: Facts) => all(f, DecisionRecord).find((r) => r.id === KEEP)?.value["answer"];
const DECIDED = ["id", "question", "options", "answer", "reasons", "decided_by", "decided_at", "status"] as const;

const whoMayReach = activity({
  title: "Define content access controls",
  entry: { says: `${placeOf(TeamPlan)} names a role that somebody fills`, reads: [placeOf(TeamPlan)], holds: (f) => roles(f).length > 0 },
  exit: leftBehind("a person decided who may see and who may change each kind of content, and the rule that says so is asked for", [
    { record: DecisionRecord, which: (r) => r.id === REACH, fields: DECIDED },
    { record: Request, which: requestsFor(Policy, "who-may-reach-content"), fields: RAISED },
    { record: Request, which: requestsFor(TeamPlan, "what-each-role-may-see"), fields: RAISED, unless: "one role looks after all content" },
    { record: Request, which: requestsFor(Permission, "what-each-role-may-change"), fields: RAISED, unless: "one role looks after all content" },
    { record: Request, which: requestsFor(PublicationPolicy, "writing-to-people-outside"), fields: RAISED, unless: "no role may promise things in public" },
    { record: Request, which: requestsFor(DecisionRights, "letting-someone-in-to-content"), fields: RAISED, unless: "one role is filled" },
    { record: Request, which: requestsFor(Control, "who-can-open-content"), fields: RAISED, unless: "no law limits who sees content" },
  ], [KnowledgeSources, Obligation]),
  tasks: {
    "13.6.3.1.N1": leaving(task.worker.generate({
      title: "List the ways to share out content", act: create(DecisionRecord, "id", { ids: [REACH] }), reads: [TeamPlan], mayRead: [KnowledgeSources, Obligation], prompt: prompts.waysToShareContent, fills: ["options"],
      each: (f) => [{ about: REACH, inputs: { roles: filled(f), ...kinds(f), ...laws(f) }, fixed: { id: REACH, question: "Who may see and who may change each kind of content?", status: "open" } }],
    }), ["answer", "reasons", "decided_by"]),
    "13.6.3.1.N2": task.person({
      title: "Decide who may reach which content", act: create(DecisionRecord, "id", { ids: [REACH] }), reads: [TeamPlan], mayRead: [KnowledgeSources, Obligation], only: (r) => r.id === REACH,
      asks: { id: "reach", text: "Which of these do you choose, and is there anything only you should see? What harm would come if the wrong person saw or changed it? Who settled this?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.6.3.1.N3": request({
      title: "Ask for the policy on who sees what", from: "13.6.3.1", wants: Policy, subject: "who-may-reach-content", reads: [TeamPlan], mayRead: [KnowledgeSources, Obligation], prompt: prompts.whoSeesWhat,
      due: (f) => [{ inputs: { ...kinds(f), ...laws(f) }, basis: [...map(f), ...register(f)] }],
    }),
    "13.6.3.1.N4": request({
      title: "Ask for what each role may see", from: "13.6.3.1", wants: TeamPlan, subject: "what-each-role-may-see", reads: [TeamPlan], mayRead: [KnowledgeSources], prompt: prompts.whatEachRoleSees,
      due: (f) => (someoneToLetIn(f) ? [{ inputs: { roles: filled(f), ...kinds(f) }, basis: [...plan(f), ...map(f)] }] : []),
    }),
    "13.6.3.1.N5": request({
      title: "Ask for what each role may change", from: "13.6.3.1", wants: Permission, subject: "what-each-role-may-change", reads: [TeamPlan], mayRead: [KnowledgeSources], prompt: prompts.whatEachRoleChanges,
      due: (f) => (someoneToLetIn(f) ? [{ inputs: { roles: filled(f), ...kinds(f) }, basis: [...plan(f), ...map(f)] }] : []),
    }),
    "13.6.3.1.N6": request({
      title: "Ask for who writes to people outside", from: "13.6.3.1", wants: PublicationPolicy, subject: "writing-to-people-outside", reads: [TeamPlan], mayRead: [Obligation], prompt: prompts.whoWritesOutside,
      due: (f) => (roles(f).some(speaksOutside) ? [{ inputs: { roles: filled(f).filter((r) => r.may_promise_in_public), ...laws(f) }, basis: [...plan(f), ...register(f)] }] : []),
    }),
    "13.6.3.1.N7": request({
      title: "Ask for who may let someone in", from: "13.6.3.1", wants: DecisionRights, subject: "letting-someone-in-to-content", reads: [TeamPlan], mayRead: [KnowledgeSources], prompt: prompts.whoLetsSomeoneIn,
      due: (f) => (roles(f).length > 1 ? [{ inputs: { roles: filled(f), ...kinds(f) }, basis: [...map(f), ...plan(f)] }] : []),
    }),
    "13.6.3.1.N8": request({
      title: "Ask for a regular look at who can get in", from: "13.6.3.1", wants: Control, subject: "who-can-open-content", reads: [Obligation], mayRead: [KnowledgeSources], prompt: prompts.whoCanStillGetIn,
      due: (f) => (duties(f).length ? [{ inputs: { ...kinds(f), places: places(f), ...laws(f) }, basis: [...map(f), ...register(f)] }] : []),
    }),
  },
});

const howLongKept = activity({
  title: "Develop content audit and retention requirements",
  entry: { says: `${placeOf(Obligation)} holds a law or contract that applies to the business`, reads: [placeOf(Obligation)], holds: (f) => duties(f).length > 0 },
  exit: leftBehind("a person decided how long each kind of content is kept, and the schedule that says it kind by kind is asked for", [
    { record: DecisionRecord, which: (r) => r.id === KEEP, fields: DECIDED },
    { record: Request, which: requestsFor(VentureDataModel, "how-long-content-is-kept"), fields: RAISED },
    { record: Request, which: requestsFor(KnowledgeSources, "places-not-described"), fields: RAISED, unless: "the map describes every place it names" },
    { record: Request, which: requestsFor(Obligation, "what-sets-how-long-content-is-kept"), fields: RAISED, unless: "there are no more kinds of content than laws" },
    { record: Request, which: requestsFor(Control, "content-past-its-time"), fields: RAISED, unless: "nothing is destroyed" },
    { record: Request, which: requestsFor(Policy, "keeping-content"), fields: RAISED, unless: "one person keeps everything" },
  ], [KnowledgeSources, LegalHold]),
  tasks: {
    "13.6.3.2.N1": leaving(task.worker.generate({
      title: "List the ways to keep content", act: create(DecisionRecord, "id", { ids: [KEEP] }), reads: [Obligation], mayRead: [KnowledgeSources, LegalHold], prompt: prompts.waysToKeepContent, fills: ["options"],
      each: (f) => [{
        about: KEEP, inputs: { ...kinds(f), ...laws(f), frozen: all(f, LegalHold).filter((r) => r.value["status"] === "active").map((r) => ({ id: r.id, matter: r.value["matter"], sources: r.value["sources"] })) },
        fixed: { id: KEEP, question: "How long do we keep each kind of content, and what happens to it then?", status: "open" },
      }],
    }), ["answer", "reasons", "decided_by"]),
    "13.6.3.2.N2": task.person({
      title: "Decide how long content is kept", act: create(DecisionRecord, "id", { ids: [KEEP] }), reads: [Obligation], mayRead: [KnowledgeSources, LegalHold], only: (r) => r.id === KEEP,
      asks: { id: "keep", text: "Which of these do you choose, and is there anything you never want destroyed? What would you miss if it were gone, and what would you rather not still be holding? Who settled this?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
    }),
    "13.6.3.2.N3": request({
      title: "Ask for the schedule of keeping times", from: "13.6.3.2", wants: VentureDataModel, subject: "how-long-content-is-kept", reads: [Obligation, DecisionRecord], mayRead: [KnowledgeSources], prompt: prompts.keepingTimes,
      due: (f) => [{ inputs: { decision: answer(f), ...kinds(f), ...laws(f) }, basis: [...map(f), ...register(f)] }],
    }),
    "13.6.3.2.N4": request({
      title: "Ask what each place is that the map only names", from: "13.6.3.2", wants: KnowledgeSources, subject: "places-not-described", reads: [KnowledgeSources, Obligation], prompt: prompts.placesToDescribe,
      due: (f) => (undescribed(f).length ? [{ inputs: { places: undescribed(f).map((x) => ({ place: x.system_of_record, holds: x.record, looked_after_by: x.owner })), described: places(f), ...laws(f) }, basis: [...map(f), ...register(f)] }] : []),
    }),
    "13.6.3.2.N5": request({
      title: "Ask which law sets the time for the other kinds", from: "13.6.3.2", wants: Obligation, subject: "what-sets-how-long-content-is-kept", reads: [KnowledgeSources, Obligation], prompt: prompts.kindsWithNoLaw,
      due: (f) => (rules(f).length > duties(f).length ? [{ inputs: { ...kinds(f), ...laws(f) }, basis: [...register(f), ...map(f)] }] : []),
    }),
    ...Object.fromEntries(requestInTheirWords({
      title: "Prepare the ask for a check of content past its time", from: "13.6.3.2", wants: Control, subject: "content-past-its-time", reads: [Obligation], mayRead: [KnowledgeSources],
      question: { id: "past-its-time", text: "Is anything destroyed once its time is up? If so, who does it, how often, and what is kept to prove it?" },
      due: (f) => [{ basis: [...map(f), ...register(f)] }],
    }).map((t, n) => [`13.6.3.2.N${6 + n}`, t])),
    "13.6.3.2.N8": request({
      title: "Ask for the policy on keeping content", from: "13.6.3.2", wants: Policy, subject: "keeping-content", reads: [KnowledgeSources, Obligation, DecisionRecord], prompt: prompts.policyOnKeeping,
      due: (f) => (anotherKeeper(f) ? [{ inputs: { decision: answer(f), ...kinds(f), ...laws(f) }, basis: [...map(f), ...register(f)] }] : []),
    }),
  },
});

export const program = process(e13_6_3, {
  title: "Define content systems of record and storage requirements",
  activities: { "13.6.3.1": whoMayReach, "13.6.3.2": howLongKept },
  triggers: [{ kind: "request" }, changed(TeamPlan, ["roles"]), changed(KnowledgeSources, ["rules"])],
  writes: [Process, DecisionRecord],
});
