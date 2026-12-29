// What the silent activities of 13.6.3 "Define content systems of record and storage requirements" are to write.
// Agreed by a person (../../specified.ts). ./program.ts does what it says.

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
const questionsRule = { ...contractsRule, record: "support-case", owner: "test-support" } as const;
const operations = { id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" } as const;
const support = { id: "test-support", name: "Test support", occupant: "person", needed_by: "discovery", status: "filled", authority: ["public-commitment"] } as const;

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
          options: ["Each role sees only what its own work needs, and only the founder sees the rest", "Everyone sees everything except contracts, which only the founder and operations see, and staff details, which the law protects"],
          answer: "Each role sees only what its own work needs, and only the founder sees the rest",
          reasons: [{ claim: "Test value: nobody has missed anything they could not see", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.6.3.1", wants: Policy, subject: "who-may-reach-content", closes: [1, 2], drawn: ["knowledge-sources.rules", "obligation.title", "obligation.basis"],
        basis: ["knowledge-sources/sources", "obligation/test-protect-staff-data"],
        saying: "which content the rule covers, that a person sees what their work needs and no more, the levels of care, and what puts content in each",
        about: "Test value: a policy on who sees what. It covers contracts and customer questions. There are two levels, open to staff and closed. Contracts are closed, and so are staff details, under the test privacy act, section 2.",
      }),
      asks({
        from: "13.6.3.1", wants: TeamPlan, subject: "what-each-role-may-see", closes: [4], drawn: ["team-plan.roles", "knowledge-sources.rules"], basis: ["team-plan/team-plan", "knowledge-sources/sources"],
        only_when: "a filled role is not named on the map as the owner of all content", due: { in_order: true, by: "rule" },
        saying: "for each role, the kinds of content it may see",
        about: "Test value: operations may see contracts and customer questions. Support may see customer questions, and not contracts.",
      }),
      asks({
        from: "13.6.3.1", wants: Permission, subject: "what-each-role-may-change", closes: [5], drawn: ["team-plan.roles", "knowledge-sources.rules"], basis: ["team-plan/team-plan", "knowledge-sources/sources"],
        only_when: "a filled role is not named on the map as the owner of all content", due: { in_order: true, by: "rule" },
        saying: "for each role, the kinds of content it may add to or change, which is never wider than what it may see",
        about: "Test value: operations may change contracts, and may only read customer questions. Support may change customer questions and nothing else.",
      }),
      asks({
        from: "13.6.3.1", wants: PublicationPolicy, subject: "writing-to-people-outside", closes: [6], drawn: ["team-plan.roles", "obligation.title"], basis: ["team-plan/team-plan", "obligation/test-protect-staff-data"],
        only_when: "a filled role has the right to make a public commitment, which is what writing to people outside is", due: { in_order: true, by: "rule" },
        saying: "who may write something that leaves the business, and who must agree before it does",
        about: "Test value: support may write to people outside. The founder agrees first to anything that names a member of staff, because the law keeps their details private.",
      }),
      asks({
        from: "13.6.3.1", wants: DecisionRights, subject: "letting-someone-in-to-content", closes: [7], drawn: ["knowledge-sources.rules", "team-plan.roles"], basis: ["knowledge-sources/sources", "team-plan/team-plan"],
        only_when: "more than one role is filled, so somebody has to say who may let whom in", due: { in_order: true, by: "rule" },
        saying: "who may let someone in, or let them see more than their role does",
        about: "Test value: only the founder may open contracts or customer questions to a role that does not own them. Neither operations nor support may do it alone.",
      }),
      asks({
        from: "13.6.3.1", wants: Control, subject: "who-can-open-content", closes: [8], drawn: ["knowledge-sources.sources", "knowledge-sources.rules", "obligation.title"], basis: ["knowledge-sources/sources", "obligation/test-protect-staff-data"],
        only_when: "a law or contract on the register applies to the business, so it may limit who sees some content", due: { in_order: true, by: "rule" },
        saying: "the regular look at who can still get in: how often, who does it, and what it leaves behind",
        about: "Test value: every three months, and on the day someone leaves, the founder reads the list of who can open contracts, customer questions and staff details, and keeps the dated list.",
      }),
    ],
    reads: [
      {
        record: TeamPlan, for: "the roles that can be let in or kept out", needed: true,
        missing: { ask: "Who works with the business's content today, and what does each of them do?" },
        good: { venture: "test-business", roles: [operations, support] },
        poor: { when: "nobody fills any role on it", like: { roles: [{ ...operations, status: "open" }] }, then: { ask: "Do you work alone? If not, who else can open the business's files?" } },
        changed: { propose_again: "A new role gets no closed content until a person says so, and the shares are proposed again with it in. For a role that goes, ending its access is asked for first." },
        taken_back: { mark: "Each right given to a role on it is marked, since the role may never have been agreed." },
      },
      {
        record: KnowledgeSources, for: "the kinds of content, where each is kept, and who owns it", needed: false,
        missing: {
          go_on: "All content is then in the business's own folder. It is shared out by role alone, and the request for a policy says no map of content was read.",
          leaves: [
            { write: 0, is: { options: ["Each role sees only what its own work needs, and only the founder sees the rest", "Operations and support see the whole folder except staff details, which the law protects"] } },
            { write: 1, is: { about: "Test value: a policy on who sees what. It covers everything in the business's own folder, since no map of content was read. There are two levels, open to staff and closed. Staff details are closed, under the test privacy act, section 2.", basis: ["obligation/test-protect-staff-data"] } },
            { write: 2, is: { about: "Test value: no map of content was read, so operations and support each see only what the founder opens to them.", basis: ["team-plan/team-plan"] } },
            { write: 3, is: { about: "Test value: no map of content was read, so operations and support each change only what the founder names, until the map says who owns what.", basis: ["team-plan/team-plan"] } },
            { write: 5, is: { about: "Test value: only the founder may let somebody in. The business's folder has no other owner.", basis: ["team-plan/team-plan"] } },
            { write: 6, is: { about: "Test value: every three months, and on the day someone leaves, the founder reads the list of who can open the business's own folder and the staff details in it, and keeps the dated list.", basis: ["obligation/test-protect-staff-data"] } },
          ],
        },
        good: { sources: [], records: {}, rules: [contractsRule, questionsRule] },
        poor: { when: "it names no owner for any kind", like: { rules: [] }, then: {
          go_on: "The founder counts as the owner of every kind until the map names others.",
          leaves: [
            { write: 0, is: { options: ["Each role sees only what its own work needs, and only the founder sees the rest", "Operations and support see everything the founder owns except staff details, which the law protects"] } },
            { write: 1, is: { about: "Test value: a policy on who sees what. The map names no owner, so it covers all content as the founder's own. There are two levels, open to staff and closed. Staff details are closed, under the test privacy act, section 2.", basis: ["knowledge-sources/sources", "obligation/test-protect-staff-data"] } },
            { write: 2, is: { about: "Test value: operations and support each see only what the founder opens to them.", basis: ["team-plan/team-plan", "knowledge-sources/sources"] } },
            { write: 3, is: { about: "Test value: operations and support each change only what the founder names, until the map says who owns what.", basis: ["team-plan/team-plan", "knowledge-sources/sources"] } },
            { write: 5, is: { about: "Test value: only the founder may let somebody in. The business's folder has no other owner.", basis: ["knowledge-sources/sources", "team-plan/team-plan"] } },
            { write: 6, is: { about: "Test value: every three months, and on the day someone leaves, the founder reads the list of who can open the business's own folder and the staff details in it, and keeps the dated list.", basis: ["knowledge-sources/sources", "obligation/test-protect-staff-data"] } },
          ],
        } },
        changed: { propose_again: "A new kind of content is closed to all but its owner until the founder has said who may see it. A kind that only moves keeps its readers." },
        taken_back: { mark: "Rights on content kept in a place that was taken back are marked, because that place may still be open to someone." },
      },
      {
        record: Obligation, for: "the laws and contracts that limit who may see something", needed: false,
        missing: {
          go_on: "The levels rest on the founder's own judgment, and the request for a policy says no law was looked at.",
          leaves: [
            { write: 0, is: { options: ["Each role sees only what its own work needs, and only the founder sees the rest", "Everyone sees everything except contracts, which only the founder and operations see"] } },
            { write: 1, is: { about: "Test value: a policy on who sees what. It covers contracts and customer questions. There are two levels, open to staff and closed. Contracts are closed, by the founder's own judgment. No law was looked at.", basis: ["knowledge-sources/sources"] } },
            { write: 4, is: { about: "Test value: support may write to people outside. The founder agrees first to anything that is not an answer to a customer.", basis: ["team-plan/team-plan"] } },
            { write: 6, not_written: true },
          ],
        },
        good: {
          id: "test-protect-staff-data", title: "Test value: keep staff details private", kind: "other", authority: "Test privacy office", basis: "Test privacy act, section 2", recurrence: "annual",
          due_date: "2026-12-31", prep_days: 5, owner: "test-founder", status: "upcoming",
        },
        poor: { when: "it does not apply to the business", like: { status: "not-applicable" }, then: {
          go_on: "No content is closed because of it.",
          leaves: [
            { write: 0, is: { options: ["Each role sees only what its own work needs, and only the founder sees the rest", "Everyone sees everything except contracts, which only the founder and operations see"] } },
            { write: 1, is: { about: "Test value: a policy on who sees what. It covers contracts and customer questions. There are two levels, open to staff and closed. Contracts are closed, by the founder's own judgment.", basis: ["knowledge-sources/sources"] } },
            { write: 4, is: { about: "Test value: support may write to people outside. The founder agrees first to anything that is not an answer to a customer.", basis: ["team-plan/team-plan"] } },
            { write: 6, not_written: true },
          ],
        } },
        changed: { mark: "The level it sets is marked at once, because content may now be open to someone the law keeps out." },
        taken_back: { mark: "What it closed stays closed and is marked. Only a person opens it." },
      },
    ],
    tries: [
      {
        when: "the duty is another one",
        reads: { obligation: { id: "test-other-duty" } },
        leaves: [
          { write: 1, is: { basis: ["knowledge-sources/sources", "obligation/test-other-duty"] } },
          { write: 4, is: { basis: ["team-plan/team-plan", "obligation/test-other-duty"] } },
          { write: 6, is: { basis: ["knowledge-sources/sources", "obligation/test-other-duty"] } },
        ],
      },
      {
        when: "one role is filled, it owns all content, and it may not write to people outside",
        reads: { "team-plan": { roles: [operations] }, "knowledge-sources": { rules: [contractsRule] } },
        leaves: [
          { write: 0, is: { options: ["Each role sees only what its own work needs, and only the founder sees the rest", "Operations sees everything except staff details, which the law protects"] } },
          { write: 1, is: { about: "Test value: a policy on who sees what. It covers contracts. There are two levels, open to staff and closed. Staff details are closed, under the test privacy act, section 2." } },
          { write: 2, not_written: true },
          { write: 3, not_written: true },
          { write: 4, not_written: true },
          { write: 5, not_written: true },
          { write: 6, is: { about: "Test value: every three months, and on the day someone leaves, the founder reads the list of who can open contracts and staff details, and keeps the dated list." } },
        ],
      },
    ],
    left: [{ contents: [3], why: "The model of what the business stores says how secret each kind of data is, in its confidentiality. This activity does not write that model." }],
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
          options: ["Keep only what a law or contract asks for, for as long as it asks, and delete the rest after two years", "Keep tax records for seven years as the law asks, and contracts and customer questions for ten"],
          answer: "Keep only what a law or contract asks for, for as long as it asks, and delete the rest after two years",
          reasons: [{ claim: "Test value: old customer details are a risk to hold and nobody reads them", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.6.3.2", wants: VentureDataModel, subject: "how-long-content-is-kept", closes: [1, 3], drawn: ["knowledge-sources.rules", "obligation.basis", "obligation.title"],
        basis: ["knowledge-sources/sources", "obligation/test-keep-tax-records"],
        saying: "each kind of content and what counts as one, how long it is kept, the event the time runs from, and whether it is then deleted, archived or read by a person first",
        about: "Test value: tax records are the papers behind each tax return. They are kept seven years from the end of the tax year, under the test tax act, section 1, and then deleted. Contracts and customer questions are kept two years from the day they end, and then deleted.",
      }),
      asks({
        from: "13.6.3.2", wants: KnowledgeSources, subject: "places-not-described", closes: [2], drawn: ["knowledge-sources.rules", "knowledge-sources.sources", "obligation.title"], basis: ["knowledge-sources/sources", "obligation/test-keep-tax-records"],
        only_when: "a kind of content on the map is kept in a place the map does not describe", due: { in_order: true, by: "rule" },
        saying: "each place that the map names and does not describe, what is kept there and who keeps it, and whether anything a law says must be kept is there too, since content nobody can find is never disposed of",
        about: "Test value: customer questions are kept in test-help-desk, which the map does not describe. Support looks after them. Please say what that place is, and whether any tax records are kept there.",
      }),
      asks({
        from: "13.6.3.2", wants: Obligation, subject: "what-sets-how-long-content-is-kept", closes: [4], drawn: ["obligation.title", "obligation.basis", "knowledge-sources.rules"], basis: ["obligation/test-keep-tax-records", "knowledge-sources/sources"],
        only_when: "the map names more kinds of content than there are laws and contracts on the register that apply, so one of them may rest on none", due: { in_order: true, by: "rule" },
        saying: "each kind of content whose keeping time rests on no law or contract on the register, so that its owner can say which one sets it, or that none does",
        about: "Test value: tax records have a law behind them on the register. Contracts and customer questions have none. Please say which law or contract sets how long they are kept, or that none does.",
      }),
      asks({
        from: "13.6.3.2", wants: Control, subject: "content-past-its-time", closes: [6], drawn: ["knowledge-sources.rules", "obligation.owner"], basis: ["knowledge-sources/sources", "obligation/test-keep-tax-records"],
        only_when: "a person says that some kind of content is destroyed once its time is up", due: { in_order: true, by: "person" },
        asked: "Is anything destroyed once its time is up? If so, who does it, how often, and what is kept to prove it?",
        saying: "the regular check of content against the schedule: how often, by whom, and what is kept to prove that something was destroyed",
        about: "Test value: once a year in January, operations goes through each kind, deletes what is past its time, and keeps a dated list of what was deleted.",
      }),
      asks({
        from: "13.6.3.2", wants: Policy, subject: "keeping-content", closes: [7], drawn: ["knowledge-sources.rules", "obligation.title", "obligation.owner"], basis: ["knowledge-sources/sources", "obligation/test-keep-tax-records"],
        only_when: "a kind of content on the map has another keeper than the person who answers for the law, so more than one person has to follow the schedule", due: { in_order: true, by: "rule" },
        saying: "the schedule as a rule the business binds itself to: the decision behind it, the day it starts, which earlier one it replaces, and the day it is read again",
        about: "Test value: a policy on keeping content. It rests on the decision just signed, starts once this policy is approved, replaces none, and is read again in a year. The founder keeps tax records for seven years, operations keeps contracts and support keeps customer questions.",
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
        missing: {
          go_on: "The schedule covers the business's own folder only, and the request for it says other places were not looked at.",
          leaves: [
            { write: 0, is: { options: ["Keep only what a law or contract asks for, for as long as it asks, and delete the rest after two years", "Keep tax records for seven years as the law asks, and all else in the folder for ten"] } },
            { write: 1, is: { about: "Test value: tax records are the papers behind each tax return. They are kept seven years from the end of the tax year, under the test tax act, section 1, and then deleted. Everything else in the business's own folder is kept two years. No map of content was read, so other places were not looked at.", basis: ["obligation/test-keep-tax-records"] } },
            { write: 2, not_written: true },
            { write: 3, not_written: true },
            { write: 4, is: { basis: ["obligation/test-keep-tax-records"] } },
            { write: 5, not_written: true },
          ],
        },
        good: { sources: [], records: {}, rules: [contractsRule, { ...questionsRule, system_of_record: "test-help-desk" }] },
        poor: { when: "it names no kind of content", like: { rules: [] }, then: {
          go_on: "The schedule has one line for everything in the folder and one for each kind a law names.",
          leaves: [
            { write: 0, is: { options: ["Keep only what a law or contract asks for, for as long as it asks, and delete the rest after two years", "Keep tax records for seven years as the law asks, and all else in the folder for ten"] } },
            { write: 1, is: { about: "Test value: tax records are the papers behind each tax return. They are kept seven years from the end of the tax year, under the test tax act, section 1, and then deleted. Everything else in the folder is kept two years.", basis: ["knowledge-sources/sources", "obligation/test-keep-tax-records"] } },
            { write: 2, not_written: true },
            { write: 3, not_written: true },
            { write: 5, not_written: true },
          ],
        } },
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
    tries: [
      {
        when: "the law is another one",
        reads: { obligation: { id: "test-other-duty" } },
        leaves: [
          { write: 1, is: { basis: ["knowledge-sources/sources", "obligation/test-other-duty"] } },
          { write: 2, is: { basis: ["knowledge-sources/sources", "obligation/test-other-duty"] } },
          { write: 3, is: { basis: ["obligation/test-other-duty", "knowledge-sources/sources"] } },
          { write: 4, is: { basis: ["knowledge-sources/sources", "obligation/test-other-duty"] } },
          { write: 5, is: { basis: ["knowledge-sources/sources", "obligation/test-other-duty"] } },
        ],
      },
      {
        when: "the only kind on the map is kept in the business's own folder by the person who answers for the law",
        reads: { "knowledge-sources": { rules: [{ ...contractsRule, owner: "test-founder" }] } },
        leaves: [
          { write: 0, is: { options: ["Keep only what a law or contract asks for, for as long as it asks, and delete the rest after two years", "Keep tax records for seven years as the law asks, and contracts for ten"] } },
          { write: 1, is: { about: "Test value: tax records are the papers behind each tax return. They are kept seven years from the end of the tax year, under the test tax act, section 1, and then deleted. Contracts are kept two years from the day they end, and then deleted." } },
          { write: 2, not_written: true },
          { write: 3, not_written: true },
          { write: 5, not_written: true },
        ],
      },
    ],
    left: [{ contents: [5], why: "Whoever answers for legal matters freezes content when a dispute opens. This activity reads what is frozen and leaves it alone. It learns of no dispute itself." }],
  },
};

export const unspecified: readonly Unspecified[] = [];
