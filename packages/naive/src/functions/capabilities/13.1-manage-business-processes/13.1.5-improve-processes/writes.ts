// What the silent activities of 13.1.5 "Improve processes" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.

import { BenchmarkComparison } from "../../../../records/types/benchmark-comparison.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../records/types/knowledge-article.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Postmortem } from "../../../../records/types/postmortem.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { asks, type Specifications, type Unspecified } from "../../specified.ts";

/** The improvements 13.1.5.1 puts forward, as test values. A part no record holds is null, and is left out. */
const improvements = (said: { readonly where?: string; readonly figure?: string | null; readonly gain?: null; readonly goal?: null; readonly cause?: string | null }): readonly string[] => {
  const { where = "Test onboarding", figure = "20 in 100 are redone, and the target is 5", gain = "Closing the gap to others is worth 30 hours a month", goal = "It helps to serve twice as many clients", cause = "Nobody checked the last late order before work began" } = said;
  return [
    [`${where}: check each order before work starts`, figure, gain, goal].filter((x) => x !== null).join(". "),
    ...(cause === null ? [] : [`${where}: write down who checks an order. ${cause}`]),
    "Leave things as they are",
  ];
};
/** The improvement chosen, as 13.1.5.1 writes it down, as test values. */
const chosen = (said: { readonly figure?: string; readonly brings?: string; readonly seen_in?: readonly string[] }) => {
  const { figure = "20 in 100 orders are redone, and the target is 5", brings = "perhaps 30 hours a month, and room to serve twice as many clients", seen_in = ["metric-reading/test-orders-redone-2026-01-01", "postmortem/test-late-order"] } = said;
  return { problem: `Test value: ${figure}`, brings: `Test value: ${brings}`, seen_in };
};
/** The record of the improvement chosen, as 13.1.5.2 and 13.1.5.3 read it. */
const improvementRead = {
  id: "improvement-2025-12-15", title: "Check each order before work starts", process: "test-onboarding", problem: "Test value: 20 in 100 orders are redone",
  decision: "which-improvement-is-next-2025-12-15", status: "proposed",
};
/** The ways to go about it that 13.1.5.2 offers, as test values, with what the records say of who can do each and which was used before. */
const ways = (said: { readonly small?: string; readonly why?: string }) => {
  const { small = "The helper has begun to learn to compare and needs an hour of practice", why = "It is written down, for when one thing went wrong and nobody knows why" } = said;
  return [
    { id: "fix-it-now", label: "Fix it now", why: "Takes a day and no figures. It fits when the cause is plain.", proposed_by: { kind: "agent" } },
    { id: "try-it-small", label: "Try it on a few orders, look, then decide", why: `Takes two weeks and a count of orders redone. ${small}.`, proposed_by: { kind: "agent" } },
    { id: "ask-why-five-times", label: "Ask why until the cause is plain", why: `Takes an afternoon and no figures. ${why}.`, proposed_by: { kind: "agent" } },
  ];
};

export const writes: Specifications = {
  "13.1.5.1": {
    leaves: "One decision says which improvement comes next and which are put off or dropped. The one chosen is on record with the day it was found, what showed it and what it brings against what it takes, and one that is too big for daily work stands as a proposed project with a person and a date.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision each time the improvements are gone through",
        fields: {
          id: { set: "which improvement is next, and the day" },
          question: { set: "Which improvement do we make next?" },
          options: {
            written: ["process.name", "metric-reading.value", "metric.target", "postmortem.contributing_causes", "benchmark-comparison.note", "goal.statement"],
            saying: "each improvement the records point to, with what shows the problem and the goal it would help, and leaving things as they are",
          },
          answer: { asked: "Which of these do you want to do next, and which do you put off or drop?" },
          reasons: { asked: "What makes it worth the time it takes, and why do the others wait?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "which-improvement-is-next-2026-01-02", question: "Which improvement do we make next?",
          options: improvements({}),
          answer: "Check each order before work starts. Anything else is put off until spring.",
          reasons: [{ claim: "Test value: redone orders take a day a week, and the check takes ten minutes", kind: "for" }, { claim: "Test value: there is time for one change before spring", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [6],
      },
      {
        record: Project, act: "create", one: "one proposed project for the improvement chosen. 13.1.5.3 fills in this same project and 13.2.3.1 starts it, so neither makes a second one",
        only_when: "a person says the improvement chosen is too big for daily work. A small one is left to 13.1.5.4, which is not written yet", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "improvement, and the day" },
          name: { written: ["process.name"], saying: "the improvement chosen, in a few words" },
          purpose: { written: ["process.purpose", "metric.information_need"], saying: "what the process is for, and what the measure would show once it runs better" },
          kind: { set: "process" },
          status: { set: "proposed" },
          sponsor: { copied: "process.owner" },
          manager: { asked: "Who will do this?" },
          ends: { asked: "By when should it be done?" },
          deliverables: { asked: "What will be different once it is done?" },
        },
        example: {
          id: "improvement-2026-01-02", name: "Check orders before work starts in test onboarding", purpose: "Test value: a new client gets a good start, and no work is done twice", kind: "process", status: "proposed",
          sponsor: "test-founder", manager: "test-operations", ends: "2026-03-31", deliverables: ["A check at the start of every order"],
        },
        closes: [7],
      },
      {
        record: ProcessImprovement, act: "create", one: "one improvement, the one chosen. Those put off or dropped stand among the options of the decision, which has the same day",
        only_when: "a person chooses an improvement and does not leave things as they are", due: { in_order: true, by: "person" },
        fields: {
          id: { set: "improvement, and the day" },
          title: { written: ["process.name"], saying: "the improvement chosen, in a few words" },
          process: { written: ["process.id", "process.name"], saying: "the id of the process it improves, one of those in use" },
          problem: { written: ["metric-reading.value", "metric.target", "postmortem.contributing_causes"], saying: "what is not good enough today, with the figure and the target where there are any" },
          found_on: { set: "the day the improvements were gone through" },
          seen_in: { written: ["metric-reading.id", "postmortem.id", "benchmark-comparison.id"], saying: "which of the records shown point to this problem, each as type/id" },
          brings: { written: ["benchmark-comparison.note", "goal.statement"], saying: "what it is expected to bring, said as a guess" },
          takes: { asked: "What would it take, in time, money and people?" },
          rank: { asked: "Where does it stand among the improvements that wait, 1 being the first?" },
          decision: { set: "the id of the decision written above" },
          status: { set: "proposed" },
        },
        example: {
          id: "improvement-2026-01-02", title: "Check each order before work starts", process: "test-onboarding", found_on: "2026-01-02", ...chosen({}),
          takes: "Test value: ten minutes for each order, and no money", rank: 1, decision: "which-improvement-is-next-2026-01-02", status: "proposed",
        },
        closes: [1, 5],
      },
    ],
    reads: [
      {
        record: Process, for: "the processes that could run better, and who answers for each", needed: true,
        missing: { wait: "An improvement changes a process. It opens once one is written down." },
        good: { id: "test-onboarding", name: "Test onboarding", purpose: "Test value: a new client gets a good start", trigger: "A client signs", owner: "test-founder", status: "active" },
        poor: { when: "it is retired", like: { status: "retired" }, then: { wait: "Nobody runs it, so there is nothing to make better. It opens when a process in use is named." } },
        changed: { go_on: "The process is always being worked on. The next round reads it as it then is, and a choice already made stands unless the problem has gone." },
        taken_back: { mark: "An improvement to it that was chosen is marked, and its project with it, so no one improves work that has stopped." },
      },
      {
        record: MetricReading, for: "figures that show the problem is real", needed: false,
        missing: {
          go_on: "The improvement is put forward on what people saw, and the option says no figure stands behind it.",
          leaves: [
            { write: 0, is: { options: improvements({ figure: "No figure stands behind it" }) } },
            { write: 2, is: chosen({ figure: "orders are redone, and nobody has counted how many", seen_in: ["postmortem/test-late-order"] }) },
          ],
        },
        good: { id: "test-orders-redone-2026-01-01", metric: "test-orders-redone", as_of: "2026-01-01", value: 20, count: 25 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: {
          go_on: "It is shown as one case and not as a pattern, so it does not put an improvement ahead of the others.",
          leaves: [
            { write: 0, is: { options: improvements({ figure: "It was seen once, which is no pattern yet" }) } },
            { write: 2, is: chosen({ figure: "an order was redone once, which is no pattern yet" }) },
          ],
        } },
        changed: { propose_again: "A new reading that meets the target takes the improvement off the next list. One that is worse moves it up." },
        taken_back: { mark: "A choice that rested on this figure is marked for the person who made it." },
      },
      {
        record: Metric, for: "the target a figure is held against, and the goal it serves", needed: false,
        missing: {
          go_on: "The figure is shown without a target, and the person says whether it is bad enough to act on.",
          leaves: [
            { write: 0, is: { options: improvements({ figure: "20 in 100 are redone, and no target is set" }) } },
            { write: 2, is: chosen({ figure: "20 in 100 orders are redone, and no target is set" }) },
            { write: 1, is: { purpose: "Test value: a new client gets a good start" } },
          ],
        },
        good: { id: "test-orders-redone", name: "Test value: orders redone", information_need: "How often is work done twice?", kind: "derived", attribute: "done again", unit: "percent", target: { value: 5, direction: "down" }, goal: "test-goal", status: "active" },
        poor: { when: "the measure is retired", like: { status: "retired" }, then: {
          go_on: "A figure nobody follows any more is left off the list.",
          leaves: [
            { write: 0, is: { options: improvements({ figure: null }) } },
            { write: 2, is: chosen({ figure: "nobody checks an order before work begins", seen_in: ["postmortem/test-late-order"] }) },
            { write: 1, is: { purpose: "Test value: a new client gets a good start" } },
          ],
        } },
        changed: { propose_again: "A new target can turn a miss into a hit, so the next list is made against the new one." },
        taken_back: { mark: "Choices made because its target was missed are marked." },
      },
      {
        record: Postmortem, for: "causes in a process that already made something go wrong", needed: false,
        missing: {
          go_on: "Nothing has gone wrong that was written up. The list is made from the other records.",
          leaves: [
            { write: 0, is: { options: improvements({ cause: null }) } },
            { write: 2, is: chosen({ seen_in: ["metric-reading/test-orders-redone-2026-01-01"] }) },
          ],
        },
        good: { id: "test-late-order", title: "Test value: an order went out late", date: "2025-12-01", trigger: "requested", process: "test-onboarding", summary: "Test value", contributing_causes: ["Nobody checked the order before work began"], actions: [], status: "reviewed" },
        poor: { when: "no person has reviewed it yet", like: { status: "draft" }, then: {
          go_on: "Its causes are listed as not yet confirmed.",
          leaves: [
            { write: 0, is: { options: improvements({ cause: "Nobody checked the last late order before work began, which is not yet confirmed" }) } },
          ],
        } },
        changed: { propose_again: "A cause that was added is put on the next list." },
        taken_back: { mark: "An improvement chosen to remove that cause is marked." },
      },
      {
        record: BenchmarkComparison, for: "where others do the same work better, and what closing the gap would bring", needed: false,
        missing: {
          go_on: "No comparison is made. For a small business its own figures are enough to start from.",
          leaves: [
            { write: 0, is: { options: improvements({ gain: null }) } },
            { write: 2, is: chosen({ brings: "room to serve twice as many clients" }) },
          ],
        },
        good: { id: "test-orders-redone-peers", metric: "test-orders-redone", as_of: "2025-12-01", our_value: 20, median: 8, our_position: "bottom-quartile", comparable: true, note: "Test value: closing the gap is worth 30 hours a month" },
        poor: { when: "the two figures do not measure the same thing", like: { comparable: false }, then: {
          go_on: "The comparison is left out, since the gap may not be real.",
          leaves: [
            { write: 0, is: { options: improvements({ gain: null }) } },
            { write: 2, is: chosen({ brings: "room to serve twice as many clients" }) },
          ],
        } },
        changed: { propose_again: "The next list uses the newer comparison." },
        taken_back: { mark: "An improvement chosen because of the gap to others is marked." },
      },
      {
        record: Goal, for: "what the business is trying to reach, so improvements that help it stand first", needed: false,
        missing: {
          go_on: "The options name no goal, and the person ranks them by what hurts most.",
          leaves: [
            { write: 0, is: { options: improvements({ goal: null }) } },
            { write: 2, is: chosen({ brings: "perhaps 30 hours a month" }) },
          ],
        },
        good: { id: "test-goal", statement: "Test value: serve twice as many clients with the same people", kind: "venture", status: "active" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: {
          go_on: "It no longer lifts any option. The list is ranked without it.",
          leaves: [
            { write: 0, is: { options: improvements({ goal: null }) } },
            { write: 2, is: chosen({ brings: "perhaps 30 hours a month" }) },
          ],
        } },
        changed: { propose_again: "The next list is ranked by the goal as it now reads." },
        taken_back: { mark: "The improvement in hand is marked if this goal was a reason for choosing it." },
      },
    ],
    tries: [
      {
        when: "another process, with another owner, is the one that could run better",
        reads: { process: { id: "test-delivery", name: "Test delivery", purpose: "Test value: the client gets what was agreed", owner: "test-operations" }, postmortem: { process: "test-delivery" } },
        leaves: [
          { write: 0, is: { options: improvements({ where: "Test delivery" }) } },
          { write: 1, is: { name: "Check orders before work starts in test delivery", purpose: "Test value: the client gets what was agreed, and no work is done twice", sponsor: "test-operations" } },
          { write: 2, is: { process: "test-delivery" } },
        ],
      },
    ],
    left: [
      { contents: [8], why: "On the day an improvement is chosen nobody can know what it brings. 13.1.5.4, which is not written yet, is to make the change and say on this same record what a later look found." },
      { contents: [2, 3, 4], why: "The process and its owner, the figure and the goal are already written where they belong. This activity reads them and shows them beside each option, and changes none of them." },
    ],
  },
  "13.1.5.2": {
    leaves: "One decision says how the chosen improvement will be worked on and how anyone will see that it helped, and a way of working used for the first time is written down so it can be used again.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each improvement chosen",
        fields: {
          id: { computed: ["decision-record.id"], by: "how, and the id of the decision that chose the improvement" },
          question: { written: ["decision-record.answer", "decision-record.options", "process.name", "process.measures"], saying: "how to go about this improvement, with how big the problem is and what is not known about it yet" },
          candidates: {
            written: ["decision-record.answer", "process.steps", "skill.held_by", "knowledge-article.title", "knowledge-article.environment"],
            saying: "the ways to go about it, always with simply fixing it now as one, and for each the time, the figures and the skill it asks for and whether the business has them. A way used before says where it is written down",
          },
          answer: { asked: "Which way do you want to use?" },
          reasons: { asked: "Do you already know what causes the problem? And why does this way suit it better than the others?" },
          outcomes: { asked: "What should be better afterwards, by how much, and by when will you look?" },
          decided_by: { asked: "Who made this decision?" },
          decided_at: { set: "the day the person answered" },
          status: { set: "decided" },
        },
        example: {
          id: "how-which-improvement-is-next-2025-12-15", question: "How do we go about checking each order before work starts in test onboarding? 20 in 100 are redone, and nothing is measured on its steps yet.",
          candidates: ways({}),
          answer: "try-it-small", reasons: [{ claim: "Test value: we think the cause is a missing check but have not seen it", kind: "context" }, { claim: "Test value: a wrong fix would slow every order", kind: "for" }],
          outcomes: [{ id: "fewer-redone", projected: "Orders redone fall from 20 to 10 in 100", measure: "test-orders-redone", by: "2026-04-30" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [1, 2, 5, 6, 7],
      },
      {
        record: KnowledgeArticle, act: "create", one: "one article for the way chosen",
        only_when: "no article on record describes the way the person chose. The next improvement that uses it points to the one there is", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "way of working, and the id of the way chosen" },
          title: { set: "A way of working, and the label of the way chosen" },
          issue: { set: "Something in how we work should be better, and we need a way to go about it." },
          environment: { asked: "For what kind of problem would you use this way again?" },
          resolution: { asked: "What are the steps, in the order you would do them here?" },
          status: { set: "draft" },
        },
        example: {
          id: "way-of-working-try-it-small", title: "A way of working: Try it on a few orders, look, then decide", issue: "Something in how we work should be better, and we need a way to go about it.",
          environment: "Test value: when the cause is not certain and a few cases can be tried in two weeks",
          resolution: "Test value: 1. Say what you expect. 2. Try it on five orders. 3. Count what happened. 4. Keep it, change it or drop it.", status: "draft",
        },
        closes: [3],
      },
      asks({
        from: "13.1.5.2", wants: Skill, subject: "working-on-an-improvement", closes: [4], only_when: "no skill on record is held by anyone at level 2 or above, which is enough to do the work alone", due: { in_order: true, by: "rule" },
        drawn: ["decision-record.answer", "skill.name", "skill.held_by", "process.steps"], basis: ["decision-record/which-improvement-is-next-2025-12-15", "process/test-onboarding", "skill/test-counting-and-comparing"],
        saying: "what someone must be able to do to work this way, which role needs it, and who can do it already",
        about: "Test value: the operations role must be able to count redone orders and compare two weeks, because it does both steps. The helper has begun to learn it and cannot do it alone yet.",
      }),
    ],
    reads: [
      {
        record: DecisionRecord, for: "the improvement chosen in 13.1.5.1", needed: true,
        missing: { wait: "A way of working is picked for a known improvement. It opens once 13.1.5.1 has settled which one." },
        good: {
          id: "which-improvement-is-next-2025-12-15", question: "Which improvement do we make next?",
          options: improvements({}),
          answer: "Check each order before work starts. Anything else is put off until spring.", status: "decided", decided_by: "test-founder", decided_at: "2025-12-15",
        },
        poor: { when: "it is still open", like: { status: "open" }, then: { wait: "It opens once a person has chosen the improvement." } },
        changed: { propose_again: "Another improvement may need another way, so the question is put again for the new one. What was decided for the old one stays as the record of it." },
        taken_back: { mark: "The way chosen is marked, since there is no improvement left to use it on." },
      },
      {
        record: Process, for: "the steps to be improved and what is already measured on them", needed: true,
        missing: { wait: "Without the steps nobody can say how big the problem is. It opens once the process is written down." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          steps: [{ id: "start-the-work", do: "Start the work from the signed form", by: "test-operations" }, { id: "check-the-order", do: "Check the order against the contract before it goes out", by: "test-operations" }],
        },
        poor: { when: "it has no steps", like: { steps: [] }, then: { ask: "What happens in this process today, step by step?" } },
        changed: { mark: "If the step to be improved is gone or already done another way, the choice is marked. Any other change to the process does not touch it." },
        taken_back: { mark: "The choice is marked, because the work it was for has stopped." },
      },
      {
        record: ProcessImprovement, for: "which process the improvement chosen is to", needed: false,
        missing: { go_on: "With one process in use it can only be that one. With several, it waits until this record names one of them.", leaves: [] },
        good: improvementRead,
        poor: { when: "the change was put back", like: { status: "reverted" }, then: { go_on: "It still says which process it was about, and that is all it is read for.", leaves: [] } },
        changed: { propose_again: "When it now names another process, the ways are put forward again for that one." },
        taken_back: { mark: "The way chosen is marked, since the improvement it was for is no longer on record." },
      },
      {
        record: Skill, for: "who can already work in one of these ways", needed: false,
        missing: {
          go_on: "The way that needs a skill says that nobody is recorded as able to do it, which counts in favor of the simplest one.",
          leaves: [
            { write: 0, is: { candidates: ways({ small: "Nobody is recorded as able to compare" }) } },
            { write: 2, is: { about: "Test value: the operations role must be able to count redone orders and compare two weeks, because it does both steps. Nobody is recorded as able to do it.", basis: ["decision-record/which-improvement-is-next-2025-12-15", "process/test-onboarding"] } },
          ],
        },
        good: { id: "test-counting-and-comparing", name: "Test value: counting and comparing", status: "active", held_by: [{ person: "test-helper", level: 1 }] },
        poor: { when: "nobody holds it", like: { held_by: [] }, then: {
          go_on: "The way that needs it is still offered, with the time to learn it added.",
          leaves: [
            { write: 0, is: { candidates: ways({ small: "Nobody can compare yet, so add two days to learn it" }) } },
            { write: 2, is: { about: "Test value: the operations role must be able to count redone orders and compare two weeks, because it does both steps. Nobody can do it yet." } },
          ],
        } },
        changed: { go_on: "The way was chosen for the problem. Someone who learns or leaves is dealt with in the request for the skill, not by choosing again." },
        taken_back: { mark: "The choice is marked if nobody else can work in the way chosen." },
      },
      {
        record: KnowledgeArticle, for: "ways of working that were used before and written down, so they are offered again and none is written twice", needed: false,
        missing: {
          go_on: "No way has been written down yet, so the one chosen now gets the first article.",
          leaves: [
            { write: 0, is: { candidates: ways({ why: "It is not written down yet" }) } },
          ],
        },
        good: {
          id: "way-of-working-ask-why-five-times", title: "How do we find the cause of a problem?", issue: "Something in how we work should be better, and we need a way to go about it.",
          environment: "Test value: when one thing went wrong and nobody knows why", resolution: "Test value: ask why it happened, then why that happened, until the answer is something we can change.", status: "approved",
        },
        poor: { when: "it was set aside because the way did not work here", like: { status: "retired" }, then: {
          go_on: "That way is still named, with a line that it was tried and given up.",
          leaves: [
            { write: 0, is: { candidates: ways({ why: "It was tried here and given up" }) } },
          ],
        } },
        changed: { go_on: "The steps are read as they then stand each time the way is used. The reasons for choosing it stay the same." },
        taken_back: { mark: "If it describes the way chosen, the choice is marked, since its steps are no longer to be followed." },
      },
    ],
    tries: [
      {
        when: "another improvement was chosen, to another process, and the skill has another name",
        reads: { "decision-record": { id: "which-improvement-is-next-2025-09-15" }, "process-improvement": { id: "improvement-2025-09-15", process: "test-delivery", decision: "which-improvement-is-next-2025-09-15" }, process: { id: "test-delivery", name: "Test delivery" }, skill: { id: "test-comparing" } },
        leaves: [
          { write: 0, is: { id: "how-which-improvement-is-next-2025-09-15", question: "How do we go about checking each order before work starts in test delivery? 20 in 100 are redone, and nothing is measured on its steps yet." } },
          { write: 2, is: { basis: ["decision-record/which-improvement-is-next-2025-09-15", "process/test-delivery", "skill/test-comparing"] } },
        ],
      },
      {
        when: "the helper can already do the work alone",
        reads: { skill: { held_by: [{ person: "test-helper", level: 2 }] } },
        leaves: [
          { write: 0, is: { candidates: ways({ small: "The helper can compare without help" }) } },
          { write: 2, not_written: true },
        ],
      },
      {
        when: "the way the person chooses is written down already",
        reads: { "knowledge-article": { id: "way-of-working-try-it-small", title: "How do we try a change on a small scale first?", environment: "Test value: when a few cases can be tried in two weeks", resolution: "Test value: try it on five orders, count, then keep it or drop it" } },
        leaves: [
          { write: 0, is: { candidates: ways({ small: "It is written down, and the helper needs an hour of practice to compare", why: "It is not written down yet" }) } },
          { write: 1, not_written: true },
        ],
      },
    ],
    left: [],
  },
  "13.1.5.3": {
    leaves: "The project for an improvement says what is wrong today, what will be better and when each part is due, the people it touches are listed, it says what is in and out of it and who answers for what, and when one person does every step, what could stop it is asked of the function that keeps risks.",
    writes: [
      {
        record: Project, act: "modify", one: "the project 13.1.5.1 proposed, filled in so that a person can say yes or no to it. Its status is not touched: 13.2.3.1 starts a project",
        fields: {
          problem: { written: ["process.name", "process.steps", "metric-reading.value", "metric-reading.as_of"], saying: "what goes wrong, at which step, with the figure and its day" },
          purpose: { written: ["project.purpose", "decision-record.outcomes"], saying: "what the business gets from it, in hours, money or clients kept" },
          method: { written: ["decision-record.answer"], saying: "the way of working chosen in 13.1.5.2, in one line. 13.2.3.2 adds its stages and does not ask for the way again" },
          benefits: { asked: "Which figure should move, to what, and by which date?" },
          deliverables: { asked: "Is this everything that will be in place when it is finished, or is something missing?" },
          milestones: { asked: "Which two or three dates will tell you it is on course?" },
          scope: { asked: "Which part of the process does this cover, where does that start and stop, and what do you leave alone?" },
          roles: { asked: "Who works on it beside the person who runs it, and what does each answer for?" },
        },
        example: {
          problem: "Test value: on January 1, 20 in 100 orders in test onboarding had to be redone. An order is checked against the contract only when the work is finished.",
          purpose: "Test value: a day a week goes to paid work and no longer to doing orders again",
          method: "Try it on a few orders, look, then decide",
          benefits: [{ what: "Fewer orders redone", metric: "test-orders-redone", target: 10, for: "business", due: "2026-04-30" }],
          deliverables: ["A check at the start of every order", "Everyone who starts orders has used it once"],
          milestones: [{ id: "first-try", name: "Tried on five orders", due: "2026-02-15" }, { id: "in-use", name: "Used on every order", due: "2026-03-31" }],
          scope: { in: ["Test value: from the signed form to the first day of work, in test onboarding"], out: ["Test value: how an order is billed"] },
          roles: [{ role: "The one who checks the order", person: "test-helper", answers_for: "Test value: no order starts unchecked" }],
        },
        closes: [1, 2, 3, 4, 5, 6],
      },
      {
        record: ProjectStakeholderRegister, act: "create", one: "one entry for each person or group the change touches, those who do the steps and those who receive the result. The person who runs the project gets none",
        only_when: "a step of the process is done by someone other than the person who runs the project, or the process has customers", due: { in_order: true, by: "rule" },
        fields: {
          id: { computed: ["project.id", "process.steps", "process.customers"], by: "the id of the project, and the person or group in small letters with dashes" },
          name: { computed: ["process.steps", "process.customers"], by: "the role or person as the process names them: whoever does a step, or receives what the process makes" },
          project: { copied: "project.id" },
          interest: { asked: "What does this change make easier or harder for them?" },
          influence: { asked: "If they are against it, can they stop it, slow it or neither?" },
          status: { set: "proposed" },
        },
        example: { id: "improvement-2025-12-15-the-client", name: "The client", project: "improvement-2025-12-15", interest: "Test value: ten minutes more at the start, and an order that is right the first time", influence: "high", status: "proposed" },
        closes: [7],
      },
      asks({
        from: "13.1.5.3", wants: Risk, subject: "improvement-rests-on-one-person", of: { field: "project.id", id: "improvement-2025-12-15" }, closes: [8], only_when: "every step of the process is done by one and the same person or role, so the improvement stops when they are busy or away", due: { in_order: true, by: "rule" },
        drawn: ["project.name", "project.ends", "process.steps"], basis: ["project/improvement-2025-12-15", "process/test-onboarding"],
        saying: "what could stop the improvement or make things worse while it is under way, what would cause it, and what it must not disturb",
        about: "Test value: the check may be skipped in a busy week, because one role does every step, and the project ends on March 31. No client order may be held back while it is tried.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the improvement as proposed, with who runs it and its date", needed: true,
        missing: { wait: "It opens once 13.1.5.1 has proposed a project. A small improvement never becomes one." },
        good: {
          id: "improvement-2025-12-15", name: "Test value: check orders before work starts", purpose: "Test value: a day a week is no longer lost to doing orders again", kind: "process", status: "proposed",
          sponsor: "test-founder", manager: "test-operations", ends: "2026-03-31", deliverables: ["A check at the start of every order"],
        },
        poor: { when: "it was called off", like: { status: "cancelled" }, then: { wait: "Nothing is filled in for a project that will not run." } },
        changed: { propose_again: "A new end date or another person running it means the dates in between are asked for again. The problem and the benefits stay." },
        taken_back: { mark: "The entries for the people it touched are marked, so someone tells them it is not happening." },
      },
      {
        record: DecisionRecord, for: "the way of working chosen in 13.1.5.2, and what it is expected to bring", needed: true,
        missing: { wait: "It opens once 13.1.5.2 has settled how the improvement will be worked on, since the dates follow from that." },
        good: {
          id: "how-which-improvement-is-next-2025-12-15", question: "How do we go about checking orders before work starts in test onboarding?", answer: "try-it-small", status: "decided", decided_by: "test-founder", decided_at: "2025-12-20",
          outcomes: [{ id: "fewer-redone", projected: "Orders redone fall from 20 to 10 in 100", measure: "test-orders-redone", by: "2026-04-30" }],
        },
        poor: { when: "it is still open", like: { status: "open" }, then: { wait: "The dates cannot be set until the way of working is." } },
        changed: { propose_again: "Another way of working has other stages, so the way and the dates in between are proposed again." },
        taken_back: { mark: "The project's dates are marked, as they were set for a way of working that no longer stands." },
      },
      {
        record: Process, for: "which steps change, who does them and who receives the result", needed: true,
        missing: { wait: "The people touched are found through the steps. It opens once the process is written down." },
        good: {
          id: "test-onboarding", name: "Test onboarding", purpose: "Test value", trigger: "A client signs", owner: "test-founder", status: "active",
          steps: [{ id: "start-the-work", do: "Start the work from the signed form", by: "test-operations" }, { id: "check-the-order", do: "Check the order against the contract before it goes out", by: "test-operations" }], customers: ["The client"],
        },
        poor: {
          when: "no step says who does it", like: { steps: [{ id: "start-the-work", do: "Start the work from the signed form" }, { id: "check-the-order", do: "Check the order against the contract before it goes out" }] },
          then: { ask: "Who does each step today? They are the first people this change touches." },
        },
        changed: { propose_again: "If someone new does a step that changes, an entry for them is proposed. The project itself is not altered." },
        taken_back: { mark: "The project is marked, because the process it was to improve is gone." },
      },
      {
        record: ProcessImprovement, for: "which process the improvement chosen is to", needed: false,
        missing: { go_on: "With one process in use it can only be that one. With several, it waits until this record names one of them.", leaves: [] },
        good: improvementRead,
        poor: { when: "the change was put back", like: { status: "reverted" }, then: { go_on: "It still says which process it was about, and that is all it is read for.", leaves: [] } },
        changed: { mark: "When it now names another process, the project is marked, because the people and the steps in it are those of the old one." },
        taken_back: { mark: "The project is marked, since the improvement it carries is no longer on record." },
      },
      {
        record: MetricReading, for: "how bad the problem is today", needed: false,
        missing: {
          go_on: "The problem is told in words, and the person is asked to make the first date a count of how often it happens.",
          leaves: [
            { write: 0, is: { problem: "Test value: orders in test onboarding have to be redone, and nobody has counted how many. An order is checked against the contract only when the work is finished.", milestones: [{ id: "first-count", name: "Counted how often orders are redone", due: "2026-02-15" }, { id: "in-use", name: "Used on every order", due: "2026-03-31" }] } },
          ],
        },
        good: { id: "test-orders-redone-2026-01-01", metric: "test-orders-redone", as_of: "2026-01-01", value: 20, count: 25 },
        poor: { when: "it rests on a single run", like: { count: 1 }, then: {
          go_on: "The problem is described as seen once, with no share or trend made from it.",
          leaves: [
            { write: 0, is: { problem: "Test value: by January 1, one order in test onboarding had been seen to be redone. An order is checked against the contract only when the work is finished." } },
          ],
        } },
        changed: { go_on: "The project keeps the figure it started from, because that is what the result will be compared with." },
        taken_back: { mark: "The problem as written is marked, because its figure was wrong." },
      },
    ],
    tries: [
      {
        when: "another project improves another process",
        reads: { project: { id: "improvement-2025-09-15" }, "decision-record": { id: "how-which-improvement-is-next-2025-09-15" }, "process-improvement": { id: "improvement-2025-09-15", process: "test-intake", decision: "which-improvement-is-next-2025-09-15" }, process: { id: "test-intake" } },
        leaves: [
          { write: 1, is: { id: "improvement-2025-09-15-the-client", project: "improvement-2025-09-15" } },
          { write: 2, is: { id: "wants-risk--risk--improvement-rests-on-one-person-improvement-2025-09-15", basis: ["project/improvement-2025-09-15", "process/test-intake"] } },
        ],
      },
      {
        when: "only the person who runs the project does the work, and nobody receives it",
        reads: { process: { customers: [] } },
        leaves: [
          { write: 1, not_written: true },
        ],
      },
      {
        when: "someone else does one of the steps, and nobody receives the result",
        reads: { process: { customers: [], steps: [{ id: "start-the-work", do: "Start the work from the signed form", by: "test-operations" }, { id: "check-the-order", do: "Check the order against the contract before it goes out", by: "test-founder" }] } },
        leaves: [
          { write: 1, is: { id: "improvement-2025-12-15-test-founder", name: "test-founder", interest: "Test value: fewer late checks, once each order is right from the start" } },
          { write: 2, not_written: true },
        ],
      },
    ],
    left: [],
  },
};

export const unspecified: readonly Unspecified[] = [];
