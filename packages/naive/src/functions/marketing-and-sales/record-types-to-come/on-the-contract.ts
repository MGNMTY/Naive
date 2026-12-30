// Two drafted types that did not become types: the agreement with a customer and the agreement with a sales partner. There
// is one type for every agreement with somebody outside, `contract`, which External Relationships owns (EE-598). Who fills
// its fields for us, what each writer does with an input that is not as it should be, and which contents of our documents
// they hold are kept here. Torian agreed the writers as part of the two types.
//
// Three things the drafts asked for are not on contract, and only External Relationships may add them. It has no field for
// the relationship an agreement is made under, so the relationship is found by the party in counterparty. It does not
// demand that a sale names a quote or else what was sold and for how much, so 3.5.3.12 drafts no contract with neither. And
// it does not demand that a term says which side it binds, so the writers fill terms[].on on every term they draw up.
import { E3_3_3_2, E3_4_2_7, E3_4_2_8, E3_4_2_9, E3_5_2_4, E3_5_3_12, E3_5_3_15, E3_5_4_2, E3_5_5_3, E3_5_5_4, E3_5_8 } from "../handles.ts";
import type { NoType } from "./shape.ts";

export const ON_THE_CONTRACT: readonly NoType[] = [
  {
    id: "customer-contract",
    because: "It is one of the agreements with somebody outside, and one record type holds them all (EE-598). A person who looks for what ends this month then looks in one place.",
    insteadOn: [
      { type: "contract", field: "quote", holds: "The quote the agreement accepts, which holds what is sold, how much of it and the prices.", forActivities: [E3_5_3_12] },
      { type: "contract", field: "lines[].description", holds: "What was sold, when it was signed without a quote. What the customer pays is then in amount.", forActivities: [E3_5_3_12] },
      { type: "contract", field: "allowed_by", holds: "The approval of these very terms.", forActivities: [E3_5_3_12] },
      { type: "contract", field: "amends", holds: "The contract this one changes in part. removes names the terms that no longer hold.", forActivities: [E3_5_3_12] },
      { type: "contract", field: "replaces", holds: "The contract this one takes the place of as a whole.", forActivities: [E3_5_3_12] },
      { type: "contract", field: "ending", holds: "The notice that was given to end it, by which side, and the last day it runs.", forActivities: [E3_5_2_4] },
    ],
    heldOn: {
      type: "contract",
      writers: [
        {
          activity: E3_5_3_12,
          fills: ["title", "counterparty", "contract_type", "our_role", "quote", "lines[].description", "amount", "allowed_by", "terms", "governing_law", "starts", "ends", "renewal", "notice_days", "amends", "removes", "replaces"],
          reads: ["quote", "opportunity", "obligation", "decision-record"],
          missing: { answer: "use-another", says: "Two sides can agree without a quote. What was sold and for how much are then taken from the opportunity and put before the approver. With neither there, no contract is drafted." },
          notGoodEnough: { answer: "ask-its-maker", days: 3, says: "An approver must see what is offered and on which terms, so whoever drew up the quote is asked for what is left out." },
          changed: { answer: "start-again", says: "An approval holds for the quote it was given for. When the quote or a term changes, the draft is worked over, allowed_by is emptied and a new approval is asked for. A contract already signed stays as it is, and a new draft names it in amends when only some terms change, or in replaces when all is agreed anew." },
          takenBack: { answer: "stop", says: "With no quote there is nothing to agree to. The draft is voided and nobody is asked to sign." },
        },
        {
          activity: E3_5_3_15,
          fills: ["starts", "signed_on", "document"],
          reads: ["contract", "quote", "opportunity", "decision-record"],
          missing: { answer: "ask-its-maker", days: 3, says: "A customer who said yes is waiting, so whoever approved the quote is asked for the draft within 3 days." },
          notGoodEnough: { answer: "stop", says: "A quote that has run out, or terms whose approval is not there, cannot be signed, so nothing is put up for signature until that is put right." },
          changed: { answer: "ask-its-maker", days: 3, says: "Terms the customer still wants changed are not worked in here. They go back to activity 3.5.3.12, which puts them before a person for a new approval. What both sides signed is never rewritten." },
          takenBack: { answer: "stop", says: "When the customer says no after all, the draft is voided. A signed contract ends only by its own terms or by a person." },
        },
        {
          activity: E3_5_2_4,
          fills: ["ending"],
          reads: ["contract", "interaction", "decision-record"],
          missing: { answer: "stop", says: "With no signed contract there is nothing to end, and with no notice from either side it runs on." },
          notGoodEnough: { answer: "ask-its-maker", days: 2, says: "A last day read wrongly costs one side money, so whoever took the customer's notice is asked what was said and on which day. Notice from our side is not written before a person decided to give it." },
          changed: { answer: "start-again", says: "When the two sides agree another last day, the notice is written again with it. What was signed stays as it is." },
          takenBack: { answer: "start-again", says: "When both sides take the notice back, ending is emptied and the contract runs on as signed." },
        },
      ],
      closes: [
        { activity: E3_5_3_15, item: "If we won, the signed contract and its start date", fields: ["document", "signed_on", "starts"] },
        { activity: E3_5_4_2, item: "What the business has committed to do for it", fields: ["counterparty", "terms[].text", "terms[].on", "terms[].due"] },
        { activity: E3_5_8, item: "How long the contract runs and how to end it", fields: ["starts", "ends", "renewal", "notice_days"] },
      ],
    },
  },
  {
    id: "partner-agreement",
    because: "It is one of the agreements with somebody outside, and one record type holds them all (EE-598). What only an agreement on selling together says is in one field of it, selling_together.",
    insteadOn: [
      { type: "contract", field: "selling_together.goals", holds: "The goals this partner agreed to work toward, and the term that binds it to each.", forActivities: [E3_4_2_8] },
      { type: "contract", field: "selling_together.products", holds: "The products the partner may sell.", forActivities: [E3_4_2_8] },
      { type: "contract", field: "selling_together.regions", holds: "The places the partner is to cover.", forActivities: [E3_4_2_8] },
      { type: "contract", field: "selling_together.segments", holds: "The customer groups the partner is to cover.", forActivities: [E3_4_2_8] },
      { type: "contract", field: "selling_together.stages", holds: "The stages the partnership is to go through, and what opens each.", forActivities: [E3_4_2_7] },
      { type: "contract", field: "selling_together.wind_down", holds: "What sets a wind-down off, and what then happens to shared customers and assets.", forActivities: [E3_4_2_7] },
      { type: "contract", field: "selling_together.joint_decisions", holds: "How the two sides decide what they must decide together.", forActivities: [E3_4_2_9] },
      { type: "contract", field: "selling_together.dispute_steps", holds: "The steps a dispute goes through before it reaches a court.", forActivities: [E3_4_2_9] },
      { type: "contract", field: "ending", holds: "The notice that was given to end it, by which side, and the last day it runs.", forActivities: [E3_5_5_4] },
    ],
    heldOn: {
      type: "contract",
      writers: [
        {
          activity: E3_4_2_8,
          fills: ["title", "counterparty", "contract_type", "our_role", "selling_together.goals", "selling_together.products", "selling_together.regions", "selling_together.segments"],
          reads: ["relationship", "goal", "product", "segment", "decision-record"],
          missing: { answer: "wait", days: 14, says: "Goals are set with somebody, so it waits until a partner is chosen and asks after 14 days whether one will be." },
          notGoodEnough: { answer: "ask-its-maker", days: 7, says: "A goal with no figure or no day cannot be agreed with a partner, so its owner is asked for them." },
          changed: { answer: "start-again", says: "In a draft the goals, products and places are set again. Once the agreement is signed it stays as it is, and a new draft that names it in amends, or in replaces when all is agreed anew, waits for a person." },
          takenBack: { answer: "stop", says: "If the partner is no longer chosen, no goals are set with it, and a person or code voids the draft." },
        },
        {
          activity: E3_4_2_7,
          fills: ["selling_together.stages", "selling_together.wind_down"],
          reads: ["contract", "relationship", "risk"],
          missing: { answer: "wait", days: 14, says: "The stages and the way out belong to one partnership, so it waits for the draft agreement and asks for it after 14 days." },
          notGoodEnough: { answer: "ask-its-maker", days: 7, says: "If nobody has said what each side wants from the partnership, there is no direction to set, so whoever looks after the partner is asked." },
          changed: { answer: "start-again", says: "A new risk can change what sets off a wind-down. A draft is worked over again; a signed agreement stays, and a new draft waits beside it for a person." },
          takenBack: { answer: "stop", says: "With the draft voided there is no partnership to plan stages for." },
        },
        {
          activity: E3_4_2_9,
          fills: ["terms", "selling_together.goals[].term", "selling_together.joint_decisions", "selling_together.dispute_steps", "governing_law", "starts", "ends", "renewal", "notice_days", "signed_on", "document", "amends", "removes", "replaces"],
          reads: ["contract", "relationship", "decision-record", "obligation", "risk", "party"],
          missing: { answer: "wait", days: 14, says: "Terms are drawn up around goals and places, so it waits for the draft that holds them and asks for it after 14 days." },
          notGoodEnough: { answer: "ask-its-maker", days: 7, says: "Nobody can sign for a party whose legal name is not known, so whoever chose the partner is asked for it before a person is asked to sign." },
          changed: { answer: "start-again", says: "A changed duty or goal changes the draft. What both sides signed is never rewritten: a new draft names the old agreement in amends, or in replaces when all is agreed anew, and waits for a person." },
          takenBack: { answer: "stop", says: "Nothing is put up for signature when the choice of partner is taken back. An agreement already signed ends only by its own terms or by a person." },
        },
        {
          activity: E3_5_5_4,
          fills: ["ending"],
          reads: ["contract", "interaction", "decision-record"],
          missing: { answer: "stop", says: "With no signed agreement there is nothing to end, and with no notice from either side it runs on." },
          notGoodEnough: { answer: "ask-its-maker", days: 2, says: "Shared customers have to know who serves them from which day, so whoever took the partner's notice is asked what was said and on which day. Notice from our side is not written before a person decided to give it." },
          changed: { answer: "start-again", says: "When the two sides agree another last day, the notice is written again with it. What was signed stays as it is." },
          takenBack: { answer: "start-again", says: "When both sides take the notice back, ending is emptied and the agreement runs on as signed." },
        },
      ],
      closes: [
        { activity: E3_4_2_7, item: "Where the partnership is headed: the stages ahead and what must be true to move to the next", fields: ["selling_together.stages[].stage", "selling_together.stages[].opens_when"] },
        { activity: E3_4_2_7, item: "How the partnership would be wound down: what sets it off, and what happens to shared customers and assets", fields: ["selling_together.wind_down.set_off_by", "selling_together.wind_down.customers", "selling_together.wind_down.assets"] },
        { activity: E3_4_2_8, item: "Which partner the goals are set with, or that they are for the alliance as a whole", fields: ["counterparty", "selling_together.goals[].goal", "selling_together.goals[].set_for"] },
        { activity: E3_4_2_8, item: "The places and customer groups the partner is to cover", fields: ["selling_together.regions", "selling_together.segments"] },
        { activity: E3_4_2_9, item: "What each side must do, may do and may not do", fields: ["terms[].text", "terms[].kind", "terms[].on"] },
        { activity: E3_4_2_9, item: "How joint decisions are taken and how a dispute is settled before it reaches a court", fields: ["selling_together.joint_decisions[].about", "selling_together.joint_decisions[].how", "selling_together.dispute_steps[].step", "selling_together.dispute_steps[].days"] },
        { activity: E3_4_2_9, item: "Rules on confidential information, copyright and the use of each other's name and logo", fields: ["terms[].kind", "terms[].text", "terms[].on"] },
        { activity: E3_4_2_9, item: "How long it runs, when it is reviewed and how either side can leave", fields: ["starts", "ends", "renewal", "notice_days", "terms[].due"] },
        { activity: E3_4_2_9, item: "The signed copy and the date it was signed", fields: ["document", "signed_on"] },
        { activity: E3_3_3_2, item: "The distributor's signed acceptance of the terms", fields: ["counterparty", "terms[].text", "signed_on", "document"] },
        { activity: E3_5_5_3, item: "The sales targets in the partner's agreement that its results are read against", fields: ["selling_together.goals[].goal", "selling_together.goals[].term", "terms[].text", "terms[].on", "terms[].measured_by", "terms[].due"] },
      ],
    },
  },
];
