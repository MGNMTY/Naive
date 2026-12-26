// What the activities of 8.7.4 that write no record today are to write (../../writing.ts).
import { Budget } from "../../../../records/types/budget.record.ts";
import { ChangeRequest } from "../../../../records/types/change-request.record.ts";
import { ConfigurationItem } from "../../../../records/types/configuration-item.record.ts";
import { ContinuityPlan } from "../../../../records/types/continuity-plan.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Goal } from "../../../../records/types/goal.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SpendRegister } from "../../../../records/types/spend-register.record.ts";
import { TeamPlan } from "../../../../records/types/team-plan.record.ts";
import { E8_7_4_1, E8_7_4_2, E8_7_4_3, E8_7_4_4, E8_7_4_5 } from "../../handles.ts";
import { A_PERSON, type ProcessWriting, THE_CLOCK, THE_RUN } from "../../writing.ts";

export const writing: ProcessWriting = {
  writes: [
    {
      activity: E8_7_4_1,
      writes: [{
        act: "create", record: DecisionRecord, one: "one for each direction to settle, such as how the business hosts its systems, connects its people and gets its devices",
        fields: {
          "question": { from: ["goal.statement", "product.description"], says: "How the business should provide this part of what its systems run on, given what it is trying to reach" },
          "status": { from: [A_PERSON], says: "Open while the directions are weighed, and decided when a person commits to one" },
          "decides.record": { from: [THE_RUN], says: "The configuration item record, since every later system is set up in the direction chosen" },
          "candidates[].label": { from: ["configuration-item.environment", THE_RUN], says: "Each direction, such as renting cloud services or running a server of its own, and staying as things are" },
          "candidates[].why": { from: ["goal.statement", "product.technology"], says: "Which goal the direction helps and what the product needs from it" },
          "candidates[].proposed_by.kind": { from: [THE_RUN], says: "Whether a person or an agent proposed the direction" },
          "reasons[].claim": { from: ["configuration-item.supplier", "continuity-plan.rto_hours"], says: "One point on cost, on coming back after a failure, or on what happens if the one provider closes the account" },
          "reasons[].kind": { from: [THE_RUN], says: "Whether the point supports the direction or is why it was turned down" },
          "answer": { from: [A_PERSON], says: "The direction taken" },
          "provenance.approved_by": { from: [A_PERSON], says: "Who committed the business to the direction" },
          "provenance.approved_at": { from: [THE_CLOCK], says: "The day of that commitment" },
          "door": { from: [A_PERSON], says: "One-way when turning back would mean moving everything again" },
          "outcomes[].projected": { from: ["goal.measures", A_PERSON], says: "What should be true in a year if the direction was right" },
          "outcomes[].by": { from: [THE_CLOCK], says: "The day the direction is judged by what came of it" },
        },
      }],
      inputs: [
        {
          record: Goal, enough: { fields: ["statement", "status"], says: "There is a goal in force, said in one sentence" },
          shows: { "status": "active" },
          missing: { does: "wait", says: "A direction for hosting and devices can't be right or wrong without something it has to serve" },
          weak: { does: "wait", says: "A goal nobody has yet agreed to is no ground for a choice that is costly to turn around" },
          changed: { does: "open again", says: "The direction is weighed again when it was taken for a goal that now reads differently" },
          takenBack: { does: "open again", says: "The case for the direction is made again from the goals that are left" },
        },
        {
          record: Product, enough: { fields: ["name", "description", "technology"], says: "The product says what it does and how it works" },
          missing: { does: "go on", says: "The direction covers only the tools the team itself works with, and the question says that there is no product yet" },
          weak: { does: "go on", says: "What the product needs from its hosting is written as an assumption beside each direction" },
          changed: { does: "open again", says: "A product built in another way may not run well where the chosen direction puts it" },
          takenBack: { does: "keep", says: "The direction still holds for the systems that remain, and its reasons show which product it was taken for" },
        },
        {
          record: ConfigurationItem, enough: { fields: ["kind", "environment", "supplier"], says: "Each system in use says what it is, where it runs and who provides it" },
          missing: { does: "go on", says: "Nothing is running yet, so there is no staying as things are to compare with" },
          weak: { does: "go on", says: "A system whose provider is unknown is counted as one more thing to find out before it is moved" },
          changed: { does: "keep", says: "One system set up differently is an exception to look into and not a new direction" },
          takenBack: { does: "keep", says: "The direction was chosen for all systems and does not turn on one that is gone" },
        },
        {
          record: ContinuityPlan, enough: { fields: ["activity", "rto_hours"], says: "It says how long the work may stand still before the business is hurt" },
          missing: { does: "go on", says: "The reasons say that nobody has set how long the systems may be down" },
          weak: { does: "go on", says: "A plan that leaves the longest stop open counts as none set, and a direction is not turned down for being slow to come back" },
          changed: { does: "open again", says: "A shorter stop than before may rule out the direction taken" },
          takenBack: { does: "keep", says: "The direction was held against the limit that a person had set by then" },
        },
      ],
      done: "The business has one chosen direction each for hosting, network and devices, committed to by a named person, with the directions turned down and why",
    },
    {
      activity: E8_7_4_3,
      writes: [
        {
          act: "create", record: Metric, one: "one for each limit the business could run into, such as storage, seats or model calls in a minute",
          fields: {
            "name": { from: ["configuration-item.name", "configuration-item.capacity_limit.unit"], says: "Use of that system against its limit, by the name of both" },
            "information_need": { from: [THE_RUN], says: "How close the system is to the most it can take" },
            "kind": { from: [THE_RUN], says: "An indicator, since each reading is held against the limit" },
            "entity": { from: ["configuration-item.id"], says: "The system the limit belongs to" },
            "attribute": { from: ["configuration-item.capacity_limit.unit"], says: "How much of what the limit counts is in use" },
            "unit": { from: ["configuration-item.capacity_limit.unit"], says: "The same unit the limit is given in" },
            "frequency": { from: ["forecast.lines[].quantity", A_PERSON], says: "How often it is read, which is more often where use is expected to grow fast" },
            "target.value": { from: ["configuration-item.capacity_limit.value"], says: "The limit, which use has to stay under" },
            "target.direction": { from: [THE_RUN], says: "Down, since less use of the limit is safer" },
            "bands.warning": { from: ["forecast.lines[].quantity", A_PERSON], says: "The level at which to act, far enough below the limit to leave time" },
            "bands.breach": { from: ["configuration-item.capacity_limit.value", A_PERSON], says: "The level at which the system is as good as full" },
            "decision_criteria": { from: [A_PERSON], says: "What is done at the level to act: move up a plan, clear old data or slow the agents" },
            "owner": { from: ["configuration-item.owner"], says: "The owner of the system, who is also the one to act when the level is reached" },
          },
        },
        {
          act: "create", record: Requirement, one: "one for each load that the growth ahead brings and no system in use can carry; what the systems must be able to do at all is written with the needs of the whole business",
          onlyIf: "the growth ahead goes past the limit of a system in use",
          fields: {
            "statement": { from: ["forecast.lines[].measure", "forecast.lines[].quantity", "configuration-item.capacity_limit.value"], says: "How much the systems must be able to carry, with the figure and the month it is needed" },
            "owner": { from: [A_PERSON], says: "The one person who answers for the need and decides when it changes" },
            "derives_from": { from: ["goal.id"], says: "The goal that can't be met without it" },
            "must_hold_by": { from: ["forecast.lines[].period", A_PERSON], says: "The phase of the business by which it has to be there" },
            "status": { from: [THE_RUN], says: "Active, since the need stands until a person removes it" },
          },
        },
      ],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "owner", "capacity_limit.value", "capacity_limit.unit"], says: "Each system says who answers for it and the most it can carry" },
          missing: { does: "wait", says: "What the systems can carry can't be determined when none is on record" },
          weak: { does: "go on", says: "A system whose limit nobody has looked up gets its measure once the limit is known, and the others do not wait for it" },
          changed: { does: "open again", says: "A bigger or smaller plan moves the limit, so the level to act is set again" },
          takenBack: { does: "open again", says: "Use of that system is no longer followed, and a need it had met may stand open again" },
        },
        {
          record: Forecast, enough: { fields: ["lines[].period", "lines[].measure", "lines[].quantity"], says: "It says how much of what will be asked for in each month" },
          missing: { does: "go on", says: "The level to act is set by a person's judgment, and each need says that no forecast stands behind it" },
          weak: { does: "go on", says: "A forecast in money alone gives no load, so the need is put in words and has no figure" },
          changed: { does: "open again", says: "Growth that comes sooner lowers the level at which to act and can bring new needs" },
          takenBack: { does: "open again", says: "Needs that rested on those figures are put before their owner again" },
        },
        {
          record: Goal, enough: { fields: ["id", "statement"], says: "It says what the business is growing toward" },
          missing: { does: "go on", says: "The limits get their measures all the same, and no load ahead is written as a need while nobody has said what is to grow" },
          weak: { does: "go on", says: "A need is traced to the goal as it is worded and names what the goal leaves unclear" },
          changed: { does: "open again", says: "The needs that came from the goal are read against its new wording" },
          takenBack: { does: "open again", says: "The needs that came only from that goal are put up for a person to remove" },
        },
      ],
      done: "Each system with a limit has a level at which to act and what to do then, and each load ahead that goes past a limit is written as a need",
    },
    {
      activity: E8_7_4_4,
      writes: [{
        act: "create", record: ChangeRequest, one: "one for each device, server, network or hosting account that is to be upgraded, replaced or moved; the software that runs on them is kept up to date with its own repairs",
        fields: {
          "title": { from: ["configuration-item.name"], says: "What is replaced or upgraded, in a few words" },
          "description": { from: ["configuration-item.version", "decision-record.answer", A_PERSON], says: "What comes in its place, and which way was picked: upgrade, replace or move to the cloud" },
          "type": { from: [THE_RUN], says: "Normal, since a planned replacement is judged one at a time" },
          "reason": { from: ["configuration-item.support_ends", "requirement.statement", "fixed-asset.useful_life_months"], says: "The shortage behind it: fixes stop, growth needs more, or the device is past its working life" },
          "services[]": { from: ["configuration-item.services"], says: "The services that rest on what is changed" },
          "configuration_items[]": { from: ["configuration-item.id"], says: "The system that goes, and the one that takes over when it is already on record" },
          "window.starts": { from: ["configuration-item.support_ends", "requirement.must_hold_by", A_PERSON], says: "The first day it could be done, set so that the most pressing change comes first" },
          "window.ends": { from: ["configuration-item.support_ends", "requirement.must_hold_by", A_PERSON], says: "The day by which it has to be done, named by a person where no last day of fixes is known" },
          "status": { from: [THE_RUN], says: "Draft, since nothing moves until a person approves it" },
        },
      }],
      inputs: [
        {
          record: ConfigurationItem, enough: { fields: ["name", "version", "services", "support_ends"], says: "Each system says what version runs, what rests on it and when its maker stops fixing it" },
          shows: { "kind": "device", "fixed_asset": "test-fixed-asset" },
          missing: { does: "wait", says: "There is no system on record that could be replaced" },
          weak: { does: "go on", says: "A system with no known last day of fixes is judged by its age and by what growth needs, and the reason says so" },
          changed: { does: "open again", says: "An earlier last day of fixes moves its replacement up the order" },
          takenBack: { does: "open again", says: "The plan to replace a system that is already gone is put forward to be cancelled" },
        },
        {
          record: Requirement, enough: { fields: ["statement", "must_hold_by"], says: "Each need says what the systems must do and by which phase" },
          missing: { does: "go on", says: "Only systems that are old or about to lose their fixes are planned for" },
          weak: { does: "go on", says: "A need with no phase is planned after everything that has a date" },
          changed: { does: "open again", says: "The replacement is planned again if it would no longer give what is needed" },
          takenBack: { does: "open again", says: "A replacement that only this need called for is put to a person to drop" },
        },
        {
          record: FixedAsset, enough: { fields: ["name", "acquired", "useful_life_months"], says: "Each device says when it was bought and how long it was meant to last" },
          missing: { does: "go on", says: "The business owns no devices on record, so the plan covers rented systems only" },
          weak: { does: "go on", says: "A device with no stated working life is judged by its age and by how well it still does its job" },
          changed: { does: "open again", says: "A device that is given a longer life can wait its turn" },
          takenBack: { does: "open again", says: "The replacement of a device the business no longer holds is put up for cancelling" },
        },
        {
          record: DecisionRecord, enough: { fields: ["question", "answer"], says: "The direction for hosting, network and devices has been picked" },
          shows: { "decides.record": "configuration-item" },
          missing: { does: "go on", says: "Each system is replaced by the nearest like it, and the description says that no direction had been set" },
          weak: { does: "go on", says: "While the direction is still open only what can't wait for it is planned, and the description says which choice is still to come" },
          changed: { does: "open again", says: "Replacements that have not been made yet are held against the new direction" },
          takenBack: { does: "open again", says: "What each planned system is replaced by has to be settled again" },
        },
      ],
      done: "Every part under the software that loses its fixes, is past its working life or can't carry the growth ahead has a planned change with a reason and a last day, or a person has said it stays",
    },
    {
      activity: E8_7_4_5,
      writes: [
        {
          act: "create", record: Forecast, one: "one for the budget year, with a line for each license in each month",
          fields: {
            "kind": { from: [THE_RUN], says: "Demand, since it counts seats and use and not money" },
            "scenario": { from: ["budget.scenario"], says: "The same case as the budget the count is for" },
            "period_start": { from: ["budget.start"], says: "The first day of the budget year" },
            "period_end": { from: ["budget.end"], says: "The last day of the budget year" },
            "granularity": { from: [THE_RUN], says: "By month" },
            "assumptions[]": { from: ["team-plan.roles[].needed_by", "metric-reading.value"], says: "Who is expected to join and how fast metered use is taken to grow, one sentence each" },
            "lines[].period": { from: ["budget.start", "budget.end"], says: "The month" },
            "lines[].measure": { from: ["spend-register.purpose"], says: "Which license is counted and in what: seats, calls or storage" },
            "lines[].quantity": { from: ["team-plan.roles[].status", "metric-reading.value", A_PERSON], says: "How many will be needed that month, with new hires and new agents counted" },
            "owner": { from: [A_PERSON], says: "Who answers for the count" },
            "status": { from: [THE_RUN], says: "Draft, until a person has agreed the count" },
          },
        },
        {
          act: "ask", change: true, record: Budget, one: "the business's budget for the year, in which the months of the software line are to follow the count of licenses",
          fields: {
            "lines[].category": { from: ["budget.lines[].category"], says: "The category the business keeps its software under" },
            "lines[].period": { from: ["spend-register.renewal_date", "spend-register.cadence"], says: "The month the charges fall in" },
            "lines[].kind": { from: [THE_RUN], says: "Spend" },
            "lines[].amount": { from: ["spend-register.amount", "team-plan.roles[].status"], says: "What the licenses that fall due that month will cost together, at the number needed" },
            "lines[].source": { from: ["spend-register.id", THE_RUN], says: "The count of licenses and the running charges the prices came from, or the word assumption and why for a license not bought yet" },
          },
        },
      ],
      inputs: [
        {
          record: Budget, enough: { fields: ["currency", "scenario", "start", "end"], says: "There is a budget with its first and last month and its currency" },
          missing: { does: "ask", says: "Finance is asked for a budget first, since money for licenses is a line in it and not a budget of its own" },
          weak: { does: "ask", says: "Finance is asked which months the budget covers, because the licenses are counted over the same ones" },
          changed: { does: "open again", says: "When the budget covers other months, the licenses are counted for those" },
          takenBack: { does: "open again", says: "The money for licenses is asked for again in the budget that takes its place" },
        },
        {
          record: SpendRegister, enough: { fields: ["vendor", "purpose", "amount", "cadence", "renewal_date"], says: "Each license paid for says its price, how often it is charged and when it renews" },
          missing: { does: "go on", says: "No license is paid for yet, so every amount is marked as an assumption" },
          weak: { does: "go on", says: "A charge with no renewal day is spread over the months by how often it falls, and its source says that the month was assumed" },
          changed: { does: "open again", says: "A new price, a new renewal day or a license that is being given up changes what is asked of finance for the months ahead" },
          takenBack: { does: "open again", says: "The license that is no longer paid for comes out of the months to come" },
        },
        {
          record: TeamPlan, enough: { fields: ["roles[].id", "roles[].status", "roles[].needed_by"], says: "It says who is here and who is still to come" },
          missing: { does: "go on", says: "The count stays at the seats in use today, and the assumptions say that no hires are planned" },
          weak: { does: "go on", says: "A role that does not say when it is needed is counted from the middle of the year, and an assumption says so" },
          changed: { does: "open again", says: "Seats are counted again when hiring is brought forward or put off" },
          takenBack: { does: "open again", says: "Seats held for planned roles are dropped until there is a plan" },
        },
        {
          record: MetricReading, enough: { fields: ["value", "as_of"], says: "It says how many seats or calls were in use on a known day" },
          missing: { does: "go on", says: "Use is taken to equal the seats paid for, which is written down as an assumption" },
          weak: { does: "go on", says: "A count with no day beside it is used, and an assumption says how old it may be" },
          changed: { does: "keep", says: "The count rests on use as it was read when the budget was asked for" },
          takenBack: { does: "open again", says: "The months that were counted up from a wrong reading are counted again" },
        },
      ],
      done: "Every license has the number needed in each month of the year, and finance has been asked to put the money for them in the budget with the source of each price",
      waits: [
        { type: "supplier-contract", says: "How many seats, or how much metered use, each license has paid for" },
        { type: "user-account", says: "Which person or agent sits in each seat" },
      ],
    },
  ],
  left: [
    {
      activity: E8_7_4_2, because: "no record type yet", type: "goal-fit",
      says: "The result is a judgment of which goals the hosting, network and devices carry and which they could not, and a goal can't be tied to the services it depends on in any record today",
    },
  ],
};
