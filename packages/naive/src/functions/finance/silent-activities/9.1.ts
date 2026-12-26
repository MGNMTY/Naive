// Planning and management accounting (9.1): what the activities that write no record on main should write.
// Most of them only work figures out from the ledger, so most write nothing and say where the figure is seen.
import { BillOfMaterials } from "../../../records/types/bill-of-materials.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Goal } from "../../../records/types/goal.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MetricReading } from "../../../records/types/metric-reading.record.ts";
import { Metric } from "../../../records/types/metric.record.ts";
import { Opportunity } from "../../../records/types/opportunity.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { PayRun } from "../../../records/types/pay-run.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PriceList } from "../../../records/types/price-list.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { ProductionOrder } from "../../../records/types/production-order.record.ts";
import { Project } from "../../../records/types/project.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { ShiftSchedule } from "../../../records/types/shift-schedule.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Timesheet } from "../../../records/types/timesheet.record.ts";
import { ValidationPricing } from "../../../records/types/validation-pricing.record.ts";
import {
  E9_1_2_5, E9_1_3_2, E9_1_3_3, E9_1_3_4, E9_1_3_5, E9_1_3_6, E9_1_4_2,
  E9_1_5_1, E9_1_5_2, E9_1_5_3, E9_1_5_4, E9_1_5_5, E9_1_5_6,
} from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type SilentActivity } from "./shape.ts";

// The ledger answers the same way in every report that is only worked out from it.
const askForTheBooks = askMaker(5, "stop", "Ask for the period to be posted. A profit worked out from empty books would be wrong.");
const booksStillOpen = wait(5, "go on without it", "Give the period five days to close, then show the figures so far and mark them as not final.");
const nothingPosted = goOn("Nothing was earned or spent in the period, so show it as zero.");
const payInTotalOnly = goOn("Use the account totals in place of the pay entries, so nobody's pay can be read from the report.");
const newEntries = startAgain("Work the figures out again. A report already sent stays as it was, with the new version beside it.");
const entryReversed = startAgain("Leave the reversed entry out and work the figures out again. A report already sent stays, with a new version beside it.");
const accountRetired = goOn("Keep the account. It takes no new entries, and what was posted to it still counts.");

export const planningAndManagementAccountingActivities: readonly SilentActivity[] = [
  {
    activity: E9_1_2_5,
    writes: [],
    because: "It works out how far actual money is from the plan, and the founder sees it in the budget report. Why a line is off waits for the variance explanation.",
    reads: [
      {
        record: Budget,
        fields: ["id", "currency", "lines[].category", "lines[].period", "lines[].kind", "lines[].amount", "lines[].account", "lines[].owner", "lines[].note"],
        missing: {
          nobodyLooked: stop("With no budget there is nothing to compare with, so say that a budget is needed first."),
          beingMade: wait(10, "go on without it", "Wait for the budget to be agreed, then compare with the forecast alone and say so."),
          lookedAndNone: useInstead(Forecast, "The business chose to run without a budget, so compare what happened with its forecast."),
          doesNotApply: goOn("The period falls outside the budget, so compare it with the forecast alone."),
          mayNotBeSeen: askMaker(3, "stop", "Ask the budget's owner for totals by category, without the pay lines."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which account each unmatched line belongs to. Compare the lines that match and list the others."),
        changed: startAgain("Compare again with the new budget, and say that the plan moved and not only the result."),
        takenBack: stop("With the budget withdrawn there is nothing to compare with, so say that a new one is needed first."),
      },
      {
        record: JournalEntry,
        fields: ["status", "period", "explanation", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].memo"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the month to be posted. Empty books would look like a large saving."),
          beingMade: wait(5, "go on without it", "Give the month five days to close, then compare what is posted and mark it as not final."),
          lookedAndNone: goOn("Nothing was earned or spent on the line, so the whole budgeted amount is the difference."),
          doesNotApply: goOn("The line is planned for a later month, so leave it out of this comparison."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Compare what is coded to an account, and show what is posted to a blank account as its own line."),
        changed: startAgain("Compare again. A report already sent stays, with the new figure beside it."),
        takenBack: startAgain("Compare again without the reversed entry."),
      },
      {
        record: Policy, fields: ["status", "topic", "limits[].name", "limits[].amount.value", "limits[].text"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask how large a difference matters. Until there is an answer, show every difference."),
          beingMade: wait(5, "go on without it", "The limit is being agreed, so show every difference."),
          lookedAndNone: goOn("The business set no limit, so list the differences by size and leave the choice of which to act on to a person."),
          doesNotApply: goOn("The limit does not cover this line, so show the difference and propose nothing."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the limit alone. Without it, show every difference."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for one amount or one share per line, and show every difference meanwhile."),
        changed: startAgain("Mark the differences again under the new limit. Plans already accepted carry on."),
        takenBack: goOn("Show every difference until there is a limit again."),
      },
      {
        record: Forecast, fields: ["status", "budget", "scenario", "lines[].period", "lines[].account", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Compare with the budget alone, and say that nobody has looked at where the year will end."),
          beingMade: goOn("Compare with the budget now, and add the forecast when it is ready."),
          lookedAndNone: goOn("The business keeps no forecast, so the budget is the only plan to compare with."),
          doesNotApply: goOn("The forecast covers other months, so leave that column out."),
          mayNotBeSeen: goOn("Compare with the budget alone, and say that the forecast was not open to this report."),
        },
        notGoodEnough: goOn("Use the lines that match an account and say which do not."),
        changed: startAgain("Work out the expected year end again from the new forecast."),
        takenBack: startAgain("Use the forecast that replaced it. With none, compare with the budget alone and leave out where the year will end."),
      },
    ],
    worksOut: [
      { what: "The difference on each line of a month that is over, in money and as a share of plan, marked good or bad", from: ["budget.lines[].amount", "budget.lines[].kind", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "Which differences are over the limit", from: ["policy.limits[].amount.value", "policy.limits[].text", "budget.lines[].amount"] },
      { what: "Where the year is expected to end on each account, from what is posted and what is forecast for the months still to come", from: ["forecast.lines[].amount.value", "forecast.lines[].period", "budget.lines[].kind", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
    ],
    waitsFor: ["variance-explanation"],
  },
  {
    activity: E9_1_3_2,
    writes: [],
    because: "It works out what each unit earned from entries already in the ledger, and a person sees it in the profit statement for each unit.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].org_unit"],
        missing: {
          nobodyLooked: askForTheBooks, beingMade: booksStillOpen, lookedAndNone: nothingPosted,
          doesNotApply: goOn("The unit did not exist in the period, so leave it out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Show amounts that name no unit on their own line, so the units still add up to the whole business."),
        changed: newEntries, takenBack: entryReversed,
      },
      {
        record: OrgUnit, fields: ["id", "name", "unit_of", "head.role", "status"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask which parts of the business are meant to earn a profit."),
          beingMade: goOn("Use the units that are already active, and add the new one when it is set up."),
          lookedAndNone: goOn("The business runs as one unit, so its own profit is the whole statement."),
          doesNotApply: goOn("The unit is there to spend and not to earn, so show its cost and no profit."),
          mayNotBeSeen: goOn("Show the units the reader may see, and put the others in one line."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask who leads the unit and whether it answers for profit. Show it as a cost until then."),
        changed: startAgain("Work out this period with the new units, and say that earlier periods used the old ones. The head office is the unit the others sit under. With none, every unit stands alone and no cost is shared."),
        takenBack: goOn("The unit was closed. Keep its results up to that day and add none after."),
      },
      {
        record: LedgerAccount, fields: ["id", "status", "account_type", "taxonomy_element", "cost_driver"],
        missing: {
          nobodyLooked: stop("Without the list of accounts, a sale cannot be told from a cost."),
          beingMade: wait(5, "go on without it", "Wait for the new account, then show its amounts as not yet sorted."),
          lookedAndNone: stop("A business with no accounts has no books to read a profit from."),
          doesNotApply: goOn("The account is not income or expense, so it plays no part in profit."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for each account's type alone."),
        },
        notGoodEnough: goOn("A shared cost with no basis for sharing stays at head office, and the statement says so."),
        changed: startAgain("Share the cost out again on the new basis, and say that the basis changed."),
        takenBack: accountRetired,
      },
      {
        record: MetricReading, fields: ["metric", "entity", "value", "as_of", "scenario"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for the count. Without it, show each unit's profit before head office costs."),
          beingMade: wait(5, "go on without it", "Wait for the count, then show profit before head office costs."),
          lookedAndNone: goOn("The unit used none of the shared service, so it carries none of its cost."),
          doesNotApply: goOn("There are no shared costs to split."),
          mayNotBeSeen: goOn("Show each unit's profit before head office costs, and say why."),
        },
        notGoodEnough: goOn("Leave the shared cost at head office when the count misses a unit, because a part count would charge the others too much."),
        changed: startAgain("Share the costs out again with the new count."),
        takenBack: askMaker(5, "go on without it", "Ask for a new count. Without it, show each unit's profit before head office costs."),
      },
    ],
    worksOut: [
      { what: "Sales, direct costs and profit of each unit, in money and as a share of its sales", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "journal-entry.lines[].org_unit", "ledger-account.account_type"] },
      { what: "The head office cost each unit carries", from: ["org-unit.unit_of", "ledger-account.cost_driver", "metric-reading.metric", "metric-reading.entity", "metric-reading.value", "journal-entry.lines[].debit.value"] },
      { what: "How the units add up to the profit of the whole business", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_3_3,
    writes: [],
    because: "It adds up costs already in the ledger, and a person sees the total in the cost of sales schedule.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "entry_date", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].product"],
        missing: {
          nobodyLooked: askForTheBooks, beingMade: booksStillOpen, lookedAndNone: nothingPosted,
          doesNotApply: goOn("The product was not sold in the period, so leave it out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Keep costs that name no product in the total, and show them on a line of their own."),
        changed: newEntries, takenBack: entryReversed,
      },
      {
        record: LedgerAccount, fields: ["id", "status", "account_type", "taxonomy_element"],
        missing: {
          nobodyLooked: stop("Nothing says which costs belong to what was sold, so any total would be a guess."),
          beingMade: wait(5, "go on without it", "Wait for the new account, then list its amounts as not yet sorted."),
          lookedAndNone: useInstead("a person", "No account is marked as cost of sales, so ask which costs come with each sale."),
          doesNotApply: goOn("The account holds a running cost, so leave it out of this schedule."),
          mayNotBeSeen: askMaker(3, "stop", "Ask only which accounts count as cost of sales."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which reporting line the account belongs to, and show it apart until then."),
        changed: startAgain("Sort the costs again, and show the period before on the same footing."),
        takenBack: accountRetired,
      },
      {
        record: Invoice, fields: ["direction", "status", "issue_date", "lines[].account", "lines[].line_amount.value"],
        missing: {
          nobodyLooked: goOn("Take the materials from the ledger, and say that the bills were not checked against it."),
          beingMade: goOn("Use the ledger's figure now, and note that late bills may still arrive."),
          lookedAndNone: goOn("No materials were bought, so what was sold came out of stock."),
          doesNotApply: goOn("The business sells a service with no materials, so leave the line out."),
          mayNotBeSeen: goOn("Use the total on the materials accounts instead of the single bills."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the account on an uncoded bill, and list it as left out until then."),
        changed: startAgain("Add the materials bought up again."),
        takenBack: startAgain("Leave the cancelled bill out and add the materials up again."),
      },
    ],
    worksOut: [
      { what: "Stock at the start and at the end of the period", from: ["journal-entry.entry_date", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "Materials bought, and the pay and overhead that went into what was sold", from: ["invoice.lines[].account", "invoice.lines[].line_amount.value", "journal-entry.lines[].debit.value", "ledger-account.taxonomy_element"] },
      { what: "Total cost of sales, for the business and for each product, and what is left of sales after it", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "journal-entry.lines[].product"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_3_4,
    writes: [],
    because: "It works out the cost of one unit from materials, time and overhead held elsewhere, and a person sees it on the product cost sheet.",
    reads: [
      {
        record: BillOfMaterials,
        fields: ["product", "status", "revision", "effective_from", "makes", "lines[].item", "lines[].quantity", "lines[].scrap_rate", "assembly_minutes"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask what goes into one unit. Without that there is no cost to work out."),
          beingMade: wait(10, "go on without it", "Wait for approval, then cost the draft and mark the sheet as a draft."),
          lookedAndNone: useInstead("a person", "The product has no list of parts, so ask what it takes to make one."),
          doesNotApply: useInstead(Timesheet, "It is a service, so its cost starts from the hours spent delivering it."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the material cost and the minutes of one unit, without the recipe."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask for the missing quantity or minutes. A sheet that leaves one out shows a cost that is too low."),
        changed: startAgain("Cost the new revision on a new sheet, and keep the old sheet for units made before it."),
        takenBack: askMaker(5, "stop", "Mark the sheet as no longer in use, and cost the revision that replaced it. With none, ask what goes into one unit now."),
      },
      {
        record: PurchaseOrder, fields: ["ordered_on", "currency", "status", "lines[].item", "lines[].quantity", "lines[].unit_price"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask the buyer for the latest price of each material. A sheet without it shows a cost that is too low."),
          beingMade: goOn("Use the price of the last order, and give its date."),
          lookedAndNone: useInstead("a person", "The material has never been bought, so ask for a quoted price and mark it as a quote."),
          doesNotApply: goOn("The material costs nothing, so show it at zero."),
          mayNotBeSeen: askMaker(3, "stop", "Ask the buyer for the latest price of each material alone."),
        },
        notGoodEnough: askMaker(3, "stop", "Ask which material the order line is for, because a wrong match gives a wrong cost."),
        changed: startAgain("Cost the unit again at the new price."),
        takenBack: askMaker(3, "stop", "Go back to the price on the last order that stands. With none, ask the buyer for the latest price."),
      },
      {
        record: PayRun, fields: ["status", "period_end", "lines[].hours", "lines[].gross.value", "lines[].items[].kind", "lines[].items[].amount.value"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask what an hour of this work costs, and mark it as an estimate."),
          beingMade: goOn("Use the hourly cost from the last finished payroll, and give its date."),
          lookedAndNone: useInstead("a person", "Nobody is on the payroll yet, so ask what an hour of the owner's time should count for."),
          doesNotApply: goOn("Someone outside makes it, so the work is already in the price paid."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask payroll for one average hourly cost. Without it, show the cost before labour and say so."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the hours behind the pay. Show the cost before labour until they come."),
        changed: startAgain("Work out the hourly cost again."),
        takenBack: startAgain("Use the payroll that corrected it. With none, show the cost before labour and say so."),
      },
      {
        record: LedgerAccount, fields: ["id", "status", "account_type", "cost_driver"],
        missing: {
          nobodyLooked: goOn("Show the cost before overhead, and say that no basis for sharing it is set."),
          beingMade: goOn("Show the cost before overhead until the basis is agreed."),
          lookedAndNone: goOn("The business has no overhead to share, so materials and time are the full cost."),
          doesNotApply: goOn("The account has nothing to do with making products, so leave it out."),
          mayNotBeSeen: goOn("Show the cost before overhead, and say why."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask what drives the cost, and leave that account out of the overhead until then."),
        changed: startAgain("Share the overhead out again on the new basis. An account that is no longer a cost adds nothing."),
        takenBack: accountRetired,
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: goOn("Show the cost before overhead, and say that no overhead is posted."),
          beingMade: goOn("Use the last closed period's overhead, and give its date."),
          lookedAndNone: goOn("No overhead was spent, so the share is zero."),
          doesNotApply: goOn("The product carries no shared cost, so leave the line out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Leave uncoded costs out of the overhead and say how much was left out."),
        changed: startAgain("Work the overhead share out again."),
        takenBack: startAgain("Leave the reversed entry out and work the overhead share out again."),
      },
      {
        record: MetricReading, fields: ["metric", "entity", "value", "as_of", "scenario"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for the count the overhead is shared by. Without it, show the cost before overhead."),
          beingMade: goOn("Use the last count, and give its date."),
          lookedAndNone: goOn("The product used none of what drives the cost, so it carries no share."),
          doesNotApply: goOn("There is no overhead to share, so no count is needed."),
          mayNotBeSeen: goOn("Show the cost before overhead, and say why."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for a count that covers every product, and show the cost before overhead until then."),
        changed: startAgain("Share the overhead out again with the new count."),
        takenBack: askMaker(5, "go on without it", "Use the last count that stands. With none, ask for a new one, and show the cost before overhead until it comes."),
      },
      {
        record: PriceList, fields: ["status", "valid_from", "lines[].product", "lines[].price.value", "lines[].price.currency"],
        missing: {
          nobodyLooked: goOn("Give the cost without the profit, and say that no price is set."),
          beingMade: goOn("Give the cost now, because whoever sets the price needs it first."),
          lookedAndNone: goOn("The product has no price, so give the cost alone."),
          doesNotApply: goOn("The product is not sold on its own, so there is no profit to show."),
          mayNotBeSeen: goOn("Give the cost alone."),
        },
        notGoodEnough: goOn("Give the cost alone, and say what is unclear about the price."),
        changed: startAgain("Work out the profit on one unit again. The cost stays as it was."),
        takenBack: startAgain("Use the price list that replaced it, or give the cost alone."),
      },
    ],
    worksOut: [
      { what: "The materials in one unit, waste included, at the latest price", from: ["bill-of-materials.lines[].quantity", "bill-of-materials.lines[].scrap_rate", "bill-of-materials.makes", "purchase-order.lines[].unit_price"] },
      { what: "The cost of the work in one unit, employer taxes included", from: ["bill-of-materials.assembly_minutes", "pay-run.lines[].gross.value", "pay-run.lines[].items[].amount.value", "pay-run.lines[].hours"] },
      { what: "The share of overhead in one unit, by the minutes of work it takes", from: ["bill-of-materials.assembly_minutes", "ledger-account.cost_driver", "journal-entry.lines[].debit.value", "metric-reading.metric", "metric-reading.value"] },
      { what: "The profit on one unit", from: ["price-list.lines[].price.value", "the materials, work and overhead worked out above"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_3_5,
    writes: [],
    because: "It works out how far each cost is from what was expected, and the founder sees it in the cost report. Why it is off waits for the variance explanation.",
    reads: [
      {
        record: BillOfMaterials, fields: ["id", "status", "product", "revision", "makes", "unit_cost.value", "assembly_minutes", "lines[].item", "lines[].quantity"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the planned cost. Without a plan there is no difference to find."),
          beingMade: useInstead("a person", "The new plan is not approved, so ask whether to compare with the revision before it."),
          lookedAndNone: useInstead(Budget, "No plan for one unit was made, so compare the total with the budgeted cost."),
          doesNotApply: useInstead(Budget, "It is a service with no parts, so compare its cost with the budget."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the planned cost and minutes of one unit, without the recipe."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask for the planned cost or minutes that are missing, because the difference would be wrong without them."),
        changed: startAgain("Compare each batch with the plan it names. A plan corrected in place counts for every batch that names it."),
        takenBack: goOn("Compare with the plan each batch was really built to, also when that plan has been retired since."),
      },
      {
        record: ProductionOrder, fields: ["product", "bill_of_materials", "produced", "scrapped", "run_by", "note", "status", "finished_at"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask how many good units were made, because the cost of one cannot be found without it."),
          beingMade: goOn("Compare the batches that are finished, and leave the running one for next time."),
          lookedAndNone: goOn("Nothing was made in the period, so there is no difference per unit to report."),
          doesNotApply: goOn("The business makes nothing itself, so compare the price paid with the price planned."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the count of good and spoiled units alone."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask for the count. Report the batches that have one and list those that do not."),
        changed: startAgain("Work the differences out again with the corrected count."),
        takenBack: startAgain("Leave the cancelled batch out and work the difference out again."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "explanation", "lines[].account", "lines[].debit.value", "lines[].product"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for production costs to be posted. Empty books would look like a saving."),
          beingMade: wait(5, "go on without it", "Give the period five days to close, then show the difference so far."),
          lookedAndNone: askMaker(3, "stop", "Units were made and no cost was posted, which cannot be right, so ask."),
          doesNotApply: goOn("The cost has nothing to do with making products, so leave it out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: askMaker(5, "stop", "Ask which product each cost was for, because a cost that names none cannot be set against a unit."),
        changed: startAgain("Work the differences out again. A report already sent stays, with the new figure beside it."),
        takenBack: startAgain("Leave the reversed entry out and work the difference out again. Show nothing for a period with no cost left, because units cannot have cost nothing."),
      },
      {
        record: Invoice, fields: ["direction", "status", "issue_date", "lines[].description", "lines[].quantity", "lines[].unit_price.value"],
        missing: {
          nobodyLooked: goOn("Give the total difference, and say that no supplier bill shows the price part."),
          beingMade: useInstead(PurchaseOrder, "The bill has not come yet, so use the price agreed on the order."),
          lookedAndNone: goOn("No materials were bought, so none of the difference comes from price."),
          doesNotApply: goOn("The product uses no bought materials, so leave the price part out."),
          mayNotBeSeen: goOn("Give the total difference without splitting out the price part."),
        },
        notGoodEnough: goOn("Give the total difference, and say that the price part could not be split out."),
        changed: startAgain("Work out the price part again."),
        takenBack: startAgain("Leave the cancelled bill out and work out the price part again. With no other bill, give the total difference alone."),
      },
      {
        record: Policy, fields: ["status", "owner", "topic", "limits[].name", "limits[].amount.value", "limits[].text"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask how large a difference matters. Show them all until then."),
          beingMade: wait(5, "go on without it", "The limit is being agreed, so show every difference."),
          lookedAndNone: goOn("The business set no limit, so list the differences by size and let a person pick which to act on."),
          doesNotApply: goOn("The limit does not cover this product, so show the difference and propose nothing."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the limit alone. Without it, show every difference."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for one clear amount or share, and show every difference meanwhile."),
        changed: startAgain("Mark the differences again under the new limit. Plans already accepted carry on."),
        takenBack: goOn("Show every difference until there is a limit again."),
      },
    ],
    worksOut: [
      { what: "The planned and the actual cost of one unit", from: ["bill-of-materials.unit_cost.value", "journal-entry.lines[].product", "journal-entry.lines[].debit.value", "production-order.bill_of_materials", "production-order.produced"] },
      { what: "The part of the difference on one unit that comes from prices, for a product made of one material", from: ["bill-of-materials.lines[].quantity", "bill-of-materials.makes", "production-order.produced", "invoice.lines[].unit_price.value", "invoice.lines[].quantity", "bill-of-materials.unit_cost.value"] },
      { what: "Which products are off by more than the limit on one unit", from: ["policy.limits[].amount.value", "the difference worked out above"] },
      { what: "How the difference has moved over recent periods", from: ["journal-entry.period", "journal-entry.lines[].debit.value", "production-order.produced"] },
    ],
    waitsFor: ["variance-explanation"],
  },
  {
    activity: E9_1_3_6,
    writes: [],
    because: "It gathers profit figures that follow from the ledger and the bills, and a person sees them in the profitability report.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].product", "lines[].org_unit"],
        missing: {
          nobodyLooked: askForTheBooks, beingMade: booksStillOpen, lookedAndNone: nothingPosted,
          doesNotApply: goOn("The product or unit was not active in the period, so leave it out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Show what names no product or unit on its own line, so the parts still add up to the whole."),
        changed: newEntries, takenBack: entryReversed,
      },
      {
        record: Invoice, fields: ["direction", "status", "issue_date", "lines[].product", "lines[].line_amount.value"],
        missing: {
          nobodyLooked: goOn("Take the sales of each product from the ledger, and leave out the change where the ledger holds no earlier period."),
          beingMade: goOn("Report the bills already sent, and say that some are still being written."),
          lookedAndNone: goOn("Nothing was billed in the period, so sales are zero."),
          doesNotApply: goOn("The business sells without bills, so take its sales from the ledger."),
          mayNotBeSeen: goOn("Use the sales totals in the ledger, without customers' bills."),
        },
        notGoodEnough: goOn("Put bill lines that name no product under other sales."),
        changed: startAgain("Add sales up again."),
        takenBack: startAgain("Leave the cancelled bill out. A report already sent stays, with a new version beside it."),
      },
      {
        record: FinancialStatement, fields: ["kind", "status", "period_end", "figures[].line", "figures[].amount.value", "figures[].prior_amount.value", "figures[].explanation"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for the profit or loss statement. Without it, report from the ledger and say the total was not checked."),
          beingMade: wait(5, "go on without it", "Wait for the statement, then report from the ledger and mark it as not final."),
          lookedAndNone: goOn("No statement was drawn up for the period, so report from the ledger alone."),
          doesNotApply: goOn("The report covers one product, so no statement of the whole business is needed."),
          mayNotBeSeen: goOn("Report the products and units, and leave out the whole business."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask why a figure moved where the statement does not say, and print that the reason is not known yet."),
        changed: startAgain("Check the total against the new statement and send a new version."),
        takenBack: startAgain("Check against the statement that replaced it. With none, report from the ledger and say the total was not checked."),
      },
      {
        record: LedgerAccount, fields: ["id", "status", "account_type", "taxonomy_element", "cost_driver"],
        missing: {
          nobodyLooked: stop("Without the list of accounts, a sale cannot be told from a cost."),
          beingMade: goOn("Show the new account's amounts as not yet sorted."),
          lookedAndNone: stop("A business with no accounts has no books to report from."),
          doesNotApply: goOn("The account plays no part in profit, so leave it out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for each account's type alone."),
        },
        notGoodEnough: goOn("Share a cost by sales where that is its basis. Leave any other unsplit, and show it below the products and units."),
        changed: startAgain("Sort and share the costs again, and say what changed."),
        takenBack: accountRetired,
      },
    ],
    worksOut: [
      { what: "Sales of each product, and the change from the period before", from: ["invoice.lines[].product", "invoice.lines[].line_amount.value", "invoice.issue_date"] },
      { what: "Profit on each product and in each unit after shared costs split by sales, in money and as a share of sales", from: ["ledger-account.cost_driver", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "journal-entry.lines[].product", "journal-entry.lines[].org_unit"] },
      { what: "Whether the parts add up to the profit of the whole business", from: ["financial-statement.figures[].amount.value", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_4_2,
    writes: [],
    because: "It works out the measures that drive cost from records others wrote, and the founder sees them in the cost driver report.",
    reads: [
      {
        record: LedgerAccount, fields: ["id", "status", "name", "cost_driver", "cost_behaviour"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask what makes each cost go up or down. Without that there is nothing to count."),
          beingMade: goOn("Measure the drivers already named, and add the rest when they are."),
          lookedAndNone: goOn("The business measures no cost by its driver, so there is nothing to count this period."),
          doesNotApply: goOn("The cost stays the same whatever happens, so it has no driver to count."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the driver's name alone, and leave the account out until it comes."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for a driver that can be counted, and leave that account out until then."),
        changed: startAgain("Count the new driver from the day it took effect. Earlier counts stay as they are."),
        takenBack: accountRetired,
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: goOn("Show the count, and say that the cost of one cannot be given until the books are posted."),
          beingMade: goOn("Show the count now, and work out the cost of one when the period closes."),
          lookedAndNone: goOn("Nothing was spent, so each one cost nothing."),
          doesNotApply: goOn("The account holds no cost this period, so give the count alone."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Show the count, and hold back the cost of one until the entries are coded."),
        changed: startAgain("Work out the cost of one again. The count itself does not change."),
        takenBack: startAgain("Work out the cost of one again without the reversed entry. The count itself does not change."),
      },
      {
        record: MetricReading, fields: ["metric", "value", "period_start", "as_of", "scenario"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask how many times each driver happened. Without a count, show the cost of each account alone."),
          beingMade: wait(5, "go on without it", "Wait for the count, then show the cost of each account alone."),
          lookedAndNone: goOn("The driver did not happen in the period, so show its cost and no cost for one."),
          doesNotApply: goOn("The cost does not follow anything that is counted, so give its total alone."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the total count alone, or show the cost of each account."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask what days the count covers, because it has to match the period of the costs."),
        changed: startAgain("Work out the cost of one again with the new count."),
        takenBack: askMaker(5, "go on without it", "Ask for a new count, and show the cost of each account alone until it comes."),
      },
    ],
    worksOut: [
      { what: "The cost gathered on each account in the period", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "ledger-account.id"] },
      { what: "What one unit of its driver costs on each account", from: ["journal-entry.lines[].debit.value", "ledger-account.cost_driver", "metric-reading.metric", "metric-reading.value"] },
    ],
    waitsFor: ["cost-driver"],
  },
  {
    activity: E9_1_5_1,
    writes: [],
    because: "It works out what each customer and product leaves after its costs, a person sees it in the profitability analysis, and the choice to keep, reprice or drop one is made when the mix is settled.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].customer", "lines[].product"],
        missing: {
          nobodyLooked: askForTheBooks, beingMade: booksStillOpen, lookedAndNone: nothingPosted,
          doesNotApply: goOn("The customer or product was not active in the period, so leave it out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Show costs that name no customer or product on their own line, and say how large they are, since they can turn a profit into a loss."),
        changed: newEntries, takenBack: entryReversed,
      },
      {
        record: Invoice, fields: ["direction", "status", "issue_date", "customer", "lines[].product", "lines[].line_amount.value"],
        missing: {
          nobodyLooked: goOn("Take sales from the ledger, and leave out which customer bought which product."),
          beingMade: goOn("Use the bills already sent, and say that some are still being written."),
          lookedAndNone: goOn("The customer bought nothing in the period, so show only what serving them cost."),
          doesNotApply: goOn("Sales are made without bills, so judge products and leave customers out."),
          mayNotBeSeen: goOn("Judge products, and show customers as one group."),
        },
        notGoodEnough: goOn("Put bill lines that name no product under other sales."),
        changed: startAgain("Work out the customer's and the product's profit again."),
        takenBack: startAgain("Leave the cancelled bill out and work the profit out again."),
      },
      {
        record: LedgerAccount, fields: ["id", "status", "account_type", "cost_behaviour", "cost_driver"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask which costs move with sales. Until then show profit after direct costs only."),
          beingMade: goOn("Show profit after direct costs, and add the shared costs when they are sorted."),
          lookedAndNone: goOn("There are no shared costs, so direct costs tell the whole story."),
          doesNotApply: goOn("The account is not a cost of any customer or product, so leave it out."),
          mayNotBeSeen: goOn("Show profit after direct costs only."),
        },
        notGoodEnough: goOn("Treat a cost that is not sorted as fixed, and say so."),
        changed: startAgain("Split the costs again, and say whether a loss comes from the split."),
        takenBack: accountRetired,
      },
      {
        record: Timesheet, fields: ["status", "period_start", "period_end", "entries[].hours", "entries[].customer", "entries[].billable"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for the hours spent on each customer. Without them, say that the cost of serving them is not counted."),
          beingMade: wait(3, "go on without it", "Wait for approval, then use the approved hours and say what is missing."),
          lookedAndNone: goOn("No hours were spent on the customer, so serving them cost no time."),
          doesNotApply: goOn("The business sells goods and keeps no hours by customer, so leave the time out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for total hours per customer, without names."),
        },
        notGoodEnough: goOn("Show hours that name no customer as shared time."),
        changed: startAgain("Work out the cost of serving the customer again."),
        takenBack: startAgain("Leave the rejected hours out and work it out again."),
      },
    ],
    worksOut: [
      { what: "Sales to each customer, split by product", from: ["invoice.customer", "invoice.lines[].product", "invoice.lines[].line_amount.value"] },
      { what: "What each customer and each product leaves after its direct costs", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "journal-entry.lines[].customer", "journal-entry.lines[].product"] },
      { what: "The time spent on each customer, billed or not", from: ["timesheet.entries[].hours", "timesheet.entries[].customer"] },
      { what: "The fixed cost each one carries by its share of sales, and whether a loss is real or comes from the split", from: ["ledger-account.cost_behaviour", "ledger-account.cost_driver", "journal-entry.lines[].debit.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_5_2,
    writes: [],
    because: "It works out the case for each new product, and the founder sees it beside the choice of which products to make, which Products owns.",
    reads: [
      {
        record: ValidationPricing, fields: ["product", "points[].name", "points[].amount", "points[].cost", "points[].currency", "evidence"],
        missing: {
          nobodyLooked: askMaker(10, "stop", "Ask for a price and what shows a buyer will pay it. There is no money case without a price."),
          beingMade: wait(10, "go on without it", "Wait for the price test, then use the price so far and call it untested."),
          lookedAndNone: goOn("Buyers were asked and would not pay, and that is a reason against the product."),
          doesNotApply: goOn("The product will be free, so weigh what it costs against what it does for the rest of the business."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the price and the unit cost, without the buyers' names."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask for the cost of one unit, because the number that must sell cannot be found without it."),
        changed: startAgain("Work out the numbers again and mark that they moved since they were last seen."),
        takenBack: askMaker(10, "stop", "Show no case for the product, and ask for a new price."),
      },
      {
        record: Forecast, fields: ["kind", "scenario", "status", "assumptions", "lines[].period", "lines[].product", "lines[].quantity"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for expected sales. Without them, give only the number that must sell."),
          beingMade: wait(5, "go on without it", "Wait for the forecast, then give only the number that must sell."),
          lookedAndNone: goOn("Nobody can yet say how many will sell, so give the number that must sell and say that."),
          doesNotApply: goOn("The product is made for one buyer, so use that buyer's order."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the total expected to sell, or give only the number that must sell."),
        },
        notGoodEnough: goOn("Where a forecast states no assumption, use its lowest case and say why."),
        changed: startAgain("Compare expected sales with the number that must sell again."),
        takenBack: startAgain("Take out the reason that rested on the forecast, and keep the number that must sell."),
      },
      {
        record: Project, fields: ["name", "kind", "status", "budget.value", "budget.currency"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask what the launch will cost, and mark the answer as an estimate."),
          beingMade: wait(5, "ask a person", "The launch is being planned. Ask for a rough amount if the plan is late."),
          lookedAndNone: goOn("The launch needs no money of its own, so count only the cost of each unit."),
          doesNotApply: goOn("The product is a small change to one already on sale, so there is no launch cost."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the total budget alone."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the amount the plan leaves out."),
        changed: startAgain("Work out the number that must sell again."),
        takenBack: startAgain("Work the case out again without the money for the launch. With none spent, there is none to get back."),
      },
      {
        record: Goal, fields: ["statement", "status", "due", "measures[].statement", "measures[].target", "measures[].unit"],
        missing: {
          nobodyLooked: goOn("Show how many must sell to cover the costs, and say that no profit goal is set."),
          beingMade: goOn("Show how many must sell to cover the costs, and add the goal when it is agreed."),
          lookedAndNone: goOn("The business wants only to cover its costs here, so measure against that."),
          doesNotApply: goOn("No goal is about profit, so measure against covering the costs."),
          mayNotBeSeen: goOn("Measure against covering the costs alone."),
        },
        notGoodEnough: goOn("A goal with no figure cannot be measured against, so use covering the costs."),
        changed: startAgain("Measure against the new goal."),
        takenBack: startAgain("Measure against covering the costs until there is a new goal."),
      },
    ],
    worksOut: [
      { what: "How many must sell to cover the costs, and how many to reach the profit goal", from: ["project.budget.value", "validation-pricing.points[].amount", "validation-pricing.points[].cost", "goal.measures[].target"] },
      { what: "When the money spent on the launch is expected back", from: ["forecast.lines[].period", "forecast.lines[].quantity", "project.budget.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_5_3,
    writes: [],
    because: "It works out what a product costs over its whole life, and the founder sees it in the life cycle cost report.",
    reads: [
      {
        record: Product, fields: ["id", "name", "description", "status", "offering"],
        missing: {
          nobodyLooked: stop("There is no product to cost."),
          beingMade: wait(5, "go on without it", "Wait for the product to be described, then cost the idea as it stands and say so."),
          lookedAndNone: stop("The business has no product to cost."),
          doesNotApply: goOn("The thing costed is a process and not a product, so describe it in the assumptions."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the product's name and stage alone."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask what stage the product is at, and assume the earliest until then."),
        changed: startAgain("Work the estimate out again."),
        takenBack: stop("The product was retired, so make no new estimate and keep the old one for comparison."),
      },
      {
        record: BillOfMaterials, fields: ["product", "status", "unit_cost.value", "unit_cost.currency", "assembly_minutes"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask what one unit is likely to cost, and mark the line as an estimate."),
          beingMade: goOn("Use the draft's cost, and mark the line as an estimate."),
          lookedAndNone: useInstead("a person", "No list of parts exists yet, so ask for a likely cost and mark it as an estimate."),
          doesNotApply: goOn("The product has no materials, so its running cost is time and tools."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the cost of one unit alone."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the missing cost, and mark any answer given by hand as an estimate."),
        changed: startAgain("Work the estimate out again for the running stage at the new unit cost."),
        takenBack: useInstead("a person", "Use the list that replaced it. With none, ask what one unit is likely to cost."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines[].product", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: goOn("Make the estimate, and say that what has been spent so far is not known."),
          beingMade: goOn("Use what was posted up to the last closed month, and give its date."),
          lookedAndNone: goOn("Nothing has been spent on the product, so the whole cost is still ahead."),
          doesNotApply: goOn("The product is only an idea, so there is no spending to count."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Count only what names the product, and say that the true figure may be higher."),
        changed: startAgain("Work the estimate out again only when the past cost moved enough to change the total."),
        takenBack: startAgain("Leave the reversed entry out and work the estimate out again if the total moved."),
      },
      {
        record: Project, fields: ["name", "status", "starts", "ends", "budget.value", "cost_to_date.value", "milestones[].name", "milestones[].due"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask what developing and launching it will cost, and mark both as estimates."),
          beingMade: wait(5, "ask a person", "Wait for the plan, then ask for a rough cost and dates."),
          lookedAndNone: goOn("No project was needed, so development and launch cost nothing extra."),
          doesNotApply: goOn("The product is already on sale, so start from the running stage."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the total budget and the dates alone."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the missing amount or date."),
        changed: startAgain("Work the estimate out again with the new dates and budget."),
        takenBack: startAgain("Take the project's costs out, and ask whether the product still goes ahead."),
      },
      {
        record: Forecast, fields: ["kind", "scenario", "status", "lines[].product", "lines[].life_stage", "lines[].quantity", "lines[].amount.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask how many will be made over the product's life, and what ending it will cost. There is no whole life cost without them."),
          beingMade: wait(5, "stop", "Wait for the forecast, because the running stage cannot be worked out without it."),
          lookedAndNone: useInstead("a person", "Nobody can yet say how many will be made, so ask for a likely number and mark it as an estimate."),
          doesNotApply: goOn("The product is made once, so count one unit."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the total number and the cost of ending the product alone."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask for the number of units the forecast leaves out."),
        changed: startAgain("Work every case out again with the new numbers."),
        takenBack: askMaker(5, "stop", "Use the forecast that replaced it. With none, ask how many will be made."),
      },
    ],
    worksOut: [
      { what: "The cost of the whole life and of each stage", from: ["bill-of-materials.unit_cost.value", "project.budget.value", "forecast.lines[].quantity", "forecast.lines[].life_stage", "forecast.lines[].amount.value"] },
      { what: "What has already been spent, beside what is still ahead", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "journal-entry.lines[].product"] },
      { what: "How far the total moves in each other case of the forecast", from: ["forecast.scenario", "forecast.lines[].quantity", "bill-of-materials.unit_cost.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_5_4,
    writes: [
      asksFor("product", "Finance asks the owner of the products to make one before the others, because that would raise profit with the hours there are.", {
        from: ["product.name", "price-list.currency", "what each product earns for one hour, worked out below", "what the best option would change profit by, worked out below"], by: "worked out by code",
      }, ["product.id"]),
    ],
    reads: [
      {
        record: Product, fields: ["id", "name", "status", "offering", "offered_to"],
        missing: {
          nobodyLooked: stop("There is no list of products to choose between."),
          beingMade: goOn("Settle the mix of what is on sale now, and add the new product next time."),
          lookedAndNone: stop("The business sells nothing yet, so there is no mix to settle."),
          doesNotApply: goOn("The product is not for sale, so leave it out of the mix."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the names and stages of the products alone."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask whether the product is still sold, and leave it out until then."),
        changed: startAgain("Work the options out again, and bring the request up to date while it is still open. A change this activity asked for does not start it again."),
        takenBack: startAgain("Take the retired product out of the options, and withdraw any request about it."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].product", "lines[].customer"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the period to be posted, because the mix is chosen on what each product and customer earns."),
          beingMade: goOn("Use the last closed period, and give its date."),
          lookedAndNone: goOn("The product earned and cost nothing, so show it as unproven."),
          doesNotApply: goOn("The product is new and has no history, so rest it on its forecast alone."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: askMaker(5, "stop", "Ask which product each sale was of, because a wrong mix could drop a good product."),
        changed: startAgain("Work the options out again if the request is still open. If it was granted, show the new profit beside it."),
        takenBack: askMaker(5, "stop", "Work the options out again without the reversed entry. With nothing left in the period, ask for it to be posted. A request already granted stays."),
      },
      {
        record: Forecast, fields: ["status", "kind", "scenario", "period_end", "lines[].product", "lines[].quantity"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask for the most of each product that customers would buy."),
          beingMade: wait(5, "ask a person", "Wait for the forecast, then ask a person for the most each could sell."),
          lookedAndNone: goOn("Nobody can say what more would sell, so keep each product at today's sales at most."),
          doesNotApply: goOn("Sales are fixed by contracts, so use the amounts agreed."),
          mayNotBeSeen: goOn("Keep each product at today's sales at most, and say so."),
        },
        notGoodEnough: goOn("Where the forecast has run out, use its lowest case, so that the gain is not overstated."),
        changed: startAgain("Work the options out again while the request is still open."),
        takenBack: startAgain("Work the options out again with today's sales as the most. Where no option gains anything, ask for nothing."),
      },
      {
        record: BillOfMaterials, fields: ["product", "status", "assembly_minutes", "unit_cost.value", "lines[].item", "lines[].quantity"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask how much time and material one unit takes."),
          beingMade: goOn("Use the revision before it, and say so."),
          lookedAndNone: useInstead("a person", "The product has no list of parts, so ask how long one takes."),
          doesNotApply: useInstead(Timesheet, "It is a service, so take the hours it uses from the timesheets."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the minutes alone."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the minutes or the cost that is missing."),
        changed: startAgain("Work the options out again while the request is still open."),
        takenBack: askMaker(5, "ask a person", "Use the list that replaced it. With none, ask how much time and material one unit takes."),
      },
      {
        record: ShiftSchedule, fields: ["status", "shifts[].starts", "shifts[].ends"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask how many working hours there are, and what else runs short first."),
          beingMade: goOn("Use the last schedule, and give its date."),
          lookedAndNone: goOn("Nobody works to a schedule, so rank products by what each earns and say that time was not weighed."),
          doesNotApply: goOn("Time is not what runs short, so weigh the material that does."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for total hours without names, or rank by profit alone."),
        },
        notGoodEnough: goOn("Show the shares alone, and say that time was not weighed. Ask for no change of mix on that footing."),
        changed: startAgain("Work the options out again if the hours moved enough to change the order."),
        takenBack: useInstead("a person", "Use the schedule that replaced it. With none, ask how many working hours there are."),
      },
      {
        record: PriceList, fields: ["status", "currency", "lines[].product", "lines[].price.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask what each product sells for. What one hour earns cannot be found without a price."),
          beingMade: goOn("Use the price list before it, and give its date."),
          lookedAndNone: useInstead("a person", "The business agrees each price by itself, so ask for a usual price."),
          doesNotApply: goOn("The product is given away, so it earns nothing for an hour."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the price of each product alone."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask which product each price is for."),
        changed: startAgain("Work the options out again at the new prices while the request is still open."),
        takenBack: askMaker(5, "stop", "Use the price list that replaced it. With none, ask what each product sells for now."),
      },
    ],
    worksOut: [
      { what: "Each product's and each customer's share of sales today", from: ["journal-entry.lines[].credit.value", "journal-entry.lines[].product", "journal-entry.lines[].customer"] },
      { what: "What each product earns after materials for one hour of the time that runs short", from: ["price-list.lines[].price.value", "bill-of-materials.unit_cost.value", "bill-of-materials.assembly_minutes"] },
      { what: "What making each product first, up to what is forecast, would change profit by", from: ["forecast.lines[].quantity", "shift-schedule.shifts[].starts", "shift-schedule.shifts[].ends", "journal-entry.lines[].credit.value", "price-list.lines[].price.value", "bill-of-materials.unit_cost.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_5_5,
    writes: [],
    because: "It sets what new customers and new products brought in against what was hoped for, a person sees it in the performance report, and a change of plan is chosen when the mix is settled.",
    reads: [
      {
        record: Goal, fields: ["statement", "status", "due", "measures[].statement", "measures[].target", "measures[].unit", "owner"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask what the plan was meant to reach. Show what happened, with nothing to hold it against."),
          beingMade: goOn("Show what happened so far, and add the target when it is agreed."),
          lookedAndNone: goOn("The business set no target for new customers or products, so show the trend alone."),
          doesNotApply: goOn("The goal is about something else, so leave it out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the target figure alone, or show the trend."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for a figure and a date, and show the trend until then."),
        changed: startAgain("Measure against the new target, and say that it moved. A report already sent stays."),
        takenBack: goOn("The goal was dropped, so report the result once more and stop following it."),
      },
      {
        record: Invoice, fields: ["direction", "status", "customer", "issue_date", "lines[].product", "lines[].line_amount.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the sales bills. Without them nobody can say what new customers bought."),
          beingMade: goOn("Use the bills already sent, and say that some are still being written."),
          lookedAndNone: goOn("Nothing was sold to new customers yet, and the report says so."),
          doesNotApply: goOn("Sales are made without bills, so follow products through the ledger and leave customers out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for totals per group of customers, without names."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask who each bill was for. Leave out the ones that name no customer, and say how much they come to."),
        changed: startAgain("Add up each group of customers again."),
        takenBack: startAgain("Leave the cancelled bill out. If it was a customer's first, move the customer to the period of their next one."),
      },
      {
        record: Opportunity, fields: ["account", "customer", "created", "pipeline_stage", "outcome.reason", "outcome.category", "outcome.from"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask why deals were won or lost, and print the figures without reasons meanwhile."),
          beingMade: goOn("Count the deals that are closed, and leave the open ones out."),
          lookedAndNone: goOn("No deals were followed in the period, so there are no reasons to count."),
          doesNotApply: goOn("Customers buy without talking to anyone, so there are no deals to explain."),
          mayNotBeSeen: goOn("Give the count of each kind of reason, without names."),
        },
        notGoodEnough: goOn("Count deals closed with no reason as unknown, and say how many there are."),
        changed: startAgain("Count the reasons again."),
        takenBack: startAgain("Leave out a deal that is open again, and count the reasons of the others."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].debit.value", "lines[].credit.value", "lines[].customer"],
        missing: {
          nobodyLooked: goOn("Report sales alone, and say that the cost of serving new customers is not known."),
          beingMade: goOn("Report sales now, and mark the profit as not final."),
          lookedAndNone: goOn("Serving them cost nothing that was posted, so say that and show sales."),
          doesNotApply: goOn("The customer had not joined in the period, so leave the cost out."),
          mayNotBeSeen: payInTotalOnly,
        },
        notGoodEnough: goOn("Show profit only for customers whose costs are traced, and sales for the rest."),
        changed: newEntries, takenBack: entryReversed,
      },
      {
        record: SpendRegister, fields: ["campaign", "amount", "currency", "cadence", "last_charged", "status"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask what was spent on winning customers, and leave that line out meanwhile."),
          beingMade: goOn("Use the charges already recorded, and say that some may be missing."),
          lookedAndNone: goOn("Nothing was spent on winning them, so the cost of each is zero."),
          doesNotApply: goOn("The charge pays for something else, so leave it out."),
          mayNotBeSeen: goOn("Leave out what it cost to win them, and say so."),
        },
        notGoodEnough: goOn("Leave out charges that name no campaign, and say that the true cost may be higher."),
        changed: startAgain("Work out the cost of winning a customer again."),
        takenBack: startAgain("Leave out a charge that was never made. A plan that was cancelled later still cost what it cost."),
      },
    ],
    worksOut: [
      { what: "Sales from each group of customers who joined together, period by period, and how many stayed, grew or left", from: ["invoice.customer", "invoice.issue_date", "invoice.lines[].line_amount.value"] },
      { what: "What it cost to win and to serve them, and the profit left", from: ["invoice.lines[].line_amount.value", "journal-entry.lines[].customer", "spend-register.amount", "spend-register.campaign", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "How far each plan is from its target", from: ["goal.measures[].target", "invoice.lines[].product", "invoice.lines[].line_amount.value"] },
      { what: "How often each reason for winning or losing came up", from: ["opportunity.outcome.category"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_1_5_6,
    writes: [],
    because: "It works out what each kind of work costs and yields from metrics, counts and hours others record, and a person sees it in the activity-based performance report.",
    reads: [
      {
        record: Metric, fields: ["id", "status", "entity", "information_need", "measurement_function", "target.value", "target.direction", "min_count", "decision_criteria", "owner"],
        missing: {
          nobodyLooked: askMaker(10, "stop", "Ask which kinds of work are to be measured, and how. A measure nobody defined means nothing to its reader."),
          beingMade: goOn("Report the measures already agreed, and add the new one when it is."),
          lookedAndNone: stop("The business chose not to measure its work this way, so there is nothing to report."),
          doesNotApply: goOn("The metric is about something other than a kind of work, so leave it out."),
          mayNotBeSeen: goOn("Report the measures the reader may see, and say that some are left out."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the target or the way it is worked out, and show the figure without a judgment."),
        changed: startAgain("Compare with the new target. Where the way of counting changed, do not compare with figures made in the old way."),
        takenBack: goOn("Leave the retired measure out of the next report. Reports already sent stay."),
      },
      {
        record: MetricReading, fields: ["metric", "entity", "value", "count", "period_start", "as_of", "scenario", "definition_version"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for the count of work done. Leave that kind of work out until it comes."),
          beingMade: wait(5, "go on without it", "Wait for the count, then report the other kinds of work."),
          lookedAndNone: goOn("None of this work was done in the period, so show zero and give no cost per unit."),
          doesNotApply: goOn("The kind of work started later, so leave the period out."),
          mayNotBeSeen: goOn("Leave that kind of work out, and say so."),
        },
        notGoodEnough: goOn("Where a count rests on fewer looks than the metric asks for, show it, say so, and draw no trend from it."),
        changed: startAgain("Work out the figures again with the new count."),
        takenBack: askMaker(5, "go on without it", "Leave the count out and ask for a new one. A report already sent stays."),
      },
      {
        record: Timesheet, fields: ["status", "period_start", "period_end", "entries[].hours", "entries[].task"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask for the hours. Without them, report how much work was done and leave out its cost."),
          beingMade: wait(3, "go on without it", "Wait for approval, then use the approved hours and say what is missing."),
          lookedAndNone: goOn("Nobody spent time on it, so its cost is only what was bought for it."),
          doesNotApply: goOn("The work runs without people, so leave the hours out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for total hours per kind of work, without names."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which kind of work the hours were for, and show unsorted hours on their own line."),
        changed: startAgain("Add the hours up again."),
        takenBack: startAgain("Leave the rejected hours out and add them up again."),
      },
      {
        record: PayRun, fields: ["status", "period_end", "lines[].hours", "lines[].gross.value", "lines[].items[].kind", "lines[].items[].amount.value"],
        missing: {
          nobodyLooked: goOn("Report hours in place of money, and say that the pay is not known."),
          beingMade: goOn("Use the hourly cost from the last finished payroll, and give its date."),
          lookedAndNone: goOn("Nobody is paid by payroll yet, so report hours in place of money."),
          doesNotApply: goOn("The work is bought from outside, so take its cost from what was paid."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask payroll for one average hourly cost, or report hours in place of money."),
        },
        notGoodEnough: goOn("Report hours in place of money where the hours behind the pay are missing."),
        changed: startAgain("Work out the cost of each kind of work again."),
        takenBack: startAgain("Use the payroll that corrected it. With none, report hours in place of money."),
      },
    ],
    worksOut: [
      { what: "What each kind of work cost", from: ["timesheet.entries[].hours", "timesheet.entries[].task", "pay-run.lines[].gross.value", "pay-run.lines[].items[].amount.value", "pay-run.lines[].hours"] },
      { what: "The cost of one piece of work, and how many are done in an hour", from: ["metric.entity", "metric-reading.value", "timesheet.entries[].hours", "pay-run.lines[].gross.value"] },
      { what: "How each compares with its target and with earlier periods", from: ["metric.target.value", "metric.target.direction", "metric-reading.value", "metric-reading.as_of"] },
    ],
    waitsFor: [],
  },
];
