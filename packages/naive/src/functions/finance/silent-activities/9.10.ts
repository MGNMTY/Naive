// International funds and consolidation (9.10): what the activity that writes no record on main should write.
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { LedgerAccount } from "../../../records/types/ledger-account.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { E9_10_3 } from "../handles.ts";
import { askMaker, goOn, startAgain, useInstead, wait, type SilentActivity } from "./shape.ts";

export const internationalFundsActivities: readonly SilentActivity[] = [
  {
    activity: E9_10_3,
    writes: [{
      record: DecisionRecord,
      asserts: "The business chose to protect this much of its money in this currency, or to carry the risk, for these reasons.",
      answer: ["policy.limits[].amount.value", "policy.rules[].text", "a person, where the policy does not settle it"],
      fields: [
        { field: "id", from: ["exchange-rate.base_currency", "the day the position was worked out"], by: "worked out by code" },
        { field: "question", from: ["exchange-rate.base_currency", "invoice.due_date"], by: "worked out by code" },
        { field: "status", from: ["open, until a person answers it"], by: "worked out by code" },
        { field: "options", from: ["invoice.payable_amount.value", "exchange-rate.rate", "policy.limits[].amount.value"], by: "worked out by code" },
        { field: "reasons[].claim", from: ["invoice.payable_amount.value", "exchange-rate.rate", "policy.limits[].amount.value", "policy.rules[].text", "financial-instrument.contract_rate.rate", "forecast.lines[].amount.value"], by: "answered by a model" },
        { field: "reasons[].kind", from: ["policy.limits[].amount.value", "invoice.payable_amount.value"], by: "worked out by code" },
        { field: "reasons[].citations[].ref", from: ["the routes of the records the figures were read from"], by: "worked out by code" },
        { field: "due", from: ["invoice.due_date"], by: "worked out by code" },
        { field: "provenance.drafted_by.kind", from: ["who worded the question, which is an agent"], by: "worked out by code" },
      ],
    }],
    reads: [
      {
        record: Invoice, fields: ["direction", "status", "due_date", "payable_amount.value", "payable_amount.currency"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the open bills. A position without them would be wrong, and so would the cover."),
          beingMade: goOn("Use the bills already on record, and decide on the rest when they arrive."),
          lookedAndNone: goOn("Nothing is owed either way in another currency, so only the cash held there counts."),
          doesNotApply: goOn("The bill is in the business's own currency, so it carries no such risk."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for totals by currency and due date, without names."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask for the currency or the due date. Leave the bill out and say how large it is."),
        changed: startAgain("Work the position out again and bring an open question up to date. A decision already made stands, and the figures show how much is open now."),
        takenBack: startAgain("Take the cancelled bill out. The figures go below nought when more is covered than is still open."),
      },
      {
        record: Payment, fields: ["invoice", "status", "direction", "amount.value", "amount.currency"],
        missing: {
          nobodyLooked: askMaker(2, "stop", "Ask which bills are already paid. Counting a paid bill would cover money that no longer moves."),
          beingMade: goOn("Count a bill as open until its payment has gone through."),
          lookedAndNone: goOn("Nothing has been paid yet, so every open bill counts in full."),
          doesNotApply: goOn("The payment settles no bill in another currency, so leave it out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for what is still open on each bill."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask which bill it settles, and count the bill as open until then."),
        changed: startAgain("Work out again what is still open."),
        takenBack: startAgain("The payment came back, so count its bill as open again."),
      },
      {
        record: LedgerAccount, fields: ["id", "status", "currency", "money_account"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask which bank accounts are held in which currency."),
          beingMade: goOn("Use the accounts already set up, and name the one that is not."),
          lookedAndNone: goOn("The business holds no bank account in another currency, so only bills count."),
          doesNotApply: goOn("The account is in the business's own currency, so leave it out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for each account's currency alone."),
        },
        notGoodEnough: askMaker(3, "stop", "Ask for the account's currency, because cash put in the wrong one would reverse the answer."),
        changed: startAgain("Add the cash up again by currency."),
        takenBack: startAgain("Leave out the closed account and add the cash up again."),
      },
      {
        record: JournalEntry, fields: ["status", "entry_date", "lines[].account", "lines[].debit.value", "lines[].credit.value"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask for the balance the bank shows in each currency today."),
          beingMade: goOn("Use the balance posted so far, and give its date."),
          lookedAndNone: goOn("Nothing moved on the account, so the last balance stands."),
          doesNotApply: goOn("The entry is not on a bank account, so it does not count as cash."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the balance in each currency, without the entries behind it."),
        },
        notGoodEnough: askMaker(3, "stop", "Ask for the balance to be checked against the bank before anything is covered."),
        changed: startAgain("Add the cash up again."),
        takenBack: startAgain("Leave the reversed entry out and add the cash up again."),
      },
      {
        record: Forecast, fields: ["kind", "scenario", "status", "lines[].period", "lines[].amount.value", "lines[].amount.currency"],
        missing: {
          nobodyLooked: goOn("Decide on bills and cash alone, and say that expected sales are not counted."),
          beingMade: goOn("Decide on what is certain now, and look again when the forecast is ready."),
          lookedAndNone: goOn("Nothing more is expected in another currency, so bills and cash are the whole position."),
          doesNotApply: goOn("The forecast is in the business's own currency only, so leave it out."),
          mayNotBeSeen: goOn("Decide on bills and cash alone, and say so."),
        },
        notGoodEnough: goOn("Leave out a line with no amount of money. Money that is only hoped for is never covered in full."),
        changed: startAgain("Work the expected part out again. Cover already agreed stays until a person or the policy changes it."),
        takenBack: startAgain("Take the expected amounts out, and say that expected sales are not counted."),
      },
      {
        record: ExchangeRate, fields: ["base_currency", "quote_currency", "rate", "rate_date", "kind", "source"],
        missing: {
          nobodyLooked: askMaker(1, "stop", "Ask for today's rate. No cover is chosen without one."),
          beingMade: wait(1, "stop", "Wait a day for the rate, because an old one could hide the very move that matters."),
          lookedAndNone: useInstead("a person", "No rate is published for this currency, so ask what the bank offers."),
          doesNotApply: goOn("The two currencies are tied to each other, so there is no risk to cover."),
          mayNotBeSeen: useInstead("a person", "Ask for the bank's rate for this pair."),
        },
        notGoodEnough: askMaker(1, "stop", "Ask for a rate with a date and a source."),
        changed: startAgain("Work the position out again and bring an open question up to date. A decision already made stands, whatever the rate does next."),
        takenBack: askMaker(1, "stop", "Ask for the right rate. No cover is chosen on a rate that was withdrawn."),
      },
      {
        record: FinancialInstrument,
        fields: ["kind", "status", "derivative_type", "principal.value", "principal.currency", "maturity_date", "contract_rate.base_currency", "contract_rate.rate"],
        missing: {
          nobodyLooked: askMaker(2, "stop", "Ask what cover is already in place, so the same money is not covered twice."),
          beingMade: wait(2, "ask a person", "A deal is being agreed. Wait to see it before choosing more."),
          lookedAndNone: goOn("No cover is in place, so the whole position is open."),
          doesNotApply: goOn("The deal is a loan or a card and protects nothing, so leave it out."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the amount covered and the end date alone."),
        },
        notGoodEnough: askMaker(2, "ask a person", "Ask for the amount, the end date or the rate that is missing."),
        changed: startAgain("Work out again what is still open."),
        takenBack: startAgain("The cover ended early, so count that money as open and decide again."),
      },
      {
        record: Policy, fields: ["topic", "status", "limits[].name", "limits[].amount.value", "limits[].amount.currency", "limits[].text", "rules[].text"],
        missing: {
          nobodyLooked: useInstead("a person", "Nothing says how much risk the business will carry, so a person decides."),
          beingMade: useInstead("a person", "The policy is not agreed yet, so a person decides this one."),
          lookedAndNone: useInstead("a person", "The business set no limit for this currency, so a person decides."),
          doesNotApply: goOn("The policy leaves amounts this small alone, so carry the risk and say why."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask for the limit on this currency alone."),
        },
        notGoodEnough: useInstead("a person", "Show the rule that is unclear, and let a person decide."),
        changed: startAgain("Check the open position against the new limit. Decisions already made stand."),
        takenBack: useInstead("a person", "A person decides until there is a policy again."),
      },
    ],
    worksOut: [
      { what: "What is due to come in and go out in each currency, and when", from: ["invoice.payable_amount.value", "invoice.due_date", "payment.amount.value", "forecast.lines[].amount.value"] },
      { what: "The cash held in each currency", from: ["journal-entry.status", "journal-entry.lines[].debit.value", "journal-entry.lines[].credit.value", "ledger-account.currency", "ledger-account.status"] },
      { what: "The position left open after cover, in the business's own currency", from: ["invoice.payable_amount.value", "payment.amount.value", "journal-entry.lines[].debit.value", "exchange-rate.rate", "financial-instrument.principal.value"] },
      { what: "What a bad move in the rate would cost", from: ["exchange-rate.rate", "policy.limits[].text"] },
    ],
    waitsFor: [],
  },
];
