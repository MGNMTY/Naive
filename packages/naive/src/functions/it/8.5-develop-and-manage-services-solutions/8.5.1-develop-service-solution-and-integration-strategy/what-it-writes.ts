// What the activities of 8.5.1 that write no record today are to write (../../writing.ts).
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { InstructionFile } from "../../../../records/types/instruction-file.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { E8_5_1_1, E8_5_1_3, E8_5_1_4, E8_5_1_7 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_5_1_1,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each piece of software the business needs and does not have, asking whether to build it or buy it; which design meets the need, where there are several, is chosen before",
        fields: {
          "question": { from: ["requirement.statement"], says: "Whether to build or buy the thing that meets the need, with the need named in the question" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each way of getting it" },
          "candidates[].label": { from: [THE_RUN], says: "Build it, buy it from a named seller, or do without it for now" },
          "candidates[].why": { from: ["requirement.statement", "constraints.must_not[].statement", "spend-register.purpose"], says: "How well this way meets the need, which limit it comes close to, and whether something already paid for does part of the job" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "An agent, or a person when the idea was theirs" },
          "candidates[].proposed_by.id": { from: [THE_RUN], says: "Who put this way forward" },
          "candidates[].evidence": { from: ["requirement.id", "spend-register.id"], says: "The needs and the running charges the comparison rests on" },
          "reasons[].claim": { from: ["constraints.must_not[].why", "spend-register.amount", A_PERSON], says: "One point about cost, time or worth to the business" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point speaks for building, against it, or only sets the scene" },
          "status": { from: [THE_RUN], says: "Open until a person has chosen, and decided after that" },
          "answer": { from: [A_PERSON], says: "The way the founder picks" },
          "provenance.approved_by": { from: [A_PERSON], says: "The founder, or whoever holds the right to choose for them" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The moment the founder picked it" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement"], says: "The need says in a sentence what the software must make possible" },
          missing: { does: "ask", says: "Nothing can be compared until somebody says what the software is for, so the need is asked for" },
          weak: { does: "ask", says: "A need with no sentence behind it is sent back to whoever owns it to be put in words" },
          changed: { does: "open again", says: "Building and buying are compared again against the need as it now reads" },
          takenBack: { does: "open again", says: "A choice still open is put up for withdrawing, since nobody needs the software any more" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement"], says: "Each limit says what the business will not do" },
          missing: { does: "go on", says: "The comparison says that no limits of the business were on record to rule a way out" },
          weak: { does: "go on", says: "An empty limit rules nothing out, and the reasons say it was not used" },
          changed: { does: "open again", says: "A new limit can rule out the way that was picked, so every way is held against it" },
          takenBack: { does: "open again", says: "A way that was turned down only because of that limit is put back on the table" },
        },
        {
          record: SpendRegister, enough: { fields: ["purpose", "amount", "cadence"], says: "Each running charge says what it pays for, how much it is and how often it falls" },
          missing: { does: "go on", says: "Nothing is paid for yet, so buying is compared on the sellers' own prices" },
          weak: { does: "go on", says: "A charge with no amount is named as something already bought, without a figure" },
          changed: { does: "keep", says: "The comparison keeps the charge as it stood on the day of the choice" },
          takenBack: { does: "keep", says: "The choice still shows which charges were known when it was made" },
        },
      ],
      done: "Each need for new software has one question on record with at least building and buying set side by side, and the founder's pick",
      waits: [
        { type: "ranking", says: "What the ways are judged on and how much each point counts, set before anything is scored" },
        { type: "decision-record", says: "A place for what each way costs to start and to run, since today a cost can only be told in a sentence" },
      ],
    },
    {
      activity: E8_5_1_3,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each job in making software that needs a tool or a way of working, such as where the code is kept or how it is tested",
        fields: {
          "question": { from: ["product.description"], says: "Which tool or way of working to use for one job in making this product" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each tool on the shortlist" },
          "candidates[].label": { from: [THE_RUN], says: "The tool or way of working as its makers call it" },
          "candidates[].why": { from: ["architecture-principle.statement", THE_RUN], says: "What it does well for this job, what trying it showed, and whether it fits the rules the systems are built to" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent put the tool on the shortlist" },
          "candidates[].proposed_by.id": { from: [THE_RUN], says: "The name of that person or agent" },
          "reasons[].claim": { from: ["spend-register.amount", "architecture-principle.rationale", A_PERSON], says: "One point that decided it, such as what it adds to the monthly bill or the work it saves" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point counts for the tool or against it" },
          "outcomes[].id": { from: [THE_RUN], says: "A short name for each gain that is hoped for" },
          "outcomes[].projected": { from: [A_PERSON], says: "What should be better once the tool is in use, such as fewer faults reaching customers" },
          "outcomes[].by": { from: [A_PERSON], says: "The day on which the team looks whether the tool earned its place" },
          "status": { from: [THE_RUN], says: "Open during the trial and decided once a tool is taken into use" },
          "answer": { from: [A_PERSON], says: "The tool that is taken into use" },
          "provenance.approved_by": { from: [A_PERSON], says: "Whoever answers for how the product is made" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The moment the trial ended with a pick" },
        },
      }],
      inputs: [
        {
          record: Product, enough: { fields: ["description"], says: "The product says what is being made" },
          missing: { does: "ask", says: "Tools are picked for something that is to be made, so the products side is asked what that is" },
          weak: { does: "wait", says: "A product with no description does not show which jobs the tools have to do" },
          changed: { does: "open again", says: "The tools are looked at again when the product becomes a different kind of thing" },
          takenBack: { does: "open again", says: "Tools picked only for that product are put up for dropping" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "amount"], says: "Each paid tool names its seller and its price" },
          missing: { does: "go on", says: "The shortlist says that no tool is paid for so far" },
          weak: { does: "go on", says: "A paid tool with no price is listed as in use, and its price is said to be unknown" },
          changed: { does: "open again", says: "A tool whose price has gone up is set against the others on the shortlist once more" },
          takenBack: { does: "keep", says: "The pick shows what the tools cost at the time of the trial" },
        },
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement"], says: "Each building rule says what the systems must be like" },
          missing: { does: "go on", says: "The tools are judged on the job alone, and the reasons say there were no building rules yet" },
          weak: { does: "go on", says: "A rule that is only a name cannot count for or against a tool" },
          changed: { does: "open again", says: "Each tool in use is held against the rule as it now reads" },
          takenBack: { does: "keep", says: "A tool that works stays in use, though the rule that favored it is gone" },
        },
      ],
      done: "Each job in making the product has a tool or a way of working that somebody picked, with the ones turned down beside it",
      waits: [{ type: "technology-assessment", says: "What was tried with each tool during the trial and what each try showed" }],
    },
    {
      activity: E8_5_1_4,
      writes: [{
        act: "ask", record: Policy, one: "one for the whole business, on what a ready-made software part must show before it is used",
        fields: {
          "title": { from: [THE_RUN], says: "What we ask of a ready-made software part" },
          "topic": { from: [THE_RUN], says: "The business's systems, so that a reader finds the tests beside the other rules about them" },
          "purpose": { from: ["requirement.statement", THE_RUN], says: "To keep out parts that would leave a need of the business unmet or its customers at risk" },
          "scope": { from: [THE_RUN], says: "Every part taken from outside, free or paid, whoever adds it, and not the code the business writes itself" },
          "owner": { from: [A_PERSON], says: "Whoever has the last word on which parts come in" },
          "rules[].id": { from: [THE_RUN], says: "A short name for each test a part must pass" },
          "rules[].text": { from: ["architecture-principle.statement", "constraints.must_not[].statement"], says: "One test a part passes or fails, such as an allowed license, no known open security hole, or a proven origin" },
          "rules[].basis": { from: ["architecture-principle.id", "constraints.must_not[].id"], says: "The building rule, limit or published guide the test comes from" },
          "limits[].id": { from: [THE_RUN], says: "A short name for each figure" },
          "limits[].name": { from: [THE_RUN], says: "What the figure is about, such as the time since the last release" },
          "limits[].text": { from: [A_PERSON], says: "The figure itself, such as the most months a part may go without a release" },
          "effective_from": { from: [A_PERSON], says: "The first day on which new parts are held to these tests" },
          "review_date": { from: [THE_CLOCK], says: "The day the tests are read against the parts that went wrong, a year on at the latest" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement"], says: "The business's needs are written as sentences a part can be held against" },
          missing: { does: "go on", says: "Tests such as an allowed license or no known security hole hold whatever is being made, so they are drawn up from published advice and the request says so" },
          weak: { does: "go on", says: "The tests rest on the needs that are written out, and an empty one is passed over" },
          changed: { does: "open again", says: "The tests that came from this need are read again" },
          takenBack: { does: "open again", says: "A test that served only this need is offered for removal" },
        },
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement", "implications"], says: "Each building rule says what it asks of the work" },
          missing: { does: "go on", says: "The tests come from the needs and published advice, and the request says no building rules stood behind them" },
          weak: { does: "go on", says: "A building rule that does not spell out what it means for the work gives no test of its own" },
          changed: { does: "open again", says: "The tests drawn from the building rule are worded again" },
          takenBack: { does: "open again", says: "Tests that name the dropped building rule as their ground need another ground or go" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement"], says: "What the business refuses to do is written down" },
          missing: { does: "go on", says: "The request says that no refusals of the business were known when the tests were drawn up" },
          weak: { does: "go on", says: "A refusal with no words cannot be turned into a test, and is left out" },
          changed: { does: "open again", says: "A refusal that now reaches further can bar parts that passed before, so the tests are redrawn" },
          takenBack: { does: "open again", says: "A test that only carried out that refusal is offered for removal" },
        },
      ],
      done: "The tests for ready-made parts have been asked for as one set of rules, and each test names what it comes from",
    },
    {
      activity: E8_5_1_7,
      writes: [
        {
          act: "ask", record: Policy, one: "one for the whole business, on how leave is given to build something outside the usual standards",
          fields: {
            "title": { from: [THE_RUN], says: "Keeping to the building standards, and leave to depart from them" },
            "topic": { from: [THE_RUN], says: "The business's systems, since it is about how software is built" },
            "purpose": { from: [THE_RUN], says: "To let the work go on when a standard does not fit, without the exception becoming the habit" },
            "scope": { from: ["instruction-file.path", "architecture-principle.name"], says: "Which standards may be set aside for a time, and which never, by name" },
            "owner": { from: [A_PERSON], says: "Whoever answers for how leave is given" },
            "rules[].id": { from: [THE_RUN], says: "A short name for each rule about asking and answering" },
            "rules[].text": { from: ["architecture-principle.conformance", THE_RUN], says: "First that whatever is built keeps to the standards and the design rules unless leave was given, so that leave has a rule to name. Then what a request must say: the standard, the reason, the danger, the last day and the way back to the standard" },
            "limits[].id": { from: [THE_RUN], says: "A short name for the longest time leave may last" },
            "limits[].name": { from: [THE_RUN], says: "The longest run of one leave" },
            "limits[].text": { from: [A_PERSON], says: "That time as a number of days" },
            "effective_from": { from: [A_PERSON], says: "The day from which work outside the standards needs leave" },
            "review_date": { from: [THE_CLOCK], says: "The day somebody looks whether one standard is set aside so often that it should change" },
          },
        },
        {
          act: "modify", record: DecisionRights, one: "one kind of decision added to the list of who decides what: giving leave to depart from a building standard",
          fields: {
            "classes[].id": { from: [THE_RUN], says: "A short name for this kind of decision" },
            "classes[].description": { from: [THE_RUN], says: "Giving leave to build something outside a building standard" },
            "classes[].owner": { from: [A_PERSON], says: "The role that gives leave" },
            "classes[].level": { from: [A_PERSON], says: "Whether that role may give leave alone or puts it to the founder" },
            "classes[].condition": { from: ["architecture-principle.statement", A_PERSON], says: "Where that power stops, such as at any standard that protects customers' data" },
          },
        },
      ],
      inputs: [
        {
          record: InstructionFile, enough: { fields: ["path"], says: "The file that holds the building standards can be found" },
          missing: { does: "wait", says: "Until there are building standards there is nothing to depart from" },
          weak: { does: "wait", says: "Standards nobody can find cannot be named in a request, so their place is filled in first" },
          changed: { does: "open again", says: "The list of standards that can never be set aside is read again" },
          takenBack: { does: "open again", says: "If the standards themselves are dropped, the rules about leaving them are put up for dropping too" },
        },
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement", "conformance"], says: "Each building rule says how one can tell that it is kept" },
          missing: { does: "go on", says: "Leave then covers only the standards in the instruction files, and the scope says so" },
          weak: { does: "go on", says: "For a building rule with no test, the person who gives leave judges whether it is broken" },
          changed: { does: "open again", says: "The request form is read again in case the building rule is now tested another way" },
          takenBack: { does: "open again", says: "The building rule is struck from the names in the scope" },
        },
        {
          record: DecisionRights, enough: { fields: ["register"], says: "The list of who decides what is there" },
          missing: { does: "wait", says: "The right to give leave has to be written into that list, so the list comes first" },
          weak: { does: "wait", says: "A list that does not say what it is cannot be trusted to hold a new right" },
          changed: { does: "open again", says: "Somebody checks that the role that gives leave still exists and still holds the right" },
          takenBack: { does: "open again", says: "The right to give leave is offered again for the list that takes its place" },
        },
      ],
      done: "The rules for asking have been requested, and the list of who decides what names one role that gives leave and where its power stops",
      waits: [{ type: "policy-exception", says: "A place in each leave for how and by when the work comes back to the standard" }],
    },
  ],
  left: [],
};
