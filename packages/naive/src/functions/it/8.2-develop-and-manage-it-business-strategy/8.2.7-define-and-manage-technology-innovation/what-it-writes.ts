// What the activities of 8.2.7 that write no record today are to write (../../writing.ts).
import { Bet } from "../../../../records/types/bet.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { E8_2_7_1, E8_2_7_2, E8_2_7_3, E8_2_7_4, E8_2_7_5, E8_2_7_6, E8_2_7_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_2_7_1,
      writes: [{
        act: "ask", record: Policy, one: "one for the whole business: the rules an idea for a new technology has to pass before anybody spends time or money trying it",
        fields: {
          "title": { from: [THE_RUN], says: "What the rules are called, such as how we choose which new technology to try" },
          "topic": { from: [THE_RUN], says: "The subject IT, where the other rules about the business's systems are" },
          "purpose": { from: ["goal.statement"], says: "Which goals a trial of a new technology may serve" },
          "scope": { from: [THE_RUN], says: "Which trials the rules cover, and which small ones, such as a free look at a tool, they leave alone" },
          "owner": { from: [A_PERSON], says: "Who marks the ideas and answers for the rules, the founder where there is nobody else" },
          "rules[].text": { from: ["goal.statement", "constraints.must_not[].statement", A_PERSON], says: "One test in each sentence, such as that an idea must name the goal it serves and say what would prove it wrong, and what a trial may never touch" },
          "limits[].name": { from: [THE_RUN], says: "What each figure caps, such as the money one idea may use before it has shown anything" },
          "limits[].amount.value": { from: [A_PERSON], says: "The most money one idea may use before it has to prove itself" },
          "limits[].amount.currency": { from: [A_PERSON], says: "The currency the most an idea may use is given in" },
          "limits[].basis": { from: [A_PERSON], says: "Why the sum is what it is, such as a share of what the business can afford to lose" },
          "effective_from": { from: [A_PERSON], says: "The day ideas start to be held to the rules" },
          "review_date": { from: [THE_CLOCK], says: "The day the rules are read against the ideas that were really chosen" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement"], says: "At least one goal says in a sentence what the business wants to reach" },
          missing: { does: "ask", says: "Nobody can say which ideas are worth trying before the business says what it is after, so strategy is asked for a goal" },
          weak: { does: "ask", says: "Strategy is asked to put the empty goal in words, since a test that points at it would let every idea through" },
          changed: { does: "open again", says: "The tests are read again, because an idea that served the old wording may not serve the new one" },
          takenBack: { does: "open again", says: "Any test that rests on that goal alone is offered for removal" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement"], says: "Each thing the business must never do is a sentence a trial can be held against" },
          missing: { does: "go on", says: "The rules say that no lines have been drawn for the business yet, and forbid real customer data in a trial until they are" },
          weak: { does: "go on", says: "A line with no words is named in the scope as one still to be written" },
          changed: { does: "open again", says: "What a trial may never touch is brought into step with the new line" },
          takenBack: { does: "open again", says: "The ban that came from it is put to the owner to keep or drop" },
        },
      ],
      done: "Two people who read the rules and the same idea would both say whether it may be tried, and what it may cost",
      waits: [{ type: "ranking", says: "The scale each idea is marked on and how much each test weighs, for when there are more good ideas than money" }],
    },
    {
      activity: E8_2_7_4,
      writes: [
        {
          act: "create", record: PreRegistration, one: "one for each technology tried out: the plan fixed before the trial, with what was seen added as it runs",
          later: ["results"],
          fields: {
            "title": { from: [THE_RUN], says: "A short name for the trial, such as reading invoices with a new tool" },
            "status": { from: [A_PERSON], says: "Registered once a person fixes the plan, and left there, since judging the trial comes afterwards" },
            "tests": { from: ["bet.id"], says: "The bet the trial puts to the test" },
            "thesis.statement": { from: ["bet.statement"], says: "What the technology should do here, in one sentence that can turn out false" },
            "thesis.falsified_if": { from: ["bet.falsified_by"], says: "What would show during the trial that it does not do it" },
            "assumptions[].statement": { from: [THE_RUN], says: "What the trial takes for granted, such as that ten invoices are like the rest" },
            "assumptions[].criticality": { from: [THE_RUN], says: "How much of the claim falls if that turns out false" },
            "assumptions[].uncertainty": { from: [THE_RUN], says: "How little is known about it, which shows later what the trial left unsettled" },
            "method.who": { from: [THE_RUN], says: "Which people or which sample of work the technology is tried on" },
            "method.recruitment": { from: [THE_RUN], says: "How that sample was picked, so an easy sample can be seen for what it is" },
            "method.asked_or_observed": { from: [THE_RUN], says: "The cases tried and how each is run, clearly enough for somebody else to repeat them" },
            "measures[].id": { from: [THE_RUN], says: "A short name for each thing that is counted" },
            "measures[].statement": { from: [THE_RUN], says: "What is counted, such as invoices read without a mistake" },
            "measures[].threshold.value": { from: [A_PERSON], says: "The line each count has to pass, chosen before anything is tried" },
            "measures[].judged_by": { from: ["project.ends", A_PERSON], says: "The day the trial stops and is judged, whatever state it is in" },
            "exclusions[].statement": { from: [THE_RUN], says: "What does not count as proof, such as the seller's own demonstration" },
            "on_pass.action": { from: [A_PERSON], says: "Whether a pass means going on, changing course or stopping" },
            "on_pass.what": { from: [A_PERSON], says: "What the business means to do if the technology passes" },
            "on_fail.action": { from: [A_PERSON], says: "Whether a failure means going on, changing course or stopping" },
            "on_fail.what": { from: [A_PERSON], says: "What it means to do if it does not" },
            "registered_at": { from: [THE_CLOCK], says: "When the plan was fixed, which has to be before the first result" },
            "registered_by": { from: [A_PERSON], says: "The person who fixed it" },
            "results[].measure": { from: [THE_RUN], says: "Which of the counts named in the plan the figure is for" },
            "results[].observed": { from: [THE_RUN], says: "What was really counted for each measure" },
            "results[].verdict": { from: [THE_RUN], says: "Pass or fail for that one measure, read from the count and the line it had to pass" },
            "results[].at": { from: [THE_CLOCK], says: "When it was counted" },
          },
        },
        {
          act: "create", record: ConfigurationItem, one: "one for the account or environment the trial runs in, so that it is known and gets removed",
          onlyIf: "something had to be opened or set up for the trial that the business did not have",
          fields: {
            "name": { from: [THE_RUN], says: "What was opened or set up for the trial" },
            "kind": { from: [THE_RUN], says: "An account or an environment" },
            "status": { from: [THE_RUN], says: "Active for as long as the trial runs" },
            "environment": { from: [THE_RUN], says: "Development or staging, which shows that the trial is kept away from what customers use" },
            "data_class": { from: ["policy.rules[].text", THE_RUN], says: "The most sensitive data put into it, which the rules on trials keep low" },
            "owner": { from: [A_PERSON], says: "Whoever has to close it when the trial is over" },
            "planned_retirement.on": { from: ["project.ends", A_PERSON], says: "The day it is switched off, set on the day it is opened" },
          },
        },
      ],
      inputs: [
        {
          record: Bet, enough: { fields: ["statement", "falsified_by"], says: "The bet says what the technology is expected to do and what would show that it does not" },
          missing: { does: "ask", says: "Strategy is asked to write the bet down, since a trial with no claim behind it can only end in an impression" },
          weak: { does: "ask", says: "Strategy is asked what would prove the bet wrong before any tool is opened" },
          changed: { does: "keep", says: "The trial stays on record as a trial of the claim as it was worded then, and the new wording needs a trial of its own" },
          takenBack: { does: "keep", says: "What was counted was still counted, so the plan and its results stay and only further cases are called off" },
        },
        {
          record: Project, enough: { fields: ["ends", "budget"], says: "The project the trial belongs to says when it stops and how much it may use" },
          missing: { does: "go on", says: "A trial of a few hours needs no project, so a person gives the last day and the plan says that no money was set aside" },
          weak: { does: "go on", says: "The plan names the missing date or sum and takes the last day from a person" },
          changed: { does: "keep", says: "A moved end date is noted beside the plan as a departure from it, and the date first promised stays readable" },
          takenBack: { does: "keep", says: "The trial stops early, and what was seen up to that day is kept as an unfinished result" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "The rules on trying new technology say what a trial may use and what it may not touch" },
          missing: { does: "go on", says: "Until there are rules the trial uses made-up data only, and the plan says so among its assumptions" },
          weak: { does: "go on", says: "Where the rules are silent on data, the trial treats real customer data as forbidden and says so" },
          changed: { does: "keep", says: "A trial under way ends by the rules it began with, unless the new rule forbids what it is doing, and then it stops there" },
          takenBack: { does: "keep", says: "The plan goes on naming the rule it was run under" },
        },
      ],
      done: "The day the plan was fixed comes before the first result, every measure has a count beside its line, and anything opened for the trial has a day on which it is closed",
    },
    {
      activity: E8_2_7_5,
      writes: [
        {
          act: "modify", record: PreRegistration, one: "the plan of each of IT's own trials that has run, closed with a person's verdict on the whole of it",
          fields: {
            "status": { from: [THE_RUN], says: "Judged, once the verdict below is given" },
            "verdict.outcome": { from: ["pre-registration.results[].verdict", A_PERSON], says: "Passed, failed, mixed or no answer, over all the measures together" },
            "verdict.action_taken": { from: ["pre-registration.on_pass.action", "pre-registration.on_fail.action", A_PERSON], says: "Whether the research goes on, changes course or stops, as was promised before the trial" },
            "verdict.why": { from: [A_PERSON], says: "What tipped it, above all where the promise made beforehand was not followed" },
            "verdict.at": { from: [THE_CLOCK], says: "The day it was judged" },
            "verdict.by": { from: [A_PERSON], says: "The person who judged it" },
          },
        },
        {
          act: "create", record: ResearchSynthesis, one: "one for each trial that was judged: what the business now knows, whether the technology passed or not",
          fields: {
            "question": { from: ["pre-registration.thesis.statement"], says: "The claim the trial set out to test, put as a question" },
            "population": { from: ["pre-registration.method.who"], says: "How many people or cases the answer rests on" },
            "methods": { from: ["pre-registration.method.asked_or_observed"], says: "How the evidence was gathered" },
            "findings[].statement": { from: ["pre-registration.results[].observed", "project.cost_to_date"], says: "One thing the trial showed, the bad side effects and the real cost among them" },
            "findings[].confidence": { from: ["pre-registration.method.who", THE_RUN], says: "How firmly it is held, low where only a handful of cases were tried" },
            "findings[].supported_by": { from: ["pre-registration.id"], says: "The trial and the counts behind the finding" },
            "conclusion": { from: [A_PERSON], says: "What the business takes from it that other work can use" },
            "limitations": { from: ["pre-registration.deviations[].what", THE_RUN], says: "What the trial can't tell, such as how the technology copes with a full month of work" },
            "open_questions": { from: [THE_RUN], says: "What somebody would have to try next to be sure" },
          },
        },
      ],
      inputs: [
        {
          record: PreRegistration, enough: { fields: ["measures[].threshold.value", "results[].observed", "results[].verdict", "assumptions[].statement", "exclusions[].statement", "registered_at", "registered_by"], says: "The plan was fixed by a person before the first result, every measure has a line set beforehand and a count to hold against it, and the plan names what it took for granted and what does not count as proof" }, named: "trial-of-",
          missing: { does: "wait", says: "There is nothing to judge until a trial has been run" },
          weak: { does: "wait", says: "A measure without a count is still being tried, so the verdict waits until it has been counted" },
          changed: { does: "open again", says: "A corrected count can turn a pass into a fail, so the verdict is put to a person once more" },
          takenBack: { does: "open again", says: "The lessons drawn from a withdrawn trial rest on nothing now, and a person is asked what to do with them" },
        },
        {
          record: Project, enough: { fields: ["cost_to_date"], says: "The trial's project says what it has cost so far" },
          missing: { does: "go on", says: "The findings say that nobody kept count of the cost, so the gain has nothing to be weighed against" },
          weak: { does: "go on", says: "The hours people remember are given as a finding held with low confidence" },
          changed: { does: "open again", says: "A late bill is worked into the finding about cost" },
          takenBack: { does: "keep", says: "The trial was still run and judged, so its lessons stand without the project" },
        },
      ],
      done: "Each trial whose measures have all been counted has a verdict with a person's name on it, and a stranger can read what was learned and how far to trust it",
    },
    {
      activity: E8_2_7_6,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each technology whose trial was judged: take it into use, meet the need another way or let it go",
        fields: {
          "question": { from: ["pre-registration.title"], says: "Whether the business takes this technology into daily use" },
          "status": { from: [A_PERSON], says: "Decided once a person has answered" },
          "assigned_to": { from: [THE_RUN], says: "The role that may say yes to it, the founder where nobody else has been given that right" },
          "due": { from: [THE_CLOCK], says: "The day an answer is needed, while people still remember the trial" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each way to go, which the answer then names" },
          "candidates[].label": { from: [THE_RUN], says: "Each way to go: take it up, meet the same need another way, or change nothing" },
          "candidates[].why": { from: ["research-synthesis.conclusion", "goal.statement"], says: "The case for that way, from what the trial showed and the goal it would move" },
          "candidates[].evidence": { from: ["pre-registration.id", "research-synthesis.id"], says: "The trial and the lessons the case rests on" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent argues for it" },
          "reasons[].claim": { from: ["research-synthesis.limitations", "pre-registration.assumptions[].uncertainty", "pre-registration.verdict.why"], says: "What speaks for and against, among it whether it would still work with every customer and every record" },
          "answer": { from: [A_PERSON], says: "The way chosen" },
          "provenance.approved_by": { from: [A_PERSON], says: "The person who chose it" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "When they chose" },
        },
      }],
      inputs: [
        {
          record: PreRegistration, enough: { fields: ["title", "verdict.outcome"], says: "The trial is over and a person has said how it came out" }, named: "trial-of-",
          missing: { does: "wait", says: "A technology nobody has tried is not put forward, however good it sounds" },
          weak: { does: "wait", says: "The question is held back until the trial has its verdict" },
          changed: { does: "open again", says: "A verdict that was turned around puts the question to the person again" },
          takenBack: { does: "open again", says: "The proof is gone, so the person is asked whether the choice still holds without it" },
        },
        {
          record: ResearchSynthesis, enough: { fields: ["conclusion", "limitations"], says: "The lessons say what was learned and what the trial couldn't show" },
          missing: { does: "wait", says: "The person would be choosing on a pass mark alone, so the lessons are written first" },
          weak: { does: "go on", says: "The reasons against say that nobody wrote down what the trial left open" },
          changed: { does: "open again", says: "A lesson added later is set beside the options, and the person says if it changes their mind" },
          takenBack: { does: "keep", says: "The choice was made on what was known that day and goes on saying so" },
        },
        {
          record: Goal, enough: { fields: ["statement"], says: "The goal the technology is meant to move is in words" },
          missing: { does: "go on", says: "The options are put with a plain warning that no goal of the business asks for this technology" },
          weak: { does: "go on", says: "The options say that the goal has no wording yet, and the person says what they take it to mean" },
          changed: { does: "open again", says: "The case for taking it up is read again next to the new goal" },
          takenBack: { does: "open again", says: "The person is asked whether the technology still has a purpose here" },
        },
      ],
      done: "Every judged trial has an answer from a named person, with doing nothing among the options they had",
      waits: [
        { type: "strategic-assessment", says: "What the technology would cost and bring in every year once it is in use" },
        { type: "change-request", says: "The people, tools and hours it takes to put it in for real" },
      ],
    },
    {
      activity: E8_2_7_7,
      writes: [{
        act: "create", record: Project, one: "one for each technology the business chose to take into use",
        fields: {
          "name": { from: ["decision-record.question"], says: "What is being brought in, in a few words" },
          "purpose": { from: ["decision-record.answer", "goal.statement"], says: "What the business gets once it is in, and the goal that serves" },
          "status": { from: [THE_RUN], says: "Proposed, because only a person can commit the money and start it" },
          "kind": { from: [THE_RUN], says: "An IT project, since it changes the business's systems" },
          "sponsor": { from: [A_PERSON], says: "The one person who answers for what the technology is to bring" },
          "starts": { from: ["budget.lines[].period", A_PERSON], says: "The first month there is money for it" },
          "ends": { from: ["goal.due", A_PERSON], says: "When it should be in daily use, in time for the goal it serves" },
          "deliverables": { from: ["decision-record.answer"], says: "What has to be there for it to count as brought in" },
          "budget.value": { from: ["budget.lines[].amount", A_PERSON], says: "The most it may cost until it is in use" },
          "budget.currency": { from: ["budget.currency", A_PERSON], says: "The currency the most it may cost is given in" },
          "benefits[].what": { from: ["decision-record.candidates[].why"], says: "What it is meant to improve, in the words it was chosen on" },
          "decision": { from: ["decision-record.id"], says: "The choice that asked for it" },
        },
      }],
      inputs: [
        {
          record: DecisionRecord, enough: { fields: ["answer", "provenance.approved_by"], says: "A named person has said yes to the technology" },
          calls: { "status": "decided" },
          missing: { does: "wait", says: "No money is planned for a technology nobody has chosen" },
          weak: { does: "wait", says: "An answer with no name to it is treated as a proposal, and the plan waits for the person" },
          changed: { does: "open again", says: "The scope and the sum are drawn up again for what was chosen now" },
          takenBack: { does: "open again", says: "The planned project is put up for canceling, and what was already spent stays on it" },
        },
        {
          record: Goal, enough: { fields: ["statement", "due"], says: "The goal says what is wanted and by when" },
          missing: { does: "go on", says: "The purpose says that no goal is behind this spending, so the sponsor has to stand up for it alone" },
          weak: { does: "go on", says: "With no date on the goal, the sponsor picks the end date and the purpose says it was picked" },
          changed: { does: "open again", says: "The end date and the gain are held against the goal as it is now" },
          takenBack: { does: "open again", says: "The sponsor is asked whether the investment is still worth its money" },
        },
        {
          record: Budget, enough: { fields: ["lines[].amount", "lines[].period", "currency"], says: "The budget shows month by month what is planned to be spent" },
          missing: { does: "go on", says: "A person states a sum and a start month, and the purpose says that nobody has checked them against the money the business has" },
          weak: { does: "go on", says: "The purpose names the months that have no figure, and none of them is used as the start" },
          changed: { does: "open again", says: "The start month moves to where the new budget has room" },
          takenBack: { does: "open again", says: "The sum is no longer covered, so a person is asked to confirm or lower it" },
        },
      ],
      done: "Each technology that got a yes has a proposed project with a sum, two dates and one person who answers for it",
      waits: [
        { type: "capital-plan", says: "What each investment needs in each year of a longer plan, and which version of that plan holds" },
        { type: "ranking", says: "The order in which the investments get money when it does not reach for all of them" },
        { type: "strategic-assessment", says: "What each one costs to keep running once it is in" },
      ],
    },
  ],
  left: [
    { activity: E8_2_7_2, because: "no record type yet", type: "technology-assessment", says: "It studies one technology: how ready it is, where it stops working, and what it would bring or risk here. A piece of research could hold the reading as one finished study, and no record holds the technology itself, where the next look has to find what the last one found" },
    { activity: E8_2_7_3, because: "no record type yet", type: "technology-assessment", says: "It puts a technology on the list in the first place: what it is in plain words, what sort of thing it is and what it would make possible here. The list of systems takes only what the business runs, so a technology nobody runs yet has no home" },
  ],
};
