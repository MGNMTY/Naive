// What the silent activities of 13.4.1 "Plan for change" are to write.
// What each activity of this process writes, as a specification (../../specified.ts). ./program.ts does what it says.
//
// The change itself is a project of kind process. Each activity here fills its own part of that one project: 13.4.1.5 what
// it is for and what it produces, 13.4.1.6 what is wrong today, 13.4.1.4 its team, 13.4.1.12 its sponsor and 13.4.1.14
// what it leans on. How people come to work the new way is on one organizational change for that project:
// 13.4.1.5 makes it with what it reaches, and the others each add their own part.

import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { OrganizationalChange } from "../../../../records/types/organizational-change.record.ts";
import { OrgUnit } from "../../../../records/types/org-unit.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { PerformanceAssessment } from "../../../../records/types/performance-assessment.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Risk } from "../../../../records/types/risk.record.ts";
import { Skill } from "../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { TrainingPlan } from "../../../../records/types/training-plan.record.ts";
import { Values } from "../../../../records/types/values.record.ts";
import { asks, type Left, type Read, type Specifications, type Unspecified, type Write } from "../../specified.ts";

// Test values that several activities read: one change in a business of three people.
const change = {
  id: "test-change", name: "Test value: quotes go out the same day", kind: "process", status: "active", sponsor: "test-founder",
  purpose: "Test value: customers get a price while they still want one",
};
const three = {
  venture: "test-business", mode: "team",
  people: [
    { id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 40 },
    { id: "test-maker", name: "Test maker", role: "maker", hours_per_week: 40 },
    { id: "test-office", name: "Test office lead", role: "office-lead", hours_per_week: 20 },
  ],
};
const quoting = { id: "test-quoting", name: "Test quoting", purpose: "Test value: give a customer a price", trigger: "A customer asks for a price", owner: "test-office", status: "active" };
const slow = "Test value: a quote takes four days because only one person knows the prices, and two customers went elsewhere last month";
const written = [
  { id: "test-look", do: "Test value: look at what is broken", by: "maker" },
  { id: "test-price", do: "Test value: work out the price", by: "founder" },
  { id: "test-send", do: "Test value: send the price", by: "office-lead" },
];
const today = [
  { id: "test-look", do: "Test value: look at what is broken", by: "maker" },
  { id: "test-wait-for-price", do: "Test value: wait for the founder to give a price", by: "maker", adds_value: false },
];
// What the decision on a change says about the roles, so that nobody has to guess whether a team plan was read.
const noPlan = "No team plan was read.";
const maker = { id: "test-maker-in-quoting", name: "Test maker", project: "test-change", status: "active", interest: "Test value: fewer calls while at the bench" };

// The change to how people work, as 13.4.1.5 leaves it: it names the process it reaches.
const reaches = (process: string) => [{ what: `capabilities/processes/${process}`, how: "Test value: the price is read from a sheet" }];
const move = { id: "change-of-test-change", project: "test-change", status: "proposed", covers: reaches("test-quoting") };
const nextMove = (process: string) => ({ id: "change-of-test-next-change", project: "test-next-change", covers: reaches(process) });
/** The change record as an activity after 13.4.1.5 reads it. */
const theMove = (reason: string): Read => ({
  record: OrganizationalChange, for: reason, needed: true,
  missing: { wait: "It opens once 13.4.1.5 has said what the change reaches." },
  good: move,
  poor: { when: "it was called off", like: { status: "cancelled" }, then: { wait: "Nothing is planned for a change that will not come. It opens for the next one." } },
  changed: { mark: "What this activity wrote is marked when the change reaches further, or less far, than it did." },
  taken_back: { mark: "What this activity wrote is marked, because the change it was written for is gone." },
});

// Two measures as they stand once they are written.
const readinessMeasure = {
  id: "readiness-for-change", name: "Readiness for change", information_need: "Which area is not ready for this change yet?", kind: "indicator",
  attribute: "readiness as scored by the people the change touches", unit: "points from 1 to 5",
  measurement_function: "the sum of the scores for the area, over the number of people who scored it", target: { value: 4, direction: "up" }, bands: { warning: 4, breach: 3 },
};
const daysMeasure = {
  id: "days-from-start-to-finish", name: "Days from start to finish", information_need: "How long does this work take from the moment it is asked for?", kind: "derived",
  entity: "process", attribute: "days from what starts it to done", unit: "days", measurement_function: "the middle value of the days each run in the period took",
};
// Another measure the business has, which is not the one an activity looks for.
const otherMeasure = {
  id: "test-orders-on-time", name: "Test orders on time", information_need: "Test value: do orders leave when we said?", kind: "derived", attribute: "sent by the day promised", unit: "percent", status: "active",
};
// The five areas that have to be ready for a change. Each is its own reading, because each is scored on its own.
const readiness = (area: string, value: number, closes: readonly number[] = []): Write => ({
  record: MetricReading, act: "create", one: `the one reading for this area: ${area}`,
  fields: {
    id: { set: "the measure, the change, the area and the day" }, metric: { set: "readiness-for-change" }, as_of: { set: "the day the scores were given" },
    value: { asked: `From 1, not at all, to 5, fully: how ready is this area for the change: ${area}? Each person scores alone, and the average is kept.` },
    count: { computed: ["project-stakeholder-register.person", "project-stakeholder-register.status"], by: "how many active entries on the register name a person, since each of them is asked for a score" },
    entity: { set: area }, source: { set: "the scores people gave that day" },
  },
  example: {
    id: `readiness-for-change-test-change-${area}-2026-01-02`, metric: "readiness-for-change", as_of: "2026-01-02", value, count: 2, entity: area,
    source: "the scores people gave that day",
  },
  closes,
});

// How far the test change could reach, with the steps it touches, with what it does for the goal, or with both.
const reach = (steps: boolean, goal: boolean): readonly string[] => ([
  ["Standard jobs only", "the step that works out their price", "part of the way to half of the quotes"],
  ["Standard jobs and repairs", "the step that works out the price of both", "all the way to half of the quotes"],
  ["Every job, with special work", "the step that works out any price", "no nearer to half of the quotes than the one before"],
] as const).map(([what, touches, brings]) => `${what}.${steps ? ` It changes ${touches}.` : ""}${goal ? ` It brings us ${brings}.` : ""}`);

const twoPrices = "Test value: for one month some prices come from the old way and some from the sheet, so a customer may get two different prices. Perhaps one quote in twenty, at about 200 dollars each. The office lead checks every quote for the first two weeks, and we look again on January 31.";

// One habit is scored twice, as it is now and as people would like it, and each has a measure of its own.
type When = "now" | "wanted";
const habitId = "the name of the value people are asked about, in small letters with dashes, or problems-are-raised-early when no value is written, with the word habit before it and now or wanted after it";
const habitScore = (when: When, value: number, closes: readonly number[]): Write => ({
  record: MetricReading, act: "create", one: `one reading of the habit, ${when === "now" ? "as it is now" : "as people would like it"}, for everybody together. A group of three or more who hold one role also gets its own, and a smaller one does not, so that no score can be traced to a person`,
  fields: {
    id: { set: "the measure, the group and the day" }, metric: { computed: ["values.values"], by: habitId }, as_of: { set: "the day the scores were given" },
    value: { asked: `From 1, never, to 5, always: how true ${when === "now" ? "is this of us today" : "would you like this to be of us"}? Each person answers alone, and the average is kept.` },
    count: { computed: ["people.people"], by: "how many people work here, since each of them is asked for a score" },
    entity: { set: "the whole business, or the name of the role for a group of three or more who hold it" },
    source: { set: "the scores people gave that day" },
  },
  example: { id: `habit-test-open-${when}-whole-business-2026-01-02`, metric: `habit-test-open-${when}`, as_of: "2026-01-02", value, count: 3, entity: "the whole business", source: "the scores people gave that day" },
  closes,
});
const habitMeasure = (when: When): Write => ({
  record: Metric, act: "create", one: `the measure of the habit, ${when === "now" ? "as it is now" : "as people would like it"}. It closes no content by itself, but a reading has to name its measure`,
  only_when: "there is no measure with this id yet", due: { in_order: false, by: "rule" },
  fields: {
    id: { computed: ["values.values"], by: habitId }, name: { written: ["values.values"], saying: "the habit in a few words, and whether it is as it is or as wanted" },
    information_need: { written: ["values.values"], saying: "the question a score answers about how people work together" },
    kind: { set: "base" }, attribute: { set: "how often people see it done, or how often they would like to" }, unit: { set: "points from 1 to 5" }, frequency: { set: "yearly" },
  },
  example: habit(when),
  closes: [],
});
function habit(when: When) {
  return {
    id: `habit-test-open-${when}`, name: `We are open, as it is ${when}`, information_need: `${when === "now" ? "Is" : "Should"} a problem ${when === "now" ? "" : "be "}raised here the day it is seen?`, kind: "base",
    attribute: "how often people see it done, or how often they would like to", unit: "points from 1 to 5", frequency: "yearly",
  };
}

// A habit people already have, which helps the change.
const helping = { what: "Test value: problems are raised the day they are seen, so a wrong price comes out at once", side: "helps", comes_from: "people", strength: "strong" };
// What 13.4.1.6 writes when nobody the change touches has said anything.
const unheard: readonly Left[] = [
  { write: 1, is: { problem: `${slow}. Over the 12 quotes up to December 31 it took 4 days. Nobody who does the work or waits for it was heard yet.` } },
  { write: 6, is: { causes: [{ cause: "Test value: every price waits for one person", shown_by: "Test value: the step where the maker waits" }] } },
];
const phones = "Test value: the change waits on new phones. If they are late, calls still reach one person and the change stops there. Perhaps one chance in three.";

export const writes: Specifications = {
  "13.4.1.2": {
    leaves: "Each area that has to be ready has a score with a date, and one decision says whether the change starts, waits or is planned again.",
    writes: [
      // The training is listed first and closes the content for all five.
      readiness("training", 2.5, [4]), readiness("messages", 3), readiness("sponsor", 4.5), readiness("people-affected", 3.5), readiness("team-and-its-time", 3),
      {
        record: Metric, act: "create", one: "the measure the readings belong to, written once and used for every change after. A reading has to name it",
        only_when: "there is no measure called readiness-for-change yet", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "readiness-for-change" }, name: { set: "Readiness for change" },
          information_need: { set: "Which area is not ready for this change yet?" }, kind: { set: "indicator" }, attribute: { set: "readiness as scored by the people the change touches" },
          unit: { set: "points from 1 to 5" }, measurement_function: { set: "the sum of the scores for the area, over the number of people who scored it" },
          target: { asked: "What score means an area is ready?" }, bands: { asked: "Below what score should a change not start?" },
        },
        example: readinessMeasure,
        closes: [3],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision each time a change is checked before it starts",
        fields: {
          id: { set: "that it is the start of a change, the change and the day it was checked" },
          question: { written: ["project.name"], saying: "whether this change starts now" },
          options: { set: "start, wait, or change the plan" },
          answer: { asked: "Here are the scores, the weakest area first. Do we start, wait or change the plan?" },
          reasons: { asked: "What decided it? If an area scored low and you start anyway, say why." },
          decided_by: { asked: "Who made this decision?" }, decided_at: { set: "the day the person answered" }, status: { set: "decided" },
          note: {
            computed: ["team-plan.roles"],
            by: "says 'Every role on the team plan is filled.', or 'Not filled on the team plan:' with the name of each role that is not, or 'No team plan was read.' when there is none",
          },
        },
        example: {
          id: "start-of-change-test-change-2026-01-02", question: "Do quotes start going out the same day now?", options: ["Start now", "Wait", "Change the plan"],
          answer: "Wait", reasons: [{ claim: "Test value: nobody but the office lead can use the price sheet yet", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
          note: "Every role on the team plan is filled.",
        },
        closes: [6],
      },
    ],
    reads: [
      {
        record: Project, for: "the change people are asked about, and what it will produce", needed: true,
        missing: { wait: "People cannot say whether they are ready for a change nobody has written down. It opens once 13.4.1.5 has said what the change is." },
        good: { ...change, deliverables: ["Test value: one price sheet everyone can use"] },
        poor: { when: "it does not say what the change will produce", like: { deliverables: [] }, then: { wait: "Each person would score a different change in their head. It opens once the project lists what will be produced." } },
        changed: { propose_again: "When what it produces changes, the areas are scored again and a new decision is proposed. The old scores stay, as answers about the earlier plan." },
        taken_back: { mark: "The decision to start is marked, because there is no longer a change to start. The scores stay as they were given." },
      },
      {
        record: ProjectStakeholderRegister, for: "the people the change touches, who are the ones to ask", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has named who the change touches. Asking only the sponsor would say little." },
        good: { ...maker, person: "test-maker" },
        also: [{ ...maker, id: "test-office-in-quoting", name: "Test office lead", person: "test-office", interest: "Test value: fewer customers chasing a price" }],
        poor: { when: "its entries are proposed and nobody has agreed that these are the people", like: { status: "proposed" }, then: { ask: "Are these the people the change touches, and is anyone missing?" } },
        changed: { mark: "Someone added marks the scores as given without them. They are asked before the change starts." },
        taken_back: { mark: "The scores are marked when a person who gave one turns out not to be touched by the change." },
      },
      {
        record: TeamPlan, for: "whether the roles the change leans on are filled", needed: false,
        missing: { go_on: "The team and its time are scored on what people say alone, and the decision says no team plan was read.", leaves: [{ write: 6, is: { note: noPlan } }] },
        good: { venture: "test-business", roles: [{ id: "test-office", name: "Test office lead", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "a role on it is still open", like: { roles: [{ id: "test-office", name: "Test office lead", occupant: "person", needed_by: "discovery", status: "open" }] }, then: { go_on: "The decision names the open role, so nobody decides as if it were filled.", leaves: [{ write: 6, is: { note: "Not filled on the team plan: Test office lead." } }] } },
        changed: { mark: "A role that falls empty before the start marks a decision to start. A role added later changes nothing." },
        taken_back: { go_on: "The scores came from people and still hold. The next check reads the new plan." },
      },
      {
        record: Metric, for: "the measures the business has, to see whether the one of readiness is among them", needed: false,
        missing: { go_on: "The measure of readiness is written, as it is whenever it is not there yet.", leaves: [] },
        good: otherMeasure,
        poor: { when: "the measure of readiness is there and was retired", like: { id: "readiness-for-change", status: "retired" }, then: { ask: "The measure of readiness was retired. Is it used again, or what takes its place?" } },
        changed: { mark: "The scores are marked, because they were given under the old wording and are not compared with new ones." },
        taken_back: { mark: "Every reading of it is marked, since what it measured no longer stands." },
      },
    ],
    tries: [
      {
        when: "one of the two people is no longer touched by the change", reads: { "project-stakeholder-register": { status: "retired" } },
        leaves: [
          { write: 0, is: { count: 1, value: 2 } }, { write: 1, is: { count: 1 } }, { write: 2, is: { count: 1, value: 5 } },
          { write: 3, is: { count: 1, value: 4 } }, { write: 4, is: { count: 1 } },
        ],
      },
      { when: "a change was scored before", reads: { metric: { ...readinessMeasure, target: { value: 3.5, direction: "up" } } }, leaves: [{ write: 5, not_written: true }] },
    ],
    left: [
      { contents: [1], why: "13.4.1.5 writes the change and what it will produce on the project. This activity reads it there, and a second copy could come to differ." },
      { contents: [2], why: "The statements people score, and who answered, are the questions of a survey, which another function writes. The five areas stand on the readings." },
      { contents: [5], why: "What is done about a weak area, by whom and by when, is a step of the project, which 13.2.3.3 writes." },
    ],
  },
  "13.4.1.3": {
    leaves: "One decision names who speaks for the change in each team, the change says what they are there for, whom each one covers and the hours they have, and where they have something to learn first, that training is asked for.",
    writes: [
      {
        record: DecisionRecord, act: "create", one: "one decision for each change on who its champions are. It closes no content by itself: the change holds the champions, and this says who chose them and why",
        fields: {
          id: { set: "that it is the champions of a change, and the change" },
          question: { written: ["project-stakeholder-register.project"], saying: "who speaks for this change among the people it touches" },
          options: { written: ["project-stakeholder-register.name", "project-stakeholder-register.attitude", "people.people"], saying: "each person who works here, already backs the change and does the work it touches" },
          answer: { asked: "Who should colleagues turn to about this change, and have they said yes?" },
          reasons: { asked: "Why would colleagues listen to this person, and what will they put down to make the time?" },
          decided_by: { asked: "Who made this decision?" }, decided_at: { set: "the day the person answered" }, status: { set: "decided" },
        },
        example: {
          id: "champions-of-change-test-change", question: "Who speaks for the change test-change among the people it touches?", options: ["Test maker", "Test office lead"],
          answer: "Test office lead", reasons: [{ claim: "Test value: they lead the work on the price sheet, and the maker already goes to them with questions", kind: "for" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
        },
        closes: [],
      },
      asks({
        from: "13.4.1.3", wants: TrainingPlan, subject: "champions-of-change", of: { field: "project-stakeholder-register.project", id: "test-change" }, closes: [6], drawn: ["people.people", "project-stakeholder-register.needs"], basis: ["people/people", "project-stakeholder-register/test-office-in-quoting"],
        only_when: "an active person on the register who is a supporter or a champion of the change has something written under needs", due: { in_order: true, by: "rule" },
        saying: "which champion needs to learn what before colleagues come to them, and who helps them when they are stuck",
        about: "Test value: the office lead needs one hour on explaining the price sheet to others, before the first week. The founder is on hand for questions they cannot answer.",
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change",
        fields: {
          champion_role: {
            written: ["project-stakeholder-register.interest", "project-stakeholder-register.attitude", "organizational-change.covers"],
            saying: "what the champions are there to achieve, what makes a good one here and how they are chosen, what one is asked to do and what one does not decide",
          },
          champions: { asked: "For each champion: which groups do they speak for, how many hours a month may it take, on what day did they and their manager agree, and who takes over if they leave?" },
        },
        example: {
          champion_role: {
            aim: "Test value: everyone who gives a price has somebody beside them to ask", chosen_for: "Test value: colleagues ask them already, and the founder chooses from those who back the change",
            does: ["Test value: shows the price sheet to a colleague", "Test value: brings back what does not work"], may_not_decide: ["Test value: a price that is not on the sheet"],
          },
          champions: [{ person: "test-office", covers: ["test-maker-in-quoting"], hours_a_month: 4, agreed_on: "2026-01-02", stand_in: "test-maker" }],
        },
        closes: [1, 2, 3, 4, 5],
      },
    ],
    reads: [
      {
        record: People, for: "who works here and how many hours they have", needed: true,
        missing: { ask: "Who works in the business?" },
        good: three,
        poor: { when: "one person does all the work", like: { mode: "solo", people: [{ id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 40 }] }, then: { wait: "There is nobody to win over. It opens when a second person joins." } },
        changed: { propose_again: "When a champion leaves, or has fewer hours, a new choice is proposed. Someone new joining changes nothing until they back the change." },
        taken_back: { mark: "The choice is marked when the person taken off the list was a champion." },
      },
      {
        record: ProjectStakeholderRegister, for: "who already backs the change, and who has to be won over", needed: true,
        missing: { wait: "A champion is chosen from people whose view is known. It opens once 13.4.1.1 has written where each one stands." },
        good: { ...maker, id: "test-office-in-quoting", name: "Test office lead", person: "test-office", interest: "Test value: fewer customers chasing a price", attitude: "supporter", needs: "Test value: how to explain the price sheet to others" },
        also: [{ ...maker, person: "test-maker", attitude: "supporter" }],
        poor: { when: "everyone on it is against the change", like: { attitude: "blocker" }, then: { ask: "Nobody the change touches backs it. What would it take for one of them to, or should the change itself be looked at again?" } },
        changed: { mark: "A champion who has gone cold marks the choice. Someone else coming round is good news and changes nothing." },
        taken_back: { mark: "The choice is marked when the entry was the champion's own, since their support was read from it." },
      },
      theMove("which change the champions speak for, and what it alters"),
    ],
    tries: [
      {
        when: "the one with something to learn does not back the change", reads: { "project-stakeholder-register": { attitude: "neutral" } },
        leaves: [
          { write: 0, is: { options: ["Test maker"], answer: "Test maker", reasons: [{ claim: "Test value: they are at the bench where the questions come up", kind: "for" }] } },
          { write: 1, not_written: true },
        ],
      },
      {
        when: "somebody else backs the change and has something to learn", reads: { "project-stakeholder-register": { id: "test-founder-in-quoting", name: "Test founder", person: "test-founder" } },
        leaves: [
          { write: 0, is: { options: ["Test maker", "Test founder"], answer: "Test founder", reasons: [{ claim: "Test value: they know every price, and the others already ask them", kind: "for" }] } },
          {
            write: 1, is: {
              about: "Test value: the founder needs one hour on explaining the price sheet to others, before the first week. The office lead is on hand for questions they cannot answer.",
              basis: ["people/people", "project-stakeholder-register/test-founder-in-quoting"],
            },
          },
        ],
      },
      {
        when: "it is another change, and one person on the register backs it",
        reads: { "project-stakeholder-register": { project: "test-next-change" }, "organizational-change": nextMove("test-quoting") },
        leaves: [
          { write: 0, is: { id: "champions-of-change-test-next-change", question: "Who speaks for the change test-next-change among the people it touches?", options: ["Test office lead"] } },
          { write: 1, is: { id: "wants-training-plan--training-plan--champions-of-change-test-next-change" } },
        ],
      },
    ],
    left: [
      { contents: [7], why: "Who takes over from a champion who leaves is written beside each champion. How they are thanked belongs in a people-program, and no task here writes one yet." },
    ],
  },
  "13.4.1.4": {
    leaves: "The project says who leads the design of the change, who is on the team, when each part is handed over and how the team works, the change says what the team may settle, and the sponsor has agreed to the team.",
    writes: [
      {
        record: Project, act: "modify", one: "the one project that carries the change",
        fields: {
          manager: { asked: "Who leads the design of this change from day to day? One person." },
          roles: { asked: "Who else is on the team, and what does each of them answer for?" },
          milestones: { asked: "What will the team hand over first, what comes after it, and by what day is each due?" },
          working_agreement: { asked: "How often does the team meet, where does it talk, and who keeps it moving?" },
          decision: { computed: ["project.decision"], by: "the decision the project already names, and the id of the decision below when it names none" },
        },
        example: {
          manager: "test-office",
          roles: [{ role: "Test value: tries the sheet on real jobs", person: "test-maker", answers_for: "Test value: whether the prices hold at the bench" }],
          milestones: [{ id: "test-draft-sheet", name: "Test value: a price sheet to try on five quotes", due: "2026-01-16" }],
          working_agreement: "Test value: 20 minutes every Monday at the bench. Questions go in the shared chat, and the office lead keeps the list.",
          decision: "design-team-of-change-test-change",
        },
        closes: [2, 3, 5, 7, 8],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision for each change on who designs it. It closes no content by itself: the project points at it as the sponsor's approval",
        fields: {
          id: { set: "that it is the design team of a change, and the change" },
          question: { written: ["project.name"], saying: "who designs this change, and what they may settle without the sponsor" },
          options: { written: ["people.people", "team-plan.roles", "project.purpose"], saying: "the teams that could be made from the people here and the digital workers whose role is filled, each with someone who does the work today" },
          answer: { asked: "Which team do you choose, and what must it bring back to you before it goes ahead?" },
          reasons: { asked: "Why these people, and what will they stop doing to make the time?" },
          decided_by: { copied: "project.sponsor" }, decided_at: { set: "the day the sponsor answered" }, status: { set: "decided" },
          note: {
            computed: ["team-plan.roles"],
            by: "says 'Digital workers who can take part:' with the name of each whose role is filled, or 'No digital worker can take part yet.' when none is, or 'No team plan was read.' when there is no plan",
          },
        },
        example: {
          id: "design-team-of-change-test-change", question: "Who designs quotes that go out the same day, and what may they settle alone?",
          options: ["The office lead and the maker", "The office lead and the test drafter, a digital worker"],
          answer: "The office lead and the maker. They settle the layout of the price sheet alone and bring any change to a price back to me.",
          reasons: [{ claim: "Test value: the maker knows what each job really takes", kind: "for" }], decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
          note: "Digital workers who can take part: Test drafter.",
        },
        closes: [],
      },
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change",
        fields: { design_team: { asked: "Which choices may the team make itself, and which must it bring to the sponsor?" } },
        example: { design_team: { decides: ["Test value: how the price sheet is laid out"], asks_sponsor: ["Test value: any change to a price"] } },
        closes: [6],
      },
    ],
    reads: [
      {
        record: Project, for: "the change the team is formed for, and its sponsor, who agrees to the team", needed: true,
        missing: { wait: "A team with no change to design has nothing to do. It opens once the change is a project." },
        good: change,
        poor: { when: "it is on hold", like: { status: "on-hold" }, then: { wait: "Nobody's time is taken for a change that is not moving. It opens when the project is active again." } },
        changed: { propose_again: "A new sponsor is asked whether they agree to the team. A new purpose means asking whether these are still the right people. A new date alone is a matter for the team." },
        taken_back: { mark: "The decision on the team is marked, so its members can be told that their time is their own again." },
      },
      {
        record: People, for: "who does the work today and has hours to give", needed: true,
        missing: { ask: "Who works in the business, and how many hours does each have?" },
        good: three,
        poor: { when: "it lists only one person", like: { mode: "solo", people: [{ id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 40 }] }, then: { wait: "One person designs the change alone, and that is no team. It opens when others work here too." } },
        changed: { mark: "A team member leaving, or losing hours, marks the team as short of a person. The rest of it stands." },
        taken_back: { mark: "The team is marked when someone in it was listed by mistake." },
      },
      {
        record: TeamPlan, for: "which roles are filled by a digital worker, who can do part of the design work", needed: false,
        missing: { go_on: "The team is made from people only, and the decision says no team plan was read.", leaves: [{ write: 1, is: { options: ["The office lead and the maker", "The office lead alone, asking the maker when needed"], note: noPlan } }] },
        good: { venture: "test-business", roles: [{ id: "test-drafter", name: "Test drafter", occupant: "agent", needed_by: "discovery", status: "filled" }] },
        poor: { when: "the role on it is only planned", like: { roles: [{ id: "test-drafter", name: "Test drafter", occupant: "agent", needed_by: "discovery", status: "planned" }] }, then: { go_on: "A planned role cannot take on work, so it is not offered as a member.", leaves: [{ write: 1, is: { options: ["The office lead and the maker", "The office lead alone, asking the maker when needed"], note: "No digital worker can take part yet." } }] } },
        changed: { go_on: "A role filled later can join at the next meeting. The team already agreed stays as it is." },
        taken_back: { mark: "The team is marked when it counted on a role that is not there." },
      },
      theMove("the change whose design the team may settle"),
    ],
    tries: [
      {
        when: "the change has another sponsor and already names the decision that started it", reads: { project: { sponsor: "test-office", decision: "test-start-the-change" } },
        leaves: [{ write: 0, is: { decision: "test-start-the-change" } }, { write: 1, is: { decided_by: "test-office" } }],
      },
    ],
    left: [
      { contents: [1], why: "Why the team exists is the purpose of the change, which the project already holds and 13.4.1.5 writes. The team does not get a second purpose." },
      { contents: [4], why: "13.4.1.5 writes what the change alters and what it leaves alone. The team keeps to that, and does not get a second list." },
    ],
  },
  "13.4.1.5": {
    leaves: "The project says what need the change answers, what it will produce, what it takes for granted and what counts as done, one approved decision says why it is this wide and no wider, and the change has a record that says what it alters, what stays and how people are helped through it.",
    writes: [
      {
        record: Project, act: "modify", one: "the one project that carries the change",
        fields: {
          problem: { asked: "What is wrong today, or what is the chance, and why can it not wait?" },
          purpose: { asked: "What will be better for the business once this change is in? One sentence." },
          deliverables: { written: ["project.name", "process.outputs", "process.steps"], saying: "each thing the change will leave behind, such as a new way of doing a step, a form or a tool" },
          assumes: { asked: "What are you taking for granted, and what limits must the change stay inside?" },
          acceptance: { asked: "What would you check before you call this done, and who says yes?" },
        },
        example: {
          problem: slow,
          purpose: "Test value: anyone here can give a price",
          deliverables: ["Test value: one price sheet everyone can use", "Test value: the quoting steps written again around it"],
          assumes: ["Test value: material prices move no more than once a month"],
          acceptance: [{ test: "Test value: the maker prices three past jobs from the sheet and lands within five percent", accepted_by: "test-founder" }],
        },
        closes: [1, 2, 4, 5],
      },
      {
        record: DecisionRecord, act: "create", one: "one decision for each change on how far it reaches",
        fields: {
          id: { set: "that it is the scope of a change, and the change" },
          question: { written: ["project.name"], saying: "how far this change reaches" },
          options: { written: ["project.purpose", "process.name", "process.steps", "goal.statement"], saying: "a narrow, a middle and a wide version of the change, each with the work it touches and what it does for the goal" },
          answer: { asked: "Which version do you choose, and what stays as it is?" },
          reasons: { asked: "Why not the narrower one, and why not the wider one?" },
          decided_by: { asked: "Who made this decision?" }, decided_at: { set: "the day the person answered" }, status: { set: "decided" },
          note: {
            computed: ["process.name", "process.status", "goal.id", "goal.status"],
            by: "two sentences. First 'Measured against the steps of' and the name of the process, or 'No process in use was there to measure against.' when there is none or it is retired. Then 'Judged by the goal' and its id, or 'No goal was there to judge by.' when there is none, or 'The goal', its id and 'was dropped, so it was not used.'",
          },
          provenance: { asked: "Do you approve this scope as it is written here?" },
        },
        example: {
          id: "scope-of-change-test-change", question: "Which quotes go out the same day?",
          options: reach(true, true), answer: "Standard jobs and repairs. Special work is priced as it is now.",
          reasons: [{ claim: "Test value: repairs are half of the late quotes", kind: "for" }, { claim: "Test value: no two special jobs are alike, so a sheet would be wrong", kind: "against" }],
          decided_by: "test-founder", decided_at: "2026-01-02", status: "decided",
          note: "Measured against the steps of Test quoting. Judged by the goal test-win-more-quotes.",
          provenance: { drafted_by: { kind: "agent", id: "capabilities" }, approved_by: "test-founder", approved_at: "2026-01-02T09:00:00Z", phase: "discovery" },
        },
        closes: [6, 8],
      },
      {
        record: OrganizationalChange, act: "create", one: "one record of the change to how people work, for the project that carries it",
        fields: {
          id: { computed: ["project.id"], by: "the words change-of and the id of the project, so that a project has one" }, project: { copied: "project.id" }, status: { set: "proposed" },
          covers: { written: ["project.name", "process.name", "process.steps"], saying: "each process, group, place or tool the chosen version alters, and what becomes different about it" },
          leaves_out: { written: ["project.name", "process.name"], saying: "what the person said stays as it is" },
          approach: { asked: "How will you help people through this change, and what do you promise them while it goes on?" },
        },
        example: {
          id: "change-of-test-change", project: "test-change", status: "proposed", covers: reaches("test-quoting"), leaves_out: ["Test value: special work is priced as it is now"],
          approach: "Test value: everyone tries the sheet beside somebody who knows it, and nobody is blamed for a wrong price in the first month",
        },
        closes: [3, 7],
      },
    ],
    reads: [
      {
        record: Project, for: "the change as it was asked for, before anyone has said how far it goes", needed: true,
        missing: { ask: "What do you want to change, and who answers for it?" },
        good: change,
        poor: { when: "it was cancelled", like: { status: "cancelled" }, then: { wait: "A cancelled change needs no scope. It opens for the next one." } },
        changed: { propose_again: "When someone asks for more than was agreed, a new scope is proposed beside the one that stands, with what it adds in work and time." },
        taken_back: { mark: "The scope is marked as belonging to a change that will not happen. It is kept, because the same idea may come back." },
      },
      {
        record: Process, for: "the work the change could touch, so that each version names real steps", needed: false,
        missing: { go_on: "The versions are written from the purpose alone, and the decision says no written process was there to measure them against.", leaves: [
          { write: 0, is: { deliverables: ["Test value: one price sheet everyone can use"] } },
          { write: 1, is: { options: reach(false, true), note: "No process in use was there to measure against. Judged by the goal test-win-more-quotes." } },
          { write: 2, is: { covers: [{ what: "Test value: how a price is given", how: "Test value: the price is read from a sheet" }] } },
        ] },
        good: { ...quoting, outputs: ["Test value: a price sent to the customer"], steps: [{ id: "test-price", do: "Test value: work out the price", by: "founder" }] },
        poor: { when: "it is retired", like: { status: "retired" }, then: { go_on: "Retired work is left out of every version, since nobody does it now.", leaves: [
          { write: 0, is: { deliverables: ["Test value: one price sheet everyone can use"] } },
          { write: 1, is: { options: reach(false, true), note: "No process in use was there to measure against. Judged by the goal test-win-more-quotes." } },
          { write: 2, is: { covers: [{ what: "Test value: how a price is given", how: "Test value: the price is read from a sheet" }] } },
        ] } },
        changed: { mark: "The scope is marked when a step it names is gone or a new step falls inside it." },
        taken_back: { mark: "The scope is marked when the process taken back is one it says the change covers." },
      },
      {
        record: Goal, for: "what the versions are judged by: the one that serves the goal with the least disturbance", needed: false,
        missing: { go_on: "The versions are judged by the purpose of the change, and the decision says no goal was there to judge by.", leaves: [{ write: 1, is: { options: reach(true, false), note: "Measured against the steps of Test quoting. No goal was there to judge by." } }] },
        good: { id: "test-win-more-quotes", statement: "Test value: win half of the quotes we send", kind: "function", status: "active" },
        poor: { when: "the goal was dropped", like: { status: "dropped" }, then: { go_on: "It is not used to judge the versions, and the person choosing is told that the goal behind the change is gone.", leaves: [{ write: 1, is: { options: reach(true, false), note: "Measured against the steps of Test quoting. The goal test-win-more-quotes was dropped, so it was not used." } }] } },
        changed: { mark: "The scope is marked, since a different version may now serve the goal better." },
        taken_back: { mark: "The reasons that cite the goal are marked. The person decides whether the scope stands without them." },
      },
    ],
    tries: [
      {
        when: "it is another change, to a process with another name, and it serves another goal",
        reads: { project: { id: "test-next-change" }, process: { id: "test-repair-quotes", name: "Test repair quotes" }, goal: { id: "test-half-of-all-quotes" } },
        leaves: [
          { write: 1, is: { id: "scope-of-change-test-next-change", note: "Measured against the steps of Test repair quotes. Judged by the goal test-half-of-all-quotes." } },
          { write: 2, is: nextMove("test-repair-quotes") },
        ],
      },
    ],
    left: [],
  },
  "13.4.1.6": {
    leaves: "A figure with a date says how the work goes today, the project says what is wrong with it, somebody has judged it and named the causes, and the written steps are the ones people really follow.",
    writes: [
      {
        record: Process, act: "modify", one: "the process the change touches. The steps become the ones a person says are really followed",
        only_when: "a person says how the work is really done, and it is not what is written", due: { in_order: true, by: "person" },
        fields: { steps: { asked: "Think of the last time this was done. What happened first, what came next, and who did each part? Say no if it went as it is written." } },
        example: { steps: [...today, ...written.slice(1)] },
        closes: [1],
      },
      {
        record: Project, act: "modify", one: "the one project that carries the change. What the sponsor said was wrong stays, and the figures and what people say are added to it",
        fields: { problem: { written: ["project.problem", "process.measures", "project-stakeholder-register.feedback"], saying: "what is wrong with the way it is done now, with the figure that shows it and what people say about it, or that nobody was heard yet" } },
        example: {
          problem: `${slow}. Over the 12 quotes up to December 31 it took 4 days, and the maker says customers ring them at the bench to ask where their price is.`,
        },
        closes: [2],
      },
      {
        record: MetricReading, act: "create", one: "one reading for the period the process has figures for. The next period adds its own, so that the readings make a line",
        fields: {
          id: { set: "the measure, the process and the last day of the period" }, metric: { set: "days-from-start-to-finish" }, as_of: { copied: "process.measures.as_of" },
          value: { copied: "process.measures.cycle_time_days" }, count: { copied: "process.measures.runs" }, entity: { copied: "process.id" },
          source: { set: "the process record" },
        },
        example: { id: "days-from-start-to-finish-test-quoting-2025-12-31", metric: "days-from-start-to-finish", as_of: "2025-12-31", value: 4, count: 12, entity: "test-quoting", source: "the process record" },
        closes: [3],
      },
      {
        record: Metric, act: "create", one: "the measure those readings belong to, written once for all processes. It closes no content by itself, but a reading has to name its measure",
        only_when: "there is no measure called days-from-start-to-finish yet", due: { in_order: true, by: "rule" },
        fields: {
          id: { set: "days-from-start-to-finish" }, name: { set: "Days from start to finish" }, information_need: { set: "How long does this work take from the moment it is asked for?" },
          kind: { set: "derived" }, entity: { set: "process" }, attribute: { set: "days from what starts it to done" }, unit: { set: "days" },
          measurement_function: { set: "the middle value of the days each run in the period took" },
        },
        example: daysMeasure,
        closes: [],
      },
      asks({
        from: "13.4.1.6", wants: OrgUnit, subject: "seats-that-do-the-work-today", of: { field: "process.id", id: "test-quoting" }, closes: [5], drawn: ["process.owner", "process.steps"], basis: ["process/test-quoting"],
        only_when: "a person says that somebody who does this work has no seat written down", due: { in_order: true, by: "person" },
        asked: "Does anybody who does this work have no seat written down? Say who does which part, and who each of them answers to.",
        saying: "who does this work today, in which seat, and who each of them answers to, where that is not written down yet",
        about: "Test value: the maker looks at the job, the founder works out every price, and the office lead sends it out. The maker and the office lead answer to the founder. Please write these two seats down.",
      }),
      asks({
        from: "13.4.1.6", wants: Policy, subject: "unwritten-rules-of-the-work-today", of: { field: "process.id", id: "test-quoting" }, closes: [6], drawn: ["process.steps", "process.governed_by"], basis: ["process/test-quoting"],
        only_when: "the process names no rule that it is governed by", due: { in_order: true, by: "rule" },
        saying: "each rule that makes people work this way today, above all the ones everybody follows and nobody has written down",
        about: "Test value: the founder works out every price, and everyone else waits for it. It is a rule in practice and is written nowhere. Please write it down as it stands, so the change can keep it or drop it on purpose.",
      }),
      {
        record: PerformanceAssessment, act: "create", one: "one judgement of each process the change touches, before anything is changed",
        fields: {
          id: { set: "that it was made before a change, the process and the day" }, subject: { computed: ["process.name"], by: "the name of the process, and that it is the work as it is done today" },
          record: { computed: ["process.id"], by: "the process, as type/id" }, assessed_on: { set: "the day the person judged it" },
          assessed_by: { asked: "Who judges this?" }, judgement: { asked: "Does this work do what it should today: yes, partly, no, or can nobody tell yet?" },
          readings: { computed: ["process.id", "process.measures.as_of"], by: "the reading this activity takes of the same process and period" },
          causes: { written: ["process.steps", "process.measures", "project-stakeholder-register.feedback"], saying: "each cause of what is wrong, as a condition and never a person, with what shows it" },
        },
        example: {
          id: "before-change-test-quoting-2026-01-02", subject: "Test quoting as it is done today", record: "process/test-quoting", assessed_on: "2026-01-02", assessed_by: "test-founder", judgement: "not-met",
          readings: ["days-from-start-to-finish-test-quoting-2025-12-31"],
          causes: [{ cause: "Test value: every price waits for one person", shown_by: "Test value: the step where the maker waits, and customers who ring the maker to ask" }],
        },
        closes: [4],
      },
    ],
    reads: [
      {
        record: Project, for: "which work the change is about, and what was thought to be wrong when it was asked for", needed: true,
        missing: { wait: "It opens once there is a change. Work nobody means to change is described by its own owner." },
        good: { ...change, problem: slow },
        poor: { when: "the change is already finished", like: { status: "completed" }, then: { wait: "The way it was done before is gone and cannot be watched. It opens for the next change." } },
        changed: { propose_again: "When the change reaches into other work, that work is described too. What was written about the first part stands." },
        taken_back: { go_on: "The steps and the figures are true of the work whether or not it is changed, so they stay." },
      },
      {
        record: Process, for: "the work as it was last written down, and how long its runs took", needed: true,
        missing: { ask: "Which piece of work does this change touch, what starts it, and who owns it?" },
        good: { ...quoting, steps: written, measures: { runs: 12, cycle_time_days: 4, as_of: "2025-12-31" } },
        poor: { when: "no run of it was ever counted", like: { measures: { runs: 0 } }, then: { ask: "Think of the last three times. On what day did each start, and on what day was it done?" } },
        changed: { mark: "The description of what is wrong is marked if the work changes before the change starts, because it may already be better." },
        taken_back: { mark: "The readings taken from it are marked, and what is wrong is asked about again." },
      },
      theMove("which processes the change touches"),
      {
        record: ProjectStakeholderRegister, for: "what the people who do the work, or wait for it, have said about it", needed: false,
        missing: { go_on: "What is wrong is written from the figures alone, and it says nobody was heard yet.", leaves: unheard },
        good: { ...maker, feedback: [{ on: "2025-12-15", said: "Test value: customers ring me at the bench to ask where their price is" }] },
        poor: { when: "nobody on it has said anything", like: { feedback: [] }, then: { go_on: "The same as when nobody is on it. Silence is not written down as being content.", leaves: unheard } },
        changed: { propose_again: "Something new that was said is added to what is wrong, with its day. Earlier words stay." },
        taken_back: { mark: "What is wrong is marked where it rests on words the person has withdrawn." },
      },
      {
        record: Metric, for: "the measures the business has, to see whether the one of how long work takes is among them", needed: false,
        missing: { go_on: "The measure of how long work takes is written, as it is whenever it is not there yet.", leaves: [] },
        good: otherMeasure,
        poor: { when: "the measure of how long work takes is there and was retired", like: { id: "days-from-start-to-finish", status: "retired" }, then: { ask: "The measure of how long work takes was retired. Is it used again, or what takes its place?" } },
        changed: { mark: "The readings are marked, because they were taken under the old wording and are not compared with new ones." },
        taken_back: { mark: "Every reading of it is marked, since what it measured no longer stands." },
      },
    ],
    tries: [
      {
        when: "the change touches another process, with other figures",
        reads: { process: { id: "test-repair-quotes", name: "Test repair quotes", measures: { runs: 30, cycle_time_days: 6, as_of: "2025-11-30" } }, "organizational-change": { covers: reaches("test-repair-quotes") } },
        leaves: [
          { write: 1, is: { problem: `${slow}. Over the 30 quotes up to November 30 it took 6 days, and the maker says customers ring them at the bench to ask where their price is.` } },
          { write: 2, is: { id: "days-from-start-to-finish-test-repair-quotes-2025-11-30", as_of: "2025-11-30", value: 6, count: 30, entity: "test-repair-quotes" } },
          { write: 4, is: { id: "wants-org-unit--org-unit--seats-that-do-the-work-today-test-repair-quotes", basis: ["process/test-repair-quotes"] } },
          { write: 5, is: { id: "wants-policy--policy--unwritten-rules-of-the-work-today-test-repair-quotes", basis: ["process/test-repair-quotes"] } },
          {
            write: 6, is: {
              id: "before-change-test-repair-quotes-2026-01-02", subject: "Test repair quotes as it is done today", record: "process/test-repair-quotes",
              readings: ["days-from-start-to-finish-test-repair-quotes-2025-11-30"],
            },
          },
        ],
      },
      { when: "the process names the rule it is governed by", reads: { process: { governed_by: ["test-founder-gives-every-price"] } }, leaves: [{ write: 5, not_written: true }] },
      { when: "work was measured this way before", reads: { metric: daysMeasure }, leaves: [{ write: 3, not_written: true }] },
    ],
    left: [],
  },
  "13.4.1.7": {
    leaves: "The change says in a few sentences what will be true, the new way of working stands as a first draft beside the old one, a dated aim is asked for, and so is each seat, skill, rule or habit it cannot do without.",
    writes: [
      {
        record: Process, act: "create", one: "one draft for each process the change replaces. The old one stays in use until a person approves the new one. 13.4.3.2 finishes this draft and makes no second",
        fields: {
          id: { set: "the old process's id with the word next" }, name: { copied: "process.name" }, purpose: { copied: "process.purpose" }, trigger: { copied: "process.trigger" },
          owner: { asked: "Who will own this work once the change is in?" },
          steps: { written: ["process.steps", "project.problem", "project.deliverables"], saying: "how the work goes once the change is in, step by step with who does each, leaving out what caused the trouble" },
          outputs: { copied: "process.outputs" }, status: { set: "draft" }, replaces: { copied: "process.id" },
          change_note: { written: ["process.steps", "project.purpose"], saying: "what is different from today, in a sentence or two" },
        },
        example: {
          id: "test-quoting-next", name: "Test quoting", purpose: "Test value: give a customer a price", trigger: "A customer asks for a price", owner: "test-office",
          steps: [{ id: "test-price-from-sheet", do: "Test value: read the price from the shared sheet", by: "whoever took the call" }, { id: "test-send", do: "Test value: send it the same day", by: "whoever took the call" }],
          outputs: ["Test value: a price sent to the customer"], status: "draft", replaces: "test-quoting", change_note: "Test value: nobody waits for one person to work out the price",
        },
        closes: [2],
      },
      asks({
        from: "13.4.1.7", wants: OrgUnit, subject: "seats-of-the-new-way", of: { field: "process.id", id: "test-quoting" }, closes: [3], drawn: ["process.steps", "process.owner"], basis: ["process/test-quoting"],
        only_when: "a person says that a seat is added, dropped or answers to someone else", due: { in_order: true, by: "person" },
        asked: "Once the change is in, is a seat added or dropped, or does one answer for something else or to someone else? Say which.",
        saying: "each seat that is added, dropped or answers to someone else in the new way of working",
        about: "Test value: no new seat. The office lead now answers for every price under 500 dollars, where the founder did before.",
      }),
      asks({
        from: "13.4.1.7", wants: Skill, subject: "what-the-new-way-asks-of-people", of: { field: "process.id", id: "test-quoting" }, closes: [4], drawn: ["process.steps", "project.deliverables"], basis: ["process/test-quoting", "project/test-change"],
        only_when: "the project lists something it will produce, which people then have to be able to use", due: { in_order: true, by: "rule" },
        saying: "what each role has to be able to do in the new way of working that it does not do now",
        about: "Test value: the maker has to be able to read a price from the shared sheet and tell when a job does not fit it.",
      }),
      asks({
        from: "13.4.1.7", wants: Policy, subject: "rules-that-must-let-the-new-way-work", of: { field: "process.id", id: "test-quoting" }, closes: [5], drawn: ["process.governed_by", "process.steps"], basis: ["process/test-quoting"],
        only_when: "the process names a rule that it is governed by", due: { in_order: true, by: "rule" },
        saying: "each rule the work is governed by, and what it should say so that it does not stop the new way of working, or that it can stay as it is",
        about: "Test value: the rule that the founder agrees to every price should say every price over 500 dollars.",
      }),
      asks({
        from: "13.4.1.7", wants: Values, subject: "habits-the-new-way-asks-for", of: { field: "project.id", id: "test-change" }, closes: [6], drawn: ["project.purpose", "process.steps"], basis: ["project/test-change"],
        only_when: "a person says that the new way asks for a habit that no value of the business names yet", due: { in_order: true, by: "person" },
        asked: "What will people have to do differently every day that none of our values names yet, and which value does it belong under?",
        saying: "what people will do differently every day, and which value the business already holds it belongs under",
        about: "Test value: whoever takes the call gives the price, without passing it on. Please add it as a behaviour under the value of keeping our word.",
      }),
      asks({
        from: "13.4.1.7", wants: Goal, subject: "the-day-the-change-has-arrived", of: { field: "project.id", id: "test-change" }, closes: [8], drawn: ["goal.statement", "goal.status", "project.purpose", "project.ends"], basis: ["goal/test-win-more-quotes", "project/test-change"],
        saying: "what will be true when the change has arrived, by what day, and the figure that shows it",
        about: "Test value: by March 31, nine quotes in ten leave on the day they were asked for. It serves the goal to win half of the quotes we send.",
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change",
        fields: { future_state: { written: ["project.problem", "project.purpose", "process.steps"], saying: "what is true once people work the new way, in a few sentences they can repeat" } },
        example: { future_state: "Test value: whoever takes the call gives the price. The customer has it the same day, and nobody waits for one person." },
        closes: [1],
      },
    ],
    reads: [
      {
        record: Project, for: "what is wrong today, what the change will produce and when it ends, which the new way has to live up to", needed: true,
        missing: { wait: "Without a change there is no after. It opens once the change is a project." },
        good: { ...change, problem: slow, deliverables: ["Test value: one price sheet everyone can use"], ends: "2026-03-31" },
        poor: { when: "it is on hold", like: { status: "on-hold" }, then: { wait: "A picture of the future drawn now would be out of date when work starts again. It opens when the project is active." } },
        changed: { propose_again: "A different scope or end date gives a new draft and new requests. The earlier draft stays to be compared with." },
        taken_back: { mark: "The draft and the open requests are marked, so nobody rewrites a rule for a change that will not come." },
      },
      {
        record: Process, for: "the way the work is done today, which the new way starts from", needed: true,
        missing: { wait: "It opens once 13.4.1.6 has written down how the work is done today." },
        good: { ...quoting, outputs: ["Test value: a price sent to the customer"], steps: today, governed_by: ["test-founder-agrees-to-every-price"] },
        poor: { when: "it has no steps", like: { steps: [] }, then: { wait: "Nobody could see what would be different. It opens once 13.4.1.6 has filled the steps in." } },
        changed: { propose_again: "The draft is written again from the work as it now is, because part of the change may already have happened by itself." },
        taken_back: { mark: "The draft is marked, since what it says it replaces was never in use." },
      },
      {
        record: Goal, for: "the end the new way of working has to bring closer", needed: false,
        missing: { go_on: "The aim is written from the purpose of the change, and the request says it serves no goal yet.", leaves: [{ write: 5, is: { about: "Test value: by March 31, nine quotes in ten leave on the day they were asked for. It serves no goal yet.", basis: ["project/test-change"] } }] },
        good: { id: "test-win-more-quotes", statement: "Test value: win half of the quotes we send", kind: "function", status: "active" },
        poor: { when: "nobody has taken the goal on yet", like: { status: "proposed" }, then: { go_on: "The request says the goal is only proposed, so that the aim is not agreed before the goal it serves.", leaves: [{ write: 5, is: { about: "Test value: by March 31, nine quotes in ten leave on the day they were asked for. It serves the goal to win half of the quotes we send, which is only proposed, so please agree that goal first." } }] } },
        changed: { mark: "The request for a dated aim is marked, since its figure was set to serve the old goal. The draft steps are not touched." },
        taken_back: { mark: "The request for a dated aim is marked, and the sponsor is shown that the change has lost its goal." },
      },
      theMove("which processes the change touches, and where to say what will be true"),
    ],
    tries: [
      {
        when: "another change replaces another process",
        reads: {
          project: { id: "test-next-change" },
          process: { id: "test-repair-quotes", name: "Test repair quotes", purpose: "Test value: give a customer the price of a repair", trigger: "A customer brings something in", outputs: ["Test value: a repair price sent to the customer"] },
          "organizational-change": nextMove("test-repair-quotes"),
        },
        leaves: [
          {
            write: 0, is: {
              id: "test-repair-quotes-next", name: "Test repair quotes", purpose: "Test value: give a customer the price of a repair", trigger: "A customer brings something in",
              outputs: ["Test value: a repair price sent to the customer"], replaces: "test-repair-quotes",
            },
          },
          { write: 1, is: { id: "wants-org-unit--org-unit--seats-of-the-new-way-test-repair-quotes", basis: ["process/test-repair-quotes"] } },
          { write: 2, is: { id: "wants-skill--skill--what-the-new-way-asks-of-people-test-repair-quotes", basis: ["process/test-repair-quotes", "project/test-next-change"] } },
          { write: 3, is: { id: "wants-policy--policy--rules-that-must-let-the-new-way-work-test-repair-quotes", basis: ["process/test-repair-quotes"] } },
          { write: 4, is: { id: "wants-values--values--habits-the-new-way-asks-for-test-next-change", basis: ["project/test-next-change"] } },
          { write: 5, is: { id: "wants-goal--goal--the-day-the-change-has-arrived-test-next-change", basis: ["goal/test-win-more-quotes", "project/test-next-change"] } },
        ],
      },
      {
        when: "the change produces nothing new to use, and no rule governs the work", reads: { project: { deliverables: [] }, process: { governed_by: [] } },
        leaves: [
          {
            write: 0, is: {
              steps: [{ id: "test-price-at-once", do: "Test value: work out the price while the customer is there", by: "whoever took the call" }, { id: "test-send", do: "Test value: send it the same day", by: "whoever took the call" }],
            },
          },
          { write: 2, not_written: true }, { write: 3, not_written: true },
        ],
      },
    ],
    left: [{ contents: [7], why: "The money, people and tools it takes are what each step of the project needs, which 13.2.3.3 writes." }],
  },
  "13.4.1.8": {
    leaves: "The function that keeps the risks has been asked for each thing the change could harm, how likely and how costly it is, and what will be done about it. Where nobody has said what a serious loss is, or what cannot stop, that is asked for too.",
    writes: [
      asks({
        from: "13.4.1.8", wants: Risk, subject: "harm-while-the-change-is-made", of: { field: "project.id", id: "test-change" }, closes: [3, 4, 5, 6], drawn: ["project.name", "project.deliverables", "process.outputs", "process.critical_to_quality", "risk.title", "risk.cause", "risk.status"], basis: ["project/test-change", "process/test-quoting", "risk/test-late-orders"],
        saying: "each thing that could go wrong for the business while this change is made: what would cause it, how likely it is, what it would cost, what to do about it, who does it and when it is looked at again. A risk already on the list is named and not asked for twice, and a closed one is named with when the change could bring it back",
        about: `${twoPrices} That an order goes out late is on the list already.`,
      }),
      asks({
        from: "13.4.1.8", wants: Policy, subject: "how-big-a-loss-is", closes: [1], drawn: ["project.name", "risk.impact"], basis: ["project/test-change", "risk/test-late-orders"],
        only_when: "a person says what a small and a serious loss are, and no rule says it yet", due: { in_order: true, by: "person" },
        asked: "What loss is small for this business, what loss is serious, and which kind matters most? Say no if a rule says it already.",
        saying: "the figures at which a loss is small, middling or serious for this business, and which kind of loss matters most, so that the risks of a change can be compared with the others",
        about: "Test value: under 500 dollars is small and over 5,000 dollars is serious. Losing a regular customer counts as serious whatever the sum.",
      }),
      asks({
        from: "13.4.1.8", wants: ContinuityPlan, subject: "work-that-cannot-stop", of: { field: "process.id", id: "test-quoting" }, closes: [2], drawn: ["process.name", "process.outputs", "process.critical_to_quality"], basis: ["process/test-quoting"],
        only_when: "a person says that the work the change touches cannot stop, and has no plan for keeping going", due: { in_order: true, by: "person" },
        asked: "How long could the business do without this work, and what does it need to keep going? Say no if it can stop, or if a plan for it is written.",
        saying: "the work this change touches that cannot stop, what it needs to keep going, and how long the business could do without it",
        about: "Test value: giving prices cannot stop for more than one day. It needs the price sheet and one person who can read it.",
      }),
    ],
    reads: [
      {
        record: Project, for: "what is being changed and when", needed: true,
        missing: { wait: "It opens once the change is a project. Risks of the business as it runs are looked at elsewhere." },
        good: { ...change, deliverables: ["Test value: one price sheet everyone can use"] },
        poor: { when: "the change is finished", like: { status: "completed" }, then: { wait: "What could happen while it was made has happened or has not. It opens for the next change." } },
        changed: { propose_again: "What was added to the change is gone through for new risks, and a request is raised for those alone." },
        taken_back: { mark: "The requests are marked as no longer needed. A risk that was there before the change is not." },
      },
      {
        record: Process, for: "what customers and staff rely on that the change will disturb", needed: true,
        missing: { ask: "What work does this change touch, and who would notice first if it stopped for a day?" },
        good: { ...quoting, outputs: ["Test value: a price sent to the customer"], critical_to_quality: "Test value: the price we send is the price we charge" },
        poor: { when: "the only one there is a draft that nobody works by yet", like: { status: "draft" }, then: { wait: "Harm is judged against the work in use. It opens on the active process, not on the draft that will replace it." } },
        changed: { mark: "A request is marked when the thing it says could be harmed is no longer part of the work." },
        taken_back: { mark: "The requests that name it are marked, because nobody relied on it after all." },
      },
      {
        record: Risk, for: "the risks already on the list, so that none is asked for twice and one the change makes worse is seen", needed: false,
        missing: { go_on: "Every risk asked for is new, and the request says there was no list to compare with.", leaves: [
          { write: 0, is: { about: `${twoPrices} There was no list of risks to compare with.`, basis: ["project/test-change", "process/test-quoting"] } },
          { write: 1, is: { basis: ["project/test-change"] } },
        ] },
        good: {
          id: "test-late-orders", title: "Test value: an order goes out late", cause: "Test value: the maker is called away", consequence: "Test value: the customer asks for money back", category: "operational",
          owner: "test-maker", likelihood: { low: 0.1, high: 0.3 }, impact: { low: 100, high: 600, currency: "USD", estimate: { basis: "Test value: two late orders last year", by: "test-founder" } },
          treatment: "reduce", status: "open", review_date: "2026-06-30",
        },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "The change is checked against it all the same, and the request says when it could bring the risk back.", leaves: [{ write: 0, is: { about: `${twoPrices} That an order goes out late is closed on the list. It could come back if the maker is called away to learn the sheet.` } }] } },
        changed: { mark: "A request is marked when the risk it was compared with has been rated again." },
        taken_back: { propose_again: "If the change could still cause it, it is asked for as a risk of its own." },
      },
      theMove("which processes the change touches"),
    ],
    tries: [
      {
        when: "another change touches another process", reads: { project: { id: "test-next-change" }, process: { id: "test-repair-quotes" }, "organizational-change": nextMove("test-repair-quotes") },
        leaves: [
          { write: 0, is: { id: "wants-risk--risk--harm-while-the-change-is-made-test-next-change", basis: ["project/test-next-change", "process/test-repair-quotes", "risk/test-late-orders"] } },
          { write: 1, is: { basis: ["project/test-next-change", "risk/test-late-orders"] } },
          { write: 2, is: { id: "wants-continuity-plan--continuity-plan--work-that-cannot-stop-test-repair-quotes", basis: ["process/test-repair-quotes"] } },
        ],
      },
    ],
    left: [{ contents: [7], why: "What is left after treatment, and who accepted it, needs a field the risk record does not have yet." }],
  },
  "13.4.1.9": {
    leaves: "Dated scores say how people work together today and how they would like to, the change says which of these habits help it and which hold it back, and where words and deeds part, the owner of the values is asked about it.",
    writes: [
      // Now and wanted are two readings of two measures. The first of each stands for both where a content is closed.
      habitScore("now", 2, [2, 3]), habitScore("wanted", 5, []), habitMeasure("now"), habitMeasure("wanted"),
      asks({
        from: "13.4.1.9", wants: Values, subject: "where-words-and-deeds-part", closes: [4], drawn: ["values.values", "people.people"], basis: ["values/values", "people/people"],
        only_when: "the score people give for now is lower than the one they would like", due: { in_order: true, by: "rule" },
        saying: "where what the business says it holds to is not what people see done, with both side by side, so that the words or the deeds can be put right. With nothing written, the habits people named as already true",
        about: "Test value: we say we are open, and people score raising a problem the day it is seen at 2 out of 5 today and want 5. Please say what being open asks of each of us on an ordinary day.",
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change. What others wrote for and against it stays",
        fields: { forces: { written: ["values.values", "organizational-change.covers"], saying: "each habit people scored, whether it helps this change or holds it back, and how strong it is today" } },
        example: { forces: [{ what: "Test value: problems are seldom raised the day they are seen, so a wrong price would come out late", side: "holds-back", comes_from: "people", strength: "strong" }] },
        closes: [5],
      },
    ],
    reads: [
      {
        record: People, for: "who to ask, and how many there are", needed: true,
        missing: { ask: "Who works in the business?" },
        good: three,
        poor: { when: "one person works alone", like: { mode: "solo", people: [{ id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 40 }] }, then: { wait: "Habits between people need more than one. It opens when a second person joins." } },
        changed: { go_on: "One person coming or going does not change what the others said. The next yearly scoring asks whoever is here then." },
        taken_back: { mark: "The scores are marked when someone who was counted never worked here." },
      },
      {
        record: TeamPlan, for: "which groups there are, since two groups can see the same place differently", needed: false,
        missing: { go_on: "Everyone is scored as one group, and the reading says so.", leaves: [] },
        good: { venture: "test-business", roles: [{ id: "test-maker", name: "Test maker", occupant: "person", needed_by: "discovery", status: "filled" }] },
        poor: { when: "every role on it is held by a digital worker", like: { roles: [{ id: "test-maker", name: "Test maker", occupant: "agent", needed_by: "discovery", status: "filled" }] }, then: { go_on: "Digital workers are not asked about habits, so they make no group. The people are scored as one.", leaves: [] } },
        changed: { go_on: "Scores already given stay with the group they were given for. New groups count from the next scoring." },
        taken_back: { mark: "Scores split by its groups are marked. The score for the whole business stands." },
      },
      {
        record: Values, for: "what the business says it holds to, which people are asked whether they see", needed: false,
        missing: { go_on: "People are asked about ordinary habits, such as raising a problem early, and the request says no values were written to compare with.", leaves: [
          { write: 0, is: { id: "habit-problems-are-raised-early-now-whole-business-2026-01-02", metric: "habit-problems-are-raised-early-now" } },
          { write: 1, is: { id: "habit-problems-are-raised-early-wanted-whole-business-2026-01-02", metric: "habit-problems-are-raised-early-wanted" } },
          { write: 2, is: { id: "habit-problems-are-raised-early-now", name: "Problems are raised early, as it is now", information_need: "Do people here say so when something is going wrong?" } },
          { write: 3, is: { id: "habit-problems-are-raised-early-wanted", name: "Problems are raised early, as wanted", information_need: "Would people here like to hear it when something is going wrong?" } },
          { write: 4, is: { about: "Test value: no values were written to compare with. The three people here score raising a problem early at 2 out of 5 today and want 5. Please say whether it is something we hold to.", basis: ["people/people"] } },
        ] },
        good: { values: [{ name: "Test open", meaning: "Test value: we say what is going wrong", behaviours: ["Test value: raises a problem the day it is seen"] }] },
        poor: { when: "a value says nothing about what people do", like: { values: [{ name: "Test open", meaning: "Test value: we say what is going wrong" }] }, then: { go_on: "People are asked how true the value itself is, and the request says that nothing tells them what it looks like.", leaves: [{ write: 4, is: { about: "Test value: we say we are open, and nothing says what that looks like on an ordinary day. People score it at 2 out of 5 today and want 5. Please say what being open asks of each of us." } }] } },
        changed: { propose_again: "A reworded value is asked about afresh at the next scoring. Scores for the old wording are not compared with the new." },
        taken_back: { mark: "The request is marked, since it holds the business to words it has withdrawn. The scores still say how things are." },
      },
      {
        record: Metric, for: "whether the habit was scored before, so that its two measures are written once", needed: false,
        missing: { go_on: "The two measures are written first, because a reading has to name one.", leaves: [{ write: 2, is: {} }, { write: 3, is: {} }] },
        good: { ...habit("now"), status: "active" }, also: [{ ...habit("wanted"), status: "active" }],
        poor: { when: "the measure was retired", like: { status: "retired" }, then: { ask: "The measure of this habit was retired. Is it used again, or what takes its place?" } },
        changed: { mark: "The scores are marked, because they were given under the old wording and are not compared with new ones." },
        taken_back: { mark: "Every reading of it is marked, since what it measured no longer stands." },
      },
      theMove("which change the habits help or hold back"),
      {
        record: Process, for: "whether the work is still looked after: habits are looked into when a process was dropped, or nobody has read it again for half a year", needed: true,
        missing: { wait: "With no process there is no written way of working that people could have left behind." },
        good: { ...quoting, last_reviewed: "2025-05-20" },
        poor: { when: "it was read again within half a year", like: { last_reviewed: "2025-12-20" }, then: { wait: "People keep their work written down as it is done, so nobody is asked to score habits. It opens once a process goes half a year unread." } },
        changed: { go_on: "The scores say how people work together, and stand whichever process was read again." },
        taken_back: { go_on: "The scores were given by people and still hold." },
      },
    ],
    tries: [
      {
        when: "a fourth person works here, and people see done what they would like to see",
        reads: { people: { people: [...three.people, { id: "test-driver", name: "Test driver", role: "driver", hours_per_week: 20 }] } },
        leaves: [{ write: 0, is: { count: 4, value: 5 } }, { write: 1, is: { count: 4 } }, { write: 4, not_written: true }, { write: 5, is: { forces: [helping] } }],
      },
    ],
    left: [
      { contents: [1], why: "The words people were asked are the questions of a survey, which another function writes. A reading holds how many answered." },
      { contents: [6], why: "What is done about a habit, by whom and by when, is a step of the project, which 13.2.3.3 writes. 13.4.1.13 says when what stands for and against the change is looked at again." },
    ],
  },
  "13.4.1.11": {
    leaves: "Each group the change touches has a head count, how hard it is hit, what becomes of each part of its work and a plain note of what it will need, the change names the systems and equipment it touches, and where something could go wrong for it, that is asked for as a risk.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry of each group the change touches",
        fields: {
          headcount: { asked: "How many people is this, counting those who only do the work now and then?" },
          impact: { asked: "How hard does the change hit this group: low, medium or high?" },
          work_changes: { written: ["process.steps"], saying: "for each part of the group's work the change touches, how it is done now, how it will be done and what stays the same" },
          needs: { written: ["process.steps", "process.change_note", "project-stakeholder-register.interest"], saying: "what this group will have to know, have or be able to do on the first day that it does not today" },
        },
        example: {
          headcount: 2, impact: "high", needs: "Test value: half an hour with the price sheet and a printed copy by the phone",
          work_changes: [{ part: "Test value: giving a price", now: "Test value: wait for the founder", then: "Test value: read it from the shared sheet", stays: "Test value: the customer hears it from the one who took the call" }],
        },
        closes: [1, 2, 3, 6],
      },
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change. The processes it already names stay",
        only_when: "a person names a system or a piece of equipment that the change touches", due: { in_order: true, by: "person" },
        fields: { covers: { asked: "Which systems and equipment does this change touch, and what becomes different about each? Add them to the list, or say no when it touches none." } },
        example: { covers: [...reaches("test-quoting"), { what: "Test value: the phone at the bench", how: "Test value: a printed price sheet hangs beside it" }] },
        closes: [4],
      },
      asks({
        from: "13.4.1.11", wants: Risk, subject: "groups-that-work-the-new-way", of: { field: "project-stakeholder-register.project", id: "test-change" }, closes: [5], drawn: ["project-stakeholder-register.name", "project-stakeholder-register.interest", "process.steps"], basis: ["project-stakeholder-register/test-call-takers", "process/test-quoting-next"],
        only_when: "a group on the register does a step of the new way of working", due: { in_order: true, by: "rule" },
        saying: "what could go wrong for each group that does a step of the new way, because its work changes, such as more hours, less say or a mistake it is blamed for, and what would cause it",
        about: "Test value: the two who take calls may give a wrong price and be blamed for it, because neither has worked out a price before.",
      }),
    ],
    reads: [
      {
        record: ProjectStakeholderRegister, for: "the groups whose daily work changes", needed: true,
        missing: { wait: "It opens once 13.4.1.10 has named the groups. Sizing up the change for people in general helps nobody." },
        good: { id: "test-call-takers", name: "Test call takers", project: "test-change", status: "active", interest: "Test value: giving a price without waiting for the founder", engagement: "involve" },
        poor: { when: "every entry was retired", like: { status: "retired" }, then: { wait: "Someone no longer touched by the change is not sized up. It opens on the entries still active." } },
        changed: { propose_again: "Only the group whose entry changed is sized up again. The others keep what was written." },
        taken_back: { mark: "The risk asked for on that group's behalf is marked. Its head count goes with the entry." },
      },
      {
        record: Process, for: "what each group does today and will do instead, step by step", needed: true,
        missing: { wait: "It opens once 13.4.1.7 has drafted the new way of working, because the difference between the two is the effect." },
        good: { ...quoting, id: "test-quoting-next", status: "draft", replaces: "test-quoting", steps: [{ id: "test-price-from-sheet", do: "Test value: read the price from the shared sheet", by: "test-call-takers" }], change_note: "Test value: nobody waits for one person to work out the price" },
        also: [{ ...quoting, steps: today }],
        poor: { when: "it lists no steps", like: { steps: [] }, then: { ask: "What will this group do differently on an ordinary day once the change is in?" } },
        changed: { propose_again: "What the groups who do the changed step will need is written again. A step moved from one group to another touches both." },
        taken_back: { mark: "What each group was said to need is marked, since the new way of working it came from is withdrawn." },
      },
      theMove("which processes the change touches, and what else it is known to touch"),
    ],
    tries: [
      {
        when: "another change touches another group",
        reads: {
          "project-stakeholder-register": { id: "test-counter-staff", name: "Test counter staff", project: "test-next-change" }, "organizational-change": nextMove("test-quoting"),
          process: { steps: [{ id: "test-price-from-sheet", do: "Test value: read the price from the shared sheet", by: "test-counter-staff" }] },
        },
        leaves: [{
          write: 2, is: {
            id: "wants-risk--risk--groups-that-work-the-new-way-test-next-change",
            about: "Test value: the two at the counter may give a wrong price and be blamed for it, because neither has worked out a price before.",
            basis: ["project-stakeholder-register/test-counter-staff", "process/test-quoting-next"],
          },
        }],
      },
      {
        when: "the group does none of the new steps", reads: { process: { steps: [{ id: "test-price-from-sheet", do: "Test value: read the price from the shared sheet", by: "test-office" }] } },
        leaves: [{ write: 0, is: { needs: "Test value: to know that the office lead reads the price from the sheet, and how to reach them" } }, { write: 2, not_written: true }],
      },
    ],
    left: [],
  },
  "13.4.1.12": {
    leaves: "One person answers for the result of the change, everyone else knows whether they are asked or told, and what each may decide is asked for where it is not written down.",
    writes: [
      {
        record: Project, act: "modify", one: "the one project that carries the change",
        only_when: "a person names somebody other than the sponsor the project has", due: { in_order: true, by: "person" },
        fields: { sponsor: { asked: "If this change fails, who answers for it? One person, who knows it and has said yes. Say no if it is still the sponsor the project names." } },
        example: { sponsor: "test-founder" },
        closes: [2],
      },
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry of each person or group the change touches",
        fields: {
          engagement: { asked: "Must this person be asked before something is settled, or is it enough to tell them after?" },
          involvement: { written: ["project-stakeholder-register.engagement", "project-stakeholder-register.influence", "project.milestones"], saying: "for each stage of the change, whether they are told, asked or do the work with us" },
        },
        example: {
          engagement: "consult",
          involvement: [{ stage: "Test value: drafting the price sheet", level: "inform" }, { stage: "Test value: trying it out", level: "consult" }],
        },
        closes: [4],
      },
      asks({
        from: "13.4.1.12", wants: DecisionRights, subject: "sponsor-and-leader-of-the-change", of: { field: "project.id", id: "test-change" }, closes: [5], drawn: ["project.sponsor", "project.manager", "people.people", "decision-rights.classes"], basis: ["project/test-change", "people/people", "decision-rights/decision-rights"],
        only_when: "the decision rights name no kind of decision for the role of the sponsor, or none for the role of the one who leads the change", due: { in_order: true, by: "rule" },
        saying: "what the sponsor alone decides about a change, such as stopping it or spending more, and what the one who leads it decides without asking. A right already written down is not asked for again",
        about: "Test value: the sponsor decides to spend more on a change. The one who leads it decides the order of the work and tells the sponsor. Who may stop a change is written down already.",
      }),
    ],
    reads: [
      {
        record: Project, for: "the pieces of work somebody has to answer for", needed: true,
        missing: { wait: "It opens once the change is a project. Nobody can answer for a change that is only talked about." },
        good: { ...change, sponsor: "test-office", manager: "test-office", deliverables: ["Test value: one price sheet everyone can use"], milestones: [{ id: "test-draft-sheet", name: "Test value: drafting the price sheet", due: "2026-01-16" }, { id: "test-try-sheet", name: "Test value: trying it out", due: "2026-01-30" }] },
        poor: { when: "it lists no work", like: { deliverables: [] }, then: { wait: "A yes to work nobody has listed is not worth much. It opens once 13.4.1.5 has said what will be produced." } },
        changed: { propose_again: "Work added to the change is put to the sponsor, who says whether they answer for that too." },
        taken_back: { mark: "The request for decision rights is marked, and the sponsor is told that nothing is asked of them any more." },
      },
      {
        record: People, for: "who could answer for the change, and who they report to", needed: true,
        missing: { ask: "Who works in the business, and who reports to whom?" },
        good: three,
        poor: { when: "the person asked to answer for it gives the business no hours", like: { people: [{ id: "test-founder", name: "Test founder", role: "founder", hours_per_week: 0 }] }, then: { ask: "Who has the time to answer for this change?" } },
        changed: { mark: "The sponsor is marked when they leave or change role, and the change does not go on unowned: the founder is asked for a new one." },
        taken_back: { mark: "The sponsor is marked when the person taken off the list was the one who answers." },
      },
      {
        record: ProjectStakeholderRegister, for: "everyone else with a stake, who has to be asked or told", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has named them. Leaving someone out is how a change surprises people." },
        good: { ...maker, influence: "high", engagement: "inform" },
        poor: { when: "nobody has agreed yet that the entry belongs there", like: { status: "proposed" }, then: { ask: "Does this person have a stake in the change, and in what?" } },
        changed: { propose_again: "Someone who can now do more to help or stop the change may have to be asked where they were told. Only their own entry is looked at." },
        taken_back: { go_on: "They no longer have to be asked or told, and who answers for the change stays the same." },
      },
      {
        record: DecisionRights, for: "who may already decide what, so that a change does not hand the same decision to two people", needed: false,
        missing: { go_on: "The request asks for the sponsor's and the leader's rights in full, and says none were written down.", leaves: [{ write: 2, is: { about: "Test value: the sponsor decides to stop a change or to spend more on it. The one who leads it decides the order of the work and tells the sponsor. None of this is written down yet.", basis: ["project/test-change", "people/people"] } }] },
        good: { register: "decision-rights", classes: [{ id: "test-stop-a-change", description: "Test value: stop a change", owner: "founder", level: "decide" }] },
        poor: { when: "it lists no kind of decision", like: { classes: [] }, then: { go_on: "The same as when there is none.", leaves: [{ write: 2, is: { about: "Test value: the sponsor decides to stop a change or to spend more on it. The one who leads it decides the order of the work and tells the sponsor. None of this is written down yet.", basis: ["project/test-change", "people/people"] } }] } },
        changed: { mark: "The request is marked when the new rights already say who decides about a change." },
        taken_back: { propose_again: "What the sponsor and the leader may decide is asked for again, since the rights it relied on are gone." },
      },
    ],
    tries: [
      {
        when: "the rights of both roles are written down",
        reads: { "decision-rights": { classes: [{ id: "test-stop-a-change", description: "Test value: stop a change or spend more on it", owner: "founder", level: "decide" }, { id: "test-order-of-work", description: "Test value: the order of the work", owner: "office-lead", level: "decide-inform" }] } },
        leaves: [{ write: 2, not_written: true }],
      },
      {
        when: "it is another change", reads: { project: { id: "test-next-change" }, "project-stakeholder-register": { project: "test-next-change" } },
        leaves: [{ write: 2, is: { id: "wants-decision-rights--decision-rights--sponsor-and-leader-of-the-change-test-next-change", basis: ["project/test-next-change", "people/people", "decision-rights/decision-rights"] } }],
      },
    ],
    left: [
      { contents: [1], why: "13.4.1.5 writes the pieces of work on the project. This activity reads them there and puts names to them." },
      { contents: [3, 6], why: "Who does and signs off each piece, and what each manager does for their own people, are steps of the project, which 13.2.3.3 writes." },
      { contents: [7], why: "What follows when people do their part belongs in a people-program, and no task here writes one yet. No record type has a field for what follows when they do not." },
    ],
  },
  "13.4.1.13": {
    leaves: "It is written down who is holding back and what they are afraid to lose, what holds the change back, which of it comes first and when it is looked at again, and any event that could stop the change is asked for as a risk.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry of each person or group who is holding back",
        fields: {
          attitude: { asked: "What has this person done or said lately that shows where they stand on the change?" },
          interest: { asked: "Ask them: what would you lose if this went ahead?" },
          sensitivities: { written: ["project-stakeholder-register.feedback"], saying: "what would make it worse if it were told badly, in words that could be read out to them, from what they said and from what the person has just been told they fear to lose" },
        },
        example: {
          attitude: "sceptic",
          interest: "Test value: they fear being blamed for a wrong price",
          sensitivities: ["Test value: hearing that anyone can do it now, as if it had been easy before"],
        },
        closes: [2],
      },
      asks({
        from: "13.4.1.13", wants: Risk, subject: "events-that-could-stop-the-change", of: { field: "project.id", id: "test-change" }, closes: [3], drawn: ["project.name", "project.status", "project.dependencies", "risk.title", "risk.status"], basis: ["project/test-change", "risk/test-busy-season"],
        only_when: "the project waits on other work that is not closed", due: { in_order: true, by: "rule" },
        saying: "each event that could stop the change: something outside the business, other work that needs the same people at the same time, or a part that is harder than it looks, with how likely each is. An open risk already on the list is named and not asked for twice, and for a change on hold it says that what stopped it is not known yet",
        about: `${phones} That orders double in February is on the list already.`,
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change. What others wrote for and against it stays",
        only_when: "a person names something that holds the change back", due: { in_order: true, by: "person" },
        fields: {
          forces: { asked: "What holds this change back today? For each: does it come from people, money, time, tools or rules, how strong is it, how easily can it be moved, and which comes first?" },
          next_review: { asked: "On what day do you look at these again?" },
        },
        example: {
          forces: [{ what: "Test value: nobody wants to be blamed for a wrong price", side: "holds-back", comes_from: "people", strength: "strong", ease: "medium", rank: 1 }],
          next_review: "2026-02-02",
        },
        closes: [1, 4, 6],
      },
    ],
    reads: [
      {
        record: ProjectStakeholderRegister, for: "where each person stands, and what they have said", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has named the people. A barrier with no person behind it is usually a guess." },
        good: { ...maker, attitude: "neutral", feedback: [{ on: "2025-12-15", said: "Test value: a sheet cannot know what a job really takes" }] },
        poor: { when: "it says everyone is neutral and holds nothing they said, which often means nobody asked", like: { feedback: [] }, then: { ask: "Who has gone quiet about this change, and has anyone talked with them alone?" } },
        changed: { propose_again: "Someone who changed their mind is asked what changed it. What they feared before is kept beside it." },
        taken_back: { go_on: "What they feared leaves with their entry. A risk asked for because of outside events still stands." },
      },
      {
        record: Project, for: "the other work the change leans on and could clash with", needed: true,
        missing: { wait: "It opens once the change is a project, because a barrier always stands in the way of something." },
        good: { ...change, dependencies: [{ on: "test-new-phones", side: "waits-on", needs: "Test value: calls that reach whoever is free" }] },
        poor: { when: "it is on hold", like: { status: "on-hold" }, then: { go_on: "A change on hold is often stopped by the very barrier this looks for, so the request says that what stopped it is not known yet.", leaves: [{ write: 1, is: { about: `${phones} The change is on hold, and it is not known yet whether this is what stopped it. That orders double in February is on the list already.` } }] } },
        changed: { propose_again: "A new date or new work it leans on is checked for clashes. What people fear is asked about again only when what they lose changes." },
        taken_back: { mark: "The risk asked for is marked. What people said they feared is kept, because it will matter to the next change." },
      },
      {
        record: Risk, for: "the risks already on the list, so that a barrier known there is not asked for twice", needed: false,
        missing: { go_on: "Each event is asked for as new, and the request says no list was there to compare with.", leaves: [{ write: 1, is: { about: `${phones} No list of risks was there to compare with.`, basis: ["project/test-change"] } }] },
        good: {
          id: "test-busy-season", title: "Test value: orders double in February", cause: "Test value: the season", consequence: "Test value: no time for anything else", category: "operational",
          owner: "test-founder", likelihood: { low: 0.5, high: 0.8 }, impact: { low: 500, high: 2000, currency: "USD", estimate: { basis: "Test value: last February", by: "test-founder" } },
          treatment: "accept", status: "open", review_date: "2026-03-31",
        },
        poor: { when: "it is closed", like: { status: "closed" }, then: { go_on: "It does not stand in the way now and is left out of the request.", leaves: [{ write: 1, is: { about: phones, basis: ["project/test-change"] } }] } },
        changed: { mark: "The request is marked when the event it names has become much more or less likely." },
        taken_back: { propose_again: "If the event could still stop this change, it is asked for in the change's own name." },
      },
      theMove("what is already known to help the change or hold it back"),
    ],
    tries: [
      { when: "the change waits on no other work", reads: { project: { dependencies: [] } }, leaves: [{ write: 1, not_written: true }] },
      {
        when: "it is another change", reads: { project: { id: "test-next-change" }, "project-stakeholder-register": { project: "test-next-change" }, "organizational-change": nextMove("test-quoting") },
        leaves: [{ write: 1, is: { id: "wants-risk--risk--events-that-could-stop-the-change-test-next-change", basis: ["project/test-next-change", "risk/test-busy-season"] } }],
      },
    ],
    left: [{ contents: [5], why: "What is done to lower each one, by whom and by when, is a step of the project, which 13.2.3.3 writes." }],
  },
  "13.4.1.14": {
    leaves: "It is written down who can bring others along and what they have agreed to do, what helps the change and how strong each of it has to be, and, where there is any, what other work the change leans on and which choices pass to the people who work the new way.",
    writes: [
      {
        record: ProjectStakeholderRegister, act: "modify", one: "the entry of each person or group who already backs the change",
        fields: {
          influence: { asked: "When this person says something is worth doing, do others follow?" },
          agreed: { asked: "What has this person said they will do to help, and on what day did they say it?" },
        },
        example: { influence: "medium", agreed: [{ what: "Test value: try the sheet first and show the others", on: "2026-01-02" }] },
        closes: [3],
      },
      {
        record: Project, act: "modify", one: "the one project that carries the change",
        only_when: "a person names other work that the change waits on, or that waits on the change", due: { in_order: true, by: "person" },
        fields: { dependencies: { asked: "What other work has to be ready before this change can succeed, and what is waiting for this one?" } },
        example: {
          dependencies: [
            { on: "test-new-phones", side: "waits-on", needs: "Test value: calls that reach whoever is free", effect: "Test value: one person still takes every call" },
            { on: "test-second-shop", side: "holds-up", needs: "Test value: prices that do not depend on who is there" },
          ],
        },
        closes: [5],
      },
      asks({
        from: "13.4.1.14", wants: DecisionRights, subject: "choices-passed-to-those-who-work-the-new-way", of: { field: "project.id", id: "test-change" }, closes: [6], drawn: ["project.deliverables", "project-stakeholder-register.name", "project-stakeholder-register.role"], basis: ["project/test-change", "project-stakeholder-register/test-office-in-quoting"],
        only_when: "a person says which choices no longer need a yes", due: { in_order: true, by: "person" },
        asked: "Which everyday choices may the people who work the new way make without asking, and where does that stop?",
        saying: "the everyday choices that pass to the people who work in the new way, so that they no longer wait for a yes, and where that stops",
        about: "Test value: whoever takes the call may give any price on the sheet up to 500 dollars, and ten percent off it, without asking. Anything else goes to the founder.",
      }),
      {
        record: OrganizationalChange, act: "modify", one: "the one record of the change. What others wrote for and against it stays",
        only_when: "a person names something that helps the change along", due: { in_order: true, by: "person" },
        fields: { forces: { asked: "What helps this change along: a person, a tool, money, time or a rule? For each, how strong is it today, and how strong does it have to be?" } },
        example: { forces: [{ what: "Test value: most prices are written down somewhere already", side: "helps", comes_from: "tools", strength: "medium", strength_needed: "strong" }] },
        closes: [2, 4],
      },
    ],
    reads: [
      {
        record: ProjectStakeholderRegister, for: "who is already for the change", needed: true,
        missing: { wait: "It opens once 13.4.1.1 has written where people stand. Help is counted from people, not hoped for." },
        good: { ...maker, id: "test-office-in-quoting", name: "Test office lead", interest: "Test value: fewer customers chasing a price", role: "Test value: sends every price to the customer", attitude: "champion" },
        poor: { when: "the only entry is someone against it", like: { attitude: "blocker" }, then: { ask: "Who gains most from this change, and have you asked them to help?" } },
        changed: { mark: "What a person agreed to do is marked when they no longer back the change. Nobody is held to it without being asked." },
        taken_back: { go_on: "Their promise goes with the entry, and the other backers are not touched by it." },
      },
      {
        record: Project, for: "what the change will produce, which says what it could lean on", needed: true,
        missing: { wait: "It opens once the change is a project. Until then there is nothing for other work to lean on." },
        good: { ...change, deliverables: ["Test value: one price sheet everyone can use"] },
        poor: { when: "it was cancelled", like: { status: "cancelled" }, then: { wait: "No one is asked for help with work that will not happen. It opens for the next change." } },
        changed: { propose_again: "When what it produces changes, what it leans on is asked again, and the other work is told if it is no longer needed." },
        taken_back: { mark: "The request to hand over choices is marked, so that nobody is given a say in work that is not coming. Work that waited for this change is told." },
      },
      theMove("what is already known to help the change or hold it back"),
    ],
    tries: [
      {
        when: "somebody else backs another change",
        reads: { "project-stakeholder-register": { id: "test-maker-in-quoting", name: "Test maker", project: "test-next-change", role: "Test value: looks at the job" }, project: { id: "test-next-change" }, "organizational-change": nextMove("test-quoting") },
        leaves: [{ write: 2, is: { id: "wants-decision-rights--decision-rights--choices-passed-to-those-who-work-the-new-way-test-next-change", basis: ["project/test-next-change", "project-stakeholder-register/test-maker-in-quoting"] } }],
      },
    ],
    left: [
      { contents: [1], why: "13.4.1.5 writes the change and why it cannot wait on the project, in the sponsor's own words. Staff are shown that line, not a second one." },
      { contents: [7], why: "What is done to strengthen each one, by whom and by when, is a step of the project, which 13.2.3.3 writes. The reward for joining in belongs in a people-program, and no task here writes one yet." },
    ],
  },
};

export const unspecified: readonly Unspecified[] = [];
