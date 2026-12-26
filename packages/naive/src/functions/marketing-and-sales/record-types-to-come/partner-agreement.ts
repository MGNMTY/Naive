// One agreement on selling together, signed between the business and a sales partner: the sales partner part of today's
// contract type (C1-E4, need N3). It is specified here and not built: a person agrees it before it goes into the data model.
import { E3_4_2_7, E3_4_2_8, E3_4_2_9 } from "../handles.ts";
import type { TypeToCome } from "./shape.ts";

const ID = "^[a-z0-9-]+$";
const TEXT = { type: "string", minLength: 1 } as const;

export const type: TypeToCome = {
  agreed: "not agreed yet",
  entry: {
    id: "partner-agreement",
    title: "Partner agreement",
    description: "One agreement between the business and a sales partner on selling together: the goals set with that partner, the places and customers it covers, what each side must and may do, how the two decide and settle disputes, where the partnership is headed and how it would be wound down. A person signs it, because it binds the business.",
    folder: "sales/partner-agreements",
    data: "transactional",
    lifecycle: "commitment",
    standard: "UBL 2.3 Contract; OASIS LegalRuleML deontic statements; ISO 44001:2017 (joint governance and the plan for the way out)",
    source_role: "of-record",
    required: ["title", "counterparty"],
    properties: {
      title: { ...TEXT, description: "What the agreement is called" },
      counterparty: { type: "string", pattern: ID, description: "The party id of the organization that is bound by it on the other side" },
      relationship: { type: "string", pattern: ID, description: "The relationship id of the sales partner it is made with, which says who looks after the partner and how things stand" },
      goals: {
        type: "array",
        description: "The goals this partner has agreed to work toward. What the business means to reach stays on the goal and may move there. A figure the two sides signed is the term's, and a goal that moves does not change it",
        items: {
          type: "object",
          required: ["goal", "set_for"],
          additionalProperties: false,
          properties: {
            goal: { type: "string", pattern: ID, description: "The goal id" },
            set_for: { enum: ["this-partner", "whole-alliance"], description: "Whether this partner alone is to reach it, or all partners of the alliance together" },
            term: { type: "string", pattern: ID, description: "The id of the term in this agreement that binds the partner to the goal. Left out while the goal is only aimed at. The signed figure is the one in that term" },
          },
        },
      },
      regions: { type: "array", items: { ...TEXT }, uniqueItems: true, description: "The places the partner is to cover, each as an ISO 3166 code or a place name. Left out when the agreement sets no place" },
      segments: { type: "array", items: { type: "string", pattern: ID }, uniqueItems: true, description: "The segment ids of the customer groups the partner is to cover. Left out when the agreement sets no group" },
      stages: {
        type: "array",
        description: "The stages the partnership is to go through, in order, as both sides agreed them. The stage it is in now is read from which conditions are met",
        items: {
          type: "object",
          required: ["id", "stage", "opens_when"],
          additionalProperties: false,
          properties: {
            id: { type: "string", pattern: ID, description: "A short name for the stage" },
            stage: { ...TEXT, description: "What the two sides do together in this stage" },
            opens_when: { type: "array", minItems: 1, items: { ...TEXT }, description: "What must be true before the stage begins, one condition per line" },
          },
        },
      },
      wind_down: {
        type: "object",
        additionalProperties: false,
        description: "How the partnership would be ended in good order",
        properties: {
          set_off_by: { type: "array", items: { ...TEXT }, description: "What sets a wind-down off, one event per line" },
          customers: { ...TEXT, description: "What happens to the customers the two sides share, and who serves them afterwards" },
          assets: { ...TEXT, description: "What happens to stock, materials and anything else the two sides share or hold for each other" },
        },
      },
      joint_decisions: {
        type: "array",
        description: "How the two sides decide what they must decide together",
        items: {
          type: "object",
          required: ["about", "how"],
          additionalProperties: false,
          properties: {
            about: { ...TEXT, description: "What the decision is about, such as a joint promotion" },
            how: { ...TEXT, description: "Who from each side decides it, and how they reach a yes" },
          },
        },
      },
      dispute_steps: {
        type: "array",
        description: "The steps a dispute goes through before it reaches a court, in order",
        items: {
          type: "object",
          required: ["step"],
          additionalProperties: false,
          properties: {
            step: { ...TEXT, description: "What is done, and by whom on each side" },
            days: { type: "integer", minimum: 1, description: "How many days the step may take before the next one begins" },
          },
        },
      },
      terms: {
        type: "array",
        description: "What the two sides hold each other to, one term per line, with the rules on secrets, copyright, names and logos among them",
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
            due: { type: "string", format: "date", description: "When it is next tested or owed, such as the day of the next review" },
          },
        },
      },
      governing_law: { ...TEXT, description: "The law it is governed by, and the court where it names one" },
      starts: { type: "string", format: "date", description: "The first day it runs" },
      ends: { type: "string", format: "date", description: "The last day it runs, where it has one" },
      renewal: { enum: ["none", "automatic", "on-notice"], description: "How it continues past its end date" },
      notice_days: { type: "integer", minimum: 0, description: "The days of notice either side must give to end it or stop a renewal" },
      signed_on: { type: "string", format: "date", description: "The day the last side signed" },
      document: { type: "string", pattern: ID, description: "The artifact id of the signed copy, which is kept outside this record" },
      replaces: { type: "string", pattern: ID, description: "The partner agreement id this one changes or takes the place of. The earlier one stays as it was signed" },
    },
    refs: [
      { field: "counterparty", to: "party" },
      { field: "goals[].goal", to: "goal" },
      { field: "segments[]", to: "segment" },
      { field: "document", to: "artifact" },
      { field: "replaces", to: "partner-agreement" },
    ],
    decision_class: "legal-or-terms",
    need_now: { discovery: 0, validation: 0.1, beachhead: 0.4, scale: 0.7, platform: 0.8 },
    why: "Once someone else sells for the business, what each side promised, where the partner may sell and how the two would part must be readable by those who train it, pay it and judge its results",
  },
  aFactBecause: "Two sides are bound by it from the day they sign. Nothing else the business holds says what this partner agreed to, and it cannot be worked out from sales or meetings. The signed paper is the artifact it points to; this record is what was agreed.",
  nearest: [
    { type: "contract", differs: "This is the part of contract whose other side is a sales partner. The decision to split contracts by the role of the other side (C1-E4) gives each part to the function that deals with that side, and contract keeps the roles External Relationships holds, such as lenders, agencies and trade groups. Its dates, renewal, notice, terms, law and signed copy work as they do there. New here are the goals, the places and customers covered, the stages, the wind-down, joint decisions and dispute steps. Until contract is narrowed, its kinds partnership and reseller still overlap with this type." },
    { type: "partner", differs: "A partner record says what an outside organization is to the business and who looks after it, whether anything is signed or not. This is one signed agreement, and one partner can sign several in turn." },
    { type: "goal", differs: "A goal says what is to be reached, by how much and by when. It names no partner. This lists the goals agreed with one partner and names the term that binds each. What was signed is the term's and stays as signed when the goal moves." },
  ],
  writers: [
    {
      activity: E3_4_2_8,
      fills: ["title", "counterparty", "relationship", "goals", "regions", "segments"],
      reads: ["relationship", "goal", "segment", "decision-record"],
      missing: { answer: "wait", days: 14, says: "Goals are set with somebody, so it waits until a partner is chosen and asks after 14 days whether one will be." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, says: "A goal with no figure or no day cannot be agreed with a partner, so its owner is asked for them." },
      changed: { answer: "start-again", says: "In a draft the goals and places are set again. Once the agreement is signed it stays as it is, and a new draft that names it in replaces waits for a person." },
      takenBack: { answer: "stop", says: "If the partner is no longer chosen, no goals are set with it, and a person or code voids the draft." },
    },
    {
      activity: E3_4_2_7,
      fills: ["stages", "wind_down"],
      reads: ["partner-agreement", "relationship", "risk"],
      missing: { answer: "wait", days: 14, says: "The stages and the way out belong to one partnership, so it waits for the draft agreement and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, says: "If nobody has said what each side wants from the partnership, there is no direction to set, so whoever looks after the partner is asked." },
      changed: { answer: "start-again", says: "A new risk can change what sets off a wind-down. A draft is worked over again; a signed agreement stays, and a new draft waits beside it for a person." },
      takenBack: { answer: "stop", says: "With the draft voided there is no partnership to plan stages for." },
    },
    {
      activity: E3_4_2_9,
      fills: ["terms", "goals[].term", "joint_decisions", "dispute_steps", "governing_law", "starts", "ends", "renewal", "notice_days", "signed_on", "document", "replaces"],
      reads: ["partner-agreement", "relationship", "decision-record", "obligation", "risk", "party"],
      missing: { answer: "wait", days: 14, says: "Terms are drawn up around goals and places, so it waits for the draft that holds them and asks for it after 14 days." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, says: "Nobody can sign for a party whose legal name is not known, so whoever chose the partner is asked for it before a person is asked to sign." },
      changed: { answer: "start-again", says: "A changed duty or goal changes the draft. What both sides signed is never rewritten: a new draft names the old agreement in replaces and waits for a person." },
      takenBack: { answer: "stop", says: "Nothing is put up for signature when the choice of partner is taken back. An agreement already signed ends only by its own terms or by a person." },
    },
  ],
  closes: [
    { activity: E3_4_2_7, item: "Where the partnership is headed: the stages ahead and what must be true to move to the next", fields: ["stages[].stage", "stages[].opens_when"] },
    { activity: E3_4_2_7, item: "How the partnership would be wound down: what sets it off, and what happens to shared customers and assets", fields: ["wind_down.set_off_by", "wind_down.customers", "wind_down.assets"] },
    { activity: E3_4_2_8, item: "Which partner the goals are set with, or that they are for the alliance as a whole", fields: ["counterparty", "goals[].goal", "goals[].set_for"] },
    { activity: E3_4_2_8, item: "The places and customer groups the partner is to cover", fields: ["regions", "segments"] },
    { activity: E3_4_2_9, item: "What each side must do, may do and may not do", fields: ["terms[].text", "terms[].kind", "terms[].on"] },
    { activity: E3_4_2_9, item: "How joint decisions are taken and how a dispute is settled before it reaches a court", fields: ["joint_decisions[].about", "joint_decisions[].how", "dispute_steps[].step", "dispute_steps[].days"] },
    { activity: E3_4_2_9, item: "Rules on confidential information, copyright and the use of each other's name and logo", fields: ["terms[].kind", "terms[].text", "terms[].on"] },
    { activity: E3_4_2_9, item: "How long it runs, when it is reviewed and how either side can leave", fields: ["starts", "ends", "renewal", "notice_days", "terms[].due"] },
    { activity: E3_4_2_9, item: "The signed copy and the date it was signed", fields: ["document", "signed_on"] },
  ],
  waitingRefs: [{ field: "relationship", to: "relationship" }],
  dropped: [
    { what: "Each sales target with its figure and its day", why: "The draft was only described and never written out. What we aim at is the goal's own, so the agreement lists the goal. A target both sides signed is a term, in the words they signed, and the goal's line names that term." },
    { what: "The contract type's fields contract_type and our_role", why: "A partner agreement is always with a sales partner and the business is always the other partner, so both would say the same thing on every record." },
    { what: "The contract type's field amount", why: "What a partner earns is a share, held on the channel or the price list, and what the partnership brought in is worked out from orders." },
    { what: "The contract type's field obligations", why: "Risk and compliance opens the obligations and none of our activities fills the list. An obligation already cites the term it comes from in its basis." },
  ],
  examples: [
    { id: "test-partner-one-2026", status: "draft", title: "Test agreement with test partner one", counterparty: "test-partner-one", relationship: "test-partner-one-partner", goals: [{ goal: "test-first-ten-sales", set_for: "this-partner" }], regions: ["Test region north"] },
    {
      id: "test-partner-two-2026", status: "issued", title: "Test agreement with test partner two", counterparty: "test-partner-two", relationship: "test-partner-two-partner",
      goals: [{ goal: "test-yearly-sales", set_for: "this-partner", term: "yearly-target" }, { goal: "test-alliance-reach", set_for: "whole-alliance" }],
      regions: ["Test region south", "Test region west"], segments: ["test-small-shops"],
      stages: [
        { id: "try-out", stage: "The test partner sells one test product", opens_when: ["Both sides have signed"] },
        { id: "full-range", stage: "The test partner sells every test product", opens_when: ["Twenty test sales in six months", "Two test sellers have finished the course"] },
      ],
      wind_down: { set_off_by: ["No test sale in six months", "Either side gives notice"], customers: "The test business serves them from the last day on, and each is told by letter", assets: "Unsold test stock is bought back at the price paid, and test materials are returned" },
      joint_decisions: [{ about: "A joint test promotion", how: "The two test managers agree in writing" }],
      dispute_steps: [{ step: "The two test managers meet", days: 14 }, { step: "A test mediator both sides accept hears it", days: 30 }],
      terms: [
        { id: "yearly-target", kind: "obligation", text: "The partner sells at least forty test units each year", on: "them", owner: "marketing-and-sales", measured_by: "sales/orders", due: "2027-03-31" },
        { id: "logo", kind: "permission", text: "The partner may show the test logo beside its own", on: "them", owner: "marketing-and-sales" },
        { id: "secrets", kind: "prohibition", text: "Neither side passes on what the other marked secret", on: "both", owner: "risk-and-compliance" },
        { id: "review", kind: "obligation", text: "Both sides review the agreement each year", on: "both", owner: "marketing-and-sales", due: "2027-03-15" },
      ],
      governing_law: "The law of the test state, in the courts of test city", starts: "2026-04-01", ends: "2028-03-31", renewal: "on-notice", notice_days: 90, signed_on: "2026-03-20", document: "test-signed-agreement-two", replaces: "test-partner-two-2024",
    },
  ],
};
