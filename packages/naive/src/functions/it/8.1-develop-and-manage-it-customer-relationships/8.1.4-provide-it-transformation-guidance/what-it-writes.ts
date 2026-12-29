// What the activities of 8.1.4 that write no record today are to write (../../writing.ts).
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { Project } from "../../../../records/types/project.record.ts";
import { Quote } from "../../../../records/types/quote.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ResearchSynthesis } from "../../../../records/types/research-synthesis.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { StrategicInitiative } from "../../../../records/types/strategic-initiative.record.ts";
import { E8_1_4_1, E8_1_4_2, E8_1_4_3, E8_1_4_4, E8_1_4_5, E8_1_4_6, E8_1_4_7, E8_1_4_8, E8_1_4_9 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_1_4_1,
      writes: [{
        act: "create", record: StrategicInitiative, one: "one for each large move from the systems the business has to the ones it needs",
        fields: {
          "name": { from: [THE_RUN], says: "The move in a few words, such as one place for all customer records" },
          "why": { from: ["requirement.statement", "configuration-item.support_ends"], says: "What is wrong with how things run today, and what will be different after the move" },
          "serves": { from: ["goal.id"], says: "The goals that the move brings closer" },
          "owner": { from: [A_PERSON], says: "The person who answers for the whole move, across every project in it" },
          "budget.amount": { from: [A_PERSON], says: "The most the business is ready to put into the move, before any single project is priced" },
          "budget.currency": { from: [A_PERSON], says: "The currency that sum is in" },
          "status": { from: [THE_RUN], says: "Proposed, until a person commits the business to the move" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement", "derives_from"], says: "The needs are written down and each belongs to a goal" },
          missing: { does: "wait", says: "Replacing systems without knowing what the new ones must do would only move the trouble" },
          weak: { does: "wait", says: "A need with no goal behind it can't justify a large move, so its owner names the goal first" },
          changed: { does: "open again", says: "The plan is checked for whether the move still meets the need as it now reads" },
          takenBack: { does: "open again", says: "If the dropped need was the main reason for the move, its owner is asked whether to go on" },
        },
        {
          record: Goal, enough: { fields: ["statement", "horizon"], says: "The goal is stated with the time it should be reached by" },
          missing: { does: "ask", says: "Strategy is asked what the move is to serve, as a plan for its own sake should not get money" },
          weak: { does: "go on", says: "The plan names the goal and says that no time was given to be ready by" },
          changed: { does: "open again", says: "The size of the move is weighed again against what the goal now asks" },
          takenBack: { does: "open again", says: "The move looks for another goal it helps, and is put forward to be dropped if there is none" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "services"], says: "Each system in use is known, with the services that rest on it" },
          missing: { does: "go on", says: "The plan says that the business starts with no systems, so it is about putting them in and not about replacing them" },
          weak: { does: "go on", says: "Where nobody knows what a system holds up, the plan lists finding that out as part of the move" },
          changed: { does: "open again", says: "The reasons for the move are read against the systems as they are now" },
          takenBack: { does: "open again", says: "A system that is gone no longer has to be replaced, so the move may shrink" },
        },
      ],
      done: "The move has an owner, a goal it serves, a limit on what it may cost and a reason that a stranger could follow",
      waits: [{ type: "project-dependency", says: "Which project in the move has to wait for which other one" }],
    },
    {
      activity: E8_1_4_5,
      writes: [{
        act: "create", record: DecisionRecord, one: "one open question for each need, or set of needs, that more than one design could meet. Whether a chosen system is then built or bought is asked later by itself",
        fields: {
          "question": { from: ["requirement.statement"], says: "Which design should meet the need, asked so that picking one of the options answers it" },
          "status": { from: [THE_RUN], says: "Open, as this activity lays out the choice and a person makes it" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each design, which is also the answer that picks it" },
          "candidates[].label": { from: ["configuration-item.name", A_PERSON], says: "Each design in a few words, such as one shared customer list or a simpler way of working with the tools there are. Leaving things as they are is always among them" },
          "candidates[].why": { from: ["requirement.statement", "strategic-initiative.why", A_PERSON], says: "What speaks for each design and which needs it leaves unmet. The one that is recommended says that it is, and why" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent put the design forward" },
          "candidates[].proposed_by.id": { from: [THE_RUN], says: "The name of whoever put it forward" },
          "requirements[].id": { from: ["requirement.id"], says: "Every need the chosen design has to meet" },
          "requirements[].relation": { from: [THE_RUN], says: "Whether the choice is there to satisfy the need or is held within limits by it" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement", "verified_by.kind"], says: "Each need is clear, and so is how anyone would check that a design meets it" },
          missing: { does: "wait", says: "Two designs can't be compared until it is known what they have to do" },
          weak: { does: "wait", says: "The owner says how the need would be checked, or every design could claim to meet it" },
          changed: { does: "open again", says: "The designs are held against the reworded need, and one that no longer meets it says so" },
          takenBack: { does: "open again", says: "The need is struck from the question, and a simpler design may now be enough" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "depends_on"], says: "It is known which systems a new design has to work with" },
          missing: { does: "go on", says: "The designs are drawn for a clean start, and each says that nothing has to be connected to it" },
          weak: { does: "go on", says: "A design that touches a system nobody has mapped names that as its unknown" },
          changed: { does: "open again", says: "Each design that builds on that system is looked at once more" },
          takenBack: { does: "open again", says: "A design that relied on the system that went says what would take its place, or is taken off the table" },
        },
        {
          record: StrategicInitiative, enough: { fields: ["why", "budget.amount"], says: "The large move the design is part of has a reason and a limit on its cost" },
          missing: { does: "go on", says: "The need is met by itself, and the question says that no larger move sets its limits" },
          weak: { does: "go on", says: "The designs are put forward with no limit on cost, and the question says that this limit is missing" },
          changed: { does: "open again", says: "Designs that no longer fit within the reason or the limit of the move are marked as such" },
          takenBack: { does: "open again", says: "The need is asked about again without the larger move around it" },
        },
      ],
      done: "A person can pick between at least two designs and see for each which needs it meets and which it does not",
      waits: [
        { type: "ranking", says: "The points the designs are compared on, and how each one did on every point" },
        { type: "architecture-version", says: "The parts of the recommended design, how they connect, and whether it keeps the business's own rules for systems" },
      ],
    },
    {
      activity: E8_1_4_7,
      writes: [
        {
          act: "create", record: Project, one: "one for each piece of work the business is asked to pay for",
          fields: {
            "name": { from: ["decision-record.question"], says: "The work in a few words" },
            "status": { from: [THE_RUN], says: "Proposed, since writing the case for the work does not start it" },
            "purpose": { from: ["requirement.statement"], says: "What the business gets once the work is finished" },
            "kind": { from: [THE_RUN], says: "A piece of IT work, or a change to how people work when hardly any system changes" },
            "sponsor": { from: [A_PERSON], says: "The one person who will answer for the gains that the case promises" },
            "deliverables": { from: ["decision-record.candidates", "requirement.statement"], says: "What will be there at the end that is not there now, for the design the case is built on" },
            "budget.value": { from: ["decision-record.candidates", A_PERSON], says: "What it takes to put the design in place, once" },
            "budget.currency": { from: ["spend-register.currency", A_PERSON], says: "The currency the business pays its other bills in" },
            "benefits[].what": { from: ["goal.measures", "spend-register.amount"], says: "Each gain with the unit it is counted in, such as hours saved a week or a bill that stops" },
            "benefits[].target": { from: [A_PERSON], says: "How large that gain has to be for the money to have been well spent" },
          },
        },
        {
          act: "modify", record: DecisionRecord, while: ["open"], one: "the open question about the design that this case is written for, which gains the reasons and then the answer",
          fields: {
            "reasons[].claim": { from: ["spend-register.amount", "requirement.statement", "goal.statement"], says: "How things stand today, why they can't stay so, and what speaks for and against spending the money" },
            "reasons[].kind": { from: [THE_RUN], says: "Whether the sentence speaks for, speaks against or only describes the situation" },
            "reasons[].citations[].ref": { from: ["spend-register.id", "requirement.id", "goal.id"], says: "The bill, need or goal in which the sentence can be checked" },
            "answer": { from: [A_PERSON], says: "The design the money goes to, or that none of them is worth it" },
            "provenance.approved_by": { from: [A_PERSON], says: "Whoever holds the money and gave the answer" },
            "provenance.approved_at": { from: [THE_CLOCK], says: "When they gave it" },
            "status": { from: [THE_RUN], says: "Decided, once that person has answered" },
          },
        },
      ],
      inputs: [
        {
          record: DecisionRecord, enough: { fields: ["question", "candidates[].label", "candidates[].why"], says: "The question is open with its designs, and each design has a case of its own" }, calls: { "status": "open" }, named: "design-for-",
          missing: { does: "wait", says: "A case needs a design to put a price on, so the options are laid out first" },
          weak: { does: "wait", says: "A design that is only a name can't be priced, so whoever put it forward explains it" },
          changed: { does: "open again", says: "The sum and the gains are worked through again for the designs now on the table" },
          takenBack: { does: "open again", says: "There is nothing left to pay for, so the proposed work is put forward to be cancelled" },
        },
        {
          record: Requirement, enough: { fields: ["statement"], says: "The need that the money would meet is written down" },
          missing: { does: "wait", says: "Nobody can say what the business gets for its money while the need is unwritten" },
          weak: { does: "wait", says: "The person who has the need puts it into a sentence before money is asked for" },
          changed: { does: "open again", says: "The promised gains are checked against what is now needed" },
          takenBack: { does: "open again", says: "A case that rested on that need is withdrawn or finds its reason in another one" },
        },
        {
          record: Goal, enough: { fields: ["statement", "measures[].statement"], says: "The goal shows by which signs a gain would count" },
          missing: { does: "go on", says: "The case is made on money and time saved, and says that no goal of the business stands behind it" },
          weak: { does: "go on", says: "The sponsor says which gain would convince them, since the goal names no sign of its own" },
          changed: { does: "open again", says: "Each gain is asked again whether it still moves the goal" },
          takenBack: { does: "open again", says: "The reasons that cite that goal come out, and what is left has to carry the case" },
        },
        {
          record: SpendRegister, enough: { fields: ["amount", "currency", "cadence"], says: "What the present way of working costs can be read from the bills" },
          missing: { does: "go on", says: "The case says that nothing is paid today, so every cost in it is new money" },
          weak: { does: "go on", says: "A bill with no clear period is named in the case and left out of the comparison" },
          changed: { does: "open again", says: "The cost of leaving things alone is worked out afresh, as that is what the work is measured against" },
          takenBack: { does: "open again", says: "A saving that counted on ending that bill is taken out" },
        },
      ],
      done: "A person has said yes to one design or no to all of them, with the cost, the gains and the reasons against in front of them",
      waits: [{ type: "strategic-assessment", says: "What it costs to keep running in each later year, and what each gain is worth in money" }],
    },
    {
      activity: E8_1_4_8,
      writes: [{
        act: "create", record: ResearchSynthesis, one: "one for each case that asks for money",
        fields: {
          "question": { from: ["decision-record.question", "project.deliverables"], says: "What has to be known before the money can be agreed to, such as whether the tool can read the old customer list" },
          "status": { from: [THE_RUN], says: "Draft, until someone other than the writer has read it" },
          "searches[].query": { from: [THE_RUN], says: "The words that were searched for" },
          "searches[].where": { from: [THE_RUN], says: "The site, directory or documentation that was searched" },
          "searches[].on": { from: [THE_CLOCK], says: "The day of the search, as prices and products move on" },
          "findings[].id": { from: [THE_RUN], says: "A short name for the finding, so the case can point at it" },
          "findings[].statement": { from: ["quote.total", "configuration-item.version", THE_RUN], says: "One thing that was found out, put so that somebody could prove it wrong" },
          "findings[].confidence": { from: [THE_RUN], says: "How sure it is: a written price ranks above a page of advertising" },
          "findings[].supported_by": { from: ["quote.id", "configuration-item.id", THE_RUN], says: "The offer, the system or the page that each finding rests on" },
          "conclusion": { from: [THE_RUN], says: "Whether the work can be done for the sum and in the way the case says" },
          "limitations": { from: [THE_RUN], says: "What could not be found out, and how that might change the answer" },
          "informs": { from: ["decision-record.id"], says: "The question about the money that the study is meant to help settle" },
        },
      }],
      inputs: [
        {
          record: DecisionRecord, enough: { fields: ["question", "candidates[].label"], says: "It is clear what is to be decided and between which designs" },
          missing: { does: "wait", says: "Research with no choice waiting for it would never be used" },
          weak: { does: "wait", says: "Without the designs by name there is nothing in particular to look up" },
          changed: { does: "open again", says: "A design added since is looked into as the others were" },
          takenBack: { does: "keep", says: "What was found out was true on that day and may serve a later choice" },
        },
        {
          record: Project, enough: { fields: ["deliverables", "budget.value"], says: "The case says what is to be delivered and for how much" },
          missing: { does: "wait", says: "There is no claim to test before somebody has put the case on paper" },
          weak: { does: "wait", says: "The sum is filled in first, because whether it is enough is half of what the study asks" },
          changed: { does: "open again", says: "The study tests the new sum or the new list of what is delivered" },
          takenBack: { does: "keep", says: "The study stays as the reason nobody has to look into the same thing twice" },
        },
        {
          record: Quote, enough: { fields: ["total.value", "valid_until"], says: "A supplier has put a price in writing with the last day it holds" },
          missing: { does: "go on", says: "The study works from published prices and marks its findings on cost as less sure" },
          weak: { does: "go on", says: "The price is used, and the limits of the study say that nobody knows how long it stands" },
          changed: { does: "open again", says: "The finding on cost is written again with the new price" },
          takenBack: { does: "open again", says: "The finding on cost loses its proof, and another price is looked for" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "version"], says: "The systems the new thing must work beside are known by name and version" },
          missing: { does: "go on", says: "No system is in the way, so the study leaves out whether the new one fits with the old" },
          weak: { does: "go on", says: "Whether the two would work together is written among the things that could not be found out" },
          changed: { does: "open again", says: "The finding on whether the systems fit together is checked for the new version" },
          takenBack: { does: "open again", says: "Findings about working beside that system no longer matter and are taken out" },
        },
      ],
      done: "Each doubt that could overturn the case has a finding with its source, or stands among the things that could not be found out",
      waits: [{ type: "system-test", says: "How a small trial of the solution went beside the systems already in place" }],
    },
    {
      activity: E8_1_4_9,
      writes: [{
        act: "modify", record: StrategicInitiative, while: ["proposed"], one: "each large move to other systems that a person has agreed to pay for",
        fields: {
          "starts": { from: ["project.starts", THE_CLOCK, A_PERSON], says: "The day the first piece of work begins" },
          "ends": { from: ["project.ends", A_PERSON], says: "The day the last old way of working is over" },
          "milestones[].name": { from: ["strategic-initiative.why", "decision-record.answer", "project.deliverables"], says: "What is true at the end of each stage, in the order the stages come" },
          "milestones[].due": { from: ["project.ends", "configuration-item.support_ends", A_PERSON], says: "The day the stage is to be reached, ahead of the day an old system stops getting fixes" },
          "milestones[].status": { from: [THE_RUN], says: "Planned, as no stage has been reached on the day the roadmap is drawn" },
        },
      }],
      inputs: [
        {
          record: StrategicInitiative, enough: { fields: ["name", "why", "serves"], says: "The move is named, and says what it changes and for which goal" },
          calls: { "status": "proposed" }, named: "systems-move-for-",
          missing: { does: "wait", says: "A roadmap puts dates on a plan, and there is no plan yet" },
          weak: { does: "wait", says: "Stages can't be named until the plan says what is to be different at the end" },
          changed: { does: "open again", says: "The stages are drawn again to lead to what the move is now for" },
          takenBack: { does: "keep", says: "The dates stay on the dropped move as a record of what was meant" },
        },
        {
          record: DecisionRecord, enough: { fields: ["answer"], says: "A person has picked the design and with it agreed to the work" }, calls: { "status": "decided" }, named: "design-for-",
          missing: { does: "wait", says: "Dates given before anyone has agreed to the work would be read as promises" },
          weak: { does: "wait", says: "While the question is open the stages could lead to any of the designs" },
          changed: { does: "open again", says: "Another design means other stages, so they are set out from the start" },
          takenBack: { does: "open again", says: "The stages that rested on that answer have no agreed design, and the owner of the move is told" },
        },
        {
          record: Project, enough: { fields: ["name", "deliverables"], says: "Each piece of work says what it will deliver" },
          missing: { does: "wait", says: "The stages are made of the pieces of work, and none has been described" },
          weak: { does: "wait", says: "A piece of work that doesn't say what it delivers can't mark the end of a stage" },
          changed: { does: "open again", says: "A date that moves in one piece of work moves the stages that come after it" },
          takenBack: { does: "open again", says: "The stage that counted on the cancelled work is dropped or reached another way" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["support_ends"], says: "It is known when each old system stops getting fixes" },
          missing: { does: "go on", says: "Nothing old has to be switched off, so the owner alone sets the pace" },
          weak: { does: "go on", says: "The dates take no account of that system running out, and its owner is asked to find the day" },
          changed: { does: "open again", says: "The stage that replaces that system is brought forward or may be put back" },
          takenBack: { does: "open again", says: "Time that was kept for running old and new side by side is freed" },
        },
      ],
      done: "The move has a first day, a last day and dated stages, and each stage says what will be true when it is reached",
      waits: [{ type: "project-dependency", says: "What each stage must wait for, without which the roadmap can't show why one date moves another" }],
    },
    {
      activity: E8_1_4_4,
      writes: [{
        act: "create", record: DecisionRecord, one: "one open question for each round: which ideas for doing better with the systems the business takes up next. How a chosen one is designed is asked later",
        fields: {
          "question": { from: [THE_RUN], says: "Which of these ideas to take up now, and which to leave" },
          "status": { from: [THE_RUN], says: "Open, until a person has picked" },
          "candidates[].id": { from: [THE_RUN], says: "A short name for each idea, so an answer can point at it" },
          "candidates[].label": { from: ["requirement.statement", "configuration-item.support_ends"], says: "What could be done, such as letting customers change their own booking" },
          "candidates[].why": { from: ["requirement.statement", "goal.statement"], says: "Whom it would help, which goal it would bring closer, and how much work it looks like from here" },
          "candidates[].evidence": { from: ["requirement.id", "configuration-item.id", "goal.id"], says: "The needs, systems and goals that pointed to it" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent had the idea" },
          "candidates[].proposed_by.id": { from: [THE_RUN], says: "Who that was" },
        },
      }],
      inputs: [
        {
          record: Requirement, enough: { fields: ["statement"], says: "At least one need that the systems should meet is written down" },
          missing: { does: "wait", says: "An idea that answers nobody's need is not worth ranking, so the first need is written down before any" },
          weak: { does: "wait", says: "A need without a sentence can't suggest what to do about it" },
          changed: { does: "open again", says: "Ideas that came from that need are read again, and one may fall away or gain weight" },
          takenBack: { does: "open again", says: "An idea nobody needs any longer is taken off the table with that as the reason" },
        },
        {
          record: Goal, enough: { fields: ["statement"], says: "A goal the business has set is there to hold the ideas against" },
          missing: { does: "go on", says: "The ideas are laid out with the need behind each, and the question says that no goal helped to sort them" },
          weak: { does: "go on", says: "Whoever set the goal is asked what they meant, and until then no idea leans on it" },
          changed: { does: "open again", says: "What each idea would do for the goal is written afresh" },
          takenBack: { does: "open again", says: "Ideas that had only that goal behind them are put up for dropping" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "support_ends"], says: "The list of systems shows which of them is close to the end of its support" },
          missing: { does: "go on", says: "The ideas come from the needs alone, and the question says that the present systems were not looked at" },
          weak: { does: "go on", says: "A system with no known last day of support gives no idea by itself" },
          changed: { does: "open again", says: "A nearer last day can make replacing that system the first idea in line" },
          takenBack: { does: "open again", says: "Ideas about a system that is gone are removed" },
        },
      ],
      done: "Every idea names the need or system it came from and says what could be done, and a person can pick among them",
      waits: [
        { type: "ranking", says: "The tests every idea is scored on, how much each test counts, and the score each idea got" },
        { type: "decision-record", says: "The goal each idea would serve, as a link and not only in words" },
      ],
    },
  ],
  left: [
    {
      activity: E8_1_4_2, because: "no record type yet", type: "it-customer-need",
      says: "What it makes is the need in the words of the person who raised it, with what they want, what they get and what it costs them. A requirement holds what the business has settled on, which comes later, and a service request is for something already on offer",
    },
    {
      activity: E8_1_4_3, because: "no record type yet", type: "it-customer-need",
      says: "What it makes is the gap between what each group needs and what it gets, how wide the gap is, what causes it and what it does to the business. No record holds a gap or its cause, and the choice to close one means little without the gap beside it",
    },
    {
      activity: E8_1_4_6, because: "no record type yet", type: "ranking",
      says: "What it makes is an order: which result comes first, judged on how much it is needed, how well it would work and what it takes. The results themselves are goals already, and nothing holds the points they are weighed on or how each one scored",
    },
  ],
};
