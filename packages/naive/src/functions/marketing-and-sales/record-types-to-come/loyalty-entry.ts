// Loyalty entry: one dated earning, gift, redemption, lapse or correction of one loyalty member's credit.
// Not built: a person has not agreed the type yet, and nothing reads or writes it.
import { E3_2_7_3, E3_2_7_4, E3_5_4_1, E3_5_6, E3_5_8 } from "../handles.ts";
import type { TypeToCome } from "./shape.ts";

const id = (description: string) => ({ type: "string", description, pattern: "^[a-z0-9-]+$" });
const text = (description: string) => ({ type: "string", description, minLength: 1 });

export const type: TypeToCome = {
  agreed: "not agreed yet",
  entry: {
    id: "loyalty-entry",
    title: "Loyalty entry",
    description: "One dated change to the credit of one loyalty member: earned, given, redeemed, lapsed or corrected. It is appended once and never moved. What a member still has, and what the business owes all members, is worked out from the entries and is never stored: earned, given and corrected-up add, and redeemed, lapsed and corrected-down take away. The rules and the worth of one unit are on the loyalty program.",
    folder: "customers/loyalty-entries",
    data: "transactional",
    lifecycle: null,
    standard: "Schema.org ProgramMembership (membershipPointsEarned); IFRS 15 B39 to B43 (credit a customer may use later is owed until it is used or lapses)",
    source_role: "of-record",
    required: ["program", "member", "happened_on", "kind", "units"],
    properties: {
      program: id("The loyalty program id, whose rules and unit the entry is in"),
      member: id("The customer account id of the member"),
      happened_on: { type: "string", format: "date", description: "The day the credit was earned, used, lapsed or put right" },
      kind: { enum: ["earned", "given", "redeemed", "lapsed", "corrected-up", "corrected-down"], description: "What happened to the credit, and so whether it grew or shrank. given: a gift that no order earned. corrected-up and corrected-down put an earlier entry right" },
      units: { type: "number", exclusiveMinimum: 0, description: "How many units of the program's credit it is about, always above zero. The kind says whether they are added or taken away" },
      order: id("The sales order id that earned the credit or on which it was used, when there is one. A lapse and a gift have none"),
      reward: text("What the member got for the credit, when it was redeemed"),
      corrects: id("The loyalty entry id that this one puts right"),
      reason: text("Why the entry was made, when no order shows it, such as a gift for a late delivery or credit missed at the till, with no personal details"),
    },
    refs: [
      { field: "program", to: "loyalty-program" },
      { field: "member", to: "customer-account" },
      { field: "order", to: "sales-order" },
      { field: "corrects", to: "loyalty-entry" },
    ],
    need_now: { discovery: 0, validation: 0, beachhead: 0.2, scale: 0.6, platform: 0.6 },
    why: "From the first member on, the business owes people something for coming back, and only a dated line for each change can settle what one of them still has",
  },
  aFactBecause: "The business gave a member credit or took it away on one day, and it is held to that toward the member. Orders and rules alone do not tell it: a reward used, a gift or a correction is on no order, and the rules may have changed since.",
  nearest: [
    { type: "journal-entry", differs: "A journal entry is money in balanced debits and credits on ledger accounts, and Finance owns it. It names no member and no points. Finance posts what all members are owed as one sum, which it can read from these entries." },
    { type: "sales-order", differs: "An order shows what was bought. It has no field for credit earned or used, and a lapse or a correction has no order at all." },
    { type: "loyalty-program", differs: "The program holds the rules for everyone: how credit is earned, what it is worth and when it lapses. This is what happened to one member under them." },
    { type: "metric-reading", differs: "A reading is a figure worked out for a group on a day. It cannot say which member used what and when. Activity 3.2.7.4 works its figures out from these entries and writes none of them." },
  ],
  writers: [
    {
      activity: E3_5_4_1, fills: ["program", "member", "happened_on", "kind", "units", "order", "reward"], reads: ["loyalty-program", "customer-account", "sales-order"],
      missing: { answer: "go-on", says: "An order from somebody who is no member, or with no program in force, is accepted as any other, and no entry is written." },
      notGoodEnough: { answer: "ask-its-maker", days: 5, says: "When an order does not say whether a member used a reward, whoever took it is asked, since credit is something the business owes." },
      changed: { answer: "go-on", says: "An order earns by the rules of the day it was accepted, once. When the order changes later, activity 3.2.7.3 puts the credit right with an entry of its own." },
      takenBack: { answer: "stop", says: "An order voided before it was accepted earns nothing. For one voided afterwards, activity 3.2.7.3 writes the correction." },
    },
    {
      activity: E3_5_6, fills: ["program", "member", "happened_on", "kind", "units", "order", "reward"], reads: ["loyalty-program", "customer-account", "sales-order"],
      missing: { answer: "go-on", says: "A buyer at the till who shows no membership is served all the same. Credit missed there can be given later by activity 3.2.7.3." },
      notGoodEnough: { answer: "ask-its-maker", days: 2, says: "When the till shows a free item and no member, whoever served is asked while they still remember who it was." },
      changed: { answer: "go-on", says: "A sale at the till is done at once and earned by the rules of that day. New rules hold for the next sale." },
      takenBack: { answer: "stop", says: "A sale undone at the till before it is rung up earns nothing. Goods brought back later are a correction by activity 3.2.7.3." },
    },
    {
      activity: E3_5_8, fills: ["program", "member", "happened_on", "kind", "units", "order", "reward"], reads: ["loyalty-program", "customer-account", "sales-order"],
      missing: { answer: "go-on", says: "A buyer who did not sign in still gets the order through, and no entry is written because nobody can say whose credit it is." },
      notGoodEnough: { answer: "stop", says: "When a buyer asks to use more credit than the entries add up to, no reward is taken off, and the page says how much there is." },
      changed: { answer: "go-on", says: "The rules shown at checkout are the ones the order earns by, even when the program changes the next day." },
      takenBack: { answer: "stop", says: "An order given up before it was placed earns nothing. For one cancelled afterwards, activity 3.2.7.3 writes the correction." },
    },
    {
      activity: E3_2_7_3, fills: ["program", "member", "happened_on", "kind", "units", "order", "corrects", "reason"], reads: ["loyalty-program", "customer-account", "loyalty-entry", "sales-order", "return-authorisation"],
      missing: { answer: "go-on", says: "A lapse, a gift and most corrections have no order. They need only the program and the member, and the reason says why the entry was made." },
      notGoodEnough: { answer: "ask-its-maker", days: 5, says: "When a member says credit is missing and nothing shows it, whoever took the order is asked before the credit is changed." },
      changed: { answer: "go-on", says: "New rules hold from their own day. Credit already given stays as it was given, and any change to it is an entry of its own." },
      takenBack: { answer: "start-again", says: "When an order is voided or goods come back, a correction takes the credit away, and the first entry stays so that the member can follow it." },
    },
  ],
  closes: [
    { activity: E3_2_7_4, item: "Credit earned, redeemed, lapsed and still owed to members", fields: ["kind", "units", "happened_on", "member", "program"] },
  ],
  waitingRefs: [],
  dropped: [],
  examples: [
    { id: "test-entry-one", program: "test-program", member: "test-account-two", happened_on: "2031-02-12", kind: "earned", units: 40, order: "test-order-one" },
    { id: "test-entry-two", program: "test-program", member: "test-account-two", happened_on: "2031-03-20", kind: "corrected-down", units: 10, order: "test-order-one", corrects: "test-entry-one", reason: "Test reason: one item on the test order was sent back", updated: "2031-03-20" },
  ],
};
