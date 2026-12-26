// What the activities of 8.4.1 that write no record today are to write (../../writing.ts).
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import { VentureDataModel } from "../../../../records/types/venture-data-model.record.ts";
import { E8_4_1_1, E8_4_1_2, E8_4_1_3 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_4_1_1,
      writes: [{
        act: "create", record: Goal, one: "one for each thing the business wants its data to make possible, and one for how that data is guarded while it moves between systems", besides: 1,
        fields: {
          "statement": { from: ["requirement.statement", A_PERSON], says: "One sentence, such as knowing by Monday which customers are about to leave" },
          "kind": { from: [THE_RUN], says: "A goal of one function, since the data work serves the wider goals" },
          "status": { from: [THE_RUN], says: "Proposed, because only a person takes a goal on" },
          "parent": { from: ["requirement.derives_from[]", A_PERSON], says: "The business goal it helps to reach" },
          "why": { from: ["metric.information_need", "requirement.statement", A_PERSON], says: "Which question goes unanswered today, and what that costs" },
          "end_state": { from: ["venture-data-model.entities[].name", A_PERSON], says: "Which records will be complete, joined or guarded once it is reached" },
          "measures[].id": { from: [THE_RUN], says: "A short name for the measure, so that later results can be set against it" },
          "measures[].statement": { from: [THE_RUN], says: "What somebody would look at to see that it was reached" },
          "measures[].target": { from: [A_PERSON], says: "The figure to reach" },
          "due": { from: ["requirement.must_hold_by", A_PERSON], says: "The day it is judged" },
          "owner": { from: ["requirement.owner", A_PERSON], says: "The person or role who answers for it" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement", "derives_from[]"], says: "The requirement says what must hold and which business goal it comes from" },
          missing: { does: "go on", says: "The founder says what the business has to know or guard, and the goal says that this is their word and no written need" },
          weak: { does: "go on", says: "The founder says which goal of the business a need without one is there for" },
          changed: { does: "open again", says: "The sentence and the figure to reach are read against the new requirement" },
          takenBack: { does: "open again", says: "The goal is offered for dropping unless another requirement still needs it" },
        },
        {
          record: VentureDataModel, enough: { fields: ["entities[].name", "entities[].personal_data"], says: "The kinds of records are listed, with which are about people" },
          missing: { does: "go on", says: "The goal says that the business has not yet listed what it stores, which makes that its first step" },
          weak: { does: "go on", says: "Until somebody says which records are about people, the goal for guarding data covers all of them" },
          changed: { does: "open again", says: "New kinds of records are looked at for what they could answer or what they put at risk" },
          takenBack: { does: "open again", says: "The end the goal describes is written again without naming those records" },
        },
        {
          record: Metric, enough: { fields: ["information_need"], says: "The measures in use each name the question they answer" },
          missing: { does: "go on", says: "Nothing is measured yet, so the questions come from the founder" },
          weak: { does: "go on", says: "A measure with no question behind it is left out of the reasons" },
          changed: { does: "keep", says: "The goal stands, since a figure worked out another way answers the same question" },
          takenBack: { does: "open again", says: "The owner says whether the question still matters now that nobody measures it" },
        },
      ],
      done: "Each goal for the data names the business goal above it, a figure, a date and one owner, and waits for a person to take it on",
    },
    {
      activity: E8_4_1_2,
      writes: [{
        act: "modify", record: DecisionRights, one: "the business's list of who may decide what, with a line for each sort of decision about data",
        fields: {
          "classes[].id": { from: [THE_RUN], says: "A short name for each sort of decision, such as what a term means, who may see a record, how long it is kept, whether records about people may be put to a new use, and what a model may be trained on" },
          "classes[].description": { from: [THE_RUN, "venture-data-model.entities[].name"], says: "What the decision covers, with the records it is mostly about" },
          "classes[].owner": { from: ["people.people[].role", A_PERSON], says: "The one role that settles it" },
          "classes[].level": { from: [A_PERSON], says: "Whether that role decides alone, decides and tells, recommends, or passes it up" },
          "classes[].condition": { from: ["venture-data-model.entities[].personal_data", "venture-data-model.entities[].confidentiality", A_PERSON], says: "When it has to go higher, such as any new use of records about people" },
        },
      }],
      inputs: [
        {
          record: DecisionRights, enough: { fields: ["classes[].id"], says: "The list names the sorts of decisions already handed out" },
          missing: { does: "go on", says: "The list every business starts with holds until now, and the business's own copy begins with the data lines" },
          weak: { does: "go on", says: "The data lines are added to an empty list, and the founder decides everything it does not name" },
          changed: { does: "open again", says: "The data lines are checked for clashes with the lines that were changed" },
          takenBack: { does: "open again", says: "The founder decides about data again until the lines are put back" },
        },
        {
          record: VentureDataModel, enough: { fields: ["entities[].name", "entities[].definition"], says: "The records the decisions are about are named and explained" },
          missing: { does: "go on", says: "The lines are written for all data alike, and each says that the records it covers have not been listed yet" },
          weak: { does: "go on", says: "A record that two people would read differently is exactly what the role with the last word on meaning is there to settle" },
          changed: { does: "open again", says: "A new kind of record is placed under one of the lines or gets its own" },
          takenBack: { does: "open again", says: "Conditions that spoke only of the dropped records are removed" },
        },
        {
          record: People, enough: { fields: ["people[].role"], says: "The roles people hold today are known" },
          missing: { does: "go on", says: "The founder is named as the owner of every data decision" },
          weak: { does: "go on", says: "A person without a role is given no data decision, and the founder keeps it" },
          changed: { does: "open again", says: "A role nobody holds anymore loses its data decisions to one that somebody does" },
          takenBack: { does: "open again", says: "The founder takes back whatever had been given to the roles that are gone" },
        },
      ],
      done: "What data means, who sees it, how long it stays and what models may use it each have one role that settles the question",
    },
    {
      activity: E8_4_1_3,
      writes: [
        {
          act: "create", record: DecisionRecord, one: "one for each request to see or analyze data that no standing right already covers",
          onlyIf: "no standing right or written rule already settles the request",
          fields: {
            "question": { from: ["service-request.title", "service-request.beneficiary"], says: "Whether this person, helper or tool may see these records for this purpose" },
            "options[]": { from: [THE_RUN], says: "Yes, yes within limits, or no" },
            "reasons[].claim": { from: ["service-request.description", "venture-data-model.entities[].personal_data", "policy.rules[].text"], says: "What speaks for and against it: the purpose, whether the records are about people, and what each rule says" },
            "reasons[].citations[].ref": { from: ["policy.id", "venture-data-model.id", "service-request.id"], says: "The rule or the description of the record behind each reason, or the request itself where neither exists" },
            "status": { from: [A_PERSON], says: "Open until a person has answered, then decided" },
            "answer": { from: [A_PERSON], says: "What was settled, with the limits when there are any" },
            "provenance.approved_by": { from: [A_PERSON], says: "Who said so" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "The moment of the answer" },
          },
        },
        {
          act: "modify", record: ServiceRequest, one: "the request that was answered",
          fields: {
            "status": { from: [A_PERSON, "policy.rules[].text"], says: "Approved or rejected, as the person decided or as the standing rule already says" },
            "access_ends": { from: [A_PERSON], says: "The last day the data may be used, after which any copies go. For a refused request it is the day of the refusal, since nothing may be used after that" },
            "assigned_to": { from: [THE_RUN], says: "Who opens the access, or who tells the asker no" },
          },
        },
      ],
      inputs: [
        {
          record: ServiceRequest, enough: { fields: ["title", "description", "requested_by"], says: "The request says who asks, which records and years they want, and what for" },
          calls: { "status": "submitted" },
          missing: { does: "wait", says: "Nobody has asked for data, so there is nothing to allow or refuse" },
          weak: { does: "wait", says: "The asker is told to name the records and the purpose, because a vague wish cannot be weighed" },
          changed: { does: "open again", says: "Asking for more records or another use is weighed as a new question" },
          takenBack: { does: "open again", says: "The question is withdrawn, and access that was already opened is closed" },
        },
        {
          record: VentureDataModel, enough: { fields: ["entities[].personal_data", "entities[].confidentiality"], says: "Each kind of record says whether it is about people and how secret it is" },
          missing: { does: "go on", says: "The person deciding is told that nobody has graded these records, and they are treated as secret" },
          weak: { does: "go on", says: "An ungraded record counts as being about people until somebody says it is not" },
          changed: { does: "open again", says: "Access already given is weighed again when a record turns out to be more secret" },
          takenBack: { does: "keep", says: "The answer was given on what was known about the records then, and it runs out on its own last day" },
        },
        {
          record: Policy, enough: { fields: ["rules[].text"], says: "There are written rules on who may use data for what" },
          missing: { does: "go on", says: "The person decides case by case, and the reasons state that no rule existed" },
          weak: { does: "go on", says: "The reasons say on which point the rules gave no guidance" },
          changed: { does: "open again", says: "Access that the new rules would refuse is put before the person again" },
          takenBack: { does: "keep", says: "The answer names the rule it leaned on, and later requests are weighed without it" },
        },
      ],
      done: "The asker has a yes with a last day or a no with a reason, and a person's name stands under every answer that no standing rule had settled",
    },
  ],
  left: [],
};
