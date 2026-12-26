// Treasury operations (9.7): what the activities that write no record on main should write.
import { Contract } from "../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { MoneyAccount } from "../../../records/types/money-account.record.ts";
import { MoneySummary } from "../../../records/types/money-summary.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Partner } from "../../../records/types/partner.record.ts";
import { Party } from "../../../records/types/party.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { PolicyException } from "../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { Quote } from "../../../records/types/quote.record.ts";
import { Raise } from "../../../records/types/raise.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Risk } from "../../../records/types/risk.record.ts";
import { E9_7_1_8, E9_7_2_5, E9_7_2_8, E9_7_3_7, E9_7_4_2, E9_7_4_3, E9_7_4_4, E9_7_5_2, E9_7_5_3, E9_7_5_4 } from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type Fills, type SilentActivity } from "./shape.ts";

/** The parts of a new decision that are filled the same way whatever is being decided. */
const newDecision: readonly Fills[] = [
  { field: "id", from: ["a new id made from the question and the date"], by: "worked out by code" },
  { field: "status", from: ["open, until a person answers it"], by: "worked out by code" },
];

/** The parts of a new request that are filled the same way whatever is asked for. */
const newRequest: readonly Fills[] = [
  { field: "id", from: ["the record type wanted and what the request is about"], by: "worked out by code" },
  { field: "from", from: ["the number of this activity"], by: "worked out by code" },
  { field: "raised", from: ["the day it is raised"], by: "worked out by code" },
  { field: "status", from: ["a new request always starts as requested"], by: "worked out by code" },
];

export const treasuryActivities: readonly SilentActivity[] = [
  {
    activity: E9_7_1_8,
    writes: [
      {
        record: Request,
        asserts: "Finance asked for the bank links to be set up so that they keep to these rules.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["the record type asked for, which is always connection, because IT keeps how the bank is reached"], by: "worked out by code" },
          { field: "about", from: ["money-account.name", "risk.title", "policy.limits[].amount.value"], by: "answered by a model" },
          { field: "basis[]", from: ["money-account.id", "risk.id"], by: "copied" },
        ],
      },
    ],
    reads: [
      {
        record: MoneyAccount, fields: ["id", "name", "party"],
        missing: {
          nobodyLooked: askMaker(7, "ask a person", "Ask for the list of bank accounts, because a rule that misses an account leaves it open."),
          beingMade: wait(7, "go on without it", "Wait for the list, then write the rules for the accounts known and say which are not covered."),
          lookedAndNone: stop("The business has no bank account, so there is nothing to protect yet."),
          doesNotApply: stop("The business holds no money of its own, so it needs no rules on bank access."),
          mayNotBeSeen: goOn("The rules need only the account's name and bank, never its number or balance."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which bank holds the account, and write the general rules meanwhile."),
        changed: startAgain("A new account or bank means the rules are read again, and the approved ones stand until a person approves new ones."),
        takenBack: stop("With no account left there is nothing to protect. A closed account among others is only left out of the next request."),
      },
      {
        record: Risk, fields: ["id", "title", "cause", "consequence", "category", "status", "related[]"],
        missing: {
          nobodyLooked: goOn("Start from the usual dangers, a stolen sign in and a false payment, and say that no one has listed the business's own."),
          beingMade: goOn("Draft the rules now and check them against the risks when they arrive."),
          lookedAndNone: goOn("Keep the basic rules, because any account that can pay out needs them."),
          doesNotApply: goOn("Keep the basic rules, because any account that can pay out needs them."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the titles alone, which are enough to write a rule."),
        },
        notGoodEnough: goOn("Answer the risks that say which account they are about. Name the ones that do not, and keep the usual rules for them."),
        changed: startAgain("Check each rule against the changed risk and draft a new version only if a rule no longer answers it."),
        takenBack: goOn("Keep the rule and mark that the risk behind it is gone, so a person can drop it at the next review."),
      },
      {
        record: People, fields: ["people[].id", "people[].role", "people[].hats[]"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder who may see, prepare and release payments."),
          beingMade: wait(5, "ask a person", "Wait for the list of people, then ask the founder for the names."),
          lookedAndNone: useInstead("a person", "Ask the founder, because somebody opened the account."),
          doesNotApply: goOn("One person runs the business, so nobody can release what another prepared. Set a lower ceiling and a later check of the statement instead."),
          mayNotBeSeen: goOn("Write the rules by role and let the founder put the names to them."),
        },
        notGoodEnough: goOn("Write the rules by role where a name is missing."),
        changed: startAgain("When someone joins, leaves or changes role, check that two different people still prepare and release."),
        takenBack: stop("Hold the draft, because a rule that names the wrong person gives them a way in."),
      },
      {
        record: Policy, fields: ["topic", "status", "rules[].text", "limits[].name", "limits[].amount.value"],
        missing: {
          nobodyLooked: goOn("Write the rules on their own and say that no treasury policy was found."),
          beingMade: wait(10, "go on without it", "Wait for the treasury policy so that the two do not disagree, then go on and mark what to compare."),
          lookedAndNone: goOn("Write the rules on their own, because nothing exists for them to contradict."),
          doesNotApply: goOn("Write the rules on their own."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the payment limits alone, so that no second figure is made."),
        },
        notGoodEnough: goOn("Follow the rules already approved and list the ones that are unclear."),
        changed: startAgain("Drop from the draft any rule or limit the treasury policy now sets itself."),
        takenBack: goOn("Keep these rules in force and ask a person whether they still agree with what replaces the treasury policy."),
      },
    ],
    worksOut: [{ what: "Whether any one person could both prepare and release a payment", from: ["people.people[].id", "people.people[].hats[]"] }],
    waitsFor: ["money-account"],
  },
  {
    activity: E9_7_2_5,
    writes: [{
      record: DecisionRecord,
      asserts: "The business chose which bills to chase sooner and which payments to send later, and why.",
      answer: ["policy.limits[].amount.value", "policy.rules[].text", "a person where the policy sets no limit or the choice goes past it"],
      fields: [
        ...newDecision,
        { field: "question", from: ["forecast.lines[].period", "forecast.lines[].amount.value"], by: "worked out by code" },
        { field: "decides.record", from: ["the payment record, whose dates follow from the answer"], by: "worked out by code" },
        { field: "candidates[].id", from: ["the order the choices are listed in"], by: "worked out by code" },
        { field: "candidates[].label", from: ["invoice.due_date", "invoice.payable_amount.value", "financial-instrument.limit.value"], by: "worked out by code" },
        { field: "candidates[].why", from: ["invoice.payment_terms", "obligation.cure", "financial-instrument.rate_percent"], by: "answered by a model" },
        { field: "candidates[].proposed_by.kind", from: ["an agent, because this activity puts each choice forward"], by: "worked out by code" },
        { field: "reasons[].claim", from: ["invoice.payment_terms", "obligation.cure", "financial-instrument.rate_percent", "policy.limits[].amount.value"], by: "answered by a model" },
        { field: "reasons[].kind", from: ["whether the reason speaks for or against the choice"], by: "answered by a model" },
        { field: "outcomes[].id", from: ["the choice the result belongs to"], by: "worked out by code" },
        { field: "outcomes[].projected", from: ["forecast.lines[].amount.value", "invoice.payable_amount.value"], by: "worked out by code" },
        { field: "outcomes[].by", from: ["forecast.lines[].period"], by: "copied" },
        { field: "due", from: ["forecast.lines[].period"], by: "worked out by code" },
      ],
    }],
    reads: [
      {
        record: MoneySummary, fields: ["as_of", "cash.amount", "cash.currency"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder for today's bank balance."),
          beingMade: wait(1, "ask a person", "The bank figures are being read, so wait a day for them."),
          lookedAndNone: goOn("There is no money in the bank, which is a real answer and makes the choice urgent."),
          doesNotApply: stop("The business holds no money, so there are no payments to time."),
          mayNotBeSeen: askMaker(1, "ask a person", "Ask for the total alone, without the accounts behind it."),
        },
        notGoodEnough: askMaker(1, "ask a person", "Ask for a fresh balance when the last one is more than a week old."),
        changed: startAgain("A new balance is compared with the forecast, and the question is asked again only if the shortfall moves."),
        takenBack: stop("Do not move any payment on a balance that was withdrawn, and tell the person which choice rested on it."),
      },
      {
        record: Forecast, fields: ["kind", "status", "lines[].period", "lines[].measure", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Use the bills and duties already dated, and say that expected sales are not counted."),
          beingMade: wait(3, "go on without it", "Wait for the forecast, then decide from the bills and duties already dated."),
          lookedAndNone: goOn("Use the bills and duties already dated, and say that expected sales are not counted."),
          doesNotApply: goOn("Use the bills and duties already dated."),
          mayNotBeSeen: askMaker(2, "go on without it", "Ask for the total in and out for each week, without the pay lines."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask for the weeks that are missing and decide on the weeks that are there."),
        changed: startAgain("Ask again only if the week cash runs short, or the amount, has changed."),
        takenBack: goOn("Work from dated bills and duties, and mark the earlier choice as resting on a forecast that was withdrawn."),
      },
      {
        record: Invoice, fields: ["direction", "status", "due_date", "payment_terms", "payable_amount.value", "customer", "supplier"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the open bills, because without them there is nothing to bring forward or put back."),
          beingMade: goOn("Decide on the bills already entered and add the rest when they arrive."),
          lookedAndNone: goOn("No bill is open either way, so the choice is only about borrowing or spending less."),
          doesNotApply: goOn("The business is paid at once and pays at once, so look at borrowing and spending instead."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the dates and amounts without the names."),
        },
        notGoodEnough: goOn("Leave out a bill with no due date or amount, and list it."),
        changed: startAgain("Weigh the changed bill again if it was one of the choices."),
        takenBack: startAgain("Take the bill out of the choices and work out the gap again."),
      },
      {
        record: Payment, fields: ["invoice", "direction", "status", "amount.value", "requested_execution_date", "value_date"],
        missing: {
          nobodyLooked: askMaker(2, "stop", "Ask for the payments, because a bill already paid would be counted as money still owed."),
          beingMade: goOn("Treat a payment not yet released as one that can still move."),
          lookedAndNone: goOn("Nothing has been paid, so every open bill is owed in full."),
          doesNotApply: goOn("Every open bill is owed in full."),
          mayNotBeSeen: askMaker(2, "stop", "Ask how much is still owed on each bill, without the pay lines or bank details."),
        },
        notGoodEnough: goOn("Leave out a payment that cannot be matched to a bill, and list it."),
        changed: startAgain("A payment that has left can no longer be put back, so take it out of the choices."),
        takenBack: startAgain("A cancelled payment is owed again and has no day to move, so count the bill as owed and take the later day out of the choices."),
      },
      {
        record: Obligation, fields: ["title", "kind", "due_date", "cure", "status"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask which wages, taxes and loan payments fall due, and put back nothing until they answer."),
          beingMade: wait(3, "ask a person", "Wait for the list, because one missed tax date can cost more than the cash it frees."),
          lookedAndNone: goOn("No fixed duty falls due in these weeks, so every payment may be weighed."),
          doesNotApply: goOn("No fixed duty falls due in these weeks, so every payment may be weighed."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask for the dates and totals alone, without anyone's pay."),
        },
        notGoodEnough: goOn("Treat a duty with no stated cost of being late as one that may not be late."),
        changed: startAgain("Check that nothing put back is now a payment that may not be late."),
        takenBack: goOn("Treat the money set aside for that duty as free from now on."),
      },
      {
        record: Policy, fields: ["topic", "status", "rules[].text", "limits[].name", "limits[].amount.value"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder to decide, because no limit has been set."),
          beingMade: useInstead("a person", "Ask the founder to decide this one, because cash will not wait for the policy."),
          lookedAndNone: useInstead("a person", "Ask the founder to decide, because no limit has been set."),
          doesNotApply: useInstead("a person", "Ask the founder to decide."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask for the least cash to keep and how late a supplier may be paid."),
        },
        notGoodEnough: useInstead("a person", "Ask the founder whenever the policy does not clearly cover the choice."),
        changed: startAgain("Check choices not yet carried out against the new limits."),
        takenBack: useInstead("a person", "Ask the founder to confirm the choices not yet carried out."),
      },
      {
        record: FinancialInstrument, fields: ["kind", "status", "limit.value", "rate_percent", "maturity_date"],
        missing: {
          nobodyLooked: goOn("Weigh the other choices and say that nobody has checked what could be borrowed."),
          beingMade: goOn("Leave out a credit line that is not signed, because it cannot be drawn."),
          lookedAndNone: goOn("The business has nothing to borrow from, so leave that choice out."),
          doesNotApply: goOn("The business does not borrow, so leave that choice out."),
          mayNotBeSeen: askMaker(2, "go on without it", "Ask only how much could be drawn and at what rate."),
        },
        notGoodEnough: goOn("Leave out a line with no limit or rate, and name it."),
        changed: startAgain("Weigh borrowing again at the new limit or rate if the choice is still open."),
        takenBack: startAgain("Take the line out of the choices, and ask again if the gap was to be met from it."),
      },
    ],
    worksOut: [
      { what: "The week cash runs short, and by how much", from: ["money-summary.cash.amount", "forecast.lines[].amount.value", "forecast.lines[].period"] },
      { what: "What is still owed on each bill", from: ["invoice.payable_amount.value", "payment.amount.value", "payment.invoice"] },
      { what: "How many days of cash each choice frees", from: ["invoice.due_date", "payment.requested_execution_date", "forecast.lines[].period"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_7_2_8,
    writes: [
      {
        record: Invoice,
        beyondTheDesign: "The design keeps only the choice. Which charges were wrong is the reason for it.",
        asserts: "These charges on the bank's fee bill are wrong. Only the list of what is wrong changes on the bill.",
        fields: [
          { field: "exceptions[].kind", from: ["invoice.lines[].quantity", "invoice.lines[].unit_price.value", "quote.lines[].unit_price.value"], by: "worked out by code" },
          { field: "exceptions[].line", from: ["invoice.lines[].description"], by: "copied" },
          { field: "exceptions[].detail", from: ["invoice.lines[].unit_price.value", "quote.lines[].unit_price.value", "payment.method", "payment.value_date"], by: "worked out by code" },
          { field: "exceptions[].found_on", from: ["the day the difference was found"], by: "worked out by code" },
        ],
      },
      {
        ...asksFor("interaction", "Finance asked for the talk with the bank about its fees to be put on record, with what the bank answers.",
          { from: ["money-account.party", "invoice.invoice_number", "the charges found to be wrong here"], by: "worked out by code" }, ["money-account.id", "invoice.id"]),
        beyondTheDesign: "The design keeps only the choice. What the bank answers is recorded nowhere else.",
      },
      {
        record: DecisionRecord,
        asserts: "The business chose to accept the bank's fees, change what it uses, or move to another bank, for these reasons.",
        answer: ["the founder, who signs any new terms with a bank"],
        fields: [
          ...newDecision,
          { field: "question", from: ["money-account.name", "invoice.payable_amount.value"], by: "worked out by code" },
          { field: "options", from: ["accept the fees, change the services used, or move bank"], by: "worked out by code" },
          { field: "reasons[].claim", from: ["invoice.lines[].line_amount.value", "quote.lines[].unit_price.value"], by: "answered by a model" },
          { field: "reasons[].kind", from: ["whether the reason speaks for or against the choice"], by: "answered by a model" },
        ],
      },
    ],
    reads: [
      {
        record: MoneyAccount, fields: ["id", "name", "party"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask which accounts the business has, because fees belong to an account."),
          beingMade: wait(7, "go on without it", "Wait for the account, and look at the accounts already listed."),
          lookedAndNone: stop("The business has no bank account, so it pays no bank fees."),
          doesNotApply: stop("The business has no bank account, so it pays no bank fees."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the account's name and bank, never its number."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which bank holds the account, and check the fees meanwhile."),
        changed: startAgain("Use the new name in a question still open, and from the next bill on."),
        takenBack: askMaker(5, "stop", "The account is no longer on record, so ask whose it was before its last fee bill is checked."),
      },
      {
        record: Invoice, fields: ["id", "direction", "status", "supplier", "invoice_number", "issue_date", "lines[].description", "lines[].quantity", "lines[].unit_price.value", "lines[].line_amount.value", "payable_amount.value"],
        missing: {
          nobodyLooked: askMaker(10, "ask a person", "Ask for the bank's fee statement to be entered as a bill, or for the founder to fetch it."),
          beingMade: wait(10, "ask a person", "Wait for the fee statement to be entered."),
          lookedAndNone: goOn("The bank charged nothing this period, so note that and compare nothing."),
          doesNotApply: stop("The account has no fees, so there is nothing to talk to the bank about."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the fee lines alone."),
        },
        notGoodEnough: askMaker(10, "ask a person", "Ask the bank for a statement that shows each service, its quantity and its price."),
        changed: startAgain("Compare a corrected bill afresh, but not when the only change is the list written here."),
        takenBack: stop("Ask the bank for nothing, because it withdrew the bill."),
      },
      {
        record: Quote, fields: ["direction", "status", "supplier", "party", "valid_until", "lines[].description", "lines[].unit_price.value"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder for the price list the bank gave when the account was opened."),
          beingMade: wait(10, "go on without it", "Wait for the bank's price list, then check only quantities and repeated charges."),
          lookedAndNone: goOn("No price was agreed, so check quantities and repeated charges, and ask the bank for its price list."),
          doesNotApply: goOn("The bank charges its public prices, so check quantities and repeated charges."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the prices of the services billed."),
        },
        notGoodEnough: goOn("Compare the services that have a price, and list the rest as not checked."),
        changed: startAgain("Compare bills dated after the change with the new prices, and leave settled ones alone."),
        takenBack: goOn("Stop calling a charge wrong on price until a price is agreed again."),
      },
      {
        record: Payment, fields: ["money_account", "method", "direction", "value_date", "returned", "bank_charges.amount.value"],
        missing: {
          nobodyLooked: goOn("Check prices only, and say that the number of payments was not checked."),
          beingMade: goOn("Count the payments the bank has reported, and count again when the rest arrive."),
          lookedAndNone: goOn("No payment moved, so any charge for one is wrong."),
          doesNotApply: goOn("Check prices only."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only how many payments of each kind there were, because some are wages."),
        },
        notGoodEnough: goOn("Leave out a payment with no method or date. When none is left, check prices only and say that the number was not checked."),
        changed: startAgain("Count again if the bill has not been settled with the bank."),
        takenBack: startAgain("Keep a returned payment in the count, because the bank may still charge for it."),
      },
    ],
    worksOut: [
      { what: "What the bank should have charged", from: ["quote.lines[].unit_price.value", "invoice.lines[].quantity", "payment.method", "payment.value_date"] },
      { what: "What the bank has cost the business over the last twelve months", from: ["invoice.payable_amount.value", "invoice.issue_date", "payment.bank_charges.amount.value"] },
    ],
    waitsFor: ["money-account"],
  },
  {
    activity: E9_7_3_7,
    writes: [],
    because: "It adds up what the payments and the books already say about each subsidiary's account, and the parent and the subsidiary see the result in the account statement.",
    reads: [
      {
        record: MoneyAccount, fields: ["id", "name", "party"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask which subsidiary each account belongs to, because a statement sent to the wrong one shows it another's money."),
          beingMade: wait(5, "stop", "The account is being opened, so its first statement waits."),
          lookedAndNone: stop("No subsidiary has an account with the parent, so there is no statement to send."),
          doesNotApply: stop("The business has no subsidiaries, so there is no statement to send."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the account's name and its owner."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask who owns the account before anything is sent."),
        changed: goOn("Use the new name or owner from the next statement on."),
        takenBack: askMaker(5, "stop", "The account is no longer on record, so ask whose it was before a last statement is sent."),
      },
      {
        record: Payment, fields: ["money_account", "direction", "amount.value", "value_date", "status", "remittance_information", "on_behalf_of", "returned"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the period's payments, because a statement without them would be wrong."),
          beingMade: goOn("Show a payment that has not settled apart, as sent and not yet settled."),
          lookedAndNone: goOn("Nothing moved in the period, so the statement shows that the balance stood still."),
          doesNotApply: goOn("The account moves only by entries in the books, so show those."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the amounts and dates with a general description, because some may be wages."),
        },
        notGoodEnough: askMaker(3, "go on without it", "List a payment with no date or description as a question on the statement."),
        changed: startAgain("Draw a corrected statement and keep the one already sent beside it."),
        takenBack: stop("Hold the statement until the return is booked, because the books still count the money."),
      },
      {
        record: JournalEntry, fields: ["entry_date", "status", "source", "memo", "lines[].account", "lines[].debit.value", "lines[].credit.value", "counterparty_entity"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the entries, because the balance cannot be worked out without them."),
          beingMade: wait(5, "stop", "Interest and fees are still being booked, so wait for them before giving a closing balance."),
          lookedAndNone: goOn("Nothing was booked before or during the period, so the account opens at nothing."),
          doesNotApply: stop("The account is not kept in the books, so it has no balance to report."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the entries on this one account only."),
        },
        notGoodEnough: stop("Hold the statement when the entries and the payments do not agree, and show the difference to the finance lead."),
        changed: startAgain("Draw a corrected statement and keep the one already sent beside it."),
        takenBack: stop("Hold the statement, because the payments no longer agree with the books once an entry is withdrawn."),
      },
      {
        record: LedgerAccount, fields: ["id", "name", "status", "money_account"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask which ledger account holds each in-house account, because the entries name only the ledger account."),
          beingMade: wait(5, "stop", "The ledger account is being opened, so the first statement waits."),
          lookedAndNone: stop("The account is not kept in the books, so it has no balance to report."),
          doesNotApply: stop("The account is not kept in the books, so it has no balance to report."),
          mayNotBeSeen: askMaker(3, "stop", "Ask only which ledger account belongs to the in-house account."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask which in-house account the ledger account stands for."),
        changed: goOn("Only the link to the in-house account matters, so a new name changes no figure."),
        takenBack: stop("Hold the statement, because a retired ledger account no longer says where the balance is kept."),
      },
      {
        record: Contract, fields: ["contract_type", "status", "counterparty", "terms[].text"],
        missing: {
          nobodyLooked: goOn("Leave the time to question a mistake off the statement, and say that nobody looked for the agreement."),
          beingMade: goOn("Send the statement and say that the agreement is not signed yet."),
          lookedAndNone: goOn("Send the statement without a time to question it, and say that no agreement was found."),
          doesNotApply: goOn("Send the statement without a time to question it."),
          mayNotBeSeen: goOn("Send the statement without a time to question it."),
        },
        notGoodEnough: goOn("Leave the time to question a mistake off, and say that the agreement does not give one."),
        changed: goOn("Use the new term from the next statement on."),
        takenBack: goOn("Leave the term off from the next statement on."),
      },
    ],
    worksOut: [
      { what: "The balance at the start and at the end of last month, credits less debits", from: ["ledger-account.money_account", "journal-entry.entry_date", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "The interest and fees added last month", from: ["journal-entry.source", "journal-entry.entry_date", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value"] },
      { what: "Payments sent and not yet settled", from: ["payment.status", "payment.value_date", "payment.amount.value"] },
      { what: "What the agreement says about questioning a mistake", from: ["contract.terms[].text"] },
    ],
    waitsFor: ["money-account"],
  },
  {
    activity: E9_7_4_2,
    writes: [
      {
        record: DecisionRecord,
        beyondTheDesign: "The design only asks for the relationship to be recorded. Choosing the bank or broker comes first.",
        asserts: "The business agreed or refused to deal with this bank or broker, for these reasons.",
        answer: ["the founder, who signs the firm's terms"],
        fields: [
          ...newDecision,
          { field: "question", from: ["party.name", "raise.ask.instrument"], by: "worked out by code" },
          { field: "decides.record", from: ["the partner record that would hold the relationship"], by: "worked out by code" },
          { field: "options", from: ["approve the firm, approve it for some uses, or refuse it"], by: "worked out by code" },
          { field: "reasons[].claim", from: ["party.legal_name", "party.identifiers[].value", "policy.rules[].text"], by: "answered by a model" },
          { field: "reasons[].kind", from: ["whether the reason speaks for or against the firm"], by: "answered by a model" },
        ],
      },
      {
        record: Request,
        asserts: "Finance asked for the bank or broker to be put on record as proposed for this use, until the founder approves it.",
        fields: [
          ...newRequest,
          { field: "wants", from: ["the record type asked for, which is always partner, because External relationships keeps it"], by: "worked out by code" },
          { field: "about", from: ["party.name", "raise.ask.instrument", "partner.purpose", "partner.contacts[].role"], by: "worked out by code" },
          { field: "basis[]", from: ["party.id", "raise.id", "the question opened here about the firm"], by: "copied" },
        ],
      },
    ],
    reads: [
      {
        record: Party, fields: ["id", "name", "legal_name", "country", "identifiers[].scheme", "identifiers[].value"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder for the firm's full legal name and where it is licensed."),
          beingMade: wait(5, "ask a person", "Wait for the firm's details to be entered."),
          lookedAndNone: stop("No firm has been put forward, so there is nobody to approve."),
          doesNotApply: stop("The business uses no bank or broker beyond the ones it has."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the firm's name and licence, because it cannot be approved unseen."),
        },
        notGoodEnough: askMaker(10, "stop", "Ask the firm for its licence number, and do not approve it without one."),
        changed: startAgain("Look at the firm again if its legal name, country or licence changed, and leave the earlier answer beside it."),
        takenBack: stop("Close the question, and tell the founder if the firm was already approved."),
      },
      {
        record: Partner, fields: ["party", "status", "purpose", "contacts[].party", "contacts[].role", "agreement", "renews_on"],
        missing: {
          nobodyLooked: goOn("Treat the firm as new, and say that nobody checked for earlier dealings."),
          beingMade: wait(5, "go on without it", "A record is already on its way, so wait before asking for a second one."),
          lookedAndNone: goOn("The firm is new to the business, so ask it every question."),
          doesNotApply: goOn("The firm is new to the business, so ask it every question."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only whether the business already deals with the firm."),
        },
        notGoodEnough: goOn("Name the missing contact or purpose in the request, so it is put right."),
        changed: startAgain("Ask about the firm again only if what it is used for has changed, never because the record asked for here has arrived."),
        takenBack: goOn("The earlier relationship has ended, so judge the firm as new and say so in the request."),
      },
      {
        record: Raise, fields: ["id", "status", "ask.instrument", "ask.amount", "milestone", "targets[].investor"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder what the firm is wanted for."),
          beingMade: goOn("Judge the firm now, because approving it does not commit the business to raising money."),
          lookedAndNone: goOn("No money is being raised, so judge the firm for the everyday services it would give."),
          doesNotApply: goOn("No money is being raised, so judge the firm for the everyday services it would give."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only what kind of loan or service is wanted."),
        },
        notGoodEnough: useInstead("a person", "Ask the founder what kind of money is wanted."),
        changed: startAgain("Check that the firm is still right for the new kind or size of money."),
        takenBack: goOn("No money is being raised any more, so judge the firm for the everyday services it would give."),
      },
      {
        record: Policy, fields: ["topic", "status", "rules[].text", "limits[].text", "limits[].amount.value"],
        missing: {
          nobodyLooked: goOn("Put the firm to the founder without a rule to judge it by, and say so."),
          beingMade: wait(10, "go on without it", "Wait for the investment policy, because the firm must confirm it has read it."),
          lookedAndNone: goOn("Put the firm to the founder without a rule to judge it by, and say so."),
          doesNotApply: goOn("The firm would hold no investments, so the investment policy does not bind it."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the rules on whom the business may deal with."),
        },
        notGoodEnough: goOn("Judge by the rules that are clear, and show the founder the ones that are not."),
        changed: startAgain("Check approved firms against the new rules at their next review, or now if a rule bars one."),
        takenBack: goOn("Leave approvals as they stand and put new firms to the founder."),
      },
    ],
    worksOut: [],
    waitsFor: ["credit-review"],
  },
  {
    activity: E9_7_4_3,
    writes: [],
    because: "It works out how much cash could be reached in time and whether it is above the least the business agreed to keep. The founder sees it in the liquidity report, and the decision on when to pay and collect answers a shortfall.",
    reads: [
      {
        record: MoneySummary, fields: ["as_of", "cash.amount", "cash.currency", "runway_months"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask the founder for today's bank balance."),
          beingMade: wait(1, "ask a person", "The bank figures are being read, so wait a day for them."),
          lookedAndNone: goOn("There is no cash, which the report says first."),
          doesNotApply: stop("The business holds no money, so there is nothing to report."),
          mayNotBeSeen: askMaker(1, "stop", "Ask for the total alone, because the report means nothing without it."),
        },
        notGoodEnough: askMaker(1, "go on without it", "Ask for a fresh balance when the last one is more than a week old, and show the old one with its date."),
        changed: startAgain("Draw a new report with the new balance and its date."),
        takenBack: askMaker(1, "stop", "Mark the last report as resting on a balance that was withdrawn, and ask for one to draw a new report from."),
      },
      {
        record: FinancialInstrument, fields: ["id", "kind", "status", "principal.value", "days_to_cash", "maturity_date", "limit.value", "valuations[].amount.value", "valuations[].as_of"],
        missing: {
          nobodyLooked: goOn("Report bank cash alone, and say that nobody listed investments or credit lines."),
          beingMade: goOn("Leave out a deal that is not signed, because its money cannot be reached."),
          lookedAndNone: goOn("The business has no investments or credit lines, so bank cash is all there is."),
          doesNotApply: goOn("The business has no investments or credit lines, so bank cash is all there is."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask how much could be reached within a week and within a month."),
        },
        notGoodEnough: goOn("Do not count a holding as ready cash unless it says how long it takes to sell."),
        changed: startAgain("Draw a new report with the new terms."),
        takenBack: startAgain("Take the holding or credit line out and draw a new report."),
      },
      {
        record: JournalEntry, fields: ["status", "entry_date", "lines[].financial_instrument", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: goOn("Leave unused credit out of the total, because nobody knows how much was drawn."),
          beingMade: goOn("Use the entries already booked, and give the date they run to."),
          lookedAndNone: goOn("Nothing has been drawn, so the whole credit line is free."),
          doesNotApply: goOn("The business has no credit line, so nothing could be drawn."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only how much is drawn on each credit line."),
        },
        notGoodEnough: goOn("Leave out a credit line whose drawings cannot be told, and name it."),
        changed: startAgain("Work the unused credit out again."),
        takenBack: startAgain("Work the unused credit out again without the withdrawn entry."),
      },
      {
        record: Forecast, fields: ["kind", "status", "lines[].period", "lines[].measure", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Report what is there today, and say that the coming weeks were not looked at."),
          beingMade: wait(3, "go on without it", "Wait for the forecast, then report today's position alone."),
          lookedAndNone: goOn("Report what is there today, and say that no forecast was made."),
          doesNotApply: goOn("Report what is there today."),
          mayNotBeSeen: askMaker(2, "go on without it", "Ask for the total in and out for each week, without the pay lines."),
        },
        notGoodEnough: goOn("Use the weeks that have figures, and say where they end."),
        changed: startAgain("Draw a new report with the new figures."),
        takenBack: startAgain("Draw the report again for today alone."),
      },
      {
        record: Policy, fields: ["topic", "status", "limits[].name", "limits[].amount.value"],
        missing: {
          nobodyLooked: goOn("Report the cash, and ask the founder what the least to keep should be."),
          beingMade: goOn("Report the cash without a line to compare it with, and add the line when it is approved."),
          lookedAndNone: goOn("Report the cash, and say that no least amount has been agreed."),
          doesNotApply: goOn("Report the cash without a line to compare it with."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the least cash to keep, and nothing else."),
        },
        notGoodEnough: goOn("Report the cash, and say that the policy gives no figure."),
        changed: startAgain("Compare the cash with the new figure."),
        takenBack: goOn("Report the cash without a line to compare it with."),
      },
    ],
    worksOut: [
      { what: "Cash that could be reached today, within a week and within a month", from: ["money-summary.cash.amount", "financial-instrument.valuations[].amount.value", "financial-instrument.principal.value", "financial-instrument.days_to_cash"] },
      { what: "Credit still free to draw", from: ["financial-instrument.limit.value", "journal-entry.lines[].credit.value", "journal-entry.lines[].debit.value"] },
      { what: "How far cash is above or below the least to keep, today and at the end of each week forecast", from: ["money-summary.cash.amount", "forecast.lines[].amount.value", "policy.limits[].amount.value"] },
    ],
    waitsFor: ["money-account"],
  },
  {
    activity: E9_7_4_4,
    writes: [],
    because: "It works out how much of the business's money rests with each bank or issuer, and the founder sees any that pass the policy's limit in the exposure report.",
    reads: [
      {
        record: FinancialInstrument, fields: ["id", "kind", "status", "counterparty", "counterparty_lei", "principal.value", "principal.currency", "maturity_date", "costs[].what", "valuations[].as_of", "valuations[].amount.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask what the business holds and with whom, because a share of an unknown total is wrong."),
          beingMade: goOn("Count what is held today, and check a new deal against the limit before it is signed."),
          lookedAndNone: goOn("The business holds no investments, so no limit can be passed."),
          doesNotApply: stop("The business places money with nobody but its own bank account."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the total held with each borrower."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask how much is placed with the borrower, and show the holding apart until that is known."),
        changed: startAgain("Add the holdings up again, and ask only if a limit is newly passed."),
        takenBack: startAgain("Take the holding out and work the shares out again."),
      },
      {
        record: Policy, fields: ["id", "topic", "status", "rules[].text", "limits[].name", "limits[].amount.value", "limits[].text"],
        missing: {
          nobodyLooked: useInstead("a person", "Show the founder the shares and ask what the most with one borrower should be."),
          beingMade: goOn("Show the shares now, and compare them when the limit is approved."),
          lookedAndNone: goOn("Show the shares, and say that no limit has been set, so none is passed."),
          doesNotApply: goOn("Show the shares without a limit to compare them with."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the limit for one borrower, and nothing else."),
        },
        notGoodEnough: useInstead("a person", "Ask the founder what the limit means when it can be read two ways."),
        changed: startAgain("Compare every borrower with the new limit."),
        takenBack: goOn("Show the shares without a limit."),
      },
      {
        record: PolicyException, fields: ["policy", "status", "reason", "approver", "expires"],
        missing: {
          nobodyLooked: goOn("Treat a passed limit as not yet allowed, and ask."),
          beingMade: wait(5, "go on without it", "Someone is already asking for leave to stay over, so wait for the answer and then show it beside the holding."),
          lookedAndNone: goOn("Nothing allows it, so mark the limit as passed."),
          doesNotApply: goOn("No limit is passed, so no leave is needed."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only whether it is allowed and until when."),
        },
        notGoodEnough: goOn("Leave that names nobody who gave it does not count, so ask."),
        changed: startAgain("Ask again if the leave now ends sooner."),
        takenBack: startAgain("The limit binds again, so ask what to do."),
      },
    ],
    worksOut: [
      { what: "How much is held with each borrower, and its share of everything invested", from: ["financial-instrument.counterparty", "financial-instrument.principal.value"] },
      { what: "How far each borrower is over or under the limit", from: ["financial-instrument.principal.value", "policy.limits[].amount.value"] },
      { what: "Leave to stay over the limit, and until when", from: ["policy-exception.policy", "policy-exception.status", "policy-exception.approver", "policy-exception.expires"] },
    ],
    waitsFor: ["credit-review"],
  },
  {
    activity: E9_7_5_2,
    writes: [],
    because: "It works out what a change in interest rates would cost, and the founder sees it in the exposure report.",
    reads: [
      {
        record: FinancialInstrument, fields: ["id", "kind", "status", "principal.value", "principal.currency", "rate_percent", "rate_basis", "rate_index.name", "rate_index.next_reset", "maturity_date", "payment_schedule[].due", "payment_schedule[].principal.value", "valuations[].amount.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the loans and investments, because the risk cannot be sized without them."),
          beingMade: goOn("Size the deals already signed, and add the new one when it is."),
          lookedAndNone: goOn("The business has no loans or investments, so it has no interest risk and nothing to decide."),
          doesNotApply: stop("Nothing the business holds or owes carries interest."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the amounts, rates and dates without the names."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask whether the rate is fixed or moves, and count it as moving until that is known."),
        changed: startAgain("Size the risk again, and mark it if it passes the policy's line."),
        takenBack: startAgain("Take the loan out, and tell the founder if a deal was made to cover it."),
      },
      {
        record: Forecast, fields: ["kind", "status", "assumptions[]", "lines[].period", "lines[].measure", "lines[].amount.value"],
        missing: {
          nobodyLooked: goOn("Size the risk on what is owed today, and say that new borrowing is not counted."),
          beingMade: wait(5, "go on without it", "Wait for the forecast, then size the risk on what is owed today."),
          lookedAndNone: goOn("Size the risk on what is owed today."),
          doesNotApply: goOn("Size the risk on what is owed today."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only how much more the business expects to borrow or repay."),
        },
        notGoodEnough: goOn("Size the risk on what is owed today, and say what the forecast lacks."),
        changed: startAgain("Ask again only if the business now expects to borrow or repay a different amount."),
        takenBack: goOn("Size the risk on what is owed today, and say the forecast was withdrawn."),
      },
      {
        record: Policy, fields: ["id", "topic", "status", "rules[].text", "limits[].name", "limits[].amount.value", "limits[].text"],
        missing: {
          nobodyLooked: useInstead("a person", "Show the founder what a one point rise would cost and ask what they would bear."),
          beingMade: wait(10, "ask a person", "Wait for the hedging policy, unless a rate is set again before then."),
          lookedAndNone: useInstead("a person", "Show the founder what a one point rise would cost and ask what they would bear."),
          doesNotApply: useInstead("a person", "Ask the founder, because no rule covers it."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask how much interest risk may be left uncovered."),
        },
        notGoodEnough: useInstead("a person", "Ask the founder where the policy gives no figure."),
        changed: startAgain("Compare the risk with the new line."),
        takenBack: useInstead("a person", "Keep the deals already made and ask the founder about any new one."),
      },
    ],
    worksOut: [
      { what: "What a one point rise in rates would cost in a year after cover, today and once the borrowing expected is added", from: ["forecast.lines[].amount.value", "financial-instrument.principal.value", "financial-instrument.rate_basis"] },
      { what: "What falls due each year", from: ["financial-instrument.payment_schedule[].due", "financial-instrument.payment_schedule[].principal.value"] },
      { what: "How much of what is owed today is left to cover under the policy", from: ["financial-instrument.principal.value", "policy.limits[].amount.value"] },
    ],
    waitsFor: ["hedge-designation", "market-rate"],
  },
  {
    activity: E9_7_5_3,
    writes: [],
    because: "It works out what a move in each currency would cost, which the founder sees in the currency position report. Whether to cover it is decided once, where currency exposure is watched, and the deals are kept in the register of hedges.",
    reads: [
      {
        record: JournalEntry, fields: ["status", "entry_date", "lines[].account", "lines[].debit.value", "lines[].debit.currency", "lines[].credit.value", "lines[].credit.currency"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the books, because the position in a currency cannot be worked out without them."),
          beingMade: goOn("Use the entries already booked, and give the date they run to."),
          lookedAndNone: goOn("Nothing is held or owed in another currency today, so look at expected sales and costs."),
          doesNotApply: stop("The business works in one currency, so it has no currency risk."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the total held and owed in each currency."),
        },
        notGoodEnough: goOn("Leave out an entry that is still a draft, and say how much was left out."),
        changed: startAgain("Work the position out again."),
        takenBack: startAgain("Work the position out again without the withdrawn entry."),
      },
      {
        record: LedgerAccount, fields: ["id", "status", "account_type"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the list of ledger accounts, because it says which lines are money held or owed and which are sales or costs."),
          beingMade: wait(3, "stop", "Wait for the list of ledger accounts, because a sale counted as money held would double the position."),
          lookedAndNone: stop("There are no ledger accounts, so the entries cannot be read."),
          doesNotApply: stop("The business keeps no books, so there is no position to work out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask only which accounts are held, which are owed and which are neither."),
        },
        notGoodEnough: askMaker(3, "stop", "Ask for the type of an account that is only proposed to be settled, because the type says what counts."),
        changed: startAgain("Work the position out again, because the type says what counts as held or owed."),
        takenBack: goOn("Keep counting what is on a retired account, because it may still be owed."),
      },
      {
        record: ExchangeRate, fields: ["base_currency", "quote_currency", "rate", "rate_date", "kind", "source"],
        missing: {
          nobodyLooked: askMaker(2, "stop", "Ask for the day's rate, because a guessed rate makes every total wrong."),
          beingMade: wait(1, "go on without it", "Wait a day, then use the last rate on record and show its date."),
          lookedAndNone: goOn("Show the amounts in their own currency and add up nothing across currencies."),
          doesNotApply: stop("The business works in one currency, so it needs no rate."),
          mayNotBeSeen: useInstead("a person", "Ask the founder for a published rate, which is open to everyone."),
        },
        notGoodEnough: askMaker(2, "go on without it", "Ask for a rate with a date and a source, and show the old one's date meanwhile."),
        changed: startAgain("Work the position out at the new rate, and keep the earlier report as it was."),
        takenBack: askMaker(2, "stop", "Ask for the rate that replaces it, and work the position out again then."),
      },
      {
        record: FinancialInstrument, fields: ["kind", "status", "derivative_type", "maturity_date", "legs[].direction", "legs[].amount.value", "legs[].amount.currency", "contract_rate.rate"],
        missing: {
          nobodyLooked: askMaker(3, "go on without it", "Ask for the currency deals, and show the position before cover with a note that says so."),
          beingMade: goOn("Leave out a deal that is not signed, because it covers nothing yet."),
          lookedAndNone: goOn("The business has no currency deals, so the whole position is uncovered."),
          doesNotApply: goOn("The business has no currency deals, so the whole position is uncovered."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only how much of each currency is covered and until when."),
        },
        notGoodEnough: goOn("Count a deal as cover only when it says how much of which currency, and name the ones that do not."),
        changed: startAgain("Work out the uncovered part again."),
        takenBack: startAgain("Take the deal out, because the money it covered is open again."),
      },
      {
        record: Forecast, fields: ["kind", "status", "lines[].period", "lines[].measure", "lines[].amount.value", "lines[].amount.currency"],
        missing: {
          nobodyLooked: goOn("Show what is held and owed today, and say that expected sales and costs are not counted."),
          beingMade: wait(5, "go on without it", "Wait for the forecast, then show today's position alone."),
          lookedAndNone: goOn("No foreign sales or costs are expected, so today's position is the whole of it."),
          doesNotApply: goOn("No foreign sales or costs are expected, so today's position is the whole of it."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the totals in each currency, without the pay lines."),
        },
        notGoodEnough: goOn("Use the lines that name a currency, and say how much was left out."),
        changed: startAgain("Work the coming months out again."),
        takenBack: startAgain("Show today's position alone."),
      },
      {
        record: Policy, fields: ["topic", "status", "limits[].name", "limits[].amount.value", "limits[].amount.currency", "limits[].text"],
        missing: {
          nobodyLooked: goOn("Show the position, and ask the founder how much may be left uncovered."),
          beingMade: goOn("Show the position now, and compare it when the policy is approved."),
          lookedAndNone: goOn("Show the position, and say that no limit has been set."),
          doesNotApply: goOn("Show the position without a limit."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only for the limit in each currency."),
        },
        notGoodEnough: goOn("Show the position, and say that the policy gives no figure."),
        changed: startAgain("Compare the position with the new limit."),
        takenBack: goOn("Show the position without a limit."),
      },
    ],
    worksOut: [
      { what: "What is held less what is owed in each foreign currency after cover", from: ["ledger-account.account_type", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "financial-instrument.legs[].amount.value"] },
      { what: "What a ten percent move in each rate would cost, with the sales and costs expected", from: ["exchange-rate.rate", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "financial-instrument.legs[].amount.value", "forecast.lines[].amount.value"] },
      { what: "How much of each foreign currency is left to cover under the policy", from: ["policy.limits[].amount.value", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "financial-instrument.legs[].amount.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_7_5_4,
    writes: [],
    because: "It works out how much each customer could cost the business if they never paid, and the founder sees it in the exposure report. What credit a customer gets is decided when their account is reviewed.",
    reads: [
      {
        record: Contract, fields: ["id", "title", "status", "counterparty", "amount.value", "amount.currency", "starts", "ends", "terms[].text"],
        missing: {
          nobodyLooked: askMaker(7, "go on without it", "Ask whether the customer or anyone else signed for the debt, and count it as unbacked meanwhile."),
          beingMade: goOn("Show the security as proposed, and do not count on it until it is signed."),
          lookedAndNone: goOn("Nobody has backed the debt, so report it as unbacked."),
          doesNotApply: goOn("The customer pays before delivery, so no security is needed."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask who backs the debt, for how much and until when."),
        },
        notGoodEnough: askMaker(7, "go on without it", "Ask for the amount and the end date, and count on nothing until both are known."),
        changed: startAgain("Take off the new amount once it is signed."),
        takenBack: startAgain("Count on nothing, because the debt is no longer backed, and tell the founder."),
      },
      {
        record: Invoice, fields: ["direction", "status", "customer", "due_date", "payable_amount.value", "payable_amount.currency"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the customer's bills, because what they owe cannot be worked out without them."),
          beingMade: goOn("Count the bills already sent, and give the date they run to."),
          lookedAndNone: goOn("The customer owes nothing, which is a good result."),
          doesNotApply: goOn("The customer pays at once, so there is no debt to watch."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the total each customer owes and how much is late."),
        },
        notGoodEnough: goOn("Count a bill with no due date as owed and not late, and name it."),
        changed: startAgain("Work out what the customer owes again."),
        takenBack: startAgain("Take the bill out and work out what the customer owes again."),
      },
      {
        record: Payment, fields: ["invoice", "direction", "status", "amount.value", "value_date", "returned"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the payments, because a customer who has paid must not be shown as owing."),
          beingMade: goOn("Show money on its way apart, and do not count it as received."),
          lookedAndNone: goOn("The customer has paid nothing yet, so all their bills stand."),
          doesNotApply: goOn("Nothing has fallen due yet, so there is no record of paying to judge."),
          mayNotBeSeen: askMaker(3, "stop", "Ask how much of each bill is paid and when, without bank details."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask which bill the money was for, and show it as not matched until then."),
        changed: startAgain("Work out what the customer owes again."),
        takenBack: startAgain("A returned payment is owed again, so add it back."),
      },
      {
        record: DecisionRecord, fields: ["id", "question", "status", "answer", "decided_at"],
        missing: {
          nobodyLooked: askMaker(5, "go on without it", "Ask what credit the customer was given, and show what they owe with no limit beside it."),
          beingMade: wait(5, "go on without it", "The customer's credit is being decided, so wait before saying they are over."),
          lookedAndNone: goOn("The customer was never given credit, so anything late is shown to the founder."),
          doesNotApply: goOn("The customer pays before delivery, so there is no limit."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask for the limit alone, not the reasons, which may hold a credit report."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the figure the answer leaves out."),
        changed: startAgain("Compare what the customer owes with the new limit."),
        takenBack: startAgain("Treat the customer as having no limit, and show what they owe to the founder."),
      },
    ],
    worksOut: [
      { what: "What each customer owes now, and how much of it is late", from: ["invoice.payable_amount.value", "invoice.due_date", "payment.amount.value"] },
      { what: "How many days late the customer usually pays", from: ["invoice.due_date", "payment.value_date"] },
      { what: "How much more each customer owes than they were allowed, after what backs the debt", from: ["decision-record.answer", "invoice.payable_amount.value", "contract.amount.value"] },
    ],
    waitsFor: ["credit-review"],
  },
];
