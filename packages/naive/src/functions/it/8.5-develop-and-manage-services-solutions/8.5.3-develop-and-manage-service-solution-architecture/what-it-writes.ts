// What the activities of 8.5.3 that write no record today are to write (../../writing.ts).
import { ArchitecturePrinciple } from "../../../../records/types/architecture-principle.record.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { Constraints } from "../../../../records/types/constraints.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { PolicyException } from "../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../records/types/policy.record.ts";
import { ProjectStakeholderRegister } from "../../../../records/types/project-stakeholder-register.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E8_5_3_1, E8_5_3_2, E8_5_3_4, E8_5_3_5, E8_5_3_6, E8_5_3_8 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_5_3_1,
      writes: [{
        act: "modify", record: ConfigurationItem, one: "each system that software or customers still to come would lean on, and whose limit nobody wrote down when it was set up",
        fields: {
          "capacity_limit.value": { from: ["spend-register.purpose", "service-level.targets[].target", THE_RUN], says: "The most it takes before it refuses work or gets slower than was promised, read from the plan that is paid for, from its maker or from a trial" },
          "capacity_limit.unit": { from: [THE_RUN], says: "What the figure counts and over how long, such as messages in a day or people signed in at once" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind"], says: "The system is on the list and it is known what sort of thing it is" },
          missing: { does: "wait", says: "New software cannot run into the limits of systems that do not exist yet" },
          weak: { does: "wait", says: "The limit of something nobody has named cannot be looked up" },
          changed: { does: "open again", says: "Another version or another supplier brings another limit, so it is looked up afresh" },
          takenBack: { does: "keep", says: "The limit stays with the system it belonged to and counts for nothing once that is gone" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "purpose"], says: "The charge says whose plan is paid for and what for, which is where most limits come from" },
          missing: { does: "go on", says: "Nothing is paid for, so each limit is the one its maker sets for free use" },
          weak: { does: "go on", says: "When it is unclear which plan is paid for, the smallest plan's limit is taken until somebody knows better" },
          changed: { does: "open again", says: "A bigger or a smaller plan moves the limit" },
          takenBack: { does: "open again", says: "A plan that is no longer paid for falls back to the free limit, or the system stops" },
        },
        {
          record: ServiceLevel, enough: { fields: ["targets[].measures", "targets[].target"], says: "The promise says what is measured and where the line lies" },
          missing: { does: "go on", says: "Nothing was promised to anyone, so the limit is the point at which the system refuses work" },
          weak: { does: "go on", says: "A promise with no line to meet does not lower the limit" },
          changed: { does: "open again", says: "A stricter promise is broken at a lower load, so the limits beneath it are read again" },
          takenBack: { does: "open again", says: "The limit goes back to the point at which the system refuses work" },
        },
      ],
      done: "Every system that planned software or more customers would lean on says the most it can take and what that figure counts",
      waits: [
        { type: "service-limit", says: "Which of the limits would hold back what the business plans, when that starts to be felt, and what the business does about it" },
      ],
    },
    {
      activity: E8_5_3_2,
      writes: [{
        act: "create", record: Requirement, one: "one for each limit of the business that a planned solution has to live within, such as the most it may cost or a tool it has to work with",
        fields: {
          "statement": { from: ["constraints.must_not[].statement", "budget.lines[].amount"], says: "The limit as something that must be true of the solution, with the figure where there is one" },
          "owner": { from: [A_PERSON], says: "The person who may loosen the limit" },
          "derives_from": { from: ["goal.id"], says: "The goal the limit protects" },
          "must_hold_by": { from: ["goal.horizon", A_PERSON], says: "The phase of the business by which the solution has to keep to it" },
          "constrains": { from: [THE_RUN], says: "The IT side, and any other part of the business that will run or pay for the solution" },
          "verified_by.kind": { from: [THE_RUN], says: "Whether a check, a piece of evidence or a person's word shows that the limit is kept" },
          "verified_by.ref": { from: [THE_RUN], says: "The name of that check, evidence or person" },
          "status": { from: [THE_RUN], says: "Active from the day it is written" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement", "status"], says: "The goal is in words and it is known whether it still stands" },
          missing: { does: "ask", says: "A limit must protect something, so the goal behind it is asked for" },
          weak: { does: "ask", says: "Whoever owns the goal is asked whether it still stands before a limit is hung on it" },
          changed: { does: "open again", says: "Each limit that protects the goal is read again to see whether it is now too tight or too loose" },
          takenBack: { does: "open again", says: "A limit that protected only this goal is offered for deleting" },
        },
        {
          record: Constraints, enough: { fields: ["must_not[].statement", "must_not[].why"], says: "Each thing the business will not do comes with the reason" },
          missing: { does: "go on", says: "The limits then come from the money and the goals, and the owner is asked whether anything else is off limits" },
          weak: { does: "go on", says: "A thing ruled out with no reason is passed on as it stands, and its owner is named as the one to ask why" },
          changed: { does: "open again", says: "The limit on the solution is worded again to match" },
          takenBack: { does: "open again", says: "The limit on the solution loses its ground and is offered for deleting" },
        },
        {
          record: Budget, enough: { fields: ["currency", "lines[].category", "lines[].period", "lines[].amount"], says: "There is an amount for each month and category" },
          missing: { does: "go on", says: "No limit on money is written, and the solution's owner sees that none has been set" },
          weak: { does: "go on", says: "With no line that would pay for the solution, the limit says no money has been set aside" },
          changed: { does: "open again", says: "The figure in the money limit is brought into line with the new plan" },
          takenBack: { does: "open again", says: "The money limit is marked for its owner to set again or drop" },
        },
      ],
      done: "Every limit a designer must know is a sentence of its own, with an owner and a way to see that it is kept",
      waits: [{ type: "requirement", says: "The day the solution must be in place, since a need can name only a phase of the business and not a date" }],
    },
    {
      activity: E8_5_3_4,
      writes: [{
        act: "modify", record: DecisionRecord, one: "one idea added to each open question of whether to build or buy that something the business already has could answer: use that part again",
        fields: {
          "candidates[].id": { from: [THE_RUN], says: "A short name for using this part again" },
          "candidates[].label": { from: ["configuration-item.name"], says: "Use this part again, as it is or with a named change" },
          "candidates[].why": { from: ["configuration-item.services", "configuration-item.license", "requirement.statement"], says: "How much of the need the part covers, what is missing, whether its license allows the new use, and what else would stop if it failed" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "An agent, unless a person spotted the part" },
          "candidates[].proposed_by.id": { from: [THE_RUN], says: "Whoever spotted that the part could serve twice" },
          "candidates[].evidence": { from: ["configuration-item.id", "requirement.id"], says: "The part in the inventory and the need it was held against" },
        },
      }],
      inputs: [
        {
          record: DecisionRecord, enough: { fields: ["question", "status"], says: "There is a question about getting software and it is still open" },
          calls: { "status": "open" },
          missing: { does: "wait", says: "An idea for using a part again needs an open question to be weighed in, so it waits for the next one" },
          weak: { does: "wait", says: "If nobody can tell whether the question is still open, a new idea might come after the answer" },
          changed: { does: "open again", says: "The inventory is searched again when the question asks for something else" },
          takenBack: { does: "keep", says: "The idea stays with the withdrawn question, where a later search can find it" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "kind", "services"], says: "The part has a name, a sort and the services it already holds up" },
          missing: { does: "wait", says: "A business that owns no parts yet has nothing to use twice" },
          weak: { does: "go on", says: "A part whose present use is unknown is put forward with that doubt in the reason" },
          changed: { does: "open again", says: "The idea is checked against the part as it now is, as long as the question is open" },
          takenBack: { does: "open again", says: "The idea is put up for withdrawing, because the part is no longer there to use" },
        },
        {
          record: Requirement, enough: { fields: ["statement"], says: "The need tells what the part would have to do" },
          missing: { does: "go on", says: "The part is held against the words of the question alone, and the reason says so" },
          weak: { does: "go on", says: "The fit is called a guess when the need is not spelled out" },
          changed: { does: "open again", says: "How much of the need the part covers is worked through again" },
          takenBack: { does: "open again", says: "The idea is dropped along with the need it was meant to meet" },
        },
      ],
      done: "Each open question that a part already owned could answer lists that part among the ways, with how much of the need it covers and what is missing",
      waits: [{ type: "decision-record", says: "What using the part again would cost beside building new, as a figure for each idea" }],
    },
    {
      activity: E8_5_3_5,
      writes: [{
        act: "create", record: ProjectStakeholderRegister, one: "one for each person beside the founder, or outside firm, that builds on the business's systems. Agents are not entered here, because they follow the design through their instruction files",
        fields: {
          "name": { from: ["team-plan.roles[].name", A_PERSON], says: "What the team calls them, with an outside firm named by the founder" },
          "role": { from: ["team-plan.roles[].id", "team-plan.roles[].why"], says: "What they build, change or buy that has to fit the design" },
          "interest": { from: [A_PERSON], says: "What building to the shared design saves them, and what freedom it costs them" },
          "attitude": { from: ["policy-exception.requested_by", "policy-exception.reason", A_PERSON], says: "Whether they build to the design now, going by what they have asked to be let off" },
          "engagement": { from: [A_PERSON], says: "Whether telling them is enough or they should help shape the next version" },
          "needs": { from: ["architecture-principle.statement", "architecture-principle.rationale"], says: "The two or three design rules that touch their work, each with its reason" },
          "frequency": { from: [A_PERSON], says: "When they hear about the design, such as before each new piece of work" },
          "owner": { from: [A_PERSON], says: "Who talks it over with them" },
        },
      }],
      inputs: [
        {
          record: ArchitecturePrinciple, enough: { fields: ["statement", "rationale"], says: "Each design rule has a reason that could win somebody over" },
          missing: { does: "wait", says: "There is no agreed design to spread until at least one rule is written" },
          weak: { does: "wait", says: "A rule with no reason persuades nobody, so the reason is written first" },
          changed: { does: "open again", says: "The people whose work the rule touches are told what is different" },
          takenBack: { does: "open again", says: "The rule is taken out of what people are told they need to know" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].occupant"], says: "The plan says which roles there are and which a person holds" },
          calls: { "roles[].occupant": "person" },
          missing: { does: "wait", says: "While only the founder and agents build there is nobody to win over, so this waits until the plan of the team names somebody" },
          weak: { does: "ask", says: "The people side is asked which roles are people and which are agents, because they are reached in different ways" },
          changed: { does: "open again", says: "A newcomer who builds gets an entry, and somebody who has left is retired from the list" },
          takenBack: { does: "open again", says: "Each entry is checked with the founder until there is a new plan of the team" },
        },
        {
          record: PolicyException, enough: { fields: ["requested_by", "reason"], says: "Each leave to depart from a rule says who asked and why" },
          missing: { does: "go on", says: "Nobody has asked to be let off, so where each one stands is a matter of asking them" },
          weak: { does: "go on", says: "A leave that does not say who asked for it is not held against anybody" },
          changed: { does: "open again", says: "Where that person stands is judged again" },
          takenBack: { does: "open again", says: "The person's standing is judged again without that request" },
        },
      ],
      done: "Everyone who builds on the systems is on the list with where they stand, what they need to know and who tells them",
    },
    {
      activity: E8_5_3_8,
      writes: [{
        act: "ask", record: PolicyException, one: "one for each time a system or a part cannot follow a design rule and the work has to go on",
        fields: {
          "policy": { from: ["policy.id"], says: "The policy that binds the work to the design rules and says how leave is given" },
          "rule": { from: ["policy.rules[].id"], says: "The line of that policy that would be broken" },
          "requested_by": { from: [THE_RUN], says: "Whoever cannot follow the design rule" },
          "reason": { from: ["architecture-principle.statement", A_PERSON], says: "The design rule by name, why it does not fit here, what following it would cost, and what keeps the danger small in the meantime" },
          "scope": { from: ["architecture-principle.domain", "configuration-item.name"], says: "The one system or part that is let off, and what stays bound" },
          "expires": { from: ["policy.limits[].text", A_PERSON], says: "The last day, no later than the policy allows" },
          "approver": { from: [A_PERSON], says: "The person who says yes or no" },
        },
      }],
      inputs: [
        {
          record: ArchitecturePrinciple, enough: { fields: ["name", "statement"], says: "The design rule has a name and says what must be done" },
          missing: { does: "wait", says: "Without design rules nothing can depart from them" },
          weak: { does: "wait", says: "It cannot be judged whether something breaks a rule that is not spelled out" },
          changed: { does: "open again", says: "Leave may no longer be needed under the new wording, so the request is looked at again" },
          takenBack: { does: "open again", says: "The request is put up for cancelling, since there is no rule left to be let off from" },
        },
        {
          record: Policy, enough: { fields: ["rules[].id", "rules[].text"], says: "The policy has a line that binds systems to the design rules" },
          missing: { does: "wait", says: "Leave must name the policy it departs from, so this waits for the one that makes the design rules binding, which is asked for together with the rules on leave" },
          weak: { does: "ask", says: "The policy's owner is asked to add the line that makes the design rules binding" },
          changed: { does: "open again", says: "The last day is held against the time the policy now allows" },
          takenBack: { does: "open again", says: "The request has to name another policy or be closed" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["name", "owner"], says: "The system or part that breaks the rule is known, and so is who looks after it" },
          missing: { does: "go on", says: "The request is about something still being designed, and its scope says that nothing is running yet" },
          weak: { does: "go on", says: "The one who asks is named as looking after the part until somebody else is" },
          changed: { does: "open again", says: "A part that has been changed may now follow the design rule, so somebody looks" },
          takenBack: { does: "open again", says: "The need for leave ends when the part goes, and the request is put up for closing" },
        },
      ],
      done: "Each known departure from a design rule has a request that names the rule, the reason and a last day, and a person's answer is awaited or given",
      waits: [{ type: "policy-exception", says: "A place for the design rule itself, since today only a policy can be named, and one for how the work gets back to that rule" }],
    },
  ],
  left: [
    {
      activity: E8_5_3_6, because: "no record type yet", type: "architecture-version",
      says: "It makes the design itself: the parts, what each does, how they connect, and which version is in force. The inventory lists what runs and not what is planned, so a design has nowhere to go until this type is there",
    },
  ],
};
