// What the activities of 8.2.5 that write no record today are to write (../../writing.ts).
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { E8_2_5_1, E8_2_5_3, E8_2_5_4, E8_2_5_5, E8_2_5_6, E8_2_5_7, E8_2_5_8, E8_2_5_9 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_2_5_1,
      writes: [{
        act: "create", record: Metric, one: "one for each question about how well the services do their job, and one that puts all service measures together into a single index; help with IT and the watch on online services have measures of their own, which the index takes in", besides: 1,
        fields: {
          "name": { from: [THE_RUN], says: "The name the figure goes by, or the name of the index" },
          "information_need": { from: ["goal.statement", A_PERSON], says: "The question it answers, such as whether the people who depend on a service can count on it" },
          "status": { from: [THE_RUN], says: "Proposed, until a person agrees to be judged by it" },
          "kind": { from: [THE_RUN], says: "Counted directly, worked out from other measures as the index is, or held against a target" },
          "entity": { from: ["service.id", THE_RUN], says: "The service it is about, or the IT function for the index" },
          "attribute": { from: [THE_RUN], says: "What about it is measured, such as how often in a month it let its users down" },
          "measurement_function": { from: [A_PERSON, THE_RUN], says: "The sum, written so that somebody else gets the same figure; for the index, each part and how much it counts" },
          "unit": { from: [THE_RUN], says: "Hours, a share, a count or money" },
          "frequency": { from: [THE_RUN], says: "As often as the figure can move and somebody can still act on it" },
          "sources": { from: [THE_RUN], says: "The records the figure is taken from" },
          "target.value": { from: ["goal.measures[].target", A_PERSON], says: "The value to reach" },
          "target.direction": { from: [THE_RUN], says: "Whether higher or lower is better" },
          "decision_criteria": { from: ["service.outage_impact", A_PERSON], says: "The reading at which the business does something, and what it does" },
          "goal": { from: ["goal.id"], says: "The goal it tells about" },
          "owner": { from: ["service.owner", A_PERSON], says: "Who answers for the figure and for reading it on time" },
          "defined_on": { from: [THE_CLOCK], says: "The day this way of counting begins" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement", "measures[].target"], says: "The goal says what is wanted and by what figure" },
          missing: { does: "wait", says: "A measure nobody set a goal for would be read and never used, so a goal comes first" },
          weak: { does: "go on", says: "The measure is defined, and its target is asked of a person since the goal gives none" },
          changed: { does: "open again", says: "The target is set to the goal's new figure, and a new way of counting becomes a new measure" },
          takenBack: { does: "open again", says: "A measure that told only about that goal is offered for retiring" },
        },
        {
          record: Service, enough: { fields: ["owner", "outage_impact"], says: "The service names who answers for it and what is lost while it is down" },
          missing: { does: "wait", says: "The index is made from the services, and there are none to put into it" },
          weak: { does: "go on", says: "The service counts as much as the others in the index, and the measure says that its weight is a guess" },
          changed: { does: "open again", says: "A heavier loss can change how much the service counts, so its weight in the index is looked at" },
          takenBack: { does: "open again", says: "The index is defined anew without that service, as a new measure with its own first day" },
        },
      ],
      done: "Each goal for the services has at least one measure with a sum, a target, an owner and a reading that would make somebody act, and one index is written out part by part",
    },
    {
      activity: E8_2_5_5,
      writes: [{
        act: "modify", record: DecisionRecord, while: ["decided"], one: "one for each decision to pay for an IT project or service whose promised result is now due; what putting software into use did to the work is judged with that release",
        fields: {
          "outcomes[].actual": { from: ["metric-reading.value", "project.cost_to_date.value", A_PERSON], says: "What really came of it, beside what it cost" },
          "outcomes[].result": { from: ["metric-reading.value", A_PERSON], says: "Whether the promise was met, partly met or missed, which a person settles" },
          "outcomes[].recorded_by": { from: [A_PERSON], says: "Who settled it" },
          "outcomes[].recorded_at": { from: [THE_CLOCK], says: "The day the result was written down" },
          "outcomes[].evidence": { from: ["metric-reading.id", "project.id", A_PERSON], says: "The readings and the project the finding rests on, or whose word it is where nothing was measured" },
        },
      }],
      inputs: [
        {
          record: DecisionRecord, enough: { fields: ["answer", "outcomes[].projected", "outcomes[].by"], says: "The decision says what was chosen, what was expected of it and by when" },
          calls: { "status": "decided", "outcomes[].result": "pending" },
          missing: { does: "wait", says: "Where nobody decided to spend money on IT there is no promise to hold the result against" },
          weak: { does: "wait", says: "Whoever decided first says what they expected and by when, since the result can't be judged against nothing" },
          changed: { does: "open again", says: "If the choice was made anew, its new promise is followed from its own day" },
          takenBack: { does: "keep", says: "The money was spent, so what came of it stays on record even when the choice is withdrawn" },
        },
        {
          record: Project, enough: { fields: ["benefits[].what", "cost_to_date.value"], says: "The project says what it was meant to move and what it has cost" },
          missing: { does: "go on", says: "The money bought a service and not a project, so the finding rests on the readings and says that no project cost is counted" },
          weak: { does: "go on", says: "The gain is recorded, and the finding says that it can't yet be weighed against the cost" },
          changed: { does: "open again", says: "A later bill can turn a gain into a loss, so the finding is looked at again" },
          takenBack: { does: "keep", says: "A project that was stopped still had a result, if only its cost" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "as_of"], says: "The figure the project was to move has been read, with the day" },
          missing: { does: "go on", says: "A person says in words what changed, and the finding says that nothing was measured" },
          weak: { does: "go on", says: "A reading with no day can't show before from after, so it is left out and named as left out" },
          changed: { does: "keep", says: "Readings are never edited; a later one is used the next time the result is looked at" },
          takenBack: { does: "open again", says: "The result is settled again from the readings that are left" },
        },
      ],
      done: "No decision to spend money on IT has a promised result whose day has passed with nothing written about what really happened",
      waits: [{ type: "strategic-assessment", says: "What sort of gain each one is, so that safer systems are not judged as if they had to earn money" }],
    },
    {
      activity: E8_2_5_6,
      writes: [{
        act: "create", record: DecisionRecord, one: "one each time the hours and money for IT are shared out, or moved from one piece of work to another",
        fields: {
          "question": { from: ["project.name", THE_RUN], says: "Which work gets the hours and the money for the coming months" },
          "status": { from: [THE_RUN], says: "Open, until somebody has settled who works on what" },
          "due": { from: ["project.starts", A_PERSON], says: "The day by which the first work that needs an answer has to know" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each way to share it out" },
          "candidates[].label": { from: ["project.name", "people.people[].id"], says: "The split in a few words, such as one person on the new shop until June" },
          "candidates[].why": { from: ["project.purpose", "people.people[].hours_per_week", "budget.lines[].amount"], says: "What gets done with this split, what has to wait, and that it fits the hours and the money there are" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "A person or an agent, whoever drew up that split" },
          "reasons[].claim": { from: ["project.benefits[].what", A_PERSON], says: "Why one piece of work goes before another" },
          "answer": { from: [A_PERSON], says: "The split that was settled on" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who settled on that split" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day from which the split holds" },
          "outcomes[].projected": { from: ["project.milestones[].name", A_PERSON], says: "What should be finished because of the split" },
          "outcomes[].by": { from: ["project.ends", A_PERSON], says: "The day that should show" },
        },
      }],
      inputs: [
        {
          record: Project, enough: { fields: ["purpose", "status"], says: "Each piece of work says what it is for and whether it is running or waiting" },
          missing: { does: "wait", says: "With no project asking for hours or money there is nothing to share them between" },
          weak: { does: "wait", says: "Work with no stated purpose can't be put before other work, so its sponsor says what it is for" },
          changed: { does: "open again", says: "A project that grows, slips or ends frees or needs hands, so the split is looked at again" },
          takenBack: { does: "open again", says: "The hours and money it held are shared out anew" },
        },
        {
          record: People, enough: { fields: ["people[].hours_per_week"], says: "Each person says how many hours a week they have for the business" },
          missing: { does: "go on", says: "The split is made for the founder and the agents alone, and says that no hours were known" },
          weak: { does: "go on", says: "A person with no stated hours is given no work in the split, and is named as somebody to ask" },
          changed: { does: "open again", says: "Fewer hours mean that something in the split has to wait, and a person says what" },
          takenBack: { does: "open again", says: "The work of somebody who left is handed to others or put off" },
        },
        {
          record: Budget, enough: { fields: ["lines[].category", "lines[].amount"], says: "The budget has a planned sum for each kind of cost" },
          missing: { does: "go on", says: "Only the hours are shared out, and the choice says that no money was planned" },
          weak: { does: "go on", says: "Costs with no sum beside them are left out of the split and listed as open" },
          changed: { does: "open again", says: "The split is checked against the new sums, and what no longer fits is put to a person" },
          takenBack: { does: "open again", says: "Work that lived on that money is put on hold until a person finds it elsewhere" },
        },
      ],
      done: "A person has chosen one split, and every running IT project is in it either with its hours and money or as work that waits",
      waits: [
        { type: "project-plan", says: "What each project needs by role, hours and dates" },
        { type: "ranking", says: "The order in which work goes first when there is not enough to go round" },
      ],
    },
    {
      activity: E8_2_5_9,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for the choice of the tool that shows how IT is doing",
          fields: {
            "question": { from: ["metric.information_need", THE_RUN], says: "Which tool shows the figures the business has agreed to watch" },
            "status": { from: [THE_RUN], says: "Open, until somebody has picked the tool" },
            "candidates[].id": { from: [THE_RUN], says: "A short name for each tool looked at" },
            "candidates[].label": { from: ["connection.title", THE_RUN], says: "The tool, with an unused part of one already paid for among them" },
            "candidates[].why": { from: ["metric.sources", "spend-register.amount", A_PERSON], says: "Which of the measures it can show, what it would cost and what speaks against it" },
            "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person named the tool or an agent found it" },
            "reasons[].claim": { from: [A_PERSON], says: "What settled the choice" },
            "answer": { from: [A_PERSON], says: "The tool that was taken" },
            "provenance.approved_by": { from: [A_PERSON], says: "Who took it" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "The day the tool was picked" },
          },
        },
        {
          act: "create", record: ChangeRequest, one: "one for bringing the chosen tool into use, or for turning on the part of a tool that is already there",
          onlyIf: "the choice was a tool that does not show the figures yet, and not to go on as before or to count by hand",
          fields: {
            "title": { from: [THE_RUN], says: "The tool, and that it starts to watch the systems" },
            "description": { from: ["metric.name", "connection.title"], says: "Which systems it reads, for which measures, and the least it has to be allowed to see" },
            "type": { from: [THE_RUN], says: "Normal, since a tool that can read many systems is looked at before it is let in" },
            "reason": { from: ["metric.decision_criteria", THE_RUN], says: "What somebody will be able to act on that they can't see today" },
            "status": { from: [THE_RUN], says: "Draft, until somebody agrees to let the tool in" },
            "risk_level": { from: [THE_RUN, A_PERSON], says: "How much harm it could do by what it reads or by slowing what it watches" },
            "rollback": { from: [THE_RUN], says: "How it is taken out again and its access closed" },
          },
        },
      ],
      inputs: [
        {
          record: Metric, enough: { fields: ["information_need", "sources"], says: "Each measure says what question it answers and where its numbers come from" },
          missing: { does: "wait", says: "Choosing a tool before knowing what to watch ends in charts nobody reads" },
          weak: { does: "wait", says: "A tool can't be tested against a measure whose numbers come from nobody knows where" },
          changed: { does: "open again", says: "The chosen tool is tried on the changed measure, and another is looked for only if it can't show it" },
          takenBack: { does: "keep", says: "One measure less does not make the tool wrong" },
        },
        {
          record: Connection, enough: { fields: ["title", "access.reads"], says: "Each system in use says what may be read from it" },
          missing: { does: "go on", says: "There is no system to read from yet, so counting by hand is one of the ways put forward" },
          weak: { does: "go on", says: "The choice names each system whose reading rights are unknown as something to settle before the tool goes in" },
          changed: { does: "open again", says: "The draft for bringing the tool in is corrected to what the system now lets it read" },
          takenBack: { does: "open again", says: "The tool may have lost a source, so what it can still show is checked" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "amount", "cadence"], says: "Each paid tool says what it costs and how often" },
          missing: { does: "go on", says: "Nothing is paid for so far, so only free tools and new ones are set side by side" },
          weak: { does: "go on", says: "A tool whose price is not known is kept among the choices with that said beside it" },
          changed: { does: "keep", says: "A new price is weighed at the next renewal and does not undo the choice" },
          takenBack: { does: "keep", says: "A charge that was dropped later was still a fair comparison on the day of choosing" },
        },
      ],
      done: "A person has chosen how the figures are shown, and where that takes a tool not yet in use, the draft that brings it in says what it may read and how it is taken out again",
      waits: [{ type: "ranking", says: "How each tool did on the same tests of fit, cost and safety" }],
    },
  ],
  left: [
    {
      activity: E8_2_5_3, because: "worked out from other records",
      says: "Which steps were late, how many changes failed and how long the services were up all follow from the projects, changes, incidents and readings already kept. The dashboard sets those figures side by side for some quarters, and nothing is chosen in making it.",
    },
    {
      activity: E8_2_5_4, because: "worked out from other records",
      says: "Planned money is in the budget and paid money is in the ledger and the register of charges, so the gap between them is a subtraction. The cause of a gap would be a fact of its own, and it belongs to finance, which explains every line of the budget and not only those for IT.",
    },
    {
      activity: E8_2_5_7, because: "no record type yet", type: "project-dependency",
      says: "The log is a list of links: what one piece of work waits for, from whom, and by which day. A project holds only its own steps, and no record can hold what two of them owe each other.",
    },
    {
      activity: E8_2_5_8, because: "worked out from other records",
      says: "The report gathers what the projects, readings, incidents and open decisions already say for one period. It can be made again at any time from the same records, and it decides nothing itself.",
    },
  ],
};
