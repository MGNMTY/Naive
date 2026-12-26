// Paying suppliers, expense claims and company cards (9.6): what the activities that write no record on main should write.
import { Connection } from "../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../records/types/decision-record.record.ts";
import { FinancialInstrument } from "../../../records/types/financial-instrument.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { Invoice } from "../../../records/types/invoice.record.ts";
import { Payment } from "../../../records/types/payment.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { Policy } from "../../../records/types/policy.record.ts";
import { PurchaseOrder } from "../../../records/types/purchase-order.record.ts";
import { Request } from "../../../records/types/request.record.ts";
import { Shipment } from "../../../records/types/shipment.record.ts";
import { SpendRegister } from "../../../records/types/spend-register.record.ts";
import { Supplier } from "../../../records/types/supplier.record.ts";
import { E9_6_1_2, E9_6_1_7, E9_6_1_9, E9_6_3_2 } from "../handles.ts";
import { askMaker, goOn, startAgain, stop, useInstead, wait, type SilentActivity } from "./shape.ts";

export const payablesActivities: readonly SilentActivity[] = [
  {
    activity: E9_6_1_2,
    writes: [{
      record: Request,
      asserts: "The business asks for a link that would bring these suppliers' bills in electronically, because no link it has does so.",
      fields: [
        { field: "id", from: ["the route the suppliers bill by"], by: "worked out by code" },
        { field: "wants", from: ["a connection to an outside system"], by: "worked out by code" },
        { field: "about", from: ["supplier.name", "connection.system", "how many bills arrive by hand from them"], by: "worked out by code" },
        { field: "from", from: ["this activity's own number"], by: "worked out by code" },
        { field: "basis", from: ["the suppliers and bills it was raised from"], by: "worked out by code" },
        { field: "raised", from: ["the day it is asked"], by: "worked out by code" },
        { field: "status", from: ["a new request starts as requested"], by: "worked out by code" },
      ],
    }],
    reads: [
      {
        record: Supplier, fields: ["id", "name", "status"],
        missing: {
          nobodyLooked: goOn("Work from the names on the bills themselves."),
          beingMade: goOn("Leave a supplier not yet approved out of the request."),
          lookedAndNone: stop("There are no suppliers, so no bills arrive and no link is needed."),
          doesNotApply: goOn("This supplier sends no bills, so leave it out."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the suppliers' names alone."),
        },
        notGoodEnough: askMaker(10, "go on without it", "Ask the supplier whether it can bill electronically, and keep taking its bills by hand until it answers."),
        changed: startAgain("Check whether the links in place still cover the supplier."),
        takenBack: goOn("Leave the supplier out of the next request."),
      },
      {
        record: Connection, fields: ["id", "system", "status", "actions[].kind", "actions[].approval", "idempotency.reconciliation.cadence", "idempotency.reconciliation.compares"],
        missing: {
          nobodyLooked: askMaker(3, "go on without it", "Ask which links exist before asking for a new one, so the same link is not asked for twice."),
          beingMade: wait(14, "go on without it", "A link is being set up. Take the bills by hand and ask for nothing more."),
          lookedAndNone: goOn("There is no link yet, so ask for the first one if enough bills arrive to be worth it."),
          doesNotApply: goOn("This link carries no bills or payments, so leave it out."),
          mayNotBeSeen: askMaker(3, "go on without it", "Ask only which outside system it reaches and whether it works."),
        },
        notGoodEnough: goOn("A link that is failing is reported to whoever keeps it. Bills come in by hand until it works."),
        changed: goOn("Read the new link's bills from its first day."),
        takenBack: startAgain("Bills go back to coming by hand, and a new link is asked for if they are still many."),
      },
      {
        record: Invoice, fields: ["direction", "supplier", "invoice_number", "issue_date", "payable_amount.value", "document.received_on"],
        missing: {
          nobodyLooked: goOn("Compare what the outside system received with what was recorded, and name the bills that are missing."),
          beingMade: goOn("Show the bill as received and not yet recorded."),
          lookedAndNone: goOn("No bills arrived in the period, so there is nothing to ask for."),
          doesNotApply: goOn("The bill came on paper, so count it as one a link could have brought in."),
          mayNotBeSeen: askMaker(5, "go on without it", "Ask for the number of bills from each supplier."),
        },
        notGoodEnough: goOn("List a bill with no received date apart, because it cannot be matched."),
        changed: goOn("Show the corrected bill in the log."),
        takenBack: goOn("Leave a cancelled bill in the log and mark it as cancelled."),
      },
      {
        record: Payment, fields: ["direction", "method", "status", "amount.value", "end_to_end_id", "value_date"],
        missing: {
          nobodyLooked: goOn("Show the bills, and say the payments were not compared."),
          beingMade: goOn("Show the payment as waiting."),
          lookedAndNone: goOn("Nothing was paid electronically in the period."),
          doesNotApply: goOn("The payment was made in cash or by check, so leave it out."),
          mayNotBeSeen: goOn("Show the bills alone and say why."),
        },
        notGoodEnough: goOn("List a payment with no reference apart, because it cannot be followed to the bank."),
        changed: goOn("Show the new state of the payment."),
        takenBack: goOn("Show the payment as cancelled or sent back."),
      },
    ],
    worksOut: [
      { what: "The list of electronic bills and payments, each with the reference that follows it", from: ["invoice.invoice_number", "payment.end_to_end_id", "connection.system"] },
      { what: "Bills and payments the outside system has and the business does not, or the other way round", from: ["connection.idempotency.reconciliation.compares", "invoice.invoice_number", "payment.end_to_end_id"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_6_1_7,
    writes: [
      {
        record: Invoice,
        beyondTheDesign: "The design only shows the problems. Which line is wrong, and how it was settled, is recorded nowhere else.",
        asserts: "What was holding this supplier's bill up has an owner, was put to the supplier and was settled this way; only these fields of the bill change.",
        fields: [
          { field: "exceptions[].detail", from: ["invoice.lines", "purchase-order.lines", "shipment.lines[].quantity", "payment.amount.value"], by: "worked out by code" },
          { field: "exceptions[].owner", from: ["the person or role who buys from this supplier"], by: "worked out by code" },
          { field: "exceptions[].told_supplier_on", from: ["the day the supplier was told"], by: "worked out by code" },
          { field: "exceptions[].resolved_on", from: ["the day it was settled"], by: "worked out by code" },
          { field: "exceptions[].resolution", from: ["what the supplier agreed to", "the business's rules on small differences, or a person where the amount is over them"], by: "worked out by code" },
          { field: "status", from: ["the person who disputes the bill or lets it go on to be paid"], by: "answered by a person" },
        ],
      },
      {
        record: Interaction,
        beyondTheDesign: "The design only shows the problems. What the supplier answered is recorded nowhere else.",
        asserts: "The business told the supplier what is wrong with the bill, and the supplier answered this.",
        fields: [
          { field: "id", from: ["invoice.id", "the day of the exchange"], by: "worked out by code" },
          { field: "happened_at", from: ["when the message was sent or the call was held"], by: "worked out by code" },
          { field: "kind", from: ["how the supplier was reached"], by: "worked out by code" },
          { field: "direction", from: ["the business reached out"], by: "worked out by code" },
          { field: "about", from: ["invoice.invoice_number", "invoice.exceptions[].kind"], by: "worked out by code" },
          { field: "party", from: ["supplier.party"], by: "copied" },
          { field: "by", from: ["whoever wrote or called"], by: "worked out by code" },
          { field: "outcome", from: ["the supplier's own words"], by: "copied" },
        ],
      },
    ],
    reads: [
      {
        record: Invoice, fields: ["id", "status", "supplier", "order", "invoice_number", "issue_date", "due_date", "lines", "payable_amount.value", "exceptions[].kind", "exceptions[].line", "exceptions[].found_on", "original_invoice"],
        missing: {
          nobodyLooked: askMaker(2, "ask a person", "Ask for the bill to be recorded, because a problem has to belong to a bill."),
          beingMade: wait(2, "ask a person", "Wait for the bill to be recorded in full."),
          lookedAndNone: stop("No bill is held up, which is how it should be."),
          doesNotApply: stop("The bill is one the business sent and not one it owes."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask for the line in dispute alone."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask the supplier for a proper bill, and hold this one."),
        changed: startAgain("Check whether the corrected bill still has the problem. Settling a problem here does not start this again."),
        takenBack: stop("The bill was cancelled, so close the problem with that as the reason."),
      },
      {
        record: PurchaseOrder, fields: ["id", "supplier", "lines", "total", "payment_terms", "status"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask who bought it and what was agreed."),
          beingMade: wait(3, "ask a person", "Hold the bill until the order is approved."),
          lookedAndNone: useInstead("a person", "Nobody placed an order, so ask whether the goods were wanted before anything is paid."),
          doesNotApply: goOn("Bills like rent or power have no order, so compare with the contract or last month's bill."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask for the price and quantity agreed."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask the buyer for the price or quantity the order leaves out."),
        changed: startAgain("Compare the bill with the order as changed."),
        takenBack: useInstead("a person", "The order was cancelled, so ask whether the goods still came before refusing the bill."),
      },
      {
        record: Shipment, fields: ["purchase_order", "lines[].item", "lines[].quantity", "arrived_on", "outcome"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask whoever took the delivery what arrived."),
          beingMade: wait(7, "ask a person", "The goods are on their way, so hold the bill until they arrive."),
          lookedAndNone: goOn("Nothing arrived, so tell the supplier and hold the bill."),
          doesNotApply: goOn("The bill is for a service, so ask the person who received it whether it was done."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask only whether all of it arrived in good order."),
        },
        notGoodEnough: askMaker(2, "ask a person", "Ask for a count where the delivery note gives none."),
        changed: startAgain("Compare the bill with the new count."),
        takenBack: startAgain("Treat the goods as not received."),
      },
      {
        record: Payment, fields: ["invoice", "status", "amount.value", "value_date", "returned.on"],
        missing: {
          nobodyLooked: askMaker(1, "stop", "Ask whether the bill was already paid before settling anything. Paying twice is the mistake to avoid."),
          beingMade: wait(1, "ask a person", "Ask for the payment to be held until the problem is settled."),
          lookedAndNone: goOn("Nothing has been paid on it, so nothing has to come back."),
          doesNotApply: goOn("The payment was for another bill."),
          mayNotBeSeen: askMaker(1, "stop", "Ask only how much was paid on this bill."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask which bill a payment was for where it does not say."),
        changed: startAgain("Work out again what is still owed or has to come back."),
        takenBack: startAgain("The bank sent the money back, so ask the supplier for its right details."),
      },
      {
        record: Supplier, fields: ["id", "name", "party", "status"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask who the business deals with there. Never use contact details from a bill in doubt."),
          beingMade: wait(5, "ask a person", "Pay nothing to a supplier still being checked."),
          lookedAndNone: stop("The business knows no such supplier. Pay nothing and tell the founder it may be fraud."),
          doesNotApply: goOn("It was bought once from someone not on the list, so use the seller named on the order."),
          mayNotBeSeen: askMaker(3, "ask a person", "Ask the buyer to speak to the supplier."),
        },
        notGoodEnough: useInstead("a person", "Ask the buyer whom to reach there."),
        changed: goOn("Speak to the new contact, once a person has confirmed it by a route known before."),
        takenBack: goOn("A supplier no longer used is still owed what is right, so settle the bill."),
      },
    ],
    worksOut: [
      { what: "The difference between what was ordered, what arrived and what was billed", from: ["purchase-order.lines", "shipment.lines[].quantity", "invoice.lines"] },
      { what: "Bills whose problem has been open past the day payment is due", from: ["invoice.exceptions[].found_on", "invoice.due_date"] },
    ],
    waitsFor: [],
  },
  {
    activity: E9_6_1_9,
    writes: [{
      record: Interaction,
      beyondTheDesign: "The design has the founder answer the supplier, and the answer is recorded nowhere else.",
      asserts: "A supplier asked about a bill or its payment, and the business gave this answer.",
      fields: [
        { field: "id", from: ["supplier.id", "the day the supplier asked"], by: "worked out by code" },
        { field: "happened_at", from: ["when the supplier wrote or called"], by: "worked out by code" },
        { field: "kind", from: ["how the supplier reached the business"], by: "worked out by code" },
        { field: "direction", from: ["the supplier reached the business"], by: "worked out by code" },
        { field: "about", from: ["the supplier's question", "invoice.invoice_number"], by: "answered by a model" },
        { field: "party", from: ["supplier.party"], by: "copied" },
        { field: "by", from: ["whoever gave the answer"], by: "worked out by code" },
        { field: "outcome", from: ["invoice.status", "invoice.due_date", "invoice.exceptions[].kind", "payment.value_date", "payment.end_to_end_id"], by: "answered by a model" },
      ],
    }],
    reads: [
      {
        record: Invoice, fields: ["id", "supplier", "invoice_number", "status", "due_date", "payable_amount.value", "payment_terms", "installments[].due_date", "installments[].amount.value", "exceptions[].kind", "exceptions[].detail", "exceptions[].resolved_on"],
        missing: {
          nobodyLooked: askMaker(2, "go on without it", "Check whether the bill came in, and tell the supplier it is being looked for."),
          beingMade: goOn("Tell the supplier the bill arrived and is being checked."),
          lookedAndNone: goOn("Tell the supplier no such bill has arrived, and ask for a copy."),
          doesNotApply: goOn("The question is not about a bill, so pass it to whoever buys from this supplier and record that."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask only for the bill's state and due date."),
        },
        notGoodEnough: goOn("Say what is known, say what is being checked, and give a day for the rest."),
        changed: goOn("Answer from the bill as it stands now. If an answer already given is no longer true, a new message corrects it."),
        takenBack: goOn("Tell the supplier the bill was cancelled and why."),
      },
      {
        record: Payment, fields: ["invoice", "status", "amount.value", "value_date", "end_to_end_id", "returned.on"],
        missing: {
          nobodyLooked: askMaker(2, "go on without it", "Give the due date, and say the payment is being checked."),
          beingMade: goOn("Give the day the payment is due to leave only once it is approved."),
          lookedAndNone: goOn("Say it has not been paid yet, and give the due date."),
          doesNotApply: goOn("The payment was for another bill, so leave it out of the answer."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask for the date and reference alone."),
        },
        notGoodEnough: askMaker(2, "go on without it", "Say it was sent, and give the reference as soon as it is found."),
        changed: goOn("Answer from the payment as it stands now."),
        takenBack: goOn("Tell the supplier the bank sent the money back, and ask for a person to confirm the right account."),
      },
      {
        record: Supplier, fields: ["id", "name", "party", "status"],
        missing: {
          nobodyLooked: useInstead("a person", "Ask who this is before saying anything about a bill."),
          beingMade: goOn("Tell them they are being set up, and say nothing about amounts yet."),
          lookedAndNone: stop("The business has no such supplier, so give nothing away and tell the founder."),
          doesNotApply: stop("The person asking is not a supplier, so pass the question on."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask whether this person speaks for the supplier."),
        },
        notGoodEnough: useInstead("a person", "Where it is not clear that the person speaks for the supplier, have someone check by a route known before."),
        changed: goOn("Answer the contact on record. A request to change bank details is never settled by a reply."),
        takenBack: goOn("Bills from a supplier no longer used are still answered."),
      },
    ],
    worksOut: [{ what: "What is still owed on the bill after the payments made", from: ["invoice.payable_amount.value", "payment.amount.value"] }],
    waitsFor: [],
  },
  {
    activity: E9_6_3_2,
    writes: [{
      record: DecisionRecord,
      asserts: "The business granted or refused this person a company card, with this limit and for this reason.",
      fields: [
        { field: "id", from: ["people.people[].id", "the day they asked"], by: "worked out by code" },
        { field: "question", from: ["people.people[].name", "the use and the monthly limit asked for"], by: "worked out by code" },
        { field: "options", from: ["grant it as asked, grant it with a lower limit, or refuse it"], by: "worked out by code" },
        { field: "reasons[].claim", from: ["policy.rules[].text", "policy.limits[].amount.value", "spend-register.amount", "the reason the person gave"], by: "answered by a model" },
        { field: "reasons[].kind", from: ["whether the reason speaks for or against"], by: "answered by a model" },
        { field: "reasons[].citations[].ref", from: ["the rules and charges each reason was read from"], by: "worked out by code" },
        { field: "answer", from: ["policy.limits[].amount.value", "a person where the limit asked for is above what the rules allow"], by: "worked out by code" },
        { field: "status", from: ["whether the question has been answered"], by: "worked out by code" },
        { field: "decided_at", from: ["the day the answer was given"], by: "worked out by code" },
      ],
    }],
    reads: [
      {
        record: People, fields: ["people[].id", "people[].name", "people[].role", "people[].reports_to"],
        missing: {
          nobodyLooked: askMaker(2, "stop", "Ask who the person is, because a card goes only to somebody who works here."),
          beingMade: wait(5, "stop", "Wait until the person has joined."),
          lookedAndNone: stop("The person does not work here, so the answer is no."),
          doesNotApply: stop("The card is for a service and not a person, so it is decided as a bill to be paid."),
          mayNotBeSeen: askMaker(2, "stop", "Ask only whether the person works here and in what role."),
        },
        notGoodEnough: askMaker(2, "ask a person", "Ask for the person's role where the rules depend on it."),
        changed: startAgain("A new role is a new question. The earlier answer stays beside it."),
        takenBack: stop("The person has left, so close the question. A card already granted is cancelled elsewhere."),
      },
      {
        record: Policy, fields: ["topic", "status", "rules[].text", "limits[].name", "limits[].amount.value", "limits[].text"],
        missing: {
          nobodyLooked: useInstead("a person", "No card rules are written, so the founder answers this one."),
          beingMade: wait(7, "ask a person", "Wait for the card rules, and ask the founder if the need is urgent."),
          lookedAndNone: useInstead("a person", "The business set no limit, so the founder decides each card."),
          doesNotApply: useInstead("a person", "The rules leave this role out, so the founder decides."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask who may hold a card and up to what limit."),
        },
        notGoodEnough: useInstead("a person", "The rules give no limit for this role, so the founder names one."),
        changed: goOn("Judge an open question by the new rules. Cards already granted keep their limit until reviewed."),
        takenBack: useInstead("a person", "The founder decides until new rules are approved."),
      },
      {
        record: SpendRegister, fields: ["vendor", "purpose", "amount", "currency", "cadence", "function", "status"],
        missing: {
          nobodyLooked: goOn("Decide from the reason given, and say that past spending was not checked."),
          beingMade: goOn("Decide from the reason given and the charges recorded so far."),
          lookedAndNone: goOn("Nothing like it is being paid for yet, so set the limit from the use described."),
          doesNotApply: goOn("The card is for one-off costs such as travel, which the register does not list."),
          mayNotBeSeen: goOn("Decide from the reason given and the card rules."),
        },
        notGoodEnough: goOn("Leave out charges with no function, because they cannot be tied to the person's work."),
        changed: goOn("A new charge does not reopen the answer."),
        takenBack: goOn("Leave the cancelled charge out. An answer already given stands."),
      },
      {
        record: FinancialInstrument, fields: ["kind", "status", "limit.value", "limit.currency", "counterparty", "purpose"],
        missing: {
          nobodyLooked: askMaker(2, "ask a person", "Ask which cards the business already has before adding one."),
          beingMade: wait(5, "ask a person", "Another card is being ordered, so check that it does not meet the same need."),
          lookedAndNone: goOn("This would be the first card, so the founder is asked too, because it opens a new line of credit."),
          doesNotApply: goOn("The other deals are loans or cover, and no card."),
          mayNotBeSeen: askMaker(2, "ask a person", "Ask only how much card credit is left."),
        },
        notGoodEnough: askMaker(3, "ask a person", "Ask for the limit of a card that has none written."),
        changed: startAgain("Check an open question against the credit that is left now."),
        takenBack: goOn("Leave the retired card out, and count its limit as free only once the bank confirms."),
      },
    ],
    worksOut: [{ what: "Card credit left if this card is granted", from: ["financial-instrument.limit.value", "policy.limits[].amount.value"] }],
    waitsFor: ["card-holding"],
  },
];
