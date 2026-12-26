// One signed agreement between the business and a customer: the customer part of today's contract type (C1-E4, need N2).
// It is specified here and not built: a person agrees it before it goes into the data model.
import { E3_5_3_12, E3_5_3_15 } from "../handles.ts";
import type { TypeToCome } from "./shape.ts";

const ID = "^[a-z0-9-]+$";
const TEXT = { type: "string", minLength: 1 } as const;

export const type: TypeToCome = {
  agreed: "not agreed yet",
  entry: {
    id: "customer-contract",
    title: "Customer contract",
    description: "One agreement between the business and a customer: the quote it accepts, the terms each side is held to, how long it runs and where the signed copy is. What is sold and at what price stay on the quote; only an agreement made without a quote says them itself. A person signs it, because it binds the business.",
    folder: "sales/customer-contracts",
    data: "transactional",
    lifecycle: "commitment",
    standard: "UBL 2.3 Contract; OASIS LegalRuleML deontic statements; UCC 2-209 (how a contract is changed)",
    source_role: "of-record",
    required: ["title", "counterparty", "sale"],
    properties: {
      title: { ...TEXT, description: "What the agreement is called" },
      counterparty: { type: "string", pattern: ID, description: "The party id of the person or organization that is bound by it on the other side. A buyer may sign before there is a customer account" },
      sale: {
        type: "object",
        additionalProperties: false,
        anyOf: [{ required: ["quote"] }, { required: ["what", "amount"] }],
        description: "What was sold: the quote it accepts, or, when it was signed without one, what was sold and for how much",
        properties: {
          quote: { type: "string", pattern: ID, description: "The quote id it accepts, which holds what is sold, how much of it, the prices and the sale it belongs to" },
          what: { ...TEXT, description: "What was sold, in a sentence. Left out when a quote says it" },
          amount: {
            type: "object",
            required: ["value", "currency"],
            additionalProperties: false,
            description: "What the customer pays over the time it runs, or for one year when it has no end. Left out when a quote says it",
            properties: { value: { type: "number", minimum: 0 }, currency: { type: "string", pattern: "^[A-Z]{3}$" } },
          },
        },
      },
      allowed_by: { type: "string", pattern: ID, description: "The decision record id of the approval of these very terms. It is emptied as soon as a term in the draft changes, and names the new approval once there is one. Nothing is signed while it is empty" },
      terms: {
        type: "array",
        description: "What the two sides hold each other to, one term per line, with what follows when a promise is not kept among them",
        items: {
          type: "object",
          required: ["id", "kind", "text", "on"],
          additionalProperties: false,
          properties: {
            id: { type: "string", pattern: ID, description: "A short name for the term" },
            kind: { enum: ["obligation", "permission", "prohibition", "covenant"], description: "Whether it says a side must, may or must not do something, or keeps a figure within a line" },
            text: { ...TEXT, description: "The term as both sides agreed it" },
            on: { enum: ["us", "them", "both"], description: "Which side the term binds" },
            owner: { ...TEXT, description: "The function or role on our side that must meet it or see that it is met" },
            measured_by: { ...TEXT, description: "The route of the record its figure comes from, where the term tests one" },
            due: { type: "string", format: "date", description: "When it is next tested or owed" },
          },
        },
      },
      governing_law: { ...TEXT, description: "The law it is governed by, and the court where it names one" },
      starts: { type: "string", format: "date", description: "The first day it runs" },
      ends: { type: "string", format: "date", description: "The last day it runs, where it has one" },
      renewal: { enum: ["none", "automatic", "on-notice"], description: "How it continues past its end date" },
      notice_days: { type: "integer", minimum: 0, description: "The days of notice needed to end it or stop a renewal" },
      signed_on: { type: "string", format: "date", description: "The day the last side signed" },
      document: { type: "string", pattern: ID, description: "The artifact id of the signed copy, which is kept outside this record" },
      replaces: { type: "string", pattern: ID, description: "The customer contract id this one changes or takes the place of. The earlier one stays as it was signed" },
    },
    refs: [
      { field: "counterparty", to: "party" },
      { field: "sale.quote", to: "quote" },
      { field: "allowed_by", to: "decision-record" },
      { field: "document", to: "artifact" },
      { field: "replaces", to: "customer-contract" },
    ],
    decision_class: "legal-or-terms",
    need_now: { discovery: 0, validation: 0.4, beachhead: 0.7, scale: 0.8, platform: 0.8 },
    why: "From the first paying customer, what was promised and until when has to be read by those who deliver it, bill it and answer for it",
  },
  aFactBecause: "Two sides are bound by it from the day they sign. A quote is only an offer, and a won sale does not say on which terms or from which day. The signed paper is the artifact it points to; this record is what was agreed.",
  nearest: [
    { type: "contract", differs: "This is the part of contract whose other side is a customer. The decision to split contracts by the role of the other side (C1-E4) gives each part to the function that deals with that side, and contract keeps the roles External Relationships holds, such as lenders, agencies and trade groups. Dates, renewal, notice, terms, law and signed copy work as they do there. New here are the quote it accepts and the approval behind it. Until contract is narrowed, a contract whose our_role is seller still overlaps with this type." },
    { type: "quote", differs: "A quote is the offer, with its lines and prices, and it runs out. This is what both sides signed on the strength of it, and it points to the quote and repeats no line. An agreement made without a quote names what was sold and the amount itself." },
    { type: "sales-order", differs: "An order is one purchase to be filled. One customer contract can stand behind many orders, and it carries the terms, the renewal and the way out, which an order does not. The order has no field for its contract yet; sales-order.contract is listed among the fields to add." },
  ],
  writers: [
    {
      activity: E3_5_3_12,
      fills: ["title", "counterparty", "sale", "allowed_by", "terms", "governing_law", "starts", "ends", "renewal", "notice_days", "replaces"],
      reads: ["quote", "opportunity", "obligation", "decision-record"],
      missing: { answer: "use-another", says: "Two sides can agree without a quote. What was sold and for how much are then taken from the opportunity and put before the approver. With neither there, no contract is drafted." },
      notGoodEnough: { answer: "ask-its-maker", days: 3, says: "An approver must see what is offered and on which terms, so whoever drew up the quote is asked for what is left out." },
      changed: { answer: "start-again", says: "An approval holds for the quote it was given for. When the quote or a term changes, the draft is worked over, allowed_by is emptied and a new approval is asked for. A contract already signed stays as it is, and a new draft names it in replaces." },
      takenBack: { answer: "stop", says: "With no quote there is nothing to agree to. The draft is voided and nobody is asked to sign." },
    },
    {
      activity: E3_5_3_15,
      fills: ["starts", "signed_on", "document"],
      reads: ["customer-contract", "quote", "opportunity", "decision-record"],
      missing: { answer: "ask-its-maker", days: 3, says: "A customer who said yes is waiting, so whoever approved the quote is asked for the draft within 3 days." },
      notGoodEnough: { answer: "stop", says: "A quote that has run out, or terms whose approval is not there, cannot be signed, so nothing is put up for signature until that is put right." },
      changed: { answer: "ask-its-maker", days: 3, says: "Terms the customer still wants changed are not worked in here. They go back to activity 3.5.3.12, which puts them before a person for a new approval. What both sides signed is never rewritten." },
      takenBack: { answer: "stop", says: "When the customer says no after all, the draft is voided. A signed contract ends only by its own terms or by a person." },
    },
  ],
  closes: [
    { activity: E3_5_3_15, item: "If we won, the signed contract and its start date", fields: ["document", "signed_on", "starts"] },
  ],
  waitingRefs: [],
  dropped: [
    { what: "customer", why: "The customer account is found by the party in counterparty, and a buyer may sign before there is one." },
    { what: "opportunity", why: "The quote it accepts already names the sale, and without a quote the sale is found by its buyer, who is the counterparty." },
    { what: "kind", why: "What sort of sale it is can be read from what the quote sells. No activity of ours chooses by it." },
    { what: "lines, and the amount beside a quote", why: "What is sold, how much of it and at what price are on the quote, and a price agreed later is a revised quote. Only an agreement made without a quote says what was sold and for how much." },
    { what: "payments, repays, buying_meanwhile and the kind repayment", why: "They belong to a plan for a customer who fell behind, which only Finance writes (9.2.4.3). None of our activities fills them, so Finance must say where it keeps them." },
    { what: "The subject of each term", why: "No activity of ours sorts terms by subject, and the words of the term already say what it is about." },
    { what: "signatures", why: "Who signed, in which office and how is on the signed copy the record points to. No document of ours asks for it apart, so only the day is kept, as contract keeps it." },
    { what: "obligations", why: "Risk and compliance opens them and none of our activities fills the list. An obligation already cites the term it comes from in its basis." },
    { what: "starts_work and told", why: "Who starts the work is said where the work is kept, and who was told is a message that was sent." },
    { what: "changes", why: "A change both sides signed is an agreement of its own, so it is a new record that names this one in replaces." },
    { what: "disputes", why: "That it is disputed is its state, and a dispute that needs handling is a legal matter of Risk and compliance." },
    { what: "voided_because", why: "The reason is given with the act that voids it and stays on the timeline." },
  ],
  examples: [
    { id: "test-customer-one-first", status: "draft", title: "Test contract with test customer one", counterparty: "test-customer-one", sale: { quote: "test-quote-one" }, allowed_by: "test-approval-one", terms: [{ id: "payment", kind: "obligation", text: "The test customer pays within thirty days", on: "them", owner: "finance" }] },
    {
      id: "test-customer-two-renewed", status: "issued", title: "Test contract with test customer two", counterparty: "test-customer-two", sale: { what: "Forty test units", amount: { value: 2400, currency: "USD" } }, allowed_by: "test-approval-two",
      terms: [
        { id: "delivery", kind: "obligation", text: "The test business delivers the first test unit by the first of June", on: "us", owner: "supply-chain", due: "2026-06-01" },
        { id: "late-delivery", kind: "obligation", text: "The test business takes five percent off the price for each week it is late", on: "us", owner: "finance" },
        { id: "secrets", kind: "prohibition", text: "Neither side passes on what the other marked secret", on: "both", owner: "risk-and-compliance" },
      ],
      governing_law: "The law of the test state, in the courts of test city", starts: "2026-05-01", ends: "2027-04-30", renewal: "automatic", notice_days: 60, signed_on: "2026-04-22", document: "test-signed-contract-two", replaces: "test-customer-two-first",
    },
  ],
};
