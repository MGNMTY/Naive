// What the silent activities of 13.6.1 "Define content management strategy" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { PublicationPolicy } from "../../../../records/types/publication-policy.record.ts";
import { Publications } from "../../../../records/types/publications.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { TrainingRecord } from "../../../../records/types/training-record.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** The content strategy that 13.6.1.1 settles, as the activities after it read it. */
const strategy = { id: "content-strategy", question: "What must our content do for the business?", answer: "Clients find answers by themselves", status: "decided" };

export const writes: Specifications = {
  "13.6.1.1": {
    leaves: "One decision says what the content is for, the aims that follow from it are asked of the function that keeps goals, and an aim that needs work of its own has a project.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision, the content strategy. It holds none of the contents itself: the goals do. The activities after this one all read it",
        fields: {
          id: { set: "content-strategy" },
          question: { set: "What must our content do for the business?" },
          options: { written: ["goal.statement", "knowledge-article.title", "metric-reading.value"], saying: "each thing the content could be made to do for a goal the business has" },
          answer: { asked: "Which of these matters most now?" },
          reasons: { asked: "What is wrong with our content today that makes this the one?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "content-strategy", question: "What must our content do for the business?", options: ["Clients find answers by themselves", "New clients find us through what we write"],
          answer: "Clients find answers by themselves", reasons: [{ claim: "Test value: half of each day goes on answers we have given before", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      {
        record: Project, act: "create", one: "one project for each aim that needs work of its own",
        only_when: "a person says that the aim needs work that is not part of what people already do", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "that it is work on content, and the day it was proposed" },
          name: { written: ["goal.statement", "knowledge-article.title"], saying: "the work in a few words" },
          purpose: { written: ["goal.statement"], saying: "what the business gets from the work, and the goal it helps" },
          sponsor: { asked: "Does this aim need work that nobody does today? If it does, who answers for that work paying off?" },
          deliverables: { written: ["knowledge-article.title", "knowledge-article.status"], saying: "what will be written, put right or taken down" },
          starts: { asked: "When does this work start?" }, ends: { asked: "By what day should it be done?" },
          decision: { set: "content-strategy" }, status: { set: "proposed" },
        },
        example: {
          id: "content-work-2026-01-02", name: "Test value: the ten answers clients ask for most", purpose: "Test value: clients wait less, which helps keep them", sponsor: "test-founder",
          deliverables: ["Nine answers written and checked", "The answer on resetting a password read again and put right"], starts: "2026-01-12", ends: "2026-03-31", decision: "content-strategy", status: "proposed",
        },
        closes: [4],
      },
      asks({
        from: "13.6.1.1", wants: Goal, subject: "what-content-is-for", closes: [1, 2, 3, 5, 6], drawn: ["goal.statement", "knowledge-article.title", "metric-reading.value"], basis: ["goal/test-keep-clients", "knowledge-article/test-reset-a-password", "metric-reading/test-questions-answered-from-content-2025-12-31"],
        saying: "each aim for the content as what will be true once it is met, the trouble it answers, the larger goal it serves, the figure that shows it, who answers for it and by when",
        about: "Test value: clients find the ten most asked answers alone. Today one of them is written, the one on resetting a password. It serves keeping our clients. Of the questions asked, 30 percent were settled from our content by the end of December, and 60 percent are to be by March 31, and test operations answers for it.",
      }),
    ],
    reads: [
      {
        record: Goal, for: "what the business is trying to reach, so that content serves it", needed: true,
        missing: { ask: "What is the business trying to reach this year?" },
        good: { id: "test-keep-clients", statement: "Nine in ten clients stay a second year", kind: "venture", status: "active" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: { ask: "This goal was dropped. Which goal should the content serve now?" } },
        changed: { propose_again: "The aims for content are read against the new goal, and the person is asked which of them still help it." },
        taken_back: { mark: "The strategy is marked, since it now serves a goal the business does not have." },
      },
      {
        record: KnowledgeArticle, for: "what is written today and what state it is in", needed: false,
        missing: { go_on: "The aims start from what has to be written first, and the request for them says that there is no content yet.", leaves: [
          { write: 1, is: { deliverables: ["Ten answers written and checked"] } },
          { write: 2, is: { about: "Test value: clients find the ten most asked answers alone. There is no content yet, so all ten have to be written first. It serves keeping our clients. Of the questions asked, 30 percent were settled from our content by the end of December, and 60 percent are to be by March 31, and test operations answers for it.", basis: ["goal/test-keep-clients", "metric-reading/test-questions-answered-from-content-2025-12-31"] } },
        ] },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value", resolution: "Send the reset link", status: "approved" },
        poor: { when: "all of it is retired", like: { status: "retired" }, then: { go_on: "It is treated as having no content, and the old titles show what was once needed.", leaves: [
          { write: 1, is: { deliverables: ["Ten answers written and checked, first the one on resetting a password, which was needed once"] } },
          { write: 2, is: { about: "Test value: clients find the ten most asked answers alone. No content is in use. An old piece shows that resetting a password was asked about once. It serves keeping our clients. Of the questions asked, 30 percent were settled from our content by the end of December, and 60 percent are to be by March 31, and test operations answers for it." } },
        ] } },
        changed: { go_on: "The strategy is about the whole of the content. One rewritten article does not move it." },
        taken_back: { go_on: "The aims stand. A missing article may be one more thing the project has to write." },
      },
      {
        record: MetricReading, for: "how much the content is used today, which 13.6.1.8 counts", needed: false,
        missing: { go_on: "The person says what is wrong with the content, and the aim is asked for with no starting figure.", leaves: [{ write: 2, is: { about: "Test value: clients find the ten most asked answers alone. Today one of them is written, the one on resetting a password. It serves keeping our clients. There is no starting figure yet, so the first one has to be read before March 31, and test operations answers for it.", basis: ["goal/test-keep-clients", "knowledge-article/test-reset-a-password"] } }] },
        good: { id: "test-questions-answered-from-content-2025-12-31", metric: "test-questions-answered-from-content", as_of: "2025-12-31", value: 30, count: 20, source: "the support cases and the articles that name them" },
        poor: { when: "it rests on one question", like: { count: 1 }, then: { go_on: "It is not used as proof of a problem, and the person's own account is.", leaves: [{ write: 2, is: { about: "Test value: clients find the ten most asked answers alone. Today one of them is written, the one on resetting a password. It serves keeping our clients. There is no starting figure yet, so the first one has to be read before March 31, and test operations answers for it.", basis: ["goal/test-keep-clients", "knowledge-article/test-reset-a-password"] } }] } },
        changed: { propose_again: "When use falls or a gap shows, the person is asked whether the content is still for the same thing." },
        taken_back: { mark: "The aim that starts from this figure is marked for a new starting point." },
      },
    ],
    tries: [
      {
        when: "the goal, the article and the reading are other ones",
        reads: { goal: { id: "test-clients-return" }, "knowledge-article": { id: "test-new-password" }, "metric-reading": { id: "test-settled-by-an-article-2025-12-31", metric: "test-settled-by-an-article" } },
        leaves: [{ write: 2, is: { basis: ["goal/test-clients-return", "knowledge-article/test-new-password", "metric-reading/test-settled-by-an-article-2025-12-31"] } }],
      },
    ],
    left: [],
  },
  "13.6.1.2": {
    leaves: "One decision says who looks after the content and how strictly, and the rules that follow are asked for. Those two are always due. A body to oversee it, a say, a place to ask and a check are asked for only where the records show that one is needed.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on how content is looked after. It holds none of the contents itself: the rules it leads to name it as what settled them",
        fields: {
          id: { set: "how-content-is-looked-after" },
          question: { set: "Who looks after what we write, and how strictly?" },
          options: { written: ["team-plan.roles", "knowledge-article.owner", "publications.entries"], saying: "each way of looking after content that these people could keep up with what is published" },
          answer: { asked: "Which of these ways do you choose?" },
          reasons: { asked: "Why is this strict enough, and not too strict?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-content-is-looked-after", question: "Who looks after what we write, and how strictly?",
          options: ["Each writer looks after their own, and a second person reads what customers will see", "One person approves everything"],
          answer: "Each writer looks after their own, and a second person reads what customers will see", reasons: [{ claim: "Test value: three people write, and only a little of it is public", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.6.1.2", wants: Policy, subject: "looking-after-content", closes: [1, 5, 8], drawn: ["knowledge-article.audience", "publications.entries", "publication-policy.guidelines", "team-plan.roles"], basis: ["knowledge-article/test-reset-a-password", "publications/publications", "publication-policy/publication-policy", "team-plan/team-plan"],
        saying: "what the rules on content are for and whom they bind, what a writer and a keeper of content must do, the decision that settled them and the day they are read again",
        about: "Test value: rules on content for everyone who writes for the business. Every piece has an owner, and a second person reads what customers see. The test wording rules that bind already stay as they are. Read again next January.",
      }),
      asks({
        from: "13.6.1.2", wants: OrgUnit, subject: "overseeing-content", closes: [2], drawn: ["knowledge-article.owner", "team-plan.roles"], basis: ["knowledge-article/test-reset-a-password", "team-plan/team-plan"],
        only_when: "the team plan has a filled seat that a person other than the founder holds", due: { in_order: true, by: "rule" },
        saying: "who oversees the content as a whole, one person or a small group, and who sits on it",
        about: "Test value: two people oversee the content. The founder heads it and test operations sits on it.",
      }),
      asks({
        from: "13.6.1.2", wants: DecisionRights, subject: "decisions-on-content", closes: [4], drawn: ["knowledge-article.owner", "publications.entries"], basis: ["knowledge-article/test-reset-a-password", "publications/publications"],
        only_when: "there is no publication policy, so nothing on record says who approves what goes out", due: { in_order: false, by: "rule" },
        saying: "who decides what is written, what is published, where it is kept and when it comes down",
        about: "Test value: the owner of a piece decides when it changes or comes down. The founder decides what goes on the website.",
      }),
      asks({
        from: "13.6.1.2", wants: Service, subject: "help-with-content", closes: [6], drawn: ["knowledge-article.owner", "team-plan.roles"], basis: ["knowledge-article/test-reset-a-password", "team-plan/team-plan"],
        only_when: "the team plan has a filled seat that a person other than the founder holds", due: { in_order: true, by: "rule" },
        saying: "whom somebody asks when they are stuck with a piece of content, and who hears of it when that does not settle it",
        about: "Test value: ask test operations in the team chat. If it is not settled in a day, the founder decides.",
      }),
      asks({
        from: "13.6.1.2", wants: Control, subject: "rules-on-content-are-kept", closes: [7], drawn: ["knowledge-article.owner", "knowledge-article.review_due"], basis: ["knowledge-article/test-reset-a-password"],
        only_when: "an article in use has no owner or no day to be read again", due: { in_order: true, by: "rule" },
        saying: "what is looked at to see that the rules are kept, who looks, how often and what they leave as proof",
        about: "Test value: every three months the founder looks through the pieces and notes which have no owner or no day to be read again. The one on resetting a password has no such day now.",
      }),
    ],
    reads: [
      {
        record: KnowledgeArticle, for: "what content there is, who keeps it and who may read it", needed: true,
        missing: { wait: "There is nothing to look after yet. It opens with the first article." },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value", resolution: "Send the reset link", status: "approved", owner: "test-founder", audience: "customer" },
        poor: { when: "all there is has been retired", like: { status: "retired" }, then: { wait: "It opens when something is in use again." } },
        changed: { mark: "The decision is marked when an article is first opened to customers, because the rules may have been made for staff only." },
        taken_back: { go_on: "The rules cover whatever content there is, and one piece fewer leaves them as they are." },
      },
      {
        record: Publications, for: "what has gone out in public and through which channel", needed: false,
        missing: { go_on: "The rules are asked for as if all content stays inside, and the decision says nothing has been published.", leaves: [
          { write: 0, is: {
            options: ["Nothing is published yet, so each writer looks after their own", "Nothing is published yet, and one person approves everything all the same"],
            answer: "Nothing is published yet, so each writer looks after their own", reasons: [{ claim: "Test value: only our own staff read it", kind: "for" }],
          } },
          { write: 1, is: { about: "Test value: rules on content for everyone who writes for the business, all of it read inside only. Every piece has an owner, who keeps it right. The test wording rules that bind already stay as they are. Read again next January.", basis: ["knowledge-article/test-reset-a-password", "publication-policy/publication-policy", "team-plan/team-plan"] } },
        ] },
        good: { entries: [{ channel: "test-site", artifact: "test-help-page", kind: "site" }] },
        poor: { when: "nothing has been published yet", like: { entries: [] }, then: { go_on: "The same as when there is no list.", leaves: [
          { write: 0, is: {
            options: ["Nothing is published yet, so each writer looks after their own", "Nothing is published yet, and one person approves everything all the same"],
            answer: "Nothing is published yet, so each writer looks after their own", reasons: [{ claim: "Test value: only our own staff read it", kind: "for" }],
          } },
          { write: 1, is: { about: "Test value: rules on content for everyone who writes for the business, all of it read inside only. Every piece has an owner, who keeps it right. The test wording rules that bind already stay as they are. Read again next January.", basis: ["knowledge-article/test-reset-a-password", "publication-policy/publication-policy", "team-plan/team-plan"] } },
        ] } },
        changed: { mark: "The decision is marked when something goes out on a channel it never considered." },
        taken_back: { go_on: "A page taken down needs no other way of looking after the rest." },
      },
      {
        record: PublicationPolicy, for: "the rules on publishing that already bind, so that none is made twice", needed: false,
        missing: { go_on: "The request for rules says that nothing covers publishing yet.", leaves: [
          { write: 1, is: { about: "Test value: rules on content for everyone who writes for the business. Every piece has an owner, and a second person reads what customers see. Nothing on record covers publishing yet. Read again next January.", basis: ["knowledge-article/test-reset-a-password", "publications/publications", "team-plan/team-plan"] } },
          { write: 3, is: {} },
        ] },
        good: {
          venture: "test-business", guidelines: [{ id: "test-wording", title: "Test wording rules", kind: "editorial" }],
          channels: [{ id: "test-site", name: "Test site", kind: "website", destination: "the test site", rules: [{ content: "help pages", approvers: ["founder"] }], checks: [{ id: "read", check: "A second person reads it", kind: "review" }], preview: "Open the draft page" }],
        },
        poor: { when: "it names no guideline", like: { guidelines: [] }, then: { go_on: "Its approvers are kept as they are, and the wording rules are asked for as new ones.", leaves: [{ write: 1, is: { about: "Test value: rules on content for everyone who writes for the business. Every piece has an owner, and a second person reads what customers see. Those who approve what goes out stay as they are, and rules on wording are wanted as new ones. Read again next January." } }] } },
        changed: { mark: "The rules asked for are marked where the two now say different things." },
        taken_back: { propose_again: "The way content is looked after is put to the person again, since nothing now says who may publish." },
      },
      {
        record: TeamPlan, for: "the people who could oversee, review or help", needed: false,
        missing: { go_on: "The founder oversees the content and is the one to ask, and the request for rules says so. No body to oversee it and no place to ask is asked for.", leaves: [
          { write: 0, is: {
            options: ["The founder approves everything", "The founder approves only what customers will see"], answer: "The founder approves everything", reasons: [{ claim: "Test value: nobody else can read it today", kind: "for" }],
          } },
          { write: 1, is: { about: "Test value: rules on content for everyone who writes for the business. Every piece has an owner, and the founder reads what customers see. The test wording rules that bind already stay as they are. Read again next January.", basis: ["knowledge-article/test-reset-a-password", "publications/publications", "publication-policy/publication-policy"] } },
          { write: 2, not_written: true }, { write: 4, not_written: true },
        ] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "the only other seat is empty", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "scale", status: "planned" }] }, then: { go_on: "A second reader cannot be promised, so the choice of one is offered only from the day the seat is filled.", leaves: [
          { write: 0, is: {
            options: ["The founder approves everything", "The founder approves everything until the seat of test operations is filled, and a second person reads what customers will see from that day"], answer: "The founder approves everything", reasons: [{ claim: "Test value: nobody else can read it today", kind: "for" }],
          } },
          { write: 1, is: { about: "Test value: rules on content for everyone who writes for the business. Every piece has an owner, and the founder reads what customers see until the seat of test operations is filled. The test wording rules that bind already stay as they are. Read again next January." } },
          { write: 2, not_written: true }, { write: 4, not_written: true },
        ] } },
        changed: { mark: "When a role that oversees or helps is dropped, the request that names it is marked." },
        taken_back: { mark: "The requests that name a role are marked, and the founder stands in." },
      },
    ],
    tries: [
      { when: "the article has a day to be read again", reads: { "knowledge-article": { review_due: "2026-06-30" } }, leaves: [{ write: 5, not_written: true }] },
      {
        when: "the article is another one, and there is no publication policy", reads: { "knowledge-article": { id: "test-new-password" }, "publication-policy": null },
        leaves: [
          { write: 1, is: { about: "Test value: rules on content for everyone who writes for the business. Every piece has an owner, and a second person reads what customers see. Nothing on record covers publishing yet. Read again next January.", basis: ["knowledge-article/test-new-password", "publications/publications", "team-plan/team-plan"] } },
          { write: 2, is: { basis: ["knowledge-article/test-new-password", "team-plan/team-plan"] } }, { write: 3, is: { basis: ["knowledge-article/test-new-password", "publications/publications"] } }, { write: 4, is: { basis: ["knowledge-article/test-new-password", "team-plan/team-plan"] } }, { write: 5, is: { basis: ["knowledge-article/test-new-password"] } },
        ],
      },
    ],
    left: [{ contents: [3], why: "What each role does with content waits for a job-description." }],
  },
  "13.6.1.3": {
    leaves: "One decision says how much is spent on content and on what, and when money is agreed, the project says what the business gets for it. The budget lines are asked for while the project has no amount set, and the risks while its work has not started.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the money for content, for each year",
        fields: {
          id: { set: "money-for-content and the year" },
          question: { set: "How much do we spend on our content this year, and on what?" },
          candidates: { written: ["decision-record.answer", "spend-register.purpose", "spend-register.amount", "project.deliverables"], saying: "spending nothing more, and each other way, with what it costs, what it covers and why one is preferred" },
          answer: { asked: "Which do you approve?" },
          reasons: { asked: "What speaks for it, and what against?" },
          decided_by: { asked: "Who approved the money?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "money-for-content-2026", question: "How much do we spend on our content this year, and on what?",
          candidates: [
            { id: "nothing-more", label: "Spend nothing more", why: "Test value: the shared folder costs 12 USD a month as now, but nobody has time to write", proposed_by: { kind: "agent" } },
            { id: "writer-two-days", label: "Pay a writer for two days in January, 600 USD in all", why: "Test value: preferred, because the ten answers get written and nothing is owed afterwards", proposed_by: { kind: "agent" } },
          ],
          answer: "writer-two-days", reasons: [{ claim: "Test value: it is paid once", kind: "for" }, { claim: "Test value: the writer has to learn our work first", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [2, 8],
      },
      {
        record: Project, act: "modify", one: "the content project of 13.6.1.1, which gains what the business gets for the money",
        only_when: "a person approves money and says what they expect to get for it", due: { in_order: true, by: "person" },
        fields: { benefits: { asked: "What do you expect to get for this money, and which figure would show it?" } },
        example: {
          benefits: [{ what: "Fewer questions we have already answered", metric: "test-questions-answered-from-content", target: 60, for: "business", due: "2026-06-30" }],
        },
        closes: [6],
      },
      asks({
        from: "13.6.1.3", wants: Budget, subject: "content-work", closes: [1, 3], drawn: ["project.purpose", "project.deliverables", "spend-register.purpose", "spend-register.amount"], basis: ["project/content-work-2026-01-02", "spend-register/test-folder-plan"],
        only_when: "the project has no amount of money set for it yet", due: { in_order: true, by: "rule" },
        saying: "what the money is for and the trouble it ends, and what each part costs and in which month: people, tools, storage and training, with what is paid already",
        about: "Test value: clients wait because nobody has time to write the ten answers they ask for most. A writer, 600 USD in January. The shared folder, 12 USD a month, as now. Nothing for training.",
      }),
      asks({
        from: "13.6.1.3", wants: Risk, subject: "paying-for-content-work", closes: [7], drawn: ["decision-record.answer", "project.purpose"], basis: ["decision-record/content-strategy", "project/content-work-2026-01-02"],
        only_when: "the work of the project has not started, so that paying for it can still be weighed", due: { in_order: true, by: "rule" },
        saying: "what could go wrong if the money is spent, and what could go wrong if it is not",
        about: "Test value: if we pay, the answers may be wrong because the writer does not know our work. If we do not, clients go on waiting for the founder.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the content strategy, which says what the money is for", needed: true,
        missing: { wait: "Money is not asked for before it is settled what the content is for. It opens after 13.6.1.1." },
        good: strategy,
        poor: { when: "the strategy was put off", like: { status: "deferred", answer: null }, then: { wait: "It opens when the strategy is taken up again." } },
        changed: { propose_again: "The ways to spend are weighed again for the new strategy. What was approved stays approved until a person says otherwise." },
        taken_back: { mark: "The approved money is marked, so that a person can stop what is not yet spent." },
      },
      {
        record: Project, for: "the work to be paid for", needed: true,
        missing: { wait: "Without the work there is nothing to put a price on. It opens once 13.6.1.1 has set it out." },
        good: { id: "content-work-2026-01-02", name: "Test value: the ten answers clients ask for most", purpose: "Test value: clients wait less, which helps keep them", sponsor: "test-founder", status: "proposed", deliverables: ["Ten answers written and checked", "Three old answers taken down"] },
        poor: { when: "the work was called off", like: { status: "cancelled" }, then: { wait: "No money is asked for work that will not be done." } },
        changed: { propose_again: "When what it must deliver grows or shrinks, the costs are worked out again and put to whoever approved them." },
        taken_back: { mark: "The approval is marked, because what it paid for is gone." },
      },
      {
        record: SpendRegister, for: "what is already paid for tools and storage that hold content", needed: false,
        missing: { go_on: "Spending nothing more is shown with its cost not known, and the budget request asks for it.", leaves: [
          { write: 0, is: { candidates: [
            { id: "nothing-more", label: "Spend nothing more", why: "Test value: what we pay today is not on record, and nobody has time to write", proposed_by: { kind: "agent" } },
            { id: "writer-two-days", label: "Pay a writer for two days in January, 600 USD in all", why: "Test value: preferred, because the ten answers get written and nothing is owed afterwards", proposed_by: { kind: "agent" } },
          ] } },
          { write: 2, is: { about: "Test value: clients wait because nobody has time to write the ten answers they ask for most. A writer, 600 USD in January. What is paid now for tools and storage is not on record, so please find it out. Nothing for training.", basis: ["project/content-work-2026-01-02"] } },
        ] },
        good: { id: "test-folder-plan", vendor: "Test vendor", purpose: "Shared folder", amount: 12, currency: "USD", cadence: "monthly", account: "test-account", function: "capabilities", status: "active" },
        poor: { when: "it is about to be cancelled", like: { status: "cancel-requested" }, then: { go_on: "It is shown as a cost that ends, and is not carried into the year.", leaves: [
          { write: 0, is: { candidates: [
            { id: "nothing-more", label: "Spend nothing more", why: "Test value: the 12 USD a month for the shared folder is about to end, but nobody has time to write", proposed_by: { kind: "agent" } },
            { id: "writer-two-days", label: "Pay a writer for two days in January, 600 USD in all", why: "Test value: preferred, because the ten answers get written and nothing is owed afterwards", proposed_by: { kind: "agent" } },
          ] } },
          { write: 2, is: { about: "Test value: clients wait because nobody has time to write the ten answers they ask for most. A writer, 600 USD in January. The shared folder is being cancelled, so its 12 USD a month is not carried into the year. Nothing for training." } },
        ] } },
        changed: { mark: "A higher price marks the decision when it takes the total above what was approved." },
        taken_back: { mark: "The budget request that counted the line is marked to be added up again." },
      },
    ],
    tries: [
      { when: "the project has an amount set for it", reads: { project: { budget: { value: 600, currency: "USD" } } }, leaves: [{ write: 2, not_written: true }] },
      { when: "the work has started", reads: { project: { status: "active" } }, leaves: [{ write: 3, not_written: true }] },
      {
        when: "the project and the spending are other ones", reads: { project: { id: "content-work-2025-12-15" }, "spend-register": { id: "test-storage-plan" } },
        leaves: [
          { write: 2, is: { basis: ["project/content-work-2025-12-15", "spend-register/test-storage-plan"] } },
          { write: 3, is: { basis: ["decision-record/content-strategy", "project/content-work-2025-12-15"] } },
        ],
      },
    ],
    left: [
      { contents: [4, 5], why: "Which costs go on, and where the money comes from, wait for fields budget does not have." },
    ],
  },
  "13.6.1.4": {
    leaves: "One draft procedure takes content from the need for it to taking it down, each article has a keeper and a day to be read again, one measure shows whether it works, and a rule or a check that is missing is asked for.",
    writes: [
      {
        record: Process, act: "create", one: "the one procedure every piece of content follows",
        fields: {
          id: { set: "look-after-content" }, name: { set: "Look after content" },
          purpose: { written: ["decision-record.answer"], saying: "what the business gets when every piece is treated the same way" },
          owner: { asked: "Who answers for this procedure?" },
          trigger: { set: "somebody needs content that is not there, or a piece is due to be read again" },
          steps: { written: ["decision-record.answer", "knowledge-article.keywords", "knowledge-article.owner", "publication-policy.channels"], saying: "the stages from the need to taking it down, who does each, who signs it off, and the step that makes it easy to find" },
          status: { set: "draft" },
        },
        example: {
          id: "look-after-content", name: "Look after content", purpose: "Test value: clients can trust and find what we write", owner: "test-founder",
          trigger: "somebody needs content that is not there, or a piece is due to be read again",
          steps: [
            { id: "need", do: "Look for a piece that already answers it before writing a new one", by: "whoever needs it" },
            { id: "write", do: "Write it", by: "the writer" },
            { id: "sign-off", do: "Read it, check the facts, and let the founder approve it for the test site or send it back", by: "someone who did not write it", control_point: true },
            { id: "list", do: "Add the words people would search for, and list it with the others", by: "the writer" },
            { id: "read-again", do: "Read it on its day, then keep it, change it or take it down", by: "its owner" },
          ],
          status: "draft",
        },
        closes: [1, 2, 5],
      },
      {
        record: KnowledgeArticle, act: "modify", one: "each article that has no owner or no day to be read again",
        only_when: "an article in use has no owner or no day to be read again", due: { in_order: true, by: "rule" },
        fields: {
          owner: { asked: "Who keeps this piece right?" },
          review_due: { asked: "By what day must it be read again?" },
        },
        example: { owner: "test-operations", review_due: "2026-07-01" },
        closes: [6],
      },
      {
        record: Metric, act: "create", one: "the one measure of whether the procedure is followed",
        fields: {
          id: { set: "content-kept-up-to-date" }, name: { set: "Content kept up to date" },
          information_need: { set: "Can a reader trust that what they find is still true?" },
          kind: { set: "indicator" }, entity: { set: "knowledge articles" }, attribute: { set: "owned and read again by its day" }, unit: { set: "percent" },
          measurement_function: { set: "approved articles with an owner whose review_due has not passed, over all approved articles" },
          target: { asked: "How much of the content must be up to date for you to trust it?" },
        },
        example: {
          id: "content-kept-up-to-date", name: "Content kept up to date", information_need: "Can a reader trust that what they find is still true?", kind: "indicator", entity: "knowledge articles",
          attribute: "owned and read again by its day", unit: "percent", measurement_function: "approved articles with an owner whose review_due has not passed, over all approved articles", target: { value: 90, direction: "up" },
        },
        closes: [8],
      },
      asks({
        from: "13.6.1.4", wants: Policy, subject: "which-content-comes-first", closes: [3, 7], drawn: ["decision-record.answer", "knowledge-article.reuse_count"], basis: ["decision-record/content-strategy", "knowledge-article/test-reset-a-password"],
        only_when: "an article in use has never been used by anybody", due: { in_order: true, by: "rule" },
        saying: "the rule for which content is dealt with first, and the rule for when it comes down and whether it is kept in store or deleted",
        about: "Test value: what clients ask for most is written and mended first. A piece nobody has used for a year comes down and is kept in store for two years. The one on resetting a password has not been used yet.",
      }),
      asks({
        from: "13.6.1.4", wants: PublicationPolicy, subject: "content-read-before-it-goes-out", closes: [4], drawn: ["knowledge-article.audience", "publication-policy.channels"], basis: ["knowledge-article/test-reset-a-password", "publication-policy/publication-policy"],
        only_when: "there is no publication policy, or a channel in it has no check that a person makes by reading", due: { in_order: false, by: "rule" },
        saying: "what is checked on each channel before a piece goes out: the facts, the law, the wording and whether a real reader can use it",
        about: "Test value: on the test site a program checks that every link opens, and nobody reads the help pages. Customers read them, so somebody has to follow the steps first, and the founder reads prices and promises.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the content strategy, which says what counts as content that matters", needed: true,
        missing: { wait: "Nobody can say what comes first before it is settled what the content is for." },
        good: strategy,
        poor: { when: "the strategy was withdrawn", like: { status: "withdrawn" }, then: { wait: "It opens when another strategy is decided." } },
        changed: { propose_again: "The rule for what comes first is asked for again. The stages stay unless a person changes them." },
        taken_back: { mark: "The procedure is marked, and people go on following it until a person says otherwise." },
      },
      {
        record: KnowledgeArticle, for: "the content the procedure will be used on, and what it lacks today", needed: true,
        missing: { wait: "A procedure is not worked out for content that does not exist. It opens with the first article." },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value: a client could not sign in", resolution: "Send the reset link", status: "approved", audience: "customer", reuse_count: 0 },
        poor: { when: "everything has been replaced by something newer", like: { status: "superseded" }, then: { wait: "It opens on what is in use, not on what was replaced." } },
        changed: { go_on: "A new wording goes through the procedure like any other. The procedure itself does not move." },
        taken_back: { go_on: "The article leaves the count. Its owner has nothing more to read again." },
      },
      {
        record: PublicationPolicy, for: "the channels content goes out on, and the checks already made there", needed: false,
        missing: { go_on: "The sign-off is one person reading it, and the request asks for checks from the start.", leaves: [
          { write: 0, is: { steps: [
            { id: "need", do: "Look for a piece that already answers it before writing a new one", by: "whoever needs it" },
            { id: "write", do: "Write it", by: "the writer" },
            { id: "sign-off", do: "Read it, then let it go out or send it back", by: "one person who did not write it", control_point: true },
            { id: "list", do: "Add the words people would search for, and list it with the others", by: "the writer" },
            { id: "read-again", do: "Read it on its day, then keep it, change it or take it down", by: "its owner" },
          ] } },
          { write: 4, is: { about: "Test value: no channel has any check on record. Customers read what we write, so from the start somebody follows the steps before a piece goes out, and the founder reads prices and promises.", basis: ["knowledge-article/test-reset-a-password"] } },
        ] },
        good: { venture: "test-business", channels: [{ id: "test-site", name: "Test site", kind: "website", destination: "the test site", rules: [{ content: "help pages", approvers: ["founder"] }], checks: [{ id: "read", check: "A second person reads the facts", kind: "review" }], preview: "Open the draft page" }] },
        poor: {
          when: "a channel is checked by a program only and nobody reads the piece",
          like: { channels: [{ id: "test-site", name: "Test site", kind: "website", destination: "the test site", rules: [{ content: "help pages", approvers: ["founder"] }], checks: [{ id: "links", check: "Every link opens", kind: "conformance" }], preview: "Open the draft page" }] },
          then: { go_on: "The sign-off step is kept for that channel, and the request asks for a check by a reader.", leaves: [{ write: 4, is: {} }] },
        },
        changed: { mark: "The sign-off step is marked when a channel or its checks changed, so that nothing is checked twice or not at all." },
        taken_back: { mark: "The sign-off step is marked, because it is now the only check before content goes out." },
      },
    ],
    tries: [
      { when: "the article has an owner and a day to be read again", reads: { "knowledge-article": { owner: "test-operations", review_due: "2026-06-30" } }, leaves: [{ write: 1, not_written: true }] },
      { when: "the article has been used", reads: { "knowledge-article": { reuse_count: 6 } }, leaves: [{ write: 3, not_written: true }] },
      {
        when: "the article is another one", reads: { "knowledge-article": { id: "test-new-password" } },
        leaves: [{ write: 3, is: { basis: ["decision-record/content-strategy", "knowledge-article/test-new-password"] } }],
      },
    ],
    left: [],
  },
  "13.6.1.5": {
    leaves: "One decision says where the content will live. That alone is always due. While no connected system keeps the articles, who is affected is on record, and the needs, cost and date of a tool are asked for. Systems it must work with and duties are asked for when the records show any.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision on the tool that holds the content",
        fields: {
          id: { set: "where-content-lives" },
          question: { set: "Which tool holds our content, and where does it run?" },
          candidates: { written: ["decision-record.answer", "connection.title", "connection.exit", "spend-register.amount"], saying: "keeping what there is and each other tool, with where it would run, what it lets a model do with the content, and how the business gets its content back" },
          answer: { asked: "Which one do you choose?" },
          reasons: { asked: "What settled it, and are you content with what a model may do with it?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "where-content-lives", question: "Which tool holds our content, and where does it run?",
          candidates: [
            { id: "keep", label: "Keep the shared folder", why: "Test value: the test shared folder costs 12 USD a month, no model reads it, and everything can be downloaded", proposed_by: { kind: "agent" } },
            { id: "help-tool", label: "A help page tool with its answering model switched off, 20 USD a month", why: "Test value: it runs at its vendor, clients can search it at night, and every page can be downloaded", proposed_by: { kind: "agent" } },
          ],
          answer: "help-tool", reasons: [{ claim: "Test value: clients can search it at night, and with the model off nothing but people reads what we write", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [5],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each group that uses the content tool or feels a change to it",
        only_when: "there is an article, which shows who reads the content, and no connected system is on record as the place where the articles are kept", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["knowledge-article.audience"], by: "content-tool, then who may read the articles" },
          name: { written: ["knowledge-article.audience", "knowledge-article.owner"], saying: "the group, as the business calls it" },
          interest: { asked: "What does this group gain or lose if the tool changes?" },
          needs: { asked: "What must this group be able to do with it from the first day?" },
          status: { set: "proposed" },
        },
        example: { id: "content-tool-customer", name: "Test clients", interest: "Test value: they no longer wait for us to write back", needs: "Test value: one search finds the answer", status: "proposed" },
        closes: [8],
      },
      asks({
        from: "13.6.1.5", wants: Requirement, subject: "content-tool", closes: [2], drawn: ["decision-record.answer", "knowledge-article.audience", "knowledge-article.review_due"], basis: ["decision-record/content-strategy", "knowledge-article/test-reset-a-password"],
        only_when: "no connected system is on record as the place where the articles are kept", due: { in_order: true, by: "rule" },
        saying: "each thing the tool must do, and the test that will show that it does",
        about: "Test value: a client finds the right answer in one search. Test it with ten real questions, and nine must be found.",
      }),
      asks({
        from: "13.6.1.5", wants: ConfigurationItem, subject: "systems-the-content-tool-works-with", closes: [3], drawn: ["connection.title", "connection.authoritative_for", "connection.status"], basis: ["connection/test-shared-folder"],
        only_when: "an outside system is on record", due: { in_order: true, by: "rule" },
        saying: "the systems the content tool has to work with, and what passes between them",
        about: "Test value: the content tool must open files from the test shared folder, which is connected.",
      }),
      asks({
        from: "13.6.1.5", wants: Obligation, subject: "security-and-privacy-of-content", closes: [4], drawn: ["knowledge-article.audience", "connection.access"], basis: ["knowledge-article/test-reset-a-password", "connection/test-shared-folder"],
        only_when: "an article is for customers or for the public", due: { in_order: true, by: "rule" },
        saying: "who the content is for and who can reach it, so that the duties on security and privacy can be named",
        about: "Test value: our articles are for customers, and the test shared folder names nobody who may read or change what is in it. Which duties on security and privacy follow from that?",
      }),
      asks({
        from: "13.6.1.5", wants: Budget, subject: "content-tool", closes: [6], drawn: ["decision-record.answer", "spend-register.vendor", "spend-register.amount", "spend-register.cadence"], basis: ["decision-record/content-strategy", "spend-register/test-folder-plan"],
        only_when: "no connected system is on record as the place where the articles are kept", due: { in_order: true, by: "rule" },
        saying: "what the tool costs to buy and to run, month by month, beside what is paid today",
        about: "Test value: 20 USD a month from February for a help page tool, so that clients find answers by themselves, beside the 12 USD a month paid to the test vendor now. Nothing to pay at the start.",
      }),
      asks({
        from: "13.6.1.5", wants: ServiceRequest, subject: "content-tool", closes: [1, 7], drawn: ["decision-record.answer", "decision-record.due", "knowledge-article.title", "knowledge-article.status"], basis: ["decision-record/content-strategy", "knowledge-article/test-reset-a-password"],
        only_when: "no connected system is on record as the place where the articles are kept", due: { in_order: true, by: "rule" },
        saying: "what the business needs the tool for, that the function which looks after content is asking, by which day it is needed, and what waits until it is there",
        about: "Test value: we who look after the content need a help page tool, so that clients find answers by themselves. Set it up by February 15, with the answer on resetting a password moved into it. Until then clients go on writing to us.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the content strategy, which every need of the tool comes from", needed: true,
        missing: { wait: "A tool is not looked for before it is settled what the content is for." },
        good: { ...strategy, due: "2026-02-15T00:00:00Z" },
        poor: { when: "no answer has been given yet", like: { status: "open", answer: null }, then: { wait: "It opens when the strategy is answered." } },
        changed: { propose_again: "The needs are read against the new strategy, and the tools are weighed again only when a need changed." },
        taken_back: { mark: "The choice of tool and the open requests are marked before anybody sets anything up." },
      },
      {
        record: KnowledgeArticle, for: "who keeps and who reads the content, and what is in it", needed: false,
        missing: { go_on: "The needs are worked out for content still to be written, and the requests say so. Nobody can be named yet as its reader, so no group is entered and no duty is asked about.", leaves: [
          { write: 1, not_written: true },
          { write: 2, is: { about: "Test value: a client finds the right answer in one search. Test it with ten real questions, and nine must be found. The content is still to be written.", basis: ["decision-record/content-strategy"] } },
          { write: 4, not_written: true },
          { write: 6, is: { about: "Test value: we who look after the content need a help page tool, so that clients find answers by themselves. Set it up by February 15. The content for it is still to be written. Until then clients go on writing to us.", basis: ["decision-record/content-strategy"] } },
        ] },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value", resolution: "Send the reset link", status: "approved", owner: "test-founder", audience: "customer" },
        poor: { when: "it is still being written", like: { status: "draft" }, then: { go_on: "It shows who will read it, and is not counted as content that has to be moved.", leaves: [{ write: 6, is: { about: "Test value: we who look after the content need a help page tool, so that clients find answers by themselves. Set it up by February 15. No article has to be moved into it, because none is finished. Until then clients go on writing to us.", basis: ["decision-record/content-strategy"] } }] } },
        changed: { mark: "The question about duties is marked when a piece is opened to a wider audience." },
        taken_back: { go_on: "The tool is for all of the content. One piece fewer leaves every need as it was." },
      },
      {
        record: Connection, for: "the outside systems in use, what they hold and how to get out of them", needed: false,
        missing: { go_on: "The tool is taken to stand alone. No system is asked for, and the choice says that none was found.", leaves: [
          { write: 0, is: { candidates: [
            { id: "keep", label: "Go on with no tool on record", why: "Test value: we pay 12 USD a month, and no system is on record, so nobody can say how to get the content out", proposed_by: { kind: "agent" } },
            { id: "help-tool", label: "A help page tool with its answering model switched off, 20 USD a month", why: "Test value: it runs at its vendor, clients can search it at night, and every page can be downloaded", proposed_by: { kind: "agent" } },
          ] } },
          { write: 3, not_written: true },
          { write: 4, is: { about: "Test value: our articles are for customers, and no system on record says who can reach them. Which duties on security and privacy follow from that?", basis: ["knowledge-article/test-reset-a-password"] } },
        ] },
        good: {
          id: "test-shared-folder", title: "Test shared folder", cluster: "test-files", status: "connected", authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [],
          external_id: { field: "id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "test", retries: { max: 1 }, reconciliation: { cadence: "daily", compares: "test" } },
          exit: { deletion: "test", export: "Everything can be downloaded", disconnect: "test" }, failure: { stale: [], blocks: [], degrades: [] },
        },
        poor: { when: "it was named and never connected", like: { status: "declared" }, then: { go_on: "It is listed as a system still to be joined up, and not as one that works.", leaves: [
          { write: 0, is: { candidates: [
            { id: "keep", label: "Keep the shared folder", why: "Test value: the test shared folder costs 12 USD a month and was never connected, though everything in it can be downloaded", proposed_by: { kind: "agent" } },
            { id: "help-tool", label: "A help page tool with its answering model switched off, 20 USD a month", why: "Test value: it runs at its vendor, clients can search it at night, and every page can be downloaded", proposed_by: { kind: "agent" } },
          ] } },
          { write: 3, is: { about: "Test value: the content tool must open files from the test shared folder, which was named and still has to be connected." } },
        ] } },
        changed: { mark: "The decision is marked when the way to get the content out again changed." },
        taken_back: { mark: "The request that names the system is marked, since the tool no longer has to work with it." },
      },
      {
        record: SpendRegister, for: "what the tools in use cost today", needed: false,
        missing: { go_on: "Keeping what there is is shown with no price, and the budget request asks for it.", leaves: [
          { write: 0, is: { candidates: [
            { id: "keep", label: "Keep the shared folder", why: "Test value: what the test shared folder costs is not on record, no model reads it, and everything can be downloaded", proposed_by: { kind: "agent" } },
            { id: "help-tool", label: "A help page tool with its answering model switched off, 20 USD a month", why: "Test value: it runs at its vendor, clients can search it at night, and every page can be downloaded", proposed_by: { kind: "agent" } },
          ] } },
          { write: 5, is: { about: "Test value: 20 USD a month from February for a help page tool, so that clients find answers by themselves. What is paid today is not on record, so please find it out. Nothing to pay at the start.", basis: ["decision-record/content-strategy"] } },
        ] },
        good: { id: "test-folder-plan", vendor: "Test vendor", purpose: "Shared folder", amount: 12, currency: "USD", cadence: "monthly", account: "test-account", function: "capabilities", status: "active" },
        poor: { when: "the charge depends on use and one figure says little", like: { cadence: "usage" }, then: { go_on: "The figure is shown as the last charge, and the budget request asks for a likely range.", leaves: [
          { write: 0, is: { candidates: [
            { id: "keep", label: "Keep the shared folder", why: "Test value: the last charge for the test shared folder was 12 USD and it depends on use, no model reads it, and everything can be downloaded", proposed_by: { kind: "agent" } },
            { id: "help-tool", label: "A help page tool with its answering model switched off, 20 USD a month", why: "Test value: it runs at its vendor, clients can search it at night, and every page can be downloaded", proposed_by: { kind: "agent" } },
          ] } },
          { write: 5, is: { about: "Test value: 20 USD a month from February for a help page tool, so that clients find answers by themselves. The test vendor charges by use, 12 USD the last time, so please give a likely range for a year. Nothing to pay at the start." } },
        ] } },
        changed: { mark: "The budget request is marked. The choice is not, unless price was the reason for it." },
        taken_back: { mark: "The cost quoted in the choice is marked as no longer known." },
      },
    ],
    tries: [
      {
        when: "a connected system already keeps the articles", reads: { connection: { authoritative_for: [{ record: "knowledge-article", attribute: "*" }] } },
        leaves: [
          { write: 0, is: { answer: "keep", reasons: [{ claim: "Test value: our articles are in it already", kind: "for" }] } },
          { write: 1, not_written: true }, { write: 2, not_written: true },
          { write: 5, not_written: true }, { write: 6, not_written: true },
        ],
      },
      {
        when: "the article is for staff only", reads: { "knowledge-article": { audience: "internal" } },
        leaves: [
          { write: 1, is: { id: "content-tool-internal", name: "Test staff", interest: "Test value: they ask each other less often" } },
          { write: 2, is: { about: "Test value: somebody on the staff finds the right answer in one search. Test it with ten real questions, and nine must be found." } },
          { write: 4, not_written: true },
        ],
      },
      {
        when: "the article, the system and the spending are other ones",
        reads: { "knowledge-article": { id: "test-new-password" }, connection: { id: "test-second-folder" }, "spend-register": { id: "test-storage-plan" } },
        leaves: [
          { write: 2, is: { basis: ["decision-record/content-strategy", "knowledge-article/test-new-password"] } },
          { write: 3, is: { basis: ["connection/test-second-folder"] } },
          { write: 4, is: { basis: ["knowledge-article/test-new-password", "connection/test-second-folder"] } },
          { write: 5, is: { basis: ["decision-record/content-strategy", "spend-register/test-storage-plan"] } },
          { write: 6, is: { basis: ["decision-record/content-strategy", "knowledge-article/test-new-password"] } },
        ],
      },
    ],
    left: [],
  },
  "13.6.1.6": {
    leaves: "Each group that has to work by the content rules is on record with what it must know, the change they make is on record beside the project that carries it, and where a step falls to people and not to an agent, the function that trains people is asked to teach it, to check that it worked and to keep who passed.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each group whose work the content rules change",
        fields: {
          id: { computed: ["process.steps", "process.owner", "team-plan.roles"], by: "content-rules, then who does the step, or who owns the procedure when an agent does every step" },
          name: { written: ["process.steps", "process.owner", "team-plan.roles"], saying: "the group, by the part it has in the procedure" },
          interest: { asked: "What gets easier or harder for this group under the new rules?" },
          needs: { written: ["process.steps", "decision-record.answer"], saying: "what the group must know and be able to do before the rules bind it" },
          influence: { asked: "How much can this group help it or stop it: low, medium or high?" },
          attitude: { asked: "Where does this group stand today: for it, against it or neither?" },
          status: { set: "proposed" },
        },
        example: { id: "content-rules-test-operations", name: "Test operations, who sign off", interest: "Test value: one more step before a piece goes out", needs: "Test value: how to read a piece somebody else wrote and check its facts, so that clients can rely on it", influence: "high", attitude: "sceptic", status: "proposed" },
        closes: [2],
      },
      asks({
        from: "13.6.1.6", wants: TrainingPlan, subject: "content-procedure", closes: [3, 4, 6, 8], drawn: ["decision-record.answer", "process.steps", "process.owner", "team-plan.roles"], basis: ["decision-record/content-strategy", "process/look-after-content", "team-plan/team-plan"],
        only_when: "a step of the procedure falls to a role that the team plan does not show as held by an agent", due: { in_order: true, by: "rule" },
        saying: "the skill each group lacks and how good it must be, how and when it is taught and on which real piece, who answers for the plan, the money and hours it may take, and the figure read before and after",
        about: "Test value: test operations learn to sign off a piece, one hour in January, on an answer clients are waiting for. The founder answers for it, no money. Before and after, count the pieces sent back.",
      }),
      asks({
        from: "13.6.1.6", wants: TrainingRecord, subject: "content-procedure", closes: [7], drawn: ["process.steps", "team-plan.roles"], basis: ["process/look-after-content", "team-plan/team-plan"],
        only_when: "a step of the procedure falls to a role that the team plan does not show as held by an agent", due: { in_order: true, by: "rule" },
        saying: "that one record is kept for each person taught, with the day, what they practised on and whether they can now do it alone",
        about: "Test value: after the hour in January, note for each of test operations the piece they signed off and whether it had to be done again.",
      }),
      {
        record: OrganizationalChange, act: "create", one: "one record of the change to working by the content rules",
        only_when: "the content project of 13.6.1.1 is there and was not called off, because a change is carried by a project", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "work-by-the-content-rules" }, project: { copied: "project.id" },
          current_state: { asked: "How is our content looked after today, before these rules?" },
          future_state: { written: ["decision-record.answer", "process.purpose", "process.steps"], saying: "what is true once people work by the procedure, and what the business gets from it, in a few sentences they can repeat" },
          if_not: { asked: "What happens to the business if nothing changes?" },
          covers: { set: "the content procedure, by its route" }, status: { set: "proposed" },
        },
        example: {
          id: "work-by-the-content-rules", project: "content-work-2026-01-02", current_state: "Test value: whoever has time writes a piece, and nobody reads it again",
          future_state: "Test value: a second person reads every piece and checks its facts before it goes out, so clients can rely on what they find",
          if_not: "Test value: clients go on writing to us for answers we have given before", covers: [{ what: "capabilities/processes/look-after-content" }], status: "proposed",
        },
        closes: [1],
      },
    ],
    reads: [
      {
        record: DecisionRecord, for: "the content strategy, which says what the teaching is for", needed: true,
        missing: { wait: "People are not taught rules before it is settled what the content is for." },
        good: strategy,
        poor: { when: "the strategy was put off", like: { status: "deferred", answer: null }, then: { wait: "Nobody's time is taken for it until the strategy is settled." } },
        changed: { mark: "What each group must know is marked where it rested on the old strategy. Lessons already given still count." },
        taken_back: { mark: "The request for training is marked, so that lessons not yet given can be called off." },
      },
      {
        record: Process, for: "the content procedure of 13.6.1.4, whose steps are what people must learn", needed: true,
        missing: { wait: "There is nothing to teach until the steps are written. It opens after 13.6.1.4." },
        good: { id: "look-after-content", name: "Look after content", purpose: "Test value", trigger: "A piece is needed", owner: "test-founder", status: "active", steps: [{ id: "sign-off", do: "Read it and check the facts", by: "test-operations", control_point: true }] },
        poor: { when: "it is a draft and may still change", like: { status: "draft" }, then: { wait: "People are taught the steps they will really follow. It opens once the procedure is in use." } },
        changed: { propose_again: "A step that changed is taught again to those who do that step, and to nobody else." },
        taken_back: { mark: "The request for training is marked, because the steps it teaches are no longer the way." },
      },
      {
        record: TeamPlan, for: "the people and agents who write, check and keep content", needed: false,
        missing: { go_on: "The groups are taken from the steps alone, and the founder is counted in each of them.", leaves: [
          { write: 0, is: { name: "Those who sign off, the founder among them" } },
          { write: 1, is: { about: "Test value: those who sign off, the founder among them, learn to sign off a piece, one hour in January, on an answer clients are waiting for. The founder answers for it, no money. Before and after, count the pieces sent back.", basis: ["decision-record/content-strategy", "process/look-after-content"] } },
          { write: 2, is: { about: "Test value: after the hour in January, note for each one who signs off, the founder too, the piece they signed off and whether it had to be done again.", basis: ["process/look-after-content"] } },
        ] },
        good: { venture: "test-business", roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "an agent does the step", like: { roles: [{ id: "test-operations", name: "Test operations", occupant: "agent", needed_by: "discovery", status: "filled" }] }, then: { go_on: "An agent is given the procedure and is not trained, so only the people beside it are entered.", leaves: [
          { write: 0, is: {
            id: "content-rules-test-founder", name: "Test founder, who answers for the procedure", interest: "Test value: fewer pieces to read", needs: "Test value: what the agent checks before it signs a piece off, so that clients can rely on it", attitude: "supporter",
          } },
          { write: 1, not_written: true }, { write: 2, not_written: true },
        ] } },
        changed: { propose_again: "Somebody new in a role that handles content is offered the same lesson." },
        taken_back: { mark: "The groups that came from it are marked, and those taken from the steps stand." },
      },
      {
        record: Project, for: "the content work of 13.6.1.1, which carries the change", needed: false,
        missing: { go_on: "No change is entered, because nothing carries it. The groups and the training are the same.", leaves: [{ write: 3, not_written: true }] },
        good: { id: "content-work-2026-01-02", name: "Test value: the ten answers clients ask for most", purpose: "Test value: clients wait less, which helps keep them", sponsor: "test-founder", status: "proposed" },
        poor: { when: "the work was called off", like: { status: "cancelled" }, then: { go_on: "The same as when there is none.", leaves: [{ write: 3, not_written: true }] } },
        changed: { go_on: "The change names the project and copies nothing else from it." },
        taken_back: { mark: "The change is marked, and a person says whether it goes on without the project." },
      },
    ],
    tries: [
      { when: "another project carries it", reads: { project: { id: "content-work-2025-12-15" } }, leaves: [{ write: 3, is: { project: "content-work-2025-12-15" } }] },
      {
        when: "an agent has a step too, and the other still falls to a person",
        reads: {
          process: { steps: [{ id: "sign-off", do: "Read it and check the facts", by: "test-operations", control_point: true }, { id: "list", do: "List it with the others", by: "test-listing" }] },
          "team-plan": { roles: [{ id: "test-operations", name: "Test operations", occupant: "person", needed_by: "discovery", status: "filled" }, { id: "test-listing", name: "Test listing", occupant: "agent", needed_by: "discovery", status: "filled" }] },
        },
        leaves: [],
      },
    ],
    left: [
      { contents: [5], why: "Each message, with who sends it and how, waits for an employee-communication, a record type that is not built. It is shared, so its writer is not settled here." },
    ],
  },
  "13.6.1.8": {
    leaves: "One reading says how often written content settled a question, two articles that say the same thing are down to the one to keep, and each piece to write, correct or take down next is asked for with the questions that show why.",
    writes: [
      {
        record: MetricReading, act: "create", one: "one reading for each month, taken in the month after it",
        fields: {
          id: { set: "the measure and the last day of the month before this one" },
          metric: { copied: "metric.id" },
          period_start: { set: "the first day of the month before this one" }, as_of: { set: "the last day of the month before this one" },
          value: { computed: ["support-case.opened", "support-case.status", "knowledge-article.cases"], by: "cases opened in the period that are settled and named by an article in use, as a percentage of all cases opened in it" },
          count: { computed: ["support-case.opened"], by: "how many cases were opened in the period" },
          components: { computed: ["knowledge-article.reuse_count", "knowledge-article.cases", "support-case.status"], by: "the settled cases of the period that an article in use names, each counted once, and the reuse counts of the articles in use added up" },
          source: { set: "the support cases and the articles that name them" },
        },
        example: {
          id: "test-questions-answered-from-content-2025-12-31", metric: "test-questions-answered-from-content", period_start: "2025-12-01", as_of: "2025-12-31", value: 50, count: 2,
          components: [{ name: "settled cases an article names", value: 1 }, { name: "times the articles were used in all", value: 8 }],
          source: "the support cases and the articles that name them",
        },
        closes: [4],
      },
      {
        record: KnowledgeArticle, act: "modify", one: "the article that is kept of two that say the same thing. It names the other, which is then put forward to be taken out of use",
        only_when: "two articles in use name the same case as one they settled", due: { in_order: true, by: "rule" },
        fields: { supersedes: { asked: "These two articles say the same thing. Which one do you keep, and which does it replace?" } },
        example: { supersedes: "test-sign-in-again" },
        closes: [3],
      },
      asks({
        from: "13.6.1.8", wants: KnowledgeArticle, subject: "unanswered-questions", of: { field: "support-case.reason", id: "sign-in" }, closes: [7],
        only_when: "a case of the period with a known reason is named by no article in use", due: { in_order: true, by: "rule" },
        one: "one request for each reason people asked about and no article answers. The words are not written here, although this function keeps articles: they come from whoever knows the answer, by the steps of 13.6.1.4",
        drawn: ["support-case.summary", "support-case.reason", "knowledge-article.title", "knowledge-article.issue", "publications.entries"],
        basis: ["support-case/test-case-12", "knowledge-article/test-reset-a-password", "knowledge-article/test-sign-in-again", "publications/publications"],
        saying: "what the cases no article names, the articles in use and the pages that are out show, as one piece to write or correct, and the questions that show why",
        about: "Test value: correct the article on resetting a password. A client asked in December how to sign in on a new phone, and neither article on signing in says it. The page that is out in public is up to date.",
      }),
      asks({
        from: "13.6.1.8", wants: KnowledgeArticle, subject: "to-put-right", of: { field: "knowledge-article.id", id: "test-sign-in-again" }, closes: [],
        only_when: "an article in use has never been used, is past its day to be read again, or was replaced by another", due: { in_order: true, by: "rule" },
        one: "one request for each article to correct or take down",
        drawn: ["knowledge-article.title", "knowledge-article.reuse_count", "knowledge-article.review_due", "knowledge-article.supersedes", "publications.entries"],
        basis: ["knowledge-article/test-sign-in-again", "publications/publications"],
        saying: "whether this article is to be corrected or taken down, and what shows it: nobody used it, its day passed, or another says the same and is kept",
        about: "Test value: take down the article on a forgotten password. The one on resetting a password says the same and is kept. The page that is out in public is up to date.",
      }),
    ],
    reads: [
      {
        record: SupportCase, for: "what people asked, how often, and whether it was settled", needed: true,
        missing: { wait: "Nobody has asked anything yet, so there is nothing to count. It opens at the first question." },
        good: { id: "test-case-12", opened: "2025-12-14T10:00:00Z", channel: "email", kind: "question", summary: "Test value: a client could not sign in on a new phone", reason: "sign-in", status: "resolved" },
        also: [{ id: "test-case-9", opened: "2025-12-05T10:00:00Z", channel: "email", kind: "question", summary: "Test value: a client forgot the password", reason: "sign-in", status: "resolved" }],
        poor: { when: "nobody has said what it was about", like: { reason: "unknown" }, then: { go_on: "It is counted in the total. No article is asked for on its account, since nobody knows what to write.", leaves: [{ write: 0, is: { value: 0, count: 1, components: [{ name: "settled cases an article names", value: 0 }, { name: "times the articles were used in all", value: 8 }] } }, { write: 2, not_written: true }] } },
        changed: { propose_again: "The next period counts it as it then stands. The reading already taken says what was true when it was taken." },
        taken_back: { mark: "The reading is marked, and so is a request for an article that rested on this question alone." },
      },
      {
        record: Metric, for: "the measure this reading is of, which 13.6.1.7 defines", needed: true,
        missing: { wait: "It opens once 13.6.1.7 has said how the use of content is counted." },
        good: { id: "test-questions-answered-from-content", name: "Test questions answered from content", information_need: "Test value", kind: "derived", attribute: "settled by an article", unit: "percent", status: "active" },
        poor: { when: "it is proposed and nobody has agreed to it", like: { status: "proposed" }, then: { wait: "A figure is not reported under a definition that may still change." } },
        changed: { propose_again: "The next reading uses the new definition, and the two are not set side by side." },
        taken_back: { mark: "Its readings are marked as answering a question nobody asks any more. The requests for articles stand." },
      },
      {
        record: KnowledgeArticle, for: "which questions have an answer, which say the same thing, and which are out of date", needed: false,
        missing: { go_on: "Every question counts as unanswered, the reading is nought, and the most common ones are asked for first.", leaves: [
          { write: 0, is: { value: 0, components: [{ name: "settled cases an article names", value: 0 }, { name: "times the articles were used in all", value: 0 }] } }, { write: 1, not_written: true },
          { write: 2, is: { about: "Test value: write an article on signing in. In December one client could not sign in on a new phone and another forgot the password, and nothing is written on either. The page that is out in public is up to date.", basis: ["support-case/test-case-12", "support-case/test-case-9", "publications/publications"] } },
          { write: 3, not_written: true },
        ] },
        good: { id: "test-reset-a-password", title: "How do I reset a password?", issue: "Test value: a client could not sign in", resolution: "Send the reset link", status: "approved", cases: ["test-case-9"], reuse_count: 6, review_due: "2026-06-30" },
        also: [{ id: "test-sign-in-again", title: "I forgot my password", issue: "Test value: a client could not sign in", resolution: "Send the reset link", status: "approved", cases: ["test-case-9"], reuse_count: 2, review_due: "2026-06-30" }],
        poor: { when: "it names no question it ever settled", like: { cases: [], reuse_count: 0 }, then: { go_on: "It counts for nothing in the reading, and is put forward to be corrected or taken down.", leaves: [
          { write: 0, is: { value: 0, components: [{ name: "settled cases an article names", value: 0 }, { name: "times the articles were used in all", value: 0 }] } }, { write: 1, not_written: true },
          { write: 2, is: { about: "Test value: write down how to sign in. In December one client could not sign in on a new phone and another forgot the password, and the article on resetting a password settled neither. The page that is out in public is up to date.", basis: ["support-case/test-case-12", "support-case/test-case-9", "knowledge-article/test-reset-a-password", "publications/publications"] } },
          { write: 3, is: { id: "wants-knowledge-article--knowledge-article--to-put-right-test-reset-a-password", about: "Test value: correct the article on resetting a password, or take it down. Nobody has used it. The page that is out in public is up to date.", basis: ["knowledge-article/test-reset-a-password", "publications/publications"] } },
        ] } },
        changed: { propose_again: "The next period looks at it afresh. A request to correct it is put forward for withdrawal once it has been corrected." },
        taken_back: { mark: "If it was the one kept of two, the other is put before the person again, since it may have to come back." },
      },
      {
        record: Publications, for: "which pieces are out in public, so that a wrong one there comes first", needed: false,
        missing: { go_on: "All content is taken to be read inside only, and the requests are put in order by questions alone.", leaves: [{ write: 2, is: { about: "Test value: correct the article on resetting a password. A client asked in December how to sign in on a new phone, and neither article on signing in says it.", basis: ["support-case/test-case-12", "knowledge-article/test-reset-a-password", "knowledge-article/test-sign-in-again"] } }, { write: 3, is: { about: "Test value: take down the article on a forgotten password. The one on resetting a password says the same and is kept.", basis: ["knowledge-article/test-sign-in-again"] } }] },
        good: { entries: [{ channel: "test-site", artifact: "test-help-page", kind: "site", stale: false }] },
        poor: { when: "a page still shows an older version", like: { entries: [{ channel: "test-site", artifact: "test-help-page", kind: "site", stale: true }] }, then: { go_on: "It is named in a request as a page that readers cannot trust today.", leaves: [{ write: 2, is: { about: "Test value: correct the article on resetting a password. A client asked in December how to sign in on a new phone, and neither article on signing in says it. The test help page shows an older version, so readers cannot trust it today, and it comes first." } }] } },
        changed: { go_on: "What was asked for still has to be done. Only the order of the next requests can move." },
        taken_back: { mark: "A request to correct that page is marked, because there is no page left to correct." },
      },
    ],
    tries: [
      {
        when: "the case, the measure and the article are other ones",
        reads: { "support-case": { id: "test-case-11", reason: "new-phone" }, metric: { id: "test-settled-by-an-article", name: "Test settled by an article" }, "knowledge-article": { id: "test-new-password" } },
        leaves: [
          { write: 0, is: { id: "test-settled-by-an-article-2025-12-31", metric: "test-settled-by-an-article" } },
          { write: 2, is: { id: "wants-knowledge-article--knowledge-article--unanswered-questions-new-phone", basis: ["support-case/test-case-11", "knowledge-article/test-new-password", "knowledge-article/test-sign-in-again", "publications/publications"] } },
        ],
      },
      {
        when: "the case nobody answered came in the month before", reads: { "support-case": { opened: "2025-11-14T10:00:00Z" } },
        leaves: [{ write: 0, is: { value: 100, count: 1 } }, { write: 2, not_written: true }],
      },
      {
        when: "each article settled a case of its own", reads: { "knowledge-article": { cases: ["test-case-12"] } },
        leaves: [{ write: 0, is: { value: 100, components: [{ name: "settled cases an article names", value: 2 }, { name: "times the articles were used in all", value: 8 }] } }, { write: 1, not_written: true }, { write: 2, not_written: true }, { write: 3, not_written: true }],
      },
      {
        when: "an article settled a case of its own and its day to be read again has passed", reads: { "knowledge-article": { cases: ["test-case-12"], review_due: "2025-12-20" } },
        leaves: [
          { write: 0, is: { value: 100, components: [{ name: "settled cases an article names", value: 2 }, { name: "times the articles were used in all", value: 8 }] } }, { write: 1, not_written: true }, { write: 2, not_written: true },
          { write: 3, is: { id: "wants-knowledge-article--knowledge-article--to-put-right-test-reset-a-password", about: "Test value: read the article on resetting a password again and put it right. It was due on December 20. The page that is out in public is up to date.", basis: ["knowledge-article/test-reset-a-password", "publications/publications"] } },
        ],
      },
    ],
    left: [
      { contents: [1], why: "No record keeps the words people search for. Once a search tool is connected, its counts are metric readings." },
      { contents: [2], why: "The support cases hold the questions, and customer service writes them. Those no article names are worked out whenever the list is shown." },
      { contents: [5, 6], why: "Which issues come up most, and what is out of date or unused, are worked out from the articles whenever they are shown. Nothing stores the lists." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
