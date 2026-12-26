// General accounting and reporting (9.3): what the activities that write no record on main should write.
import { Board } from "../../../records/types/board.record.ts";
import { BoardMeeting } from "../../../records/types/board-meeting.record.ts";
import { Budget } from "../../../records/types/budget.record.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { Constraints } from "../../../records/types/constraints.record.ts";
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FinancialStatement } from "../../../records/types/financial-statement.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import {
  E9_3_1_1, E9_3_1_4, E9_3_1_5, E9_3_2_8, E9_3_3_2, E9_3_3_8, E9_3_3_9, E9_3_4_3, E9_3_4_4, E9_3_4_5, E9_3_4_6, E9_3_4_7,
} from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type SilentActivity } from "./shape.ts";

export const generalAccountingActivities: readonly SilentActivity[] = [
  {
    activity: E9_3_1_1,
    writes: [asksFor(
      "service-level",
      "The business asks for a written promise of how fast and how well an outside provider does its finance work.",
      { from: ["connection.title", "connection.failure.blocks", "contract.title", "contract.terms[].text"], by: "answered by a model" },
      ["connection.id", "contract.id"],
    )],
    reads: [
      {
        record: Connection, fields: ["id", "title", "system", "status", "failure.blocks"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder which outside tools or people do the bookkeeping, billing and banking."),
          beingMade: goOn("Ask for the promise by the provider's name now. How the tool connects does not change what is promised."),
          lookedAndNone: goOn("No finance tool is connected. An outside bookkeeper may still need a promise, so go by the contracts."),
          doesNotApply: goOn("The provider is a person or a firm and not a tool, so its contract is enough."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the names of the finance tools alone. Access details are never needed here."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask what stops when the tool is down. Without an answer, the request says this is not known."),
        changed: startAgain("A new tool or a new use of it needs its own promise. An open request is replaced by one that names the change."),
        takenBack: stop("The provider is no longer used, so ask for no promise, and withdraw the request if it is still open. A promise already agreed ends with its contract."),
      },
      {
        record: Contract, fields: ["id", "title", "counterparty", "status", "terms[].text", "terms[].on", "terms[].measured_by"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder whether anything is signed with the provider."),
          beingMade: goOn("This is the best moment to ask, because the promise can still go into the contract."),
          lookedAndNone: goOn("Nothing is signed. Say so in the request, because a promise with no contract is weak."),
          doesNotApply: goOn("The provider sells on standard public terms, so the request asks for those to be written down."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the terms on speed, quality and duties, without the price."),
        },
        notGoodEnough: goOn("Terms that do not say how fast or how well are the reason for the request, so name what they leave out."),
        changed: startAgain("Compare the new terms with the request. If they already hold the promise, withdraw the request."),
        takenBack: stop("The agreement fell through, so withdraw the request."),
      },
    ],
    worksOut: [{ what: "Which finance providers have no written promise yet", from: ["connection.id", "connection.system", "contract.counterparty", "contract.terms[].on", "contract.terms[].measured_by"] }],
    waitsFor: [],
  },
  {
    activity: E9_3_1_4,
    writes: [asksFor(
      "delegation",
      "The business asks for each role to be given a stated right to approve spending, up to a stated amount.",
      { from: ["policy.limits[].id", "policy.limits[].name", "policy.limits[].amount.value", "decision-rights.classes[].id", "decision-rights.classes[].owner", "constraints.must_not[].statement"], by: "worked out by code" },
      ["policy.id"],
    )],
    reads: [
      {
        record: Policy, fields: ["id", "status", "topic", "limits[].id", "limits[].name", "limits[].amount.value"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder for the most anyone else may approve. Until they answer, the founder approves everything."),
          beingMade: wait(14, "ask a person", "The limits come from the policy. The founder approves everything meanwhile."),
          lookedAndNone: stop("The business fixed no limits, so nobody is given a right and the founder approves everything."),
          doesNotApply: stop("The founder is the only one who spends, so there is no limit to share out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the limits alone. A limit is never guessed."),
        },
        notGoodEnough: askMaker(5, "stop", "Name the kind of approval that has no amount. A vague limit is not passed on."),
        changed: startAgain("Ask for the rights to be changed to the new limits. The old rights hold until that is answered."),
        takenBack: stop("Withdraw an open request, and ask the founder whether rights already given on that policy still stand."),
      },
      {
        record: DecisionRights, fields: ["classes[].id", "classes[].description", "classes[].owner", "classes[].level"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Without the list of what may be decided, nobody can say what a limit applies to."),
          beingMade: wait(7, "ask a person", "The kinds of decision are being written, and each limit is tied to one of them."),
          lookedAndNone: stop("No kind of decision was set apart, so the founder keeps them all."),
          doesNotApply: stop("One person decides everything, so there is no right to pass on."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the kinds that concern money, with the role that owns each."),
        },
        notGoodEnough: askMaker(5, "stop", "Name the kind that has no owner, because nobody can pass on a right that no one holds."),
        changed: startAgain("Match the limits to the new list, and ask again only for the kinds that changed."),
        takenBack: stop("Withdraw an open request. Rights already given wait for the founder to confirm or end them."),
      },
      {
        record: Constraints, fields: ["must_not[].statement"],
        missing: {
          nobodyLooked: goOn("Raise the request from the policy, and say that nobody has yet listed what the business must never do."),
          beingMade: goOn("Raise the request from the policy, and check it again when the list is ready."),
          lookedAndNone: goOn("The founder set no such line, so the policy alone sets the limits."),
          doesNotApply: goOn("None of the lines concerns spending, so the policy alone sets the limits."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask whether any line concerns spending or approvals."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask what the unclear line rules out, and mark it as open in the request."),
        changed: startAgain("Check the limits against the new line, and ask again only where one now breaks it."),
        takenBack: goOn("One line fewer never makes a limit wrong. The founder may raise the limit later."),
      },
    ],
    worksOut: [{ what: "Kinds of approval that have no limit, or no role above the limit", from: ["policy.limits[].id", "decision-rights.classes[].id", "decision-rights.classes[].owner"] }],
    waitsFor: [],
  },
  {
    activity: E9_3_1_5,
    writes: [asksFor(
      "connection",
      "The business asks for a finance tool to be connected or changed, so that each kind of money record has one official source.",
      { from: ["policy.rules[].text", "connection.authoritative_for[].record", "connection.status", "connection.failure.stale", "ledger-account.code"], by: "answered by a model" },
      ["policy.id", "connection.id"],
    )],
    reads: [
      {
        record: Policy, fields: ["id", "status", "topic", "rules[].text"],
        missing: {
          nobodyLooked: goOn("Ask for the basics every business needs, which are books, invoicing and a bank feed. Say that no accounting rules were read."),
          beingMade: wait(14, "go on without it", "The rules may ask for more than the basics, so give them two weeks."),
          lookedAndNone: goOn("The business has no accounting rules of its own, so ask for the basics."),
          doesNotApply: goOn("The policy is about another subject and asks nothing of the tools."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask what the rules need the tools to do."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Rules nobody has agreed yet may still change what a tool has to do, so ask when they will be. After five days leave them out and say so."),
        changed: startAgain("Check whether today's tools still meet the rules, and ask only for what is now missing."),
        takenBack: stop("Withdraw an open request that rested on that rule. A tool already connected stays."),
      },
      {
        record: Connection, fields: ["id", "system", "status", "authoritative_for[].record", "sync.direction", "failure.stale"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder which finance tools are already in use, so none is asked for twice."),
          beingMade: wait(7, "go on without it", "A tool being connected now may fill the gap."),
          lookedAndNone: goOn("Nothing is connected yet, so ask for the first set. This is normal for a new business."),
          doesNotApply: goOn("The connected tools do no finance work, so the whole finance set is asked for."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask only what each tool is the official source for. Keys and access are never needed."),
        },
        notGoodEnough: goOn("A tool that fails or does not say what it is the source for is itself what the request should name."),
        changed: startAgain("Look again for money records with no source or with two, and withdraw a request that is already met."),
        takenBack: startAgain("A tool was disconnected, so ask for what it used to hold."),
      },
      {
        record: LedgerAccount, fields: ["code", "name", "status"],
        missing: {
          nobodyLooked: goOn("Ask for the tools, and say that they need one shared list of accounts before the first entry."),
          beingMade: goOn("Choosing a tool does not depend on the list. Loading it does, and the request says so."),
          lookedAndNone: goOn("There is no list yet, so the tool's standard list can be the start."),
          doesNotApply: goOn("The tool asked for books nothing, such as a bank feed, so it needs no account codes."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the codes and names without the balances."),
        },
        notGoodEnough: goOn("Say in the request which codes are doubled, so they are settled before they are loaded."),
        changed: goOn("A new account does not change which tools are needed. Each tool takes the new list when it next loads."),
        takenBack: goOn("A retired account does not change which tools are needed."),
      },
    ],
    worksOut: [{ what: "Kinds of money record with no official source, or with more than one", from: ["connection.authoritative_for[].record", "connection.status"] }],
    waitsFor: [],
  },
  {
    activity: E9_3_2_8,
    writes: [],
    because: "It works out every account's balance from the entries and shows them as the trial balance for the period, and any entry that needs correcting is made by the activities that post entries.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "period", "source", "adjustment_kind", "lines[].account", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: stop("A balance from books nobody has kept would be wrong. Say that the period has not been booked."),
          beingMade: wait(5, "go on without it", "After five days show the balance without the drafts, and list the drafts beside it."),
          lookedAndNone: goOn("Nothing was booked in the period, so every account carries its earlier balance forward."),
          doesNotApply: stop("The business did not trade or keep books in this period, so there is no trial balance for it."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the total by account. Pay entries need only their totals, but a missing total makes the balance wrong."),
        },
        notGoodEnough: askMaker(5, "stop", "Name the entry with no account, or whose two sides differ. The totals cannot be trusted with it in."),
        changed: startAgain("Work the balance out again and show which accounts moved. A balance used for approved statements stays as it was, with the new one beside it."),
        takenBack: startAgain("A void entry drops out and a reversed one is cancelled by its reversal, so work the balance out again."),
      },
      {
        record: LedgerAccount, fields: ["code", "name", "account_type", "normal_balance", "entity", "status"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Without the list of accounts, the entries cannot be named or put in order."),
          beingMade: wait(5, "go on without it", "Show accounts not yet agreed under a heading of their own, so the totals still hold."),
          lookedAndNone: stop("There are no accounts, so there is nothing to balance."),
          doesNotApply: goOn("An account that belongs to another company's books is left out of this one's balance."),
          mayNotBeSeen: askMaker(3, "go on without it", "Show the hidden account by its code and total only."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Show an account with no type or usual side last, and say what it lacks."),
        changed: startAgain("Show the balance again with the new names and order. The totals do not move."),
        takenBack: goOn("A retired account still shows while it has a balance, with a note that it should be cleared."),
      },
    ],
    worksOut: [
      { what: "Each account's balance, before and after adjustments", from: ["journal-entry.lines[].account", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "journal-entry.source"] },
      { what: "The two column totals, and whether they agree", from: ["journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "Accounts whose balance is on the unexpected side", from: ["ledger-account.normal_balance", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_3_3_2,
    writes: [asksFor(
      "fixed-asset",
      "The business asks for the asset register to be corrected where it differs from the order, the bill or the lease.",
      { from: ["fixed-asset.id", "fixed-asset.cost", "fixed-asset.ownership", "invoice.lines[].description", "fixed-asset.name", "fixed-asset.useful_life_months", "fixed-asset.status", "invoice.lines[].line_amount.value", "purchase-order.status", "purchase-order.lines[].item", "purchase-order.lines[].quantity", "purchase-order.lines[].unit_price", "lease.kind", "lease.status", "lease.end"], by: "worked out by code" },
      ["fixed-asset.id", "invoice.id", "purchase-order.id", "lease.id"],
    )],
    reads: [
      {
        record: FixedAsset, fields: ["id", "name", "category", "acquired", "cost", "currency", "ownership", "lease", "spend", "useful_life_months", "status", "disposal.method"],
        missing: {
          nobodyLooked: goOn("Nobody has started a register, so ask for an entry for each asset the bills and leases show."),
          beingMade: wait(7, "go on without it", "The entry is being written. After a week ask for it by the bill it came from."),
          lookedAndNone: goOn("The register is empty. That is right if no bill or lease names an asset, and otherwise each one is asked for."),
          doesNotApply: stop("What was bought is not kept as an asset, so the register needs no entry."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the tag, cost and date. Who holds the asset is not needed."),
        },
        notGoodEnough: goOn("A missing cost, date or life is exactly what the request asks to have filled in."),
        changed: startAgain("Compare the entry again. If the difference is gone, withdraw the open request."),
        takenBack: goOn("An asset that has left keeps its entry. Withdraw any open request to correct it, unless the way it left is what is wrong."),
      },
      {
        record: Invoice, fields: ["id", "direction", "status", "order", "spend", "issue_date", "currency", "lines[].description", "lines[].line_amount.value", "lines[].account"],
        missing: {
          nobodyLooked: goOn("Check the entry against the order alone, and say that the cost is not proven by a bill."),
          beingMade: wait(14, "go on without it", "The bill proves the cost. After two weeks go by the price on the order and say so."),
          lookedAndNone: goOn("There is no bill, as with an asset a founder gave to the business. Ask what the cost rests on."),
          doesNotApply: goOn("A leased or borrowed asset has no purchase bill, so its lease is the proof."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the line that names the asset and its amount."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which line is the asset where one bill covers several things."),
        changed: startAgain("Compare the cost with the new bill, and ask for a correction only if it now differs."),
        takenBack: startAgain("A void or credited bill proves nothing, so ask for the cost to be checked again."),
      },
      {
        record: PurchaseOrder, fields: ["id", "status", "lines[].item", "lines[].quantity", "lines[].unit_price", "currency"],
        missing: {
          nobodyLooked: goOn("The bill is better proof of what an asset cost, so go by the bill."),
          beingMade: goOn("An order still being written has brought nothing in, so there is no asset to check."),
          lookedAndNone: goOn("Small purchases are often made without an order, so go by the bill."),
          doesNotApply: goOn("The asset was leased, given or borrowed, so there was no order."),
          mayNotBeSeen: goOn("The bill shows the item and its cost, so the order is not needed."),
        },
        notGoodEnough: goOn("Use the bill where no line of the order names the asset."),
        changed: startAgain("Compare how many were ordered with how many are on the register."),
        takenBack: startAgain("If the order was cancelled, ask for any asset entered from it to be checked."),
      },
      {
        record: Lease, fields: ["id", "kind", "status", "end", "document"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask whether any equipment or vehicle is leased, and leave such assets unchecked meanwhile."),
          beingMade: wait(7, "go on without it", "A lease not yet signed brings no asset in."),
          lookedAndNone: goOn("Nothing is leased, so every asset should have a bill."),
          doesNotApply: goOn("The asset is owned, so no lease is needed."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for what is leased and until when, without the rent."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the signed lease where nobody holds it, because without it nobody can say which asset it covers."),
        changed: startAgain("A new end date or a purchase at the end changes how the asset is held, so compare again."),
        takenBack: startAgain("The lease has ended, so ask whether the asset went back or was bought."),
      },
    ],
    worksOut: [{ what: "Assets billed or leased but not on the register, and entries nothing proves", from: ["fixed-asset.id", "fixed-asset.spend", "fixed-asset.lease", "invoice.id", "invoice.spend", "invoice.status", "lease.id", "lease.status"] }],
    waitsFor: ["asset-book-record"],
  },
  {
    activity: E9_3_3_8,
    writes: [
      asksFor(
        "fixed-asset",
        "The business asks for a count of its assets, and for the register to be put right where one has moved, is gone or is not listed.",
        { from: ["fixed-asset.id", "fixed-asset.name", "fixed-asset.serial", "fixed-asset.location", "fixed-asset.custodian", "fixed-asset.status"], by: "worked out by code" },
        ["fixed-asset.id"],
      ),
      {
        ...asksFor(
          "audit-finding",
          "The business asks for a finding on an asset that its register says is lost.",
          { from: ["fixed-asset.id", "fixed-asset.name", "fixed-asset.cost", "fixed-asset.currency", "fixed-asset.holds_data", "fixed-asset.disposal.method", "fixed-asset.disposal.date"], by: "worked out by code" },
          ["fixed-asset.id"],
        ),
        beyondTheDesign: "The design only asks for the count. An asset that cannot be found is a finding somebody has to answer.",
      },
    ],
    reads: [
      {
        record: FixedAsset, fields: ["id", "name", "serial", "location", "custodian", "cost", "currency", "holds_data", "status", "disposal.method", "disposal.date"],
        missing: {
          nobodyLooked: goOn("There is no register to count against, so list what is there and ask for each asset to be entered."),
          beingMade: wait(7, "go on without it", "Count after a week with the entries that are there. Anything else found is reported as not listed."),
          lookedAndNone: goOn("The register says there are no assets. A quick look round confirms it, and that is a good result."),
          doesNotApply: goOn("Leave out assets that were already disposed of, because nobody expects to find them."),
          mayNotBeSeen: askMaker(3, "go on without it", "Count by tag and place. Who holds an asset at home can stay hidden, and that person confirms it themselves."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask where an asset with no place is kept. Do not call it missing until somebody has looked."),
        changed: startAgain("Tell whoever counts about the new place while the request is open. A count already agreed goes on, and its counter reads the register."),
        takenBack: goOn("Drop the asset from the count. Where the register says it was lost, ask for a finding."),
      },
    ],
    worksOut: [{ what: "How many assets the count should find, how many are lost, and what the lost ones cost", from: ["fixed-asset.id", "fixed-asset.status", "fixed-asset.disposal.method", "fixed-asset.cost"] }],
    waitsFor: ["asset-check"],
  },
  {
    activity: E9_3_3_9,
    writes: [],
    because: "It sets out the assets, their cost and their depreciation as the schedule that goes with the tax return, and the deduction claimed is recorded when the return is filed.",
    reads: [
      {
        record: FixedAsset, fields: ["id", "name", "category", "acquired", "cost", "currency", "ownership", "capitalized", "status", "disposal.date", "disposal.method", "disposal.proceeds"],
        missing: {
          nobodyLooked: askMaker(7, "stop", "A tax schedule from a register nobody has kept would be wrong."),
          beingMade: wait(7, "ask a person", "The assets of the year are being entered, and one left out is a deduction lost."),
          lookedAndNone: goOn("The business has no assets, so the return needs no schedule. That is a good result."),
          doesNotApply: goOn("Leave out leased and borrowed assets. They are not the business's to depreciate, so the tax preparer is told of them separately."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the cost and dates. Who holds the asset is not needed."),
        },
        notGoodEnough: askMaker(7, "stop", "Name each asset with no cost or date. A guessed one would go into a tax return."),
        changed: startAgain("Make a new version of the schedule. If the return was already filed, tell the tax preparer, who decides whether to amend it."),
        takenBack: startAgain("Make the schedule again without the asset. A filed schedule stays, and the tax preparer is told."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "source", "adjustment_kind", "lines[].account", "lines[].debit.value"],
        missing: {
          nobodyLooked: goOn("Prepare the tax figures, and leave the comparison with the books blank."),
          beingMade: wait(7, "go on without it", "The year's depreciation is being booked. It is only compared and does not change the tax figures."),
          lookedAndNone: goOn("The books show no depreciation. Say so, because the whole tax deduction is then a difference from the books."),
          doesNotApply: goOn("The business writes off its small assets at once, so there is no depreciation to compare."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the year's depreciation as one total."),
        },
        notGoodEnough: goOn("An adjustment that does not say it is depreciation may be part of the year's total, so leave the comparison blank and name the entry."),
        changed: startAgain("Work out the comparison again. The tax figures themselves do not move."),
        takenBack: startAgain("Work out the comparison again without the reversed entry."),
      },
    ],
    worksOut: [
      { what: "The assets added in the year with their cost, and the assets that left with what they fetched", from: ["fixed-asset.acquired", "fixed-asset.cost", "fixed-asset.ownership", "fixed-asset.disposal.date", "fixed-asset.disposal.proceeds"] },
      { what: "The year's depreciation in the books, to set beside the tax deduction", from: ["journal-entry.period", "journal-entry.source", "journal-entry.adjustment_kind", "journal-entry.lines[].debit.value"] },
    ],
    waitsFor: ["asset-book-record"],
  },
  {
    activity: E9_3_4_3,
    writes: [],
    because: "The management report is drawn from the books and the budget each time it is opened. Why a unit is off its budget waits for the variance explanation.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "period", "lines[].account", "lines[].org_unit", "lines[].product", "lines[].customer", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: stop("With no books for the month there is nothing to report on the unit."),
          beingMade: wait(5, "go on without it", "After five days report what is booked, and mark the month as not closed."),
          lookedAndNone: goOn("The unit booked nothing this month. Report zero beside its budget, because that may itself be the gap."),
          doesNotApply: stop("The business has one unit, so the report on the whole business already says this."),
          mayNotBeSeen: askMaker(3, "go on without it", "Show pay as one total for the unit. If a unit has one person, leave the line out and say so."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Show entries that name no unit as one line called not assigned, so the units still add up to the whole."),
        changed: startAgain("Make a new version of the report beside the one that was sent, and point out what moved."),
        takenBack: startAgain("Work the month out again. A report already sent stays, with the new one beside it."),
      },
      {
        record: LedgerAccount, fields: ["id", "name", "account_type", "status"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Without the accounts, nobody can tell which entries are income and which are spending."),
          beingMade: wait(5, "go on without it", "Show amounts on accounts not yet agreed under a heading of their own."),
          lookedAndNone: stop("There are no accounts, so there is nothing to report."),
          doesNotApply: goOn("Leave out accounts that are neither income nor spending, such as the bank."),
          mayNotBeSeen: askMaker(3, "go on without it", "Show the hidden account's total with no name."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask whether an account that is only proposed will stand. After three days show its amounts under a heading of their own."),
        changed: startAgain("Draw the report again with the new name or kind. A report already sent stays as it was."),
        takenBack: goOn("A retired account still shows for the months in which it was used."),
      },
      {
        record: Budget, fields: ["scenario", "lines[].category", "lines[].period", "lines[].kind", "lines[].amount", "lines[].account", "lines[].owner"],
        missing: {
          nobodyLooked: goOn("Compare with the month before, and say that the unit has no budget."),
          beingMade: goOn("Compare with the month before until the budget is agreed."),
          lookedAndNone: goOn("The unit was given no budget, so report what it earned and spent and call nothing a gap."),
          doesNotApply: goOn("The budget covers other months, so compare with the month before."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the unit's own lines only."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Leave the gap blank on a line that names no account, and say which line it is."),
        changed: startAgain("Compare again with the new budget. Earlier months keep the budget they were judged by."),
        takenBack: goOn("Show the results without a gap until a budget stands again. Plans already agreed go on unless their owner stops them."),
      },
      {
        record: FinancialStatement, fields: ["kind", "entity", "view", "status", "figures[].line", "figures[].amount.value", "figures[].prior_amount.value", "figures[].explanation"],
        missing: {
          nobodyLooked: goOn("Report income and spending from the books, and leave out what the unit owns and owes."),
          beingMade: wait(5, "go on without it", "The reasons for the gaps come with the statement. After five days ask the head of the unit for them."),
          lookedAndNone: goOn("No statement is made for this unit, so report its income and spending alone."),
          doesNotApply: goOn("The unit has no books of its own, so it has no list of what it owns and owes."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the unit's own figures."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask for the reason behind a large move that has none, and show it as not explained meanwhile."),
        changed: startAgain("Make a new version of the report where the figures differ from those sent."),
        takenBack: startAgain("Take the withdrawn figures out of the next version, and tell those who read the last one."),
      },
      {
        record: Forecast, fields: ["kind", "scenario", "status", "updated", "lines[].period", "lines[].account", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Leave out the expected full year, and say that nobody has made a forecast."),
          beingMade: goOn("Show the last approved forecast with its date, or leave the column out."),
          lookedAndNone: goOn("There is no forecast, so report the past alone."),
          doesNotApply: goOn("The forecast is for one project and not for the unit, so leave it out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the lines on the unit's accounts."),
        },
        notGoodEnough: goOn("Show an old forecast with its date, so the reader can judge it."),
        changed: startAgain("Use the new forecast in the next report. A report already sent keeps the one it was made with."),
        takenBack: goOn("Leave the expected full year out until a new forecast stands."),
      },
    ],
    worksOut: [
      { what: "The unit's income and spending, for the month and the year so far", from: ["ledger-account.account_type", "journal-entry.period", "journal-entry.lines[].org_unit", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "The gap to the budget, in money and percent", from: ["budget.lines[].amount", "budget.lines[].account", "journal-entry.lines[].account", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "Profit by product and by customer", from: ["ledger-account.account_type", "journal-entry.lines[].product", "journal-entry.lines[].customer", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "What the full year is now expected to come to", from: ["forecast.updated", "forecast.lines[].period", "forecast.lines[].account", "forecast.lines[].amount.value"] },
      { what: "What the unit owns and owes at the month end", from: ["financial-statement.kind", "financial-statement.entity", "financial-statement.figures[].line", "financial-statement.figures[].amount.value"] },
    ],
    waitsFor: ["variance-explanation"],
  },
  {
    activity: E9_3_4_4,
    writes: [],
    because: "The cost report for the whole business is drawn from the books and the budget each time it is opened. Why a cost is off waits for the variance explanation.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "period", "adjustment_kind", "counterparty_entity", "lines[].account", "lines[].org_unit", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: stop("A group total from books nobody has kept would be wrong."),
          beingMade: wait(5, "go on without it", "After five days report the units that are closed, and name those that are not."),
          lookedAndNone: goOn("A unit with no costs is shown as zero, so the reader sees it was looked at."),
          doesNotApply: goOn("Leave out a company that was not part of the group in this period."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for each unit's pay as one total. If even that is refused, name the total that is left out."),
        },
        notGoodEnough: askMaker(5, "stop", "Dealings between the group's own companies must be marked, or the same cost is counted twice."),
        changed: startAgain("Make a new version of the report beside the one that was sent, and point out what moved."),
        takenBack: startAgain("Work the costs out again without the entry. A report already sent stays, with the new one beside it."),
      },
      {
        record: LedgerAccount, fields: ["id", "name", "account_type", "status", "entity", "cost_driver", "cost_behaviour"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Without the accounts, nobody can tell which entries are costs."),
          beingMade: wait(5, "go on without it", "Show costs on accounts not yet agreed under a heading of their own."),
          lookedAndNone: stop("There are no accounts, so there are no costs to report."),
          doesNotApply: goOn("Leave out accounts that are not costs."),
          mayNotBeSeen: askMaker(3, "go on without it", "Show the hidden account's total with no name."),
        },
        notGoodEnough: goOn("Leave a shared cost in one line for the group where nobody has said what drives it. Do not spread it by guess."),
        changed: startAgain("Spread the shared cost by its new driver from this period on. Earlier periods keep the driver they had."),
        takenBack: goOn("A retired account still shows for the periods in which it was used."),
      },
      {
        record: Budget, fields: ["scenario", "lines[].category", "lines[].period", "lines[].amount", "lines[].account"],
        missing: {
          nobodyLooked: goOn("Compare with the same period last year, and say that there is no budget."),
          beingMade: goOn("Compare with last year until the budget is agreed."),
          lookedAndNone: goOn("The business works without a budget, so show how costs moved and call nothing a gap."),
          doesNotApply: goOn("The budget covers other months, so compare with last year."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the cost lines by account, without the names of those who hold them."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Show a budget line with no account as one amount for the group."),
        changed: startAgain("Compare again with the new budget. Earlier periods keep the budget they were judged by."),
        takenBack: goOn("Show costs beside last year until a budget stands again."),
      },
      {
        record: Policy, fields: ["status", "topic", "limits[].amount.value"],
        missing: {
          nobodyLooked: goOn("Show every gap, and say that nobody has set how large one must be before it is explained."),
          beingMade: goOn("Show every gap and call none large until the size is agreed."),
          lookedAndNone: goOn("The business sets no size, so show every gap and call none large."),
          doesNotApply: goOn("The policy is about another subject, so show every gap and call none large."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only for the size of gap that must be explained."),
        },
        notGoodEnough: goOn("A policy with no amount sets no size, so show every gap and call none large."),
        changed: startAgain("Judge the gaps again by the new size. A report already sent stays as it was."),
        takenBack: goOn("Show every gap and call none large until a new size is agreed."),
      },
      {
        record: Forecast, fields: ["kind", "status", "updated", "lines[].period", "lines[].account", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Leave out what costs should come to by the end, and say that nobody has made a cost forecast."),
          beingMade: goOn("Show the last approved forecast with its date, or leave the column out."),
          lookedAndNone: goOn("There is no cost forecast, so report the costs so far."),
          doesNotApply: goOn("The forecast is of sales or cash and not of cost, so leave it out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the totals by account."),
        },
        notGoodEnough: goOn("Show an old forecast with its date, so the reader can judge it."),
        changed: startAgain("Use the new forecast in the next report. A report already sent keeps the one it was made with."),
        takenBack: goOn("Leave the expected costs out until a new forecast stands."),
      },
      {
        record: FinancialStatement, fields: ["kind", "entity", "status", "figures[].account", "figures[].amount.value", "figures[].explanation"],
        missing: {
          nobodyLooked: goOn("Report the costs from the books, and ask whoever answers for a large gap to explain it."),
          beingMade: wait(5, "go on without it", "The reasons for the gaps come with the statements. After five days show the gaps as not explained."),
          lookedAndNone: goOn("No combined statement is made, so the cost report stands alone and says so."),
          doesNotApply: goOn("The business is one company, so its own statement is the combined one."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the cost lines and their reasons."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask whether price or quantity moved the cost, and show the gap as not explained meanwhile."),
        changed: startAgain("Make a new version of the report where the figures differ from those sent."),
        takenBack: startAgain("Take the withdrawn figures out of the next version, and tell those who read the last one."),
      },
    ],
    worksOut: [
      { what: "Each cost by unit and for the group, without dealings between its own companies", from: ["ledger-account.account_type", "journal-entry.lines[].org_unit", "journal-entry.adjustment_kind", "journal-entry.counterparty_entity", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "The gap to the budget, and whether it is large enough to need an answer", from: ["budget.lines[].amount", "budget.lines[].account", "journal-entry.lines[].debit.value", "policy.limits[].amount.value"] },
      { what: "How each shared cost is spread over the units", from: ["ledger-account.cost_driver", "journal-entry.lines[].org_unit", "journal-entry.lines[].debit.value"] },
      { what: "What each cost is now expected to come to by the end", from: ["forecast.kind", "forecast.updated", "forecast.lines[].account", "forecast.lines[].amount.value"] },
      { what: "The large gaps nobody has explained yet", from: ["budget.lines[].amount", "journal-entry.lines[].debit.value", "policy.limits[].amount.value", "financial-statement.figures[].account", "financial-statement.figures[].explanation"] },
    ],
    waitsFor: ["variance-explanation"],
  },
  {
    activity: E9_3_4_5,
    writes: [asksFor(
      "board-meeting",
      "The business asks for the board to look at these figures, and to approve them where they need its approval.",
      { from: ["financial-statement.kind", "financial-statement.period_end", "financial-statement.entity", "board.boards[].reserved_matters", "board.boards[].seats[].person", "board.boards[].seats[].id", "board-meeting.held_on"], by: "worked out by code" },
      ["financial-statement.id"],
    )],
    reads: [
      {
        record: FinancialStatement, fields: ["id", "kind", "status", "entity", "period_start", "period_end", "figures[].line", "figures[].amount.value", "figures[].prior_amount.value", "figures[].explanation", "disclosures[].topic", "disclosures[].text"],
        missing: {
          nobodyLooked: stop("There is nothing for the board to review until the statements are drafted."),
          beingMade: wait(7, "ask a person", "After a week the founder chooses between a later meeting and a pack without the unfinished statement."),
          lookedAndNone: stop("No statements are due for this period, so the board gets no pack."),
          doesNotApply: goOn("A statement the business does not have to make is left out, and the pack says why."),
          mayNotBeSeen: stop("The board cannot be asked to approve figures that whoever prepares the pack may not see."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Name the large move with no reason, or the judgement not described. The founder decides whether the board sees it unfinished."),
        changed: startAgain("Send the board a new version that shows what moved. The earlier pack stays with the meeting."),
        takenBack: stop("Take the motion off a meeting that has not been held, and tell the board which pack no longer counts."),
      },
      {
        record: Board, fields: ["boards[].id", "boards[].kind", "boards[].seats[].id", "boards[].seats[].person", "boards[].reserved_matters"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder whether the business has a board that must approve its accounts."),
          beingMade: wait(14, "ask a person", "A board is being formed. If the accounts are due sooner, the founder says who approves them."),
          lookedAndNone: stop("There is no board, so the owners approve the statements themselves and no pack is made."),
          doesNotApply: stop("The board only advises, so it has nothing to approve."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask who sits on the board and whether it must approve the accounts."),
        },
        notGoodEnough: goOn("Send the pack to the seats that are filled, and say which are empty."),
        changed: goOn("Send the pack to a new member as well. The figures do not change."),
        takenBack: stop("The board no longer stands, so the motion goes back to the owners."),
      },
      {
        record: BoardMeeting, fields: ["id", "board", "status", "held_on", "kind", "notice_sent", "motions[].text"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask when the board next meets, and prepare the pack meanwhile."),
          beingMade: wait(7, "ask a person", "Prepare the pack now, and add the motion when the meeting has a date."),
          lookedAndNone: useInstead("a person", "No meeting is planned. Ask the founder to call one or to have the board approve in writing."),
          doesNotApply: goOn("The planned meeting is about another matter, so take the next one that can approve accounts."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the date and the day papers must be sent. Earlier minutes are not needed."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the notice or date the meeting lacks, because a vote without proper notice may not count."),
        changed: goOn("Move the day the pack is due to match the new date. The motion this activity added does not start it again."),
        takenBack: askMaker(5, "ask a person", "The meeting was cancelled, so ask which one takes its place and carry the motion over."),
      },
      {
        record: JournalEntry, fields: ["id", "status", "period", "source", "adjustment_kind", "memo", "explanation", "lines[].debit.value"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Say in the pack that the adjustments at the period end were not reviewed."),
          beingMade: wait(5, "ask a person", "A large adjustment still to come would change the statements, so the founder decides whether to send them."),
          lookedAndNone: goOn("No adjustments were made at the period end, and the pack says so."),
          doesNotApply: goOn("Routine entries are not adjustments and are left out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the amount and reason of each large adjustment. A pay adjustment is shown as a total."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask for the reason behind a large adjustment, and show it as not explained meanwhile."),
        changed: startAgain("Show the new adjustment in a new version once the statements include it."),
        takenBack: startAgain("Leave the reversed adjustment out of the new version once the statements reflect it."),
      },
    ],
    worksOut: [
      { what: "How far each main figure moved from last year", from: ["financial-statement.figures[].amount.value", "financial-statement.figures[].prior_amount.value"] },
      { what: "The largest adjustments at the period end", from: ["journal-entry.id", "journal-entry.source", "journal-entry.lines[].debit.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_3_4_6,
    writes: [
      asksFor(
        "filing",
        "The business asks for its quarterly or annual report to be signed and filed with the authority that requires it.",
        { from: ["obligation.title", "obligation.authority", "obligation.due_date", "financial-statement.period_end", "risk.title"], by: "worked out by code" },
        ["obligation.id", "financial-statement.id"],
      ),
      asksFor(
        "stakeholder-update",
        "The business asks for its report for the period to be approved and sent to the people who own shares in it.",
        { from: ["financial-statement.period_start", "financial-statement.period_end", "ownership.classes[].name", "ownership.holders[].kind", "ownership.grants[].holder"], by: "worked out by code" },
        ["financial-statement.id"],
      ),
    ],
    reads: [
      {
        record: FinancialStatement, fields: ["id", "kind", "status", "entity", "period_start", "period_end", "figures[].line", "figures[].amount.value", "figures[].prior_amount.value", "figures[].explanation", "disclosures[].text"],
        missing: {
          nobodyLooked: stop("There is no report without statements for the period."),
          beingMade: wait(14, "ask a person", "Only approved statements go out. If the filing date is near, the founder decides whether to ask for more time."),
          lookedAndNone: stop("No statements are due for this period, so there is no report."),
          doesNotApply: goOn("Leave out a statement the business does not have to make, and say why."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the approved version. A report is never made from figures nobody here can read."),
        },
        notGoodEnough: askMaker(5, "stop", "Name what is missing or not approved. Nothing goes to an authority or an owner before that is settled."),
        changed: startAgain("Make a new version beside the one sent. If the first was filed, ask a person whether it must be corrected with the authority."),
        takenBack: stop("Withdraw any open request. If the report was already filed or sent, tell the founder at once."),
      },
      {
        record: Obligation, fields: ["id", "title", "kind", "authority", "basis", "recurrence", "due_date", "prep_days", "owner", "status"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask whether the law requires a report. The one for the owners is prepared meanwhile."),
          beingMade: wait(7, "ask a person", "Prepare the report now, and ask for it to be filed when the duty and its date are known."),
          lookedAndNone: goOn("No authority requires a report, so only the owners get one."),
          doesNotApply: goOn("The duty does not bind a business of this size or kind, so only the owners get a report."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask which authority, which form and what date."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the next date where the one it carries has passed. The earliest likely date counts until then."),
        changed: startAgain("Raise the request again with the new date or form, and withdraw the open one."),
        takenBack: goOn("Withdraw the request to file. The report for the owners goes on."),
      },
      {
        record: Ownership, fields: ["classes[].id", "classes[].name", "holders[].id", "holders[].kind", "grants[].holder", "grants[].class", "grants[].amount"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "File without waiting if the form does not ask who owns the business. Hold the owners' copy until somebody says who they are."),
          beingMade: wait(7, "go on without it", "A share issue is being written up. After a week use the last agreed list with its date."),
          lookedAndNone: goOn("The founder owns everything, so nobody else is owed a report."),
          doesNotApply: goOn("The business has no shares, so list its members or partners where the form asks for them."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the classes and totals. Names go in only where the law asks for them."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Every holding must name a class and a holder that are on the list, or the report may go to the wrong people."),
        changed: startAgain("Use the holdings at the end of the period, and mention a later change as something that happened since."),
        takenBack: startAgain("Correct the list in a new version, and tell anyone who was sent the wrong one."),
      },
      {
        record: Risk, fields: ["title", "category", "status", "review_date"],
        missing: {
          nobodyLooked: askMaker(7, "ask a person", "Ask the founder for the main risks where the form requires them."),
          beingMade: wait(5, "go on without it", "After five days use the risks already agreed."),
          lookedAndNone: useInstead("a person", "A business with no risks is hard to believe, so ask the founder to confirm before it is printed."),
          doesNotApply: goOn("A small business's form does not ask for risks, so leave them out."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask which risks may be told to people outside."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask the founder to look again at a risk whose review day has passed. After five days leave it out and say so."),
        changed: startAgain("Update a report that has not gone out. One that has gone out waits for the next period unless the law asks for notice."),
        takenBack: goOn("Leave a closed risk out of the next version."),
      },
    ],
    worksOut: [{ what: "How the main figures moved from the earlier period", from: ["financial-statement.figures[].amount.value", "financial-statement.figures[].prior_amount.value"] }],
    waitsFor: [],
  },
  {
    activity: E9_3_4_7,
    writes: [asksFor(
      "filing",
      "The business asks for a financial return that a regulator requires, other than the annual or quarterly report, to be signed and filed.",
      { from: ["obligation.title", "obligation.authority", "obligation.basis", "obligation.due_date", "financial-statement.period_end", "tax-registration.company_id"], by: "worked out by code" },
      ["obligation.id", "financial-statement.id"],
    )],
    reads: [
      {
        record: Obligation, fields: ["id", "title", "kind", "authority", "basis", "recurrence", "due_date", "prep_days", "owner", "status"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Nobody has checked which returns the law requires, and a missed one can cost a fine."),
          beingMade: wait(5, "ask a person", "The duty is being written up, and the return cannot be shaped before its form is known."),
          lookedAndNone: stop("No regulator asks for a return, so none is made. That is a good result."),
          doesNotApply: stop("The duty does not bind this business, so no return is made."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask which regulator, which form and what date."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the next date where the one it carries has passed. The earliest likely date counts until then."),
        changed: startAgain("Shape the return to the new form or date, and replace the open request."),
        takenBack: stop("Withdraw the open request. A return already filed stays on file."),
      },
      {
        record: FinancialStatement, fields: ["id", "status", "entity", "period_start", "period_end", "basis", "figures[].line", "figures[].taxonomy_element", "figures[].amount.value", "disclosures[].topic", "disclosures[].text"],
        missing: {
          nobodyLooked: stop("The form's lines are filled from the statements, so there is no return without them."),
          beingMade: wait(10, "ask a person", "If the date is near, a person decides whether to file estimates marked as such or ask for more time."),
          lookedAndNone: goOn("The business had no activity in the period. File a return of zeros where the regulator still wants one."),
          doesNotApply: goOn("This return asks for facts and not for figures from the statements."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the lines the form needs. A figure is never filled in unseen."),
        },
        notGoodEnough: askMaker(5, "stop", "Name the line of the form that no figure answers. A wrong figure to a regulator is worse than a late one."),
        changed: startAgain("Make a new version. If the first was filed, ask a person whether it must be corrected with the regulator."),
        takenBack: stop("Withdraw the open request. If the return was already filed on those figures, tell the founder at once."),
      },
      {
        record: TaxRegistration, fields: ["status", "company_id", "registration_name", "authority"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask for the number the business reports under, and prepare the rest meanwhile."),
          beingMade: wait(10, "ask a person", "The number has been applied for, and most forms can say so."),
          lookedAndNone: useInstead("a person", "Ask whether the regulator gives its own number or none is needed."),
          doesNotApply: goOn("The regulator does not ask for this number."),
          mayNotBeSeen: goOn("Leave the number blank for the person who signs to fill in."),
        },
        notGoodEnough: askMaker(3, "ask a person", "The name and number must match what the authority holds, or the return is refused."),
        changed: startAgain("Put the new number or name on a return that has not been filed."),
        takenBack: askMaker(5, "ask a person", "The registration has ended, so ask whether a last return is due."),
      },
    ],
    worksOut: [{ what: "The amount for each line of the form, and which are estimates", from: ["financial-statement.figures[].line", "financial-statement.figures[].taxonomy_element", "financial-statement.figures[].amount.value", "financial-statement.disclosures[].topic", "financial-statement.disclosures[].text"] }],
    waitsFor: ["group-company"],
  },
];
