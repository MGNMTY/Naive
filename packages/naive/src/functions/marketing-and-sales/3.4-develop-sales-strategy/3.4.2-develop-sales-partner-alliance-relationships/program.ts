// marketing-and-sales 3.4.2 "Develop sales partner/alliance relationships". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.
//
// Six of its activities are written, each to the specification beside its element (`what-it-writes.ts`). What a question,
// a meeting or a message rests on, and what is wrong with a draft of it, is a rule in the folder of its activity. The same
// rule sends a draft back, finds an open record that a changed input has made out of date, and is the exit check. A run
// reads what changed the next time it is started, because the program starts on request.
//
// A person is asked for what no record holds: the day agreed with a customer, what must be ready before a promotion opens,
// and who sent a message and how. The partner, the customer and the campaign records are read here and never made.

import { e3_4_2 } from "./element.ts";
import { create, modify, own } from "../../../../engine/program/acts.ts";
import { activity, changed, ofOwn, process, reaches, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E3_1_1 } from "../../handles.ts";
import { Campaign } from "../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../records/types/channel.record.ts";
import { Contract } from "../../../../records/types/contract.record.ts";
import { Customer } from "../../../../records/types/customer.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Meeting } from "../../../../records/types/meeting.record.ts";
import { Partner } from "../../../../records/types/partner.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { Segment } from "../../../../records/types/segment.record.ts";
import { besideTheirs, DRAFTED } from "../../reasons-and-choices.ts";
import { drafted, needs, nothingWrong, thisMoment } from "../../what-a-run-reads.ts";
import { PROGRAM, partnerChannels, programInputs, programProblem, programQuestion, programQuestionOf } from "./3.4.2.2-design-alliance-programs-and-methods-for-selecting-and-managing-relationships/alliance-program.ts";
import { NONE, SELECTION, canChoose, candidateFiles, selectionInputs, selectionProblem, selectionQuestion, selections } from "./3.4.2.3-select-alliances/alliance-selection.ts";
import { PLANNING, dayProblem, lacksDay, nameOf, planned, planningInputs, planningMoved, planningProblem, sessions } from "./3.4.2.6-conduct-planning-activities-for-major-trade-customers/trade-planning.ts";
import { OPTIONS, RENEWAL, changedPlans, dueOf, newPlanInputs, newPlanProblem, renewalInputs, renewalMoved, renewalProblem, renewalQuestion, renewals, withNewPlan } from "./3.4.2.7-develop-partner-and-alliance-management-strategies/alliance-renewal.ts";
import { datedPrograms, lacksLines, linesProblem, programShown } from "./3.4.2.10-develop-promotional-and-category-management-calendars-trade-marketing-calendars/trade-schedule.ts";
import { NOTICE, aboutProblem, isUnsent, notices, toTell } from "./3.4.2.12-communicate-planning-information-to-customer-teams/trade-notice.ts";
import { unknown } from "./trade-programs.ts";

/** What every prompt that drafts reasons says of a citation. */
const CITING = "Each reason is a claim, its kind (for, against or context) and one citation whose ref is the cite value the input gives beside that record, letter for letter. Give one reason for each record in the inputs that has a cite value, and none that rests on anything else.";
const PROPOSED_BY = "Give each choice an id of its own in lower case words joined by hyphens, a label, why, and proposed_by with kind agent.";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  designProgram: {
    id: "designProgram",
    text: `The business sells through partners, and a person is to choose how it picks them and works with them. Read the partner channels, the segments and the products. Write at least two ways to run the partner program that differ in who may join. Say in each one how a partner is chosen, what it gets, what it owes in return and how either side ends it. If products has any, say in at least one choice, by its name, which product a partner is sent, using only what its description says of it. If products is empty, name none. ${PROPOSED_BY} Then write the reasons that speak for or against partners here. For a segment, name it and say how its buyers buy in the words of one of its buying_behaviour lines, and what that means for selling through partners. For a channel, name every intermediary that has a name and say its work in the words its does list uses. ${CITING} Say nothing the inputs do not say. Do not recommend one, because a person decides.`,
  },
  weighCandidates: {
    id: "weighCandidates",
    text: `A person is to choose which partner to take on next, or none. Read the candidates, the partner program and the risks. Write one choice for each candidate and no other: its id and its evidence as given, a label that names its party, and why, which says what it is for in the words of its purpose. Set proposed_by with kind agent. Then write the reasons. If partner_program is given, one reason of kind context says how the program chooses, with the words in says as they stand. For each risk, one reason of kind against names the candidate it is about, says its title in its own words, and then its treatment_plan in its own words, or "No plan for it is on record." when there is none. ${CITING} With no partner program and no risk, answer with an empty list of reasons, and never say that there is no risk. Do not recommend one, because a person decides.`,
  },
  planMeeting: {
    id: "planMeeting",
    text: "The business has to agree a promotion with a customer before it opens. Read the promotion, the customer and the late orders. Write the goal in one sentence: what the two sides have to agree, naming the customer, the promotion and the day it opens. When a meeting is given it was called already, so keep the name of the customer as its goal has it. Then write the agenda. One item or more say what the promotion needs from either side: name the promotion, and name each product by its id as given. Then one item for each late order and for no other order: its id is the order's id, and its title names the product, the day it was ordered (issue_date) and the day it was promised for (promised_by). Write every day as it is given, year first. Every item has the promotion's owner as owner and status pending. Promise nothing, and give no quantity or day that is not in the inputs.",
  },
  agreeDay: {
    id: "agreeDay",
    text: "Which day and time did you agree with this customer for the planning meeting? Give it once the customer has agreed to it. It has to come before the promotion opens.",
  },
  askRenewal: {
    id: "askRenewal",
    text: `A partnership comes up for renewal, and a person is to choose whether to keep it, widen it, narrow it or leave it. Read the partner, its contracts and the risks. Write the reasons, and only these. If the partner has a purpose, one of kind context says what the partnership is for, in the words of its purpose. For each contract, one of kind context says how it renews, and holds the words in its say value as they stand. When those words say that the last day to choose is not known, add that no record says how many days of notice stop the renewal, and name who holds the partnership (holds_the_partnership), who is asked for them. With no contract, one of kind context says "No contract in force with this partner is on record." and has no citation. For each risk, one of kind against says its title in its own words, and then its treatment_plan in its own words, or "No plan against it is on record." when there is none. ${CITING} Do not recommend one, because a person decides.`,
  },
  offerNewPlan: {
    id: "offerNewPlan",
    text: `A person chose how a partnership goes on, and since then the plan against a risk that choice rested on has changed. Their choice stands. Write one choice for them to approve or leave: the same choice with the new plan. Its label begins with the words in chosen as they stand, says which risk the plan is against, and gives each new treatment_plan in its own words. Its why says what the plan was then, from reasons_then, and that it has changed since. Do not write any other choice and do not advise a different one. ${PROPOSED_BY}`,
  },
  sayWhatIsReady: {
    id: "sayWhatIsReady",
    text: "What must be ready before this trade program opens, by which day and by whom, and which season, holiday or theme is it timed to? Give the lines of its schedule: one activity for the days it is up, from its first day to its last, and one deadline for each thing that must be ready first, such as stock, material or approval. Say on each line what it is, who owns it and what it is timed to. When the program has moved, give new days for the lines that are not done yet, and leave the lines that are done or called off as they are.",
  },
  wordNotice: {
    id: "wordNotice",
    text: "The business is to tell a customer's team about a promotion. Write about: one line that says what the message is about, with the name of the promotion and the day it starts and the day it ends, each written as it is given, year first. Give no other day, and say nothing that is not in the inputs. A person reads this line before they say that the message went out.",
  },
  sayItWentOut: {
    id: "sayItWentOut",
    text: "Did this message go out to the customer? Say yes once it has, and give who sent it (by) and the channel it really went out on (channel).",
  },
} as const;

/** The decision each activity may write, by how its id begins, so no two of them meet on one. */
const names = { program: { ids: [PROGRAM] }, selection: { ids: [SELECTION] }, renewal: { ids: [RENEWAL] }, planning: { ids: [PLANNING] }, notice: { ids: [NOTICE] } } as const;
/** Every question this process puts to a person. The choice of a partner rests on what was chosen for the partner program. */
const QUESTIONS = own(DecisionRecord, [PROGRAM, SELECTION, RENEWAL]);

export const program = process(e3_4_2, {
  title: "Develop sales partner/alliance relationships",
  // One try, because what is missing after it is a person's: a day they agreed, a customer nobody has on record, or a yes.
  maxTries: 1,
  activities: {
    "3.4.2.1": activity({
      title: "Identify alliance opportunities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.2": activity({
      title: "Design alliance programs and methods for selecting and managing relationships",
      entry: needs("a channel that reaches buyers through a partner is in use or proposed", [Channel], (f) => partnerChannels(f).length > 0),
      exit: ofOwn("3.4.2", nothingWrong("the business has its question on the partner program, and while it is open its choices and reasons rest on the records as they are", [Channel, Segment, Product, DecisionRecord], (f) => {
        const d = programQuestionOf(f), wrong = d?.status === "open" ? programProblem(d, f) : null;
        return d ? wrong === null ? [] : [`${d.id}: ${wrong}`] : [`no decision ${PROGRAM} is there`];
      }), QUESTIONS),
      tasks: {
        "3.4.2.2.N1": task.worker.generate({
          title: "Ask how to choose partners and work with them", act: create(DecisionRecord, "id", names.program), reads: [Channel], mayRead: [Segment, Product],
          fills: ["id", "candidates", "reasons"], prompt: prompts.designProgram,
          each: (f) => programQuestionOf(f) ? [] : [{ about: PROGRAM, inputs: programInputs(f), fixed: { id: PROGRAM, question: programQuestion, status: "open", provenance: DRAFTED } }],
          refuse: (r, f) => programProblem(drafted(DecisionRecord, r), f),
          finish: (r) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), undefined) } }),
        }),
        "3.4.2.2.N2": task.worker.generate({
          title: "Bring the open question up to date", act: modify(DecisionRecord, ["candidates", "reasons"], names.program), reads: [Channel], mayRead: [Segment, Product],
          fills: ["id", "candidates", "reasons"], prompt: prompts.designProgram,
          each: (f) => { const d = programQuestionOf(f); return d?.status === "open" && programProblem(d, f) !== null ? [{ about: PROGRAM, inputs: { ...programInputs(f), choices_now: d.candidates, reasons_now: d.reasons }, fixed: { id: PROGRAM } }] : []; },
          refuse: (r, f) => programProblem(drafted(DecisionRecord, r), f),
          finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), programQuestionOf(f)) } }),
        }),
      },
    }),
    "3.4.2.3": activity({
      title: "Select alliances",
      entry: needs("a partner channel stands, and a partner still proposed says what the relationship would be for", [Channel, Partner], canChoose),
      exit: ofOwn("3.4.2", nothingWrong("each partner put forward is up for a person's choice, and every open question rests on the records as they are", [Channel, Partner, DecisionRecord, Risk], (f) => selections(f).flatMap((s) => {
        const wrong = s.now?.status === "open" ? selectionProblem(s.now, f, s) : null;
        return s.now === undefined ? [`no question ${s.id} asks about ${s.up.map((p) => p.id).join(", ")}`] : wrong === null ? [] : [`${s.id}: ${wrong}`];
      })), QUESTIONS),
      tasks: {
        "3.4.2.3.N1": task.worker.generate({
          title: "Ask which partner to take on next", act: create(DecisionRecord, "id", names.selection), reads: [Channel, Partner], mayRead: [Risk],
          fills: ["id", "candidates", "reasons"], prompt: prompts.weighCandidates,
          each: (f) => selections(f).filter((s) => s.now === undefined).map((s) => ({ about: s.id, inputs: selectionInputs(f, s), fixed: { question: selectionQuestion(s.kind), status: "open", options: [NONE], provenance: DRAFTED } })),
          refuse: (r, f) => { const s = selections(f).find((x) => x.id === r.id); return s ? selectionProblem(drafted(DecisionRecord, r), f, s) : `${r.id} is no question that is owed`; },
          finish: (r) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), undefined, (c) => ({ evidence: candidateFiles(c) })) } }),
        }),
        "3.4.2.3.N2": task.worker.generate({
          title: "Bring the open question up to date", act: modify(DecisionRecord, ["candidates", "reasons"], names.selection), reads: [Channel, Partner], mayRead: [Risk],
          fills: ["id", "candidates", "reasons"], prompt: prompts.weighCandidates,
          each: (f) => selections(f).filter((s) => s.now?.status === "open" && selectionProblem(s.now, f, s) !== null).map((s) => ({ about: s.id, inputs: selectionInputs(f, s) })),
          refuse: (r, f) => { const s = selections(f).find((x) => x.id === r.id); return s ? selectionProblem(drafted(DecisionRecord, r), f, s) : `${r.id} is no question that is owed`; },
          finish: (r, f) => ({ ...r, value: { ...r.value, candidates: besideTheirs(drafted(DecisionRecord, r), selections(f).find((s) => s.id === r.id)?.now, (c) => ({ evidence: candidateFiles(c) })) } }),
        }),
      },
    }),
    "3.4.2.4": activity({
      title: "Develop customer trade strategy and customer objectives/targets",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.5": activity({
      title: "Define trade programs and funding options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.6": activity({
      title: "Conduct planning activities for major trade customers",
      entry: needs("a trade program (a campaign) that names a customer on record has its first day and an owner", [Campaign, Customer], (f) => planned(f).some((p) => p.customer !== undefined)),
      exit: ofOwn("3.4.2", nothingWrong("each promotion still to open has its planning meeting with each customer it names, on an agreed day before it opens", [Campaign, Customer, SalesOrder, Meeting], (f) => [
        ...unknown(planned(f)),
        ...sessions(f).flatMap((s) => {
          if (!s.now) return [`no meeting ${s.id} is called`];
          const wrong = s.now.status === "planned" ? planningProblem(s.now, f, s) : null;
          return [...(wrong === null ? [] : [`${s.id}: ${wrong}`]), ...(lacksDay(s.now, f) ? [`${s.id} has no agreed day before ${s.campaign.starts}`] : [])];
        }),
      ]), own(Meeting, names.planning.ids)),
      tasks: {
        "3.4.2.6.N1": task.worker.generate({
          title: "Call the planning meeting for each promotion and customer", act: create(Meeting, "id", names.planning), reads: [Campaign, Customer], mayRead: [SalesOrder],
          fills: ["id", "goal", "agenda"], prompt: prompts.planMeeting,
          each: (f) => sessions(f).filter((s) => !s.now).map((s) => ({
            about: s.id, inputs: planningInputs(f, s),
            fixed: { title: `Planning with ${nameOf(s)}: ${s.campaign.name}`, outcome_expected: ["Each agenda item has a result"], called_by: s.campaign.owner, attendees: [{ id: s.campaign.owner, kind: "person" }], status: "planned" },
          })),
          refuse: (r, f) => { const s = sessions(f).find((x) => x.id === r.id); return s ? planningProblem(drafted(Meeting, r), f, s) : `${r.id} is no meeting that is owed`; },
        }),
        "3.4.2.6.N2": task.worker.generate({
          title: "Bring the goal and the agenda of a meeting nobody has opened up to date", act: modify(Meeting, ["goal", "agenda"], names.planning), reads: [Campaign, Customer], mayRead: [SalesOrder],
          fills: ["id", "goal", "agenda"], prompt: prompts.planMeeting,
          each: (f) => sessions(f).filter((s) => planningMoved(f, s)).map((s) => ({ about: s.id, inputs: planningInputs(f, s) })),
          refuse: (r, f) => { const s = sessions(f).find((x) => x.id === r.id); return s ? planningProblem(drafted(Meeting, r), f, s) : `${r.id} is no meeting that is owed`; },
        }),
        "3.4.2.6.N3": task.person({
          title: "Give the day agreed with the customer", act: modify(Meeting, ["scheduled_for"], names.planning), reads: [Campaign], mayRead: [Customer], asks: prompts.agreeDay,
          fill: ["scheduled_for"], confirm: () => ({}), only: (r, f) => lacksDay(drafted(Meeting, r), f),
          shows: (r, f) => { const m = drafted(Meeting, r), s = sessions(f).find((x) => x.id === m.id); return `${m.title}. ${m.goal}. The promotion opens on ${s?.campaign.starts}.${m.scheduled_for ? ` The day agreed before was ${m.scheduled_for}, and the promotion now opens before it.` : ""}`; },
          refuses: (r, f) => { const s = sessions(f).find((x) => x.id === r.id); return s ? dayProblem(drafted(Meeting, r), s.campaign.starts) : null; },
        }),
      },
    }),
    "3.4.2.7": activity({
      title: "Develop partner and alliance management strategies",
      entry: needs("a sales partner in use has a renewal date still to come", [Partner], (f) => renewals(f).length > 0),
      exit: ofOwn("3.4.2", nothingWrong("each renewal still to come has its question, with its last day and reasons as the records are, and a choice beside one whose plan has changed", [Partner, Contract, Risk, DecisionRecord], (f) => renewals(f).flatMap((r) => [
        ...(r.now ? [] : [`no question ${r.id} is there`]),
        ...(renewalMoved(f, r) && r.now ? [`${r.id}: ${renewalProblem(r.now, f, r) ?? "its last day to choose is another one now"}`] : []),
        ...changedPlans(f, r).map((x) => `${r.id} offers no choice with the new plan of ${x.id}`),
      ])), QUESTIONS),
      tasks: {
        "3.4.2.7.N1": task.worker.generate({
          title: "Ask what should happen at each renewal", act: create(DecisionRecord, "id", names.renewal), reads: [Partner], mayRead: [Contract, Risk],
          fills: ["id", "reasons"], prompt: prompts.askRenewal,
          each: (f) => renewals(f).filter((r) => !r.now).map((r) => { const due = dueOf(f, r); return { about: r.id, inputs: renewalInputs(f, r), fixed: { question: renewalQuestion(r), status: "open", options: OPTIONS, ...(due ? { due } : {}), provenance: DRAFTED } }; }),
          refuse: (d, f) => { const r = renewals(f).find((x) => x.id === d.id); return r ? renewalProblem(drafted(DecisionRecord, d), f, r) : `${d.id} is no renewal still to come`; },
        }),
        "3.4.2.7.N2": task.worker.generate({
          title: "Bring the last day and the reasons of an open question up to date", act: modify(DecisionRecord, ["due", "reasons"], names.renewal), reads: [Partner], mayRead: [Contract, Risk],
          fills: ["id", "reasons"], prompt: prompts.askRenewal,
          each: (f) => renewals(f).filter((r) => renewalMoved(f, r)).map((r) => ({ about: r.id, inputs: renewalInputs(f, r) })),
          refuse: (d, f) => { const r = renewals(f).find((x) => x.id === d.id); return r ? renewalProblem(drafted(DecisionRecord, d), f, r) : `${d.id} is no renewal still to come`; },
          // A last day that is no longer known is taken off, which a field left out of a draft would not do.
          finish: (d, f) => { const r = renewals(f).find((x) => x.id === d.id), due = r && dueOf(f, r), { due: _was, ...rest } = d.value; return { ...d, value: { ...rest, ...(due ? { due } : {}) } }; },
        }),
        "3.4.2.7.N3": task.worker.generate({
          title: "Offer the same choice with the new plan beside the one a person made", act: modify(DecisionRecord, ["candidates", "proposed"], names.renewal), reads: [Partner, Risk], mayRead: [Contract],
          fills: ["id", "candidates"], prompt: prompts.offerNewPlan,
          each: (f) => renewals(f).filter((r) => changedPlans(f, r).length > 0).map((r) => ({ about: r.id, inputs: newPlanInputs(f, r) })),
          refuse: (d, f) => { const r = renewals(f).find((x) => x.id === d.id); return r ? newPlanProblem(drafted(DecisionRecord, d), f, r) : `${d.id} is no renewal still to come`; },
          finish: (d, f) => { const r = renewals(f).find((x) => x.id === d.id); return r ? { ...d, value: withNewPlan(drafted(DecisionRecord, d), f, r) } : d; },
        }),
      },
    }),
    "3.4.2.8": activity({
      title: "Establish partner and alliance management goals",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.9": activity({
      title: "Establish partner and alliance agreements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.10": activity({
      title: "Develop promotional and category management calendars (trade marketing calendars)",
      entry: needs("a trade program (a campaign) has a first day", [Campaign], (f) => datedPrograms(f).length > 0),
      exit: nothingWrong("each trade program with a first day has a line for the days it is up, and nothing it needs is due after it opens", [Campaign], (f) => datedPrograms(f).filter((c) => lacksLines({ id: c.id, value: c }, f)).map((c) => `nobody has said what must be ready before ${c.id} opens on ${c.starts}`)),
      tasks: {
        "3.4.2.10.N1": task.person({
          title: "Say what must be ready before each trade program opens", act: modify(Campaign, ["schedule"]), reads: [Campaign], asks: prompts.sayWhatIsReady,
          fill: ["schedule"], confirm: () => ({}), only: lacksLines, shows: programShown, refuses: linesProblem,
        }),
      },
    }),
    "3.4.2.11": activity({
      title: "Create strategic and tactical sales plans by customer",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "3.4.2.12": activity({
      title: "Communicate planning information to customer teams",
      entry: needs("a trade program (a campaign) that a person has started has its days and names a customer on record", [Campaign, Customer], (f) => toTell(f).some((p) => p.customer !== undefined)),
      exit: ofOwn("3.4.2", nothingWrong("each customer of each promotion under way was told its days, and somebody said who sent it and how", [Campaign, Customer, Interaction], (f) => [
        ...unknown(toTell(f)),
        ...notices(f).filter((n) => !n.now || isUnsent(n.now, f)).map((n) => `nobody has said that ${n.who} was told of ${n.campaign.id} from ${n.campaign.starts} to ${n.campaign.ends}`),
      ]), own(Interaction, names.notice.ids)),
      tasks: {
        "3.4.2.12.N1": task.worker.generate({
          title: "Word what each customer is to be told", act: create(Interaction, "id", names.notice), reads: [Campaign, Customer],
          fills: ["id", "about"], prompt: prompts.wordNotice,
          each: (f) => notices(f).filter((n) => !n.now).map((n) => ({
            about: n.id, inputs: { promotion: n.campaign.name, starts: n.campaign.starts, ends: n.campaign.ends },
            // The moment a person is asked: they cannot give the hour themselves yet, because a record is never kept without a field its schema needs.
            fixed: { happened_at: thisMoment(), kind: "message", direction: "outbound", customer: n.who, campaign: n.campaign.id, ...(n.customer?.party ? { party: n.customer.party } : {}) },
          })),
          refuse: (r, f) => { const n = notices(f).find((x) => x.id === r.id); return n ? aboutProblem(drafted(Interaction, r).about, n) : `${r.id} is no message that is owed`; },
        }),
        "3.4.2.12.N2": task.person({
          title: "Say that the message went out, who sent it and how", act: modify(Interaction, ["by", "channel"], names.notice), reads: [Campaign, Customer], asks: prompts.sayItWentOut,
          fill: ["by", "channel"], confirm: {}, only: (r, f) => isUnsent(drafted(Interaction, r), f),
          shows: (r) => { const x = drafted(Interaction, r); return `To ${x.customer}: ${x.about}`; },
        }),
      },
    }),
  },
  // A trade program that a person starts, or whose days move, is what there is to prepare and to tell customers of.
  triggers: [{ kind: "request" }, reaches(Campaign, "active", { kind: ["trade-program"] }), changed(Campaign, ["starts", "ends"])],
  requires: { meetings: [E3_1_1] },
});
