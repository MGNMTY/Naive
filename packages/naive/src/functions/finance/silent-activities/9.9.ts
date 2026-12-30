// Taxes (9.9): what the activities that wrote no record write now, or work out.
import { AuthorityNotice } from "../../../records/types/authority-notice.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { ExchangeRate } from "../../../records/types/exchange-rate.record.ts";
import { Filing } from "../../../records/types/filing.record.ts";
import { Forecast } from "../../../records/types/forecast.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { JournalEntry } from "../../../records/types/journal-entry.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { Ownership } from "../../../records/types/ownership.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { Product } from "../../../records/types/product.record.ts";
import { TaxRegistration } from "../../../records/types/tax-registration.record.ts";
import { E9_9_1_1, E9_9_1_2, E9_9_2_1, E9_9_2_2, E9_9_2_3, E9_9_2_6, E9_9_2_7 } from "../handles.ts";
import { askMaker, asksFor, goOn, startAgain, stop, useInstead, wait, type Fills, type Specified } from "./what-an-activity-writes.ts";

/** What every decision here records in the same way: who proposed each option, how the reasons are marked, and when it was settled. */
const weighed: readonly Fills[] = [
  { field: "candidates[].id", from: ["the name of each option"], by: "worked out by code" },
  { field: "candidates[].proposed_by.kind", from: ["who put the option forward"], by: "worked out by code" },
  { field: "candidates[].proposed_by.id", from: ["who put the option forward"], by: "worked out by code" },
  { field: "reasons[].kind", from: ["whether the reason speaks for, against or gives the background"], by: "answered by a model" },
  { field: "reasons[].citations[].ref", from: ["the records each reason was read from"], by: "worked out by code" },
  { field: "status", from: ["open, until a person answers it"], by: "worked out by code" },
];

export const taxActivities: readonly Specified[] = [
  {
    activity: E9_9_1_1,
    writes: [
      {
        record: DecisionRecord,
        asserts: "The business chose this way of dealing with tax in every place that taxes it, and turned these others down.",
        answer: ["the founder, because a stand on tax law commits the whole business"],
        fields: [
          { field: "id", from: ["the year the strategy starts"], by: "worked out by code" },
          { field: "question", from: ["tax-registration.jurisdiction", "tax-registration.tax_scheme"], by: "worked out by code" },
          { field: "candidates[].label", from: ["ownership.unit", "product.market", "tax-registration.nexus[].detail"], by: "answered by a model" },
          { field: "candidates[].why", from: ["ownership.unit", "product.market", "tax-registration.nexus[].detail"], by: "answered by a model" },
          { field: "reasons[].claim", from: ["obligation.basis", "tax-registration.rate_percent", "tax-registration.nexus[].detail"], by: "answered by a model" },
          ...weighed,
        ],
      },
      {
        ...asksFor(
          "policy",
          "The business asks for the rules that follow from the strategy to be written down once the founder has answered: what it will and will not do to lower its tax, how much tax risk it accepts, and who answers for tax.",
          { from: ["the number of the strategy decision", "tax-registration.jurisdiction", "tax-registration.tax_scheme", "obligation.owner"], by: "worked out by code" },
          ["obligation.id", "tax-registration.id"],
        ),
        beyondTheDesign: "The design keeps only the choice. Later tax choices need the limits it sets, and nothing else asks Risk and compliance, which owns every policy, to write them.",
      },
    ],
    reads: [
      {
        record: TaxRegistration, fields: ["id", "tax_scheme", "jurisdiction", "rate_percent", "status", "nexus[].kind", "nexus[].detail", "nexus[].since"],
        missing: {
          nobodyLooked: askMaker(10, "ask a person", "Ask where the business has staff, stock, premises or sales, because each can bring a tax."),
          beingMade: goOn("Count the place as one that taxes the business, and say the registration is on its way."),
          lookedAndNone: goOn("The business is registered nowhere yet, so the strategy starts with where it has to register."),
          doesNotApply: goOn("This place taxes no business of this kind, so leave it out."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the places and taxes. The numbers it files under are not needed."),
        },
        notGoodEnough: askMaker(10, "go on without it", "Ask what ties the business to the place, and name it as an open point in the strategy."),
        changed: startAgain("Bring the question and the request up to date while they are open. A strategy already agreed stands, and a request still open names the new place."),
        takenBack: goOn("Leave the place out of the question. Returns still owed there stay owed."),
      },
      {
        record: Obligation, fields: ["id", "kind", "authority", "basis", "recurrence", "due_date", "owner", "status"],
        missing: {
          nobodyLooked: askMaker(10, "ask a person", "Ask for the tax duties in each place to be listed first."),
          beingMade: goOn("Work from the duties listed so far and name the places not yet looked at."),
          lookedAndNone: goOn("No tax duty has been found, so say so and have a person confirm it."),
          doesNotApply: goOn("The duty is not about tax, so leave it out."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the tax duties alone."),
        },
        notGoodEnough: askMaker(10, "go on without it", "Ask for the duty to be looked at again where its date has passed and nobody has said whether it was met."),
        changed: startAgain("Put the changed law into a question still open. A strategy already agreed stands until its next review."),
        takenBack: goOn("Rest no reason on it, and leave it out of the request."),
      },
      {
        record: Product, fields: ["id", "name", "status", "offering", "market"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask what is sold and where, because sales tax follows both."),
          beingMade: goOn("Plan for what is sold today and name what is coming."),
          lookedAndNone: goOn("Nothing is on sale yet, so leave taxes on sales for later and say so."),
          doesNotApply: goOn("The product is not sold, so it brings no tax."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask only for the kind of product and the places it is sold."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask where it is sold, and plan for the places known."),
        changed: startAgain("Put the new market into a question still open. A strategy already agreed stands until its next review."),
        takenBack: goOn("Leave it out of the options."),
      },
      {
        record: Ownership, fields: ["unit", "holders[].kind"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask what legal form the business has, because it decides who pays tax on the profit."),
          beingMade: wait(10, "ask a person", "Wait for the legal form before choosing how profit is taxed. The rest can go on."),
          lookedAndNone: goOn("The business has no legal form of its own, so its profit is taxed as the founder's income."),
          doesNotApply: goOn("The business has no owners who are taxed on its profit."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask only for the legal form. Who owns how much is not needed."),
        },
        notGoodEnough: useInstead("a person", "Ask the founder for the legal form where the record does not make it clear."),
        changed: startAgain("Put the new legal form into a question still open. A strategy already agreed stands until its next review."),
        takenBack: useInstead("a person", "Ask the founder which legal form stands, and start the strategy from the answer."),
      },
    ],
    worksOut: [{ what: "Every place that taxes the business, for which tax, and what ties the business to it", from: ["tax-registration.jurisdiction", "tax-registration.tax_scheme", "tax-registration.nexus[].detail"] }],
    waitsFor: [],
  },
  {
    activity: E9_9_1_2,
    writes: [{
      record: DecisionRecord,
      asserts: "For this year the business can take these lawful steps across all its taxes, expects each to save this much, and asks which to take.",
      answer: ["the steps inside the tax strategy's limits, or a person where the law or those limits ask for one"],
      fields: [
        { field: "id", from: ["the year the plan covers"], by: "worked out by code" },
        { field: "question", from: ["the year the plan covers", "forecast.scenario"], by: "worked out by code" },
        { field: "candidates[].label", from: ["decision-record.answer", "forecast.lines[].measure", "the steps the law allows in each place"], by: "answered by a model" },
        { field: "candidates[].why", from: ["forecast.lines[].amount.value", "tax-registration.rate_percent", "decision-record.answer"], by: "answered by a model" },
        { field: "reasons[].claim", from: ["forecast.assumptions", "tax-registration.rate_percent", "decision-record.question", "decision-record.answer"], by: "answered by a model" },
        ...weighed,
        { field: "outcomes[].id", from: ["the name of each step put forward"], by: "worked out by code" },
        { field: "outcomes[].projected", from: ["forecast.lines[].amount.value", "tax-registration.rate_percent"], by: "worked out by code" },
        { field: "outcomes[].by", from: ["the end of the year the plan covers"], by: "worked out by code" },
        { field: "outcomes[].measure", from: ["the tax the year would have cost without the step"], by: "worked out by code" },
        { field: "due", from: ["obligation.due_date"], by: "worked out by code" },
      ],
    }],
    reads: [
      {
        record: DecisionRecord, fields: ["id", "question", "status", "answer"],
        missing: {
          nobodyLooked: askMaker(10, "ask a person", "Ask for the tax strategy first, because the plan has to stay inside it."),
          beingMade: wait(14, "ask a person", "Gather the figures now and choose when the strategy is agreed."),
          lookedAndNone: goOn("The business chose to take no special steps, so the plan is to pay each tax on time."),
          doesNotApply: goOn("The decision is not about tax, so leave it out."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the answer and its limits alone."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask how far the strategy lets the business go where it does not say."),
        changed: startAgain("Weigh the steps of an open plan again under the new strategy. A plan already agreed stands. The plan's own decision never starts this again."),
        takenBack: useInstead("a person", "Ask the founder whether the steps already taken still stand."),
      },
      {
        record: Forecast, fields: ["kind", "scenario", "status", "period_start", "period_end", "currency", "assumptions", "lines[].period", "lines[].measure", "lines[].amount.value"],
        missing: {
          nobodyLooked: askMaker(10, "ask a person", "Ask what profit is expected this year, because the tax is worked out from it."),
          beingMade: wait(10, "ask a person", "List the steps now and put amounts on them when the forecast is ready."),
          lookedAndNone: useInstead("a person", "No forecast is kept, so ask for a rough figure and mark each saving as an estimate."),
          doesNotApply: goOn("The forecast is for one project, so use the one for the whole business."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the expected taxable profit in each quarter."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the amounts where a line has none. After that, plan the dates and give no saving."),
        changed: startAgain("Work the expected tax out again and bring an open plan up to date. A plan already agreed stands."),
        takenBack: askMaker(10, "ask a person", "Ask for the forecast that replaces it, because no saving can be worked out without one. A plan already agreed stands."),
      },
      {
        record: TaxRegistration, fields: ["id", "tax_scheme", "jurisdiction", "rate_percent", "filing_frequency", "next_due", "status"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask which taxes the business is registered for."),
          beingMade: goOn("Plan for the tax from the day the registration starts."),
          lookedAndNone: goOn("The business is registered for no tax, so there is nothing to lower yet."),
          doesNotApply: goOn("The business is exempt here, so plan nothing for this tax."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the tax, the place and the rate."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for a missing rate, and give no saving for that tax until it comes."),
        changed: startAgain("Work the expected tax out again at the new rate and bring an open plan up to date. A plan already agreed stands."),
        takenBack: stop("The tax is no longer owed there, so plan no step for it. A plan already agreed stands."),
      },
      {
        record: Obligation, fields: ["id", "kind", "authority", "due_date", "recurrence", "owner", "status"],
        missing: {
          nobodyLooked: useInstead(TaxRegistration, "Take the next due date from the registration, and ask for the duty to be listed."),
          beingMade: goOn("Plan from the dates known so far."),
          lookedAndNone: goOn("No instalments are due in the year, so the tax is paid with the return."),
          doesNotApply: goOn("The duty is not about tax, so leave it out."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the tax dates and who pays."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the duty to be looked at again where its date has passed and nobody has said whether it was met."),
        changed: goOn("Move the date in the plan and check that the cash is there by then."),
        takenBack: goOn("Take the instalment out of the plan."),
      },
    ],
    worksOut: [
      { what: "The tax expected for each tax and place, before and after the steps", from: ["forecast.lines[].amount.value", "tax-registration.rate_percent"] },
      { what: "When each instalment is due, and how much it should be", from: ["obligation.due_date", "obligation.recurrence", "tax-registration.next_due", "tax-registration.filing_frequency", "forecast.lines[].amount.value", "tax-registration.rate_percent"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_9_2_1,
    writes: [
      {
        record: DecisionRecord,
        asserts: "On this one tax question the business has these options, on these facts and for these reasons, and asks which to take.",
        answer: ["the option inside the tax strategy's limits, or a person where the law is unclear or those limits ask for one"],
        fields: [
          { field: "id", from: ["the tax question being settled"], by: "worked out by code" },
          { field: "question", from: ["tax-registration.scheme_name", "journal-entry.memo", "the choice that came up in the business"], by: "answered by a model" },
          { field: "candidates[].label", from: ["the treatments the law allows"], by: "answered by a model" },
          { field: "candidates[].why", from: ["journal-entry.lines", "tax-registration.rate_percent", "obligation.basis"], by: "answered by a model" },
          { field: "reasons[].claim", from: ["journal-entry.explanation", "obligation.basis", "decision-record.question", "decision-record.answer", "the laws and rulings that bear on it"], by: "answered by a model" },
          ...weighed,
          { field: "due", from: ["obligation.due_date"], by: "worked out by code" },
        ],
      },
    ],
    reads: [
      {
        record: JournalEntry, fields: ["id", "status", "entry_date", "period", "memo", "lines", "explanation"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask for the facts of the deal, because the answer turns on them."),
          beingMade: goOn("A choice is best made before the entry is booked, so take the facts from whoever is making the deal."),
          lookedAndNone: goOn("Nothing has been booked yet, so weigh the options on the plan alone and say so."),
          doesNotApply: goOn("The question does not turn on anything booked."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the totals and what they were for."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask what the entry was for where it does not say."),
        changed: startAgain("Bring an open question up to date with the new facts. A conclusion already reached stands."),
        takenBack: startAgain("Without the entry there is nothing to decide, so ask nothing about it. A conclusion already reached stands."),
      },
      {
        record: TaxRegistration, fields: ["id", "tax_scheme", "scheme_name", "jurisdiction", "rate_percent", "status"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask which tax and which place the question is about."),
          beingMade: goOn("Weigh the options at the published rate."),
          lookedAndNone: goOn("The business is not registered for this tax, so the first question is whether it has to be."),
          doesNotApply: stop("The business does not owe this tax, so there is nothing to decide."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the tax, the place and the rate."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Use the published rate where the registration gives none, and say so."),
        changed: startAgain("Work out again what each option costs at the new rate."),
        takenBack: stop("Close the question for that place."),
      },
      {
        record: Obligation, fields: ["id", "kind", "authority", "basis", "due_date", "cure", "status"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask by when the choice has to be made. Some cannot be made late."),
          beingMade: wait(5, "ask a person", "Weigh the options now and settle the date before answering."),
          lookedAndNone: goOn("No deadline hangs on it, so decide before the period's return."),
          doesNotApply: goOn("The choice needs nothing filed."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the date and the law it rests on."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the duty to be looked at again where its date has passed and nobody has said whether it was met."),
        changed: startAgain("Move the day the answer is due, or look again if the law itself changed."),
        takenBack: goOn("Ask without a deadline, and rest no reason on it."),
      },
      {
        record: DecisionRecord, fields: ["id", "question", "status", "answer"],
        missing: {
          nobodyLooked: useInstead("a person", "No tax strategy sets the limits, so the founder answers this one."),
          beingMade: wait(10, "ask a person", "Weigh the options now and answer when the strategy is agreed."),
          lookedAndNone: useInstead("a person", "The business chose to have no strategy, so the founder answers each question."),
          doesNotApply: goOn("The strategy does not speak to this tax, so a person answers."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask how much tax risk the business accepts."),
        },
        notGoodEnough: useInstead("a person", "Where the strategy can be read two ways, the founder says which is meant."),
        changed: startAgain("Weigh open questions again under the new strategy. This activity's own questions never start it again."),
        takenBack: useInstead("a person", "Ask the founder whether conclusions reached under it still stand."),
      },
    ],
    worksOut: [{ what: "The tax each option would cost", from: ["journal-entry.lines", "tax-registration.rate_percent"] }],
    waitsFor: [],
  },
  {
    activity: E9_9_2_2,
    writes: [asksFor(
      "filing",
      "The business asks for this period's tax return at home, showing this much tax, to be signed and filed.",
      { from: ["tax-registration.scheme_name", "obligation.authority", "obligation.due_date", "tax-registration.next_due", "journal-entry.period", "invoice.tax_total.value", "journal-entry.lines"], by: "worked out by code" },
      ["obligation.id", "tax-registration.id"],
    )],
    reads: [
      {
        record: TaxRegistration, fields: ["id", "tax_scheme", "scheme_name", "company_id", "registration_name", "filing_frequency", "next_due", "rate_percent", "status"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask which taxes the business is registered for."),
          beingMade: wait(10, "ask a person", "Prepare the figures. The number goes on when the authority sends it."),
          lookedAndNone: stop("The business is registered for no tax, so it has no return to prepare."),
          doesNotApply: stop("The business is exempt from this return."),
          mayNotBeSeen: useInstead("a person", "Let the person who files put the number on."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask how often the return is due where it does not say."),
        changed: startAgain("Use the new details on the draft. Returns already filed stay as they are."),
        takenBack: goOn("Prepare the last return up to the day the registration ended, and say in the request that it is the last."),
      },
      {
        record: JournalEntry, fields: ["id", "status", "entry_date", "period", "lines", "source", "adjustment_kind"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the books of the period, because a return without them would be wrong."),
          beingMade: wait(10, "ask a person", "Wait for the period to be closed, and ask a person about more time before the deadline gets close."),
          lookedAndNone: goOn("Nothing was earned or spent, so prepare a return of zero."),
          doesNotApply: goOn("The entry belongs to another period or another tax."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the totals of each account."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask what an entry was for where the tax on it depends on the answer."),
        changed: startAgain("Bring an open request up to date. One already approved is never touched, and where the tax is now different a request for a corrected return is raised beside it."),
        takenBack: startAgain("Take the entry out of the return, or ask for a corrected return beside the one approved."),
      },
      {
        record: Invoice, fields: ["id", "direction", "status", "issue_date", "supply_date", "lines", "tax_total.value", "kind", "original_invoice"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the bills of the period where the return is a tax on sales."),
          beingMade: wait(5, "ask a person", "Wait for the period's last bills to be sent or recorded."),
          lookedAndNone: goOn("Nothing was sold or bought, so those lines are zero."),
          doesNotApply: goOn("This return is a tax on profit, so the books are enough."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the totals at each tax rate."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Claim no tax back on a bill that does not show it properly."),
        changed: startAgain("Bring an open request up to date. One already approved is never touched, and where the tax is now different a request for a corrected return is raised beside it."),
        takenBack: startAgain("Take the bill out of the return, or ask for a corrected return beside the one approved."),
      },
      {
        record: Payment, fields: ["status", "amount.value", "value_date", "tax_period.tax_registration", "tax_period.period_start", "tax_period.period_end", "returned.on"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask what was already paid towards the tax."),
          beingMade: wait(3, "ask a person", "Count a payment only when the bank shows it left."),
          lookedAndNone: goOn("Nothing was paid ahead, so the whole tax is owed with the return."),
          doesNotApply: goOn("The payment was for another tax or period."),
          mayNotBeSeen: askMaker(3, "stop", "Ask for the amounts and dates of tax payments alone."),
        },
        notGoodEnough: askMaker(3, "stop", "Ask which period a tax payment was for where it does not say."),
        changed: startAgain("Work out again what is still owed on the draft."),
        takenBack: startAgain("The payment came back, so count it as still owed and tell the founder the same day."),
      },
      {
        record: Obligation, fields: ["id", "authority", "due_date", "owner", "status"],
        missing: {
          nobodyLooked: useInstead(TaxRegistration, "Take the next date from the registration and ask for the duty to be listed."),
          beingMade: goOn("Prepare the return and take the date from the registration."),
          lookedAndNone: useInstead(TaxRegistration, "A registration nearly always brings a return, so take the date from it."),
          doesNotApply: stop("The authority has excused the business from this return."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the date and who signs."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the duty to be looked at again where its date has passed and nobody has said whether it was met."),
        changed: goOn("Move the date on an open request. One already approved stands, because whoever files it also keeps the date."),
        takenBack: stop("Void the draft. A return already filed stays."),
      },
    ],
    worksOut: [{ what: "The tax for the period line by line, before and after credits and payments already made", from: ["journal-entry.lines", "invoice.tax_total.value", "tax-registration.rate_percent", "payment.amount.value"] }],
    waitsFor: [],
  },
  {
    activity: E9_9_2_3,
    writes: [{ ...asksFor(
      "filing",
      "The business asks for this period's tax return abroad, showing this much tax, to be signed and filed.",
      { from: ["tax-registration.scheme_name", "tax-registration.jurisdiction", "obligation.authority", "obligation.due_date", "tax-registration.next_due", "journal-entry.period", "invoice.lines", "tax-registration.rate_percent"], by: "worked out by code" },
      ["obligation.id", "tax-registration.id"],
    ), beyondTheDesign: "The design page has this activity draw up the foreign return and names nobody who files it, while the return at home is sent on to be filed." }],
    reads: [
      {
        record: TaxRegistration, fields: ["id", "tax_scheme", "scheme_name", "jurisdiction", "company_id", "filing_frequency", "next_due", "rate_percent", "status", "nexus[].kind"],
        missing: {
          nobodyLooked: askMaker(10, "ask a person", "Ask whether the business has staff, stock or sales abroad that bring a tax there."),
          beingMade: wait(10, "ask a person", "Prepare the figures. The number goes on when the authority sends it."),
          lookedAndNone: goOn("The business is registered nowhere abroad, so no return is due there. Tax held back abroad is still listed for the return at home."),
          doesNotApply: goOn("The registration is at home, so its return is prepared with the others at home."),
          mayNotBeSeen: useInstead("a person", "Let the person who files put the number on."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask somebody who knows that country's rules where the record does not settle them."),
        changed: startAgain("Use the new details on the draft. Returns already filed stay as they are."),
        takenBack: goOn("Prepare the last return up to the day the registration ended, and say in the request that it is the last."),
      },
      {
        record: JournalEntry, fields: ["status", "entry_date", "period", "lines", "exchange_rate", "source", "source_record"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for what was earned, spent and taxed in that country."),
          beingMade: wait(10, "ask a person", "Wait for the period to be closed, and watch that country's own deadline."),
          lookedAndNone: goOn("Nothing was earned or taxed there. Prepare a return of zero where the authority wants one."),
          doesNotApply: goOn("The entry has nothing to do with that country."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the totals for that country."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask which country taxed it, and in which currency, where the entry does not say."),
        changed: startAgain("Work out again what was held back there and how much of it can be used at home."),
        takenBack: startAgain("Count the tax in that entry as not held back."),
      },
      {
        record: Invoice, fields: ["direction", "status", "customer", "issue_date", "currency", "lines", "tax_total.value"],
        missing: {
          nobodyLooked: askMaker(5, "stop", "Ask for the sales made in that country where the return is a tax on sales."),
          beingMade: wait(5, "ask a person", "Wait for the period's last bills to be sent."),
          lookedAndNone: goOn("Nothing was sold there, so those lines are zero."),
          doesNotApply: goOn("The bill is for a sale in another country, so it is counted there."),
          mayNotBeSeen: askMaker(5, "stop", "Ask for the sales and tax totals for that country."),
        },
        notGoodEnough: askMaker(5, "stop", "Ask where the customer is, because the tax follows the place."),
        changed: startAgain("Bring an open request up to date. One already approved is never touched, and where the tax is now different a request for a corrected return is raised beside it."),
        takenBack: startAgain("Take the bill out of the return, or ask for a corrected return beside the one approved."),
      },
      {
        record: ExchangeRate, fields: ["base_currency", "quote_currency", "rate", "rate_date", "kind", "source"],
        missing: {
          nobodyLooked: askMaker(3, "stop", "Ask for the rate the authority accepts for the period."),
          beingMade: wait(3, "ask a person", "Wait for the period's rate to be published."),
          lookedAndNone: useInstead("a person", "No rate was published for that currency, so ask which one the authority accepts."),
          doesNotApply: goOn("The books are kept in that country's currency, so nothing is converted."),
          mayNotBeSeen: useInstead("a person", "Ask for the published rate, which is open to everyone."),
        },
        notGoodEnough: askMaker(3, "stop", "Ask for the right kind of rate where the authority wants an average and this is one day's."),
        changed: startAgain("Convert the amounts again. A return already filed keeps the rate it was filed with."),
        takenBack: askMaker(3, "stop", "Ask for the rate that replaced it, because nothing can be converted without one."),
      },
      {
        record: Obligation, fields: ["id", "authority", "due_date", "owner", "status"],
        missing: {
          nobodyLooked: useInstead(TaxRegistration, "Take the next date from the registration there, and ask for the duty to be listed."),
          beingMade: goOn("Prepare the return and confirm the date before it is signed."),
          lookedAndNone: useInstead("a person", "Ask somebody who knows that country's rules whether a return is due."),
          doesNotApply: stop("That country asks for no return from the business."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the date and who signs."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the duty to be looked at again where its date has passed and nobody has said whether it was met."),
        changed: goOn("Move the date on an open request. One already approved stands, because whoever files it also keeps the date."),
        takenBack: stop("Void the draft. A return already filed stays."),
      },
    ],
    worksOut: [{ what: "Tax held back in each country, and how much of it can be set against tax at home, which is never more than the tax at home on the same income", from: ["journal-entry.lines", "exchange-rate.rate", "invoice.lines", "tax-registration.rate_percent"] }],
    waitsFor: [],
  },
  {
    activity: E9_9_2_6,
    writes: [],
    because: "It works out which returns were on time and which differ from the books, and the founder sees it in the tax compliance report.",
    reads: [
      {
        record: Obligation, fields: ["id", "title", "kind", "authority", "basis", "due_date", "owner", "cure", "status", "last_met", "evidence"],
        missing: {
          nobodyLooked: useInstead(TaxRegistration, "Check against the dates on the registrations, and ask for the duties to be listed."),
          beingMade: goOn("Check the duties listed so far and name the places not yet covered."),
          lookedAndNone: goOn("No tax duty is listed. Mark that as a gap where the business is registered for any tax."),
          doesNotApply: goOn("The duty is not about tax, so leave it out."),
          mayNotBeSeen: askMaker(5, "ask a person", "Ask for the tax duties and their dates alone."),
        },
        notGoodEnough: askMaker(5, "go on without it", "Ask for the proof where a duty says it was met and names none, and check the other duties."),
        changed: startAgain("Check that duty again by its new date."),
        takenBack: goOn("Leave the duty out and work the list out again."),
      },
      {
        record: Filing, fields: ["id", "kind", "form", "obligation", "period_start", "period_end", "due", "filed_on", "filed_by", "amount.value", "confirmation", "status"],
        missing: {
          nobodyLooked: askMaker(2, "ask a person", "Ask whether the return was filed. Until that is known it counts as not filed."),
          beingMade: goOn("Show it as in preparation, and warn the person who signs when the date is near."),
          lookedAndNone: goOn("No return was filed. Mark a gap where one was due, and fine where none was."),
          doesNotApply: goOn("The return is not a tax return, so leave it out."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the dates and the proof that it was received."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the receipt where a return says filed and nothing proves it."),
        changed: startAgain("Check the return again."),
        takenBack: startAgain("Count the duty as open again unless another return takes its place."),
      },
      {
        record: TaxRegistration, fields: ["id", "tax_scheme", "jurisdiction", "status", "next_due", "nexus[].kind", "nexus[].detail", "nexus[].since", "obligation"],
        missing: {
          nobodyLooked: askMaker(10, "go on without it", "Ask where the business has ties, and check the returns known meanwhile."),
          beingMade: goOn("Show the registration as under way, with the day the tie began beside it."),
          lookedAndNone: goOn("The business is registered nowhere. Mark a gap if it has sales, staff or premises that need it."),
          doesNotApply: goOn("The business is exempt here, so nothing is checked for it."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the places and taxes alone."),
        },
        notGoodEnough: askMaker(10, "go on without it", "Ask what ties the business to the place where it does not say."),
        changed: startAgain("Check the returns due under the new details."),
        takenBack: goOn("Check that a last return was filed for it, and name the place where the business still has a tie there."),
      },
      {
        record: JournalEntry, fields: ["status", "period", "lines", "source"],
        missing: {
          nobodyLooked: goOn("Check the dates and receipts, and say the amounts were not checked."),
          beingMade: wait(10, "go on without it", "Check the dates now and the amounts when the period is closed."),
          lookedAndNone: goOn("Nothing was booked, so the return should be zero."),
          doesNotApply: goOn("The entry carries no tax."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the balance of each tax account."),
        },
        notGoodEnough: goOn("Give the difference with the books all the same. It is a question to look into and not an error in the return."),
        changed: startAgain("Compare the return with the books again."),
        takenBack: startAgain("Compare the return with the books again without that entry."),
      },
      {
        record: Payment, fields: ["status", "amount.value", "value_date", "confirmation", "tax_period.tax_registration", "tax_period.period_end", "returned.on"],
        missing: {
          nobodyLooked: askMaker(2, "ask a person", "Ask whether the tax was paid. Until that is known it counts as unpaid."),
          beingMade: goOn("Show the payment as waiting, and warn whoever pays when the date is near."),
          lookedAndNone: goOn("Nothing was paid. Mark a gap where tax was owed, and fine where it was not."),
          doesNotApply: goOn("The payment was not for tax."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the dates and amounts of tax payments alone."),
        },
        notGoodEnough: askMaker(3, "go on without it", "Ask which tax and period a payment was for."),
        changed: startAgain("Check that tax and period again."),
        takenBack: startAgain("The payment came back, so count the tax as unpaid and tell the founder the same day."),
      },
    ],
    worksOut: [
      { what: "Each return due, with what was on time, late or still open", from: ["obligation.due_date", "filing.obligation", "filing.filed_on", "tax-registration.next_due"] },
      { what: "Places where the business has a tie and no registration in force", from: ["tax-registration.jurisdiction", "tax-registration.nexus[].detail", "tax-registration.status"] },
      { what: "The difference between each return and the books", from: ["filing.amount.value", "journal-entry.lines", "payment.amount.value"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_9_2_7,
    writes: [{
      ...asksFor(
        "authority-notice",
        "The business asks for this letter from a tax authority to be answered in these words by this day, and for the letter to say what was sent, by whom and when.",
        {
          from: [
            "authority-notice.authority", "authority-notice.reference", "authority-notice.subject", "authority-notice.respond_by",
            "filing.form", "filing.amount.value", "journal-entry.lines", "journal-entry.explanation",
          ],
          by: "answered by a model",
        },
        ["authority-notice.id", "filing.id", "journal-entry.id"],
      ),
      beyondTheDesign: "The design has the founder answer the authority. Risk and compliance owns the letter, so it is asked to have the answer sent and to keep on the letter what was sent.",
    }],
    reads: [
      {
        record: AuthorityNotice, fields: ["id", "authority", "received_on", "reference", "kind", "subject", "amount.value", "respond_by", "status"],
        missing: {
          nobodyLooked: askMaker(1, "ask a person", "Ask whether any letter has come, because the time to answer runs from the day it arrives."),
          beingMade: wait(1, "ask a person", "Ask for the date the answer is due straight away. The rest can follow."),
          lookedAndNone: stop("No tax authority has asked anything, so there is nothing to answer."),
          doesNotApply: stop("The letter is not about tax, so it is answered elsewhere."),
          mayNotBeSeen: askMaker(1, "ask a person", "Ask the person who holds the letter to answer it, and for its due date."),
        },
        notGoodEnough: askMaker(2, "ask a person", "Where the letter gives no day to answer by, or may be a fake, have a person ring the authority on its published number."),
        changed: startAgain("Put the new date or question into an answer still waiting. One already approved stands. A second letter gets an answer of its own."),
        takenBack: stop("The authority dropped the question. Keep the letter and what was sent."),
      },
      {
        record: Filing, fields: ["id", "form", "period_start", "period_end", "filed_on", "filed_by", "amount.value", "obligation", "confirmation", "status"],
        missing: {
          nobodyLooked: askMaker(3, "ask a person", "Look for the return, and ask a person to ask the authority for more time if it cannot be found."),
          beingMade: wait(5, "ask a person", "Where the letter asks for a late return, finish that first and send it with the answer."),
          lookedAndNone: goOn("No return was filed for that period, so the answer says so plainly and a person decides how to put it right."),
          doesNotApply: goOn("The letter is not about a return, so answer without one."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask whoever filed the return to answer."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask whoever filed it for the lines behind the total."),
        changed: startAgain("Draft an answer still waiting again from the return as corrected. One already approved stays, and a further answer beside it gives the new amount."),
        takenBack: startAgain("Say in the answer that the return was withdrawn."),
      },
      {
        record: JournalEntry, fields: ["id", "status", "entry_date", "period", "lines", "source", "source_record", "evidence", "explanation"],
        missing: {
          nobodyLooked: askMaker(5, "ask a person", "Ask for the entries behind the figure the authority questions."),
          beingMade: wait(5, "ask a person", "Wait for the entries, and ask a person to seek more time if the date is near."),
          lookedAndNone: goOn("Nothing was booked for it, so the answer says so."),
          doesNotApply: goOn("The question is about a form or a date and not a figure."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the entries the letter asks about and no others."),
        },
        notGoodEnough: askMaker(5, "ask a person", "Ask for the bill or receipt behind an entry that has none, and send nothing that cannot be shown."),
        changed: startAgain("Check an answer still waiting against the books again. One already approved stays."),
        takenBack: startAgain("Take the entry out of the answer, and say that the books hold nothing for it."),
      },
    ],
    worksOut: [{ what: "Days left to answer", from: ["authority-notice.respond_by"] }],
    waitsFor: [],
  },
];
