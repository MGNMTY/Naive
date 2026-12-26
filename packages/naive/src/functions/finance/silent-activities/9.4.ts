// Fixed-asset and capital projects (9.4): what the activities that write no record on main should write.
import { Budget } from "../../../records/types/budget.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { E9_4_1_3, E9_4_1_4, E9_4_2_3, E9_4_2_5 } from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type SilentActivity } from "./shape.ts";

export const fixedAssetActivities: readonly SilentActivity[] = [
  {
    activity: E9_4_1_3,
    writes: [
      {
        record: DecisionRecord,
        asserts: "The business agreed or refused to put this money into this project or asset, for these reasons.",
        fields: [
          { field: "id", from: ["a new name made from the project"], by: "worked out by code" },
          { field: "question", from: ["project.name", "project.budget.value", "project.budget.currency"], by: "worked out by code" },
          { field: "decides.record", from: ["the record type decided on, which is always project"], by: "worked out by code" },
          { field: "class", from: ["the kind of decision that covers large spending in the business's decision rights"], by: "worked out by code" },
          { field: "due", from: ["project.starts", "ten days from the request when no start date is given"], by: "worked out by code" },
          { field: "options", from: ["the fixed choices, which are approve, approve a smaller amount, put off and refuse"], by: "worked out by code" },
          { field: "reasons[].claim", from: ["project.purpose", "forecast.assumptions", "forecast.lines[].amount.value", "budget.lines[].amount", "policy.rules[].text"], by: "answered by a model" },
          { field: "reasons[].kind", from: ["whether the claim speaks for or against spending the money"], by: "answered by a model" },
          { field: "reasons[].citations[].ref", from: ["project.id", "forecast.id", "budget.id", "policy.id"], by: "copied" },
          { field: "outcomes[].id", from: ["a number for each benefit promised"], by: "worked out by code" },
          { field: "outcomes[].projected", from: ["project.benefits[].what", "project.benefits[].target", "forecast.lines[].amount.value"], by: "worked out by code" },
          { field: "outcomes[].by", from: ["project.ends"], by: "worked out by code" },
          { field: "outcomes[].measure", from: ["project.benefits[].metric"], by: "copied" },
          { field: "answer", from: ["policy.limits[].amount.value", "the founder or whoever holds the right, when the amount is over the limit or the law asks for a person"], by: "worked out by code" },
          { field: "status", from: ["whether an answer has been given"], by: "worked out by code" },
        ],
      },
      asksFor(
        "project",
        "The business asks for an approved project to be opened with the amount and dates that were agreed.",
        { from: ["project.name", "project.budget.value", "project.starts", "the answer that was given and the amount it allows"], by: "worked out by code" },
        ["project.id"],
      ),
    ],
    reads: [
      {
        record: Project, fields: ["id", "name", "kind", "purpose", "status", "budget.value", "budget.currency", "starts", "ends", "sponsor", "benefits[].what", "benefits[].metric", "benefits[].target"],
        missing: {
          nobodyLooked: stop("There is nothing to decide until somebody proposes a project or a purchase."),
          beingMade: wait(7, "ask a person", "The proposal is still being written. After a week ask its sponsor whether it is going ahead."),
          lookedAndNone: stop("Nothing was proposed, so no decision is made. That is normal in most months."),
          doesNotApply: useInstead("a person", "One large purchase may need no project. Take the item, the amount and the aim from the person who asks."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask the sponsor for the amount, the aim and the dates. Whoever decides must see all three."),
        },
        notGoodEnough: askMaker(5, "stop", "Send it back and name what it lacks, such as the amount or what it is meant to achieve."),
        changed: startAgain("A new amount or aim is a new question. The earlier answer stays, and covers only what it was given for."),
        takenBack: stop("Close an open question as withdrawn. If the money was already approved, tell the founder that it is free again."),
      },
      {
        record: Forecast, fields: ["id", "project", "status", "scenario", "assumptions", "lines[].period", "lines[].amount.value", "lines[].source"],
        missing: {
          nobodyLooked: askMaker(7, "ask a person", "Large spending is not agreed without a look at what it would bring back. Only a person may waive that."),
          beingMade: wait(7, "ask a person", "The money case is being made. After a week the person who decides says whether to go on without it."),
          lookedAndNone: goOn("The project earns nothing and says so, such as safety work. It is judged on its aim and its cost."),
          doesNotApply: goOn("The law requires the spending, so the question is only how to do it for the least money."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the yearly totals of cost and income. Pay inside them can stay hidden."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Name the figure that rests on nothing. A person may still decide, with that written among the reasons."),
        changed: startAgain("Weigh the new figures if the question is open. If it is answered, a person says whether to open it again."),
        takenBack: askMaker(5, "ask a person", "The case fell away, so hold an open question. An approval that rested on it goes back to the person who gave it."),
      },
      {
        record: Budget, fields: ["id", "scenario", "lines[].category", "lines[].period", "lines[].amount", "lines[].project"],
        missing: {
          nobodyLooked: useInstead("a person", "Without a budget nobody can say the money is set aside, so a person decides whatever the amount."),
          beingMade: wait(14, "ask a person", "The yearly plan may already hold this money. Urgent work goes to a person."),
          lookedAndNone: useInstead("a person", "The business has no budget, so a person decides whatever the amount."),
          doesNotApply: goOn("The project starts after the months the budget covers, so it is agreed subject to the next budget."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask whether the money for this project is set aside, and how much."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask which line pays for the project when none names it."),
        changed: startAgain("Check an open question against the new budget. An approval already given stands unless its line was cut."),
        takenBack: useInstead("a person", "The budget was withdrawn, so a person decides whether anything new may be agreed."),
      },
      {
        record: Policy, fields: ["id", "status", "topic", "rules[].text", "limits[].name", "limits[].amount.value"],
        missing: {
          nobodyLooked: useInstead("a person", "No limit is known, so a person decides."),
          beingMade: useInstead("a person", "The limits are not agreed yet, so a person decides meanwhile."),
          lookedAndNone: useInstead("a person", "The business set no limit for large spending, so a person decides every time."),
          doesNotApply: goOn("The amount is too small to count as large spending, so the ordinary spending limits hold."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the limit that applies to this amount."),
        },
        notGoodEnough: useInstead("a person", "Where the limit can be read two ways, a person decides."),
        changed: startAgain("Check an open question against the new limits. An answer already given stands."),
        takenBack: useInstead("a person", "No limit stands until a new one is agreed, so a person decides."),
      },
    ],
    worksOut: [{ what: "What an approval would leave of the money set aside", from: ["budget.lines[].amount", "budget.lines[].project", "project.budget.value"] }],
    waitsFor: [],
  },
  {
    activity: E9_4_1_4,
    writes: [],
    because: "It works out what a project is worth and whether it beats the return the business asks for, and a person sees that in the project's financial case and in the reasons of the approval that rests on it.",
    reads: [
      {
        record: Project, fields: ["id", "name", "purpose", "kind", "status", "budget.value", "budget.currency", "starts", "ends", "benefits[].what", "benefits[].target"],
        missing: {
          nobodyLooked: stop("There is nothing to judge until a project is proposed."),
          beingMade: wait(7, "ask a person", "Wait for the cost and the dates. After a week ask the sponsor whether it is going ahead."),
          lookedAndNone: stop("No project was proposed, so there is no case to check."),
          doesNotApply: useInstead("a person", "For one purchase with no project, take the cost and what it saves from the person who asks."),
          mayNotBeSeen: askMaker(3, "stop", "Ask the sponsor for the cost and dates. The sums cannot be done without them."),
        },
        notGoodEnough: askMaker(5, "stop", "Send it back and name the missing cost or date. A return on a guessed cost would mislead."),
        changed: startAgain("Work the case out again, and show how the result moved."),
        takenBack: stop("Drop the case. Nothing was stored, so there is nothing to undo."),
      },
      {
        record: Forecast, fields: ["id", "project", "scenario", "status", "currency", "assumptions", "lines[].period", "lines[].measure", "lines[].amount.value", "lines[].source"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Without yearly costs and income there is no return to work out."),
          beingMade: wait(10, "stop", "The yearly figures are being made, and half of them would give a wrong return."),
          lookedAndNone: goOn("The project brings in no money, so show its full cost and say that it must be judged on its other aims."),
          doesNotApply: goOn("The law requires the project, so compare the cost of the ways to do it."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the yearly totals. Pay inside them can stay hidden."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Work out the result with the doubtful line and without it, and show both."),
        changed: startAgain("Work the case out again. An approval already given keeps the case it was given on."),
        takenBack: stop("Show the case as having no figures until a new forecast stands."),
      },
      {
        record: Policy, fields: ["id", "status", "topic", "limits[].name", "limits[].text"],
        missing: {
          nobodyLooked: goOn("Show what the project is worth and how soon it pays back, and do not say whether that is enough."),
          beingMade: goOn("Show the return now, and compare it when the required one is agreed."),
          lookedAndNone: useInstead("a person", "The business set no return to beat, so ask the founder what return would make it worth doing."),
          doesNotApply: goOn("The rule on returns does not cover this kind of project, so show the cost and the benefits alone."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the required return alone."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask what the required return is measured on, and show the result without a verdict meanwhile."),
        changed: startAgain("Compare an undecided project with the new return. Decided ones stay as they are."),
        takenBack: goOn("Show the return with no verdict until a new rule stands."),
      },
      {
        record: Risk, fields: ["title", "status", "likelihood.low", "likelihood.high", "impact.low", "impact.high", "related"],
        missing: {
          nobodyLooked: goOn("Show how the result moves if costs run over or income comes late, and say that nobody has listed the project's own risks."),
          beingMade: wait(5, "go on without it", "After five days show the case with the risks agreed so far."),
          lookedAndNone: goOn("Somebody looked and found no risk worth naming. Still show what late income would do."),
          doesNotApply: goOn("The listed risks do not concern this project."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the range of cost alone, without what lies behind it."),
        },
        notGoodEnough: goOn("Name a risk that has no figure, and leave it out of the sums."),
        changed: startAgain("Work out the low and high results again."),
        takenBack: startAgain("Work out the low and high results again without the closed risk."),
      },
    ],
    worksOut: [
      { what: "What the project is worth after its costs, in today's money", from: ["forecast.lines[].period", "forecast.lines[].amount.value", "policy.limits[].text"] },
      { what: "How soon it pays for itself", from: ["forecast.lines[].period", "forecast.lines[].amount.value", "project.budget.value"] },
      { what: "Whether it beats the return the business asks for", from: ["forecast.lines[].amount.value", "policy.limits[].text"] },
      { what: "The result if things go badly, and if they go well", from: ["forecast.lines[].amount.value", "risk.impact.low", "risk.impact.high"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_4_2_3,
    writes: [],
    because: "It works out what a project has spent against its budget, and the project's manager sees it in the project cost report. Why it is off waits for the variance explanation.",
    reads: [
      {
        record: Project, fields: ["id", "name", "status", "manager", "sponsor", "budget.value", "budget.currency", "ends", "milestones[].name", "milestones[].due", "milestones[].met"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Spending cannot be followed for a project nobody has written down."),
          beingMade: wait(7, "ask a person", "The project is not open yet. If money is already being spent on it, ask who agreed to that."),
          lookedAndNone: stop("No project is running, so there is nothing to follow."),
          doesNotApply: goOn("Leave out projects that are finished or cancelled."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask the manager for the approved amount and the dates."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Show the spending with no verdict where the project has no approved amount, and say so."),
        changed: startAgain("Compare again with the new amount or dates, and keep the first ones in view so that a slip is not hidden."),
        takenBack: stop("The project was cancelled. Show what was spent up to that day."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines[].project", "lines[].account", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "A project would look cheap only because nobody booked its costs."),
          beingMade: wait(5, "go on without it", "After five days show what is booked, and say up to which date."),
          lookedAndNone: goOn("Nothing has been spent yet. That is fine early on, and worth a question once the first milestone has passed."),
          doesNotApply: goOn("Entries that name no project are not counted."),
          mayNotBeSeen: askMaker(3, "go on without it", "Show pay on the project as one total. If even that is refused, say that staff cost is left out."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which project a likely cost belongs to, and list it beside the total until then."),
        changed: startAgain("Work the spending out again. Mark the project when a new cost passes the limit."),
        takenBack: startAgain("Work the spending out again without it."),
      },
      {
        record: PurchaseOrder, fields: ["id", "status", "total", "currency", "delivery_date"],
        missing: {
          nobodyLooked: goOn("Show what is spent, and say that orders not yet paid for are not counted."),
          beingMade: goOn("An order not yet approved promises nothing, so leave it out."),
          lookedAndNone: goOn("Nothing is on order, so what is spent is the whole amount used."),
          doesNotApply: goOn("The project is done by its own staff and orders nothing."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the total still on order for the project."),
        },
        notGoodEnough: useInstead("a person", "An order does not say which project it is for, so ask the manager which ones are theirs."),
        changed: startAgain("Work out again what is promised and what is left."),
        takenBack: startAgain("A cancelled order frees its money, so work out again what is left."),
      },
      {
        record: Budget, fields: ["lines[].project", "lines[].period", "lines[].amount"],
        missing: {
          nobodyLooked: goOn("Go by the amount approved for the whole project, without a split by month."),
          beingMade: goOn("Go by the amount approved for the whole project until the budget is agreed."),
          lookedAndNone: goOn("The budget has no line for this project, so go by the approved amount."),
          doesNotApply: goOn("The budget covers other months, so go by the approved amount."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the project's own lines."),
        },
        notGoodEnough: goOn("Where the monthly lines do not add up to the approved amount, use the approved amount and show the difference."),
        changed: startAgain("Compare the coming months with the new lines. Past months keep the ones they had."),
        takenBack: goOn("Go by the approved amount until a budget stands again."),
      },
    ],
    worksOut: [
      { what: "What the project has cost so far", from: ["journal-entry.lines[].project", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "What is left after spending and open orders", from: ["project.budget.value", "journal-entry.lines[].debit.value", "purchase-order.total", "the manager's answer on which orders belong to the project"] },
      { what: "Whether the project is late or over by enough to need an answer", from: ["project.milestones[].due", "project.milestones[].met", "budget.lines[].amount", "the size of overrun the investment policy allows"] },
    ],
    waitsFor: ["variance-explanation"],
  },
  {
    activity: E9_4_2_5,
    writes: [
      {
        record: DecisionRecord,
        beyondTheDesign: "The design only works out the return. The approval said what was expected, so it should also say what happened.",
        asserts: "The money put into this finished project did, partly did or did not bring back what was expected; only the results are added to the earlier approval.",
        fields: [
          { field: "outcomes[].actual", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "metric-reading.value"], by: "worked out by code" },
          { field: "outcomes[].result", from: ["decision-record.outcomes[].projected", "journal-entry.lines[].credit.value", "metric-reading.value"], by: "worked out by code" },
          { field: "outcomes[].recorded_at", from: ["the day the result is worked out"], by: "worked out by code" },
          { field: "outcomes[].evidence", from: ["journal-entry.id", "metric-reading.id"], by: "copied" },
        ],
      },
      { ...asksFor(
        "postmortem",
        "The business asks for a review of why a project missed what it promised, so the next one can do better.",
        { from: ["project.name", "decision-record.outcomes[].projected", "how far the result fell short"], by: "worked out by code" },
        ["project.id", "decision-record.id"],
      ), beyondTheDesign: "The design only works out the return. A project that fell short should teach the next one." },
    ],
    reads: [
      {
        record: Project, fields: ["id", "name", "status", "decision", "budget.value", "ends", "milestones[].due", "milestones[].met", "benefits[].what", "benefits[].metric", "benefits[].target"],
        missing: {
          nobodyLooked: stop("There is no finished project on record to measure."),
          beingMade: wait(30, "ask a person", "The work is done but the project is not closed. After a month ask its sponsor to close it."),
          lookedAndNone: stop("No large project has finished, so there is nothing to measure."),
          doesNotApply: goOn("Leave out projects that were cancelled. Their cost shows in the spending report."),
          mayNotBeSeen: askMaker(5, "stop", "Ask the sponsor for what was promised and the date it finished."),
        },
        notGoodEnough: goOn("Where no benefit was written down, measure the money alone and say so."),
        changed: startAgain("Measure again if the finish or the benefits were corrected. A target changed after the finish is not used."),
        takenBack: goOn("If the project was opened again, keep the result with its date and measure again when it finishes."),
      },
      {
        record: DecisionRecord, fields: ["id", "answer", "status", "decided_at", "outcomes[].id", "outcomes[].projected", "outcomes[].by", "outcomes[].measure"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask who approved the money and what they expected from it."),
          beingMade: useInstead("a person", "The project finished before it was approved. Tell the founder, who settles the approval first."),
          lookedAndNone: useInstead("a person", "Nobody recorded an approval. Show the result in the report, and ask the founder whether to record one now."),
          doesNotApply: goOn("The project was too small to need its own approval, so the result shows in the report alone."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the expected results alone. The reasons are not needed."),
        },
        notGoodEnough: goOn("Where the approval did not say what was expected, take it from the forecast made for the project."),
        changed: goOn("The results this activity adds do not start it again. If a person reworded the approval, the first expectation still counts."),
        takenBack: stop("The approval was withdrawn, so add nothing to it. Show the result in the report."),
      },
      {
        record: JournalEntry, fields: ["id", "status", "period", "lines[].project", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "Without booked costs and income there is no return to measure."),
          beingMade: wait(10, "go on without it", "After ten days measure up to the last closed month, and say which month that is."),
          lookedAndNone: goOn("The project has earned nothing so far. Record that, and look again at the next date set."),
          doesNotApply: goOn("The project was never meant to earn money, so measure its other benefits."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the project's total cost and total income. Pay inside them can stay hidden."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask which income came from the project where entries do not say, and record the result as pending meanwhile."),
        changed: startAgain("Measure again, and record a new result with its date. The earlier one is kept as history."),
        takenBack: startAgain("Measure again without the reversed entry, and say why the result moved."),
      },
      {
        record: Forecast, fields: ["id", "project", "status", "lines[].period", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Compare with what the approval expected."),
          beingMade: goOn("A forecast written after the finish is no test, so use what the approval expected."),
          lookedAndNone: goOn("No forecast was made for the project, so use what the approval expected."),
          doesNotApply: goOn("The project was not meant to earn money, so there is no income to compare."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the yearly income that was expected."),
        },
        notGoodEnough: goOn("Compare the totals where the forecast is not split by year."),
        changed: goOn("Use the forecast that stood when the money was approved, and not a later one."),
        takenBack: goOn("The approval still says what was expected, so use that."),
      },
      {
        record: MetricReading, fields: ["id", "metric", "as_of", "value", "unit", "count", "scenario"],
        missing: {
          nobodyLooked: askMaker(10, "go on without it", "Ask for a reading of each promised benefit, and leave that result pending until it comes."),
          beingMade: wait(10, "go on without it", "Record the money result now and the other benefits when they are read."),
          lookedAndNone: goOn("Nobody can measure the benefit, so leave its result pending and say why."),
          doesNotApply: goOn("The project promised money only."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask whether the target was reached, without the figure."),
        },
        notGoodEnough: goOn("A reading taken before the finish or from too few cases settles nothing, so leave the result pending."),
        changed: startAgain("Compare the newer reading with the target, and record it as a new result with its date."),
        takenBack: startAgain("Set the result back to pending and measure again."),
      },
    ],
    worksOut: [
      { what: "What it cost in the end against its budget", from: ["journal-entry.lines[].project", "journal-entry.lines[].debit.value", "project.budget.value"] },
      { what: "How late or early it finished", from: ["project.ends", "project.milestones[].due", "project.milestones[].met"] },
      { what: "What it has earned since, against what was forecast", from: ["journal-entry.lines[].credit.value", "forecast.lines[].amount.value"] },
    ],
    waitsFor: [],
  },
];
