// What the activities of 8.2.3 that write no record today are to write (../../writing.ts).
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { E8_2_3_2, E8_2_3_4 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_2_3_2,
      writes: [
        {
          act: "modify", record: DecisionRights, one: "one entry for each kind of purchase or new system that has to be looked at before it goes ahead; who says yes to a deployment is settled with the deployments",
          fields: {
            "classes[].id": { from: [THE_RUN], says: "A short name for that kind of purchase or change" },
            "classes[].description": { from: ["architecture-principle.statement", A_PERSON], says: "What falls under it, such as signing up for a new outside system or adding a technology the business has not used before" },
            "classes[].condition": { from: ["architecture-principle.conformance", A_PERSON], says: "When it needs a review, and when it may go straight ahead" },
            "classes[].owner": { from: [A_PERSON], says: "The role that has the last word, which is the founder in a business of one" },
            "classes[].level": { from: [A_PERSON], says: "Whether whoever builds it decides alone or only recommends" },
            "updated": { from: [THE_CLOCK], says: "The day the entry was agreed" },
          },
        },
        {
          act: "ask", record: Process, one: "one for how a review runs",
          fields: {
            "name": { from: [THE_RUN], says: "Review of a purchase or a system change" },
            "purpose": { from: ["architecture-principle.rationale"], says: "To keep new systems in line with the rules the business builds by" },
            "owner": { from: [A_PERSON], says: "Whoever sees to it that reviews are held and answered" },
            "trigger": { from: ["decision-rights.classes[].condition"], says: "Somebody wants to buy or change something of a kind that needs a review" },
            "inputs": { from: [A_PERSON], says: "What a request must bring: a drawing, the cost and the data involved" },
            "steps[].id": { from: [THE_RUN], says: "A name for each step of the review" },
            "steps[].do": { from: ["architecture-principle.conformance", A_PERSON], says: "What is checked, in order, against which rules" },
            "steps[].by": { from: ["decision-rights.classes[].owner"], says: "The role that does it, or gives the verdict" },
            "steps[].control_point": { from: [THE_RUN], says: "Yes on the step where the work waits for an answer" },
            "status": { from: [THE_RUN], says: "Draft, until the first review has been run by it" },
          },
        },
        {
          act: "create", record: DecisionRecord, one: "one for each request that was put to a review",
          onlyIf: "somebody has asked to buy or change something of a kind that needs a review",
          fields: {
            "question": { from: ["change-request.title", "change-request.description"], says: "Whether this purchase or change may go ahead as it is described" },
            "options": { from: [THE_RUN], says: "Yes, yes with named conditions, or no" },
            "class": { from: ["decision-rights.classes[].id"], says: "The kind of purchase or change it is, which says who may answer" },
            "reasons[].claim": { from: ["architecture-principle.statement", "architecture-principle.conformance"], says: "Which rules it keeps, which it breaks and how that was judged" },
            "answer": { from: [A_PERSON], says: "The verdict, with its conditions written out" },
            "provenance.approved_by": { from: [A_PERSON], says: "The person who holds the last word on that kind" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "When the verdict was given" },
            "status": { from: [THE_RUN], says: "Decided, once the verdict is given" },
          },
        },
      ],
      inputs: [
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement", "rationale", "conformance"], says: "Each rule is stated with its reason and with how a design is judged against it" },
          missing: { does: "wait", says: "A review has nothing to hold a request against until the first rule is written" },
          weak: { does: "wait", says: "A rule that does not say how it is judged is completed first, or two reviewers would answer differently" },
          changed: { does: "open again", says: "What needs a review, and what is checked in it, is read again in light of the new rule" },
          takenBack: { does: "open again", says: "Kinds of change that were reviewed only because of that rule may go straight ahead again" },
        },
        {
          record: DecisionRights, enough: { fields: ["classes[].owner", "classes[].level"], says: "The list of who may decide what is there, with a holder and a level for each kind of decision" },
          missing: { does: "wait", says: "Every business starts with this list, so if it is not there the setting up is finished first" },
          weak: { does: "wait", says: "A kind of decision with no holder would leave a request with nobody to answer it" },
          changed: { does: "open again", says: "If the last word passes to another role, the steps of the review name that role" },
          takenBack: { does: "open again", says: "A kind that is struck off the list is no longer sent to a review" },
        },
        {
          record: ChangeRequest, enough: { fields: ["description", "reason", "configuration_items"], says: "The request says what changes, why and which systems it touches" },
          missing: { does: "go on", says: "Nothing has been put forward yet, so the review is set up and no verdict is due" },
          weak: { does: "go on", says: "The request goes back to whoever made it with what is lacking, and the review of it has not begun" },
          changed: { does: "open again", says: "A verdict covers only what was described, so a request that grows is reviewed again" },
          takenBack: { does: "keep", says: "The verdict and its reasons are kept, because a like request will come again" },
        },
      ],
      done: "The list of who may decide what names the purchases and changes that need a review, a written way to run one has been asked for, and each request reviewed has a verdict with reasons",
      waits: [{ type: "policy-exception", says: "A lasting permission to depart from one of the building rules, since an exception can name only a policy and not such a rule" }],
    },
    {
      activity: E8_2_3_4,
      writes: [{
        act: "ask", change: true, record: DecisionRecord, one: "the open question of whether and how a project starts, which gains what the people who know the systems say about it",
        fields: {
          "reasons[].claim": { from: ["architecture-principle.statement", "project.deliverables"], says: "For each building rule, whether the project keeps to it, and the remark of whoever looked" },
          "reasons[].kind": { from: [THE_RUN], says: "For the project where it keeps the rule, and against it where it does not" },
          "reasons[].citations[].ref": { from: ["architecture-principle.id"], says: "The rule the sentence is about" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each change that is suggested" },
          "candidates[].label": { from: ["project.deliverables", "configuration-item.name"], says: "What should change before it starts, such as using a system the business already runs, or starting after another project" },
          "candidates[].why": { from: ["architecture-principle.rationale", A_PERSON], says: "What goes wrong if it starts as it stands" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent suggests it" },
          "candidates[].proposed_by.id": { from: [THE_RUN], says: "Who that is, so the person deciding can ask back" },
        },
      }],
      inputs: [
        {
          record: DecisionRecord, enough: { fields: ["question"], says: "The question about the project is there and nobody has answered it yet" }, calls: { "status": "open" },
          missing: { does: "wait", says: "Advice is given to a person who still has to choose, so it waits until a project is put forward" },
          weak: { does: "wait", says: "Until the question is worded nobody can tell which project it is about" },
          changed: { does: "open again", says: "The project is looked at again as it is now put forward" },
          takenBack: { does: "keep", says: "What was said about the project stays with the question that was dropped, in case it returns" },
        },
        {
          record: Project, enough: { fields: ["name", "deliverables"], says: "The project says what will be there when it ends" },
          missing: { does: "wait", says: "There is nothing to look at before a project is proposed" },
          weak: { does: "wait", says: "Whoever proposes the project first says what it delivers, since a name alone can't be held against any rule" },
          changed: { does: "open again", says: "A project that now delivers something else is held against the rules once more" },
          takenBack: { does: "keep", says: "The remarks stay as they were given and nobody acts on them" },
        },
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement", "rationale"], says: "The business has written down at least one rule for its systems, with the reason" },
          missing: { does: "go on", says: "The project is looked at only for what it repeats or disturbs, and the remark says that there are no rules to hold it against yet" },
          weak: { does: "go on", says: "A rule without its reason is quoted as it stands, and no change is suggested on its strength alone" },
          changed: { does: "open again", says: "Projects still waiting for an answer are held against the new wording" },
          takenBack: { does: "open again", says: "A remark that rested on that rule alone is struck from the open question" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name"], says: "The list of systems shows what the business runs already" },
          missing: { does: "go on", says: "Nobody can say what the project would build twice, and the remark says so" },
          weak: { does: "go on", says: "An entry with no name is passed over" },
          changed: { does: "keep", says: "The advice was given on the systems of that day, and the person deciding sees the day" },
          takenBack: { does: "open again", says: "If the project was told to use a system that is gone, that suggestion is withdrawn" },
        },
      ],
      done: "The person who decides on the project finds beside the question which rules it keeps, which it breaks and what should change, before they answer",
      waits: [
        { type: "project", says: "The systems and connections the project will disturb, as links" },
        { type: "project-dependency", says: "The other projects that have to finish first" },
      ],
    },
  ],
  left: [],
};
