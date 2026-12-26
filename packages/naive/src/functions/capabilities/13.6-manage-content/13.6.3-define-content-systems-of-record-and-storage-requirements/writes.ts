// What the silent activities of 13.6.3 "Define content systems of record and storage requirements" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { KnowledgeSources } from "../../../../records/types/knowledge-sources.record.ts";
import { LegalHold } from "../../../../records/types/legal-hold.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Permission } from "../../../../records/types/permission.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

const contractsRule = {
  record: "contract", attribute: "*", phase: "*", product: "*", account: "*", actor: "*", system_of_record: "venture", owner: "test-operations",
} as const;

export const writes: Specifications = {
  "13.6.3.1": {
    leaves: "The founder has decided who may see and who may change each kind of content, and the rule that says so is asked for. Those two are always due. Each other part is asked for only where somebody besides the founder could see, change, send or open something.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on who may reach which content, which closes no content by itself, because the policy, always asked for with it, and each request due below put it into force",
        fields: {
          id: { set: "who-may-reach-our-content" },
          question: { set: "Who may see and who may change each kind of content?" },
          options: { written: ["team-plan.roles", "knowledge-sources.rules", "obligation.title"], saying: "ways of sharing content out over the roles there are, from everyone sees everything to each role sees only its own" },
          answer: { asked: "Which of these do you choose, and is there anything only you should see?" },
          reasons: { asked: "What harm would come if the wrong person saw or changed it?" },
          decided_by: { asked: "Who settled this?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "who-may-reach-our-content", question: "Who may see and who may change each kind of content?",
          options: ["Everyone sees everything, and only the owner of a kind changes it", "Everyone sees everything except pay and contracts, which only the founder and operations see"],
          answer: "Everyone sees everything except pay and contracts, which only the founder and operations see",
          reasons: [{ claim: "Test value: pay is private, and the rest is needed by all three people every day", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.6.3.1", wants: Policy, closes: [1, 2], drawn: ["knowledge-sources.rules", "obligation.title", "obligation.basis"],
        basis: ["knowledge-sources/test-source-map", "obligation/test-protect-staff-data"],
        saying: "which content the rule covers, that a person sees what their work needs and no more, the levels of care, and what puts content in each",
        about: "Test value: a policy on who sees what. It covers all content the business keeps. There are two levels, open to staff and closed. Pay, contracts and customers' personal details are closed.",
      }),
      asks({
        from: "13.6.3.1", wants: TeamPlan, closes: [4], drawn: ["team-plan.roles", "knowledge-sources.rules"], basis: ["team-plan/test-plan"],
        only_when: "a role may not see everything",
        saying: "for each role, the kinds of content it may see",
        about: "Test value: operations may see contracts and orders. Support may see orders and customer questions, and not contracts.",
      }),
      asks({
        from: "13.6.3.1", wants: Permission, closes: [5], drawn: ["team-plan.roles", "knowledge-sources.rules"], basis: ["team-plan/test-plan"],
        only_when: "a role or an agent may change less than it may see",
        saying: "for each role, the kinds of content it may add to or change, which is never wider than what it may see",
        about: "Test value: operations may change contracts. Support may add customer questions and change nothing else.",
      }),
      asks({
        from: "13.6.3.1", wants: PublicationPolicy, closes: [6], drawn: ["team-plan.roles"], basis: ["team-plan/test-plan"],
        only_when: "somebody other than the founder writes to people outside",
        saying: "who may write something that leaves the business, and who must agree before it does",
        about: "Test value: support may write to a customer. Anything public is agreed by the test founder first.",
      }),
      asks({
        from: "13.6.3.1", wants: DecisionRights, closes: [7], drawn: ["knowledge-sources.rules", "team-plan.roles"], basis: ["knowledge-sources/test-source-map"],
        only_when: "it is not on record who may let somebody in",
        saying: "who may let someone in, or let them see more than their role does",
        about: "Test value: only the test founder may open closed content to someone new.",
      }),
      asks({
        from: "13.6.3.1", wants: Control, closes: [8], drawn: ["knowledge-sources.sources", "knowledge-sources.rules"], basis: ["knowledge-sources/test-source-map"],
        only_when: "some content is closed to somebody who works here",
        saying: "the regular look at who can still get in: how often, who does it, and what it leaves behind",
        about: "Test value: every three months, and on the day someone leaves, operations reads the list of who can open each store and keeps the dated list.",
      }),
    ],
    reads: [
      {
        record: TeamPlan, for: "the roles that can be let in or kept out", needed: true,
        missing: { ask: "Who works with the business's content today, and what does each of them do?" },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "nobody fills any role on it", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "open" }] }, then: { ask: "Do you work alone? If not, who else can open the business's files?" } },
        changed: { propose_again: "A new role gets no closed content until a person says so, and the shares are proposed again with it in. For a role that goes, ending its access is asked for first." },
        taken_back: { mark: "Each right given to a role on it is marked, since the role may never have been agreed." },
      },
      {
        record: KnowledgeSources, for: "the kinds of content, where each is kept, and who owns it", needed: false,
        missing: { go_on: "All content is then in the business's own folder. It is shared out by role alone, and the result says no map of content was read.", leaves: [] },
        good: { sources: [], records: {}, rules: [contractsRule] },
        poor: { when: "it names no owner for any kind", like: { rules: [] }, then: { go_on: "The founder counts as the owner of every kind until the map names others.", leaves: [] } },
        changed: { propose_again: "A new kind of content is closed to all but its owner until the founder has said who may see it. A kind that only moves keeps its readers." },
        taken_back: { mark: "Rights on content kept in a place that was taken back are marked, because that place may still be open to someone." },
      },
      {
        record: Obligation, for: "the laws and contracts that limit who may see something", needed: false,
        missing: { go_on: "The levels rest on the founder's own judgment, and the result says no law was looked at.", leaves: [] },
        good: {
          id: "test-protect-staff-data", title: "Test value: keep staff details private", kind: "other", authority: "Test privacy office", basis: "Test privacy act, section 2", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: { go_on: "No content is closed because of it.", leaves: [] } },
        changed: { mark: "The level it sets is marked at once, because content may now be open to someone the law keeps out." },
        taken_back: { mark: "What it closed stays closed and is marked. Only a person opens it." },
      },
    ],
    tries: [],
    left: [{ contents: [3], why: "The model of what the business stores has no field yet for how closely a kind of content must be guarded." }],
  },
  "13.6.3.2": {
    leaves: "The founder has decided how long each kind of content is kept and what happens to it then, and the schedule that says it kind by kind is asked for. Those two are always due. A place, a law, a check and a policy are asked for only where one is missing.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how long content is kept, which closes no content by itself, because the schedule asked for below holds it kind by kind",
        fields: {
          id: { set: "how-long-we-keep-content" },
          question: { set: "How long do we keep each kind of content, and what happens to it then?" },
          options: { written: ["obligation.title", "obligation.basis", "knowledge-sources.rules"], saying: "ways of keeping content, none of them shorter than a law or contract demands, and what each would cost to look after" },
          answer: { asked: "Which of these do you choose, and is there anything you never want destroyed?" },
          reasons: { asked: "What would you miss if it were gone, and what would you rather not still be holding?" },
          decided_by: { asked: "Who settled this?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-long-we-keep-content", question: "How long do we keep each kind of content, and what happens to it then?",
          options: ["Keep only what a law or contract asks for, and delete the rest after two years", "Keep everything for ten years"],
          answer: "Keep only what a law or contract asks for, and delete the rest after two years",
          reasons: [{ claim: "Test value: old customer details are a risk to hold and nobody reads them", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.6.3.2", wants: VentureDataModel, closes: [1, 3], drawn: ["knowledge-sources.rules", "obligation.basis", "obligation.title"],
        basis: ["knowledge-sources/test-source-map", "obligation/test-keep-tax-records"],
        saying: "each kind of content and what counts as one, how long it is kept, the event the time runs from, and whether it is then deleted, archived or read by a person first",
        about: "Test value: an invoice is a bill sent to a customer. It is kept seven years from the end of the tax year it falls in, and then deleted.",
      }),
      asks({
        from: "13.6.3.2", wants: KnowledgeSources, closes: [2], drawn: ["knowledge-sources.rules", "knowledge-sources.sources"], basis: ["knowledge-sources/test-source-map"],
        only_when: "a kind of content has no place or no keeper on the map",
        saying: "the place and the keeper of each kind of content that the map does not name yet, since content nobody keeps is never disposed of",
        about: "Test value: job applications have no place on the map. They are kept in the business's own folder, and the test founder looks after them.",
      }),
      asks({
        from: "13.6.3.2", wants: Obligation, closes: [4], drawn: ["obligation.title", "obligation.basis", "knowledge-sources.rules"], basis: ["obligation/test-keep-tax-records"],
        only_when: "a kind of content is kept for a time that no law or contract on the register sets",
        saying: "each kind of content whose keeping time rests on no law or contract on the register, so that its owner can say which one sets it, or that none does",
        about: "Test value: tax papers have a law behind them on the register. Job applications have none. Please say which law or contract sets how long they are kept.",
      }),
      asks({
        from: "13.6.3.2", wants: Control, closes: [6], drawn: ["knowledge-sources.rules", "obligation.owner"], basis: ["knowledge-sources/test-source-map"],
        only_when: "some kind of content is destroyed once its time is up",
        saying: "the regular check of content against the schedule: how often, by whom, and what is kept to prove that something was destroyed",
        about: "Test value: once a year in January, operations goes through each kind, deletes what is past its time, and keeps a dated list of what was deleted.",
      }),
      asks({
        from: "13.6.3.2", wants: Policy, closes: [7], drawn: ["knowledge-sources.rules", "obligation.title"], basis: ["obligation/test-keep-tax-records"],
        only_when: "somebody other than the founder keeps or destroys content",
        saying: "the schedule as a rule the business binds itself to: the decision behind it, the day it starts, which earlier one it replaces, and the day it is read again",
        about: "Test value: a policy on keeping content. It rests on the test founder's decision of January 2, starts on February 1, replaces none, and is read again in a year.",
      }),
    ],
    reads: [
      {
        record: Obligation, for: "how long a law or contract says something must be kept", needed: true,
        missing: { ask: "Which papers does your tax office or a contract say you must keep, and for how long? A schedule without this could destroy something you need." },
        good: {
          id: "test-keep-tax-records", title: "Test value: keep tax records for seven years", kind: "tax", authority: "Test tax office", basis: "Test tax act, section 1", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "none of them applies to the business", like: { status: "not-applicable" }, then: { ask: "Is there truly no law or contract that says how long to keep anything, tax papers included?" } },
        changed: { mark: "The kinds it covers are marked and nothing of theirs is destroyed until a person has looked, because the law may now ask for longer." },
        taken_back: { mark: "The time it set is marked. The content is kept until a person says how long, since what is destroyed cannot be brought back." },
      },
      {
        record: KnowledgeSources, for: "the kinds of content, where each is kept, and who keeps it", needed: false,
        missing: { go_on: "The schedule covers the business's own folder only, and the result says other places were not looked at.", leaves: [] },
        good: { sources: [], records: {}, rules: [contractsRule] },
        poor: { when: "it names no kind of content", like: { rules: [] }, then: { go_on: "The schedule has one line for everything in the folder and one for each kind a law names.", leaves: [] } },
        changed: { propose_again: "A new kind gets a line in the schedule and is kept until that line is agreed. A new place for an old kind does not change how long it is kept." },
        taken_back: { mark: "The lines for content kept there are marked, because that content still has to be found and dealt with." },
      },
      {
        record: LegalHold, for: "content that may not be destroyed because a dispute is open", needed: false,
        missing: { go_on: "The schedule runs as written, and the result says no dispute was on file that day.", leaves: [] },
        good: {
          id: "test-dispute", matter: "Test value: a customer disputes an invoice", trigger: "A letter on January 2, 2026", issued_on: "2026-01-03", status: "active",
          sources: [{ id: "test-invoices", what: "Invoices to that customer", kind: "record" }],
        },
        poor: { when: "the dispute is over", like: { status: "completed" }, then: { go_on: "What it froze goes back to its line in the schedule.", leaves: [] } },
        changed: { go_on: "The schedule itself does not change. What the hold now names is left alone the next time content is disposed of." },
        taken_back: { mark: "What it froze is marked for a person, who says whether it may be destroyed. It is not destroyed just because the hold has gone." },
      },
    ],
    tries: [],
    left: [{ contents: [5], why: "Whoever answers for legal matters freezes content when a dispute opens. This activity reads what is frozen and leaves it alone. It learns of no dispute itself." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
