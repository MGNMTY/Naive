// One course the business gives to people at its sales partners: the topics they must learn and who has finished it.
// It is specified here and not built: a person agrees it before it goes into the data model.
import { E3_5_5_1 } from "../handles.ts";
import type { TypeToCome } from "./shape.ts";

const ID = "^[a-z0-9-]+$";
const TEXT = { type: "string", minLength: 1 } as const;

export const type: TypeToCome = {
  agreed: "not agreed yet",
  entry: {
    id: "partner-course",
    title: "Partner course",
    description: "One course the business gives to people at its sales partners: the topics they are to learn, which of them are required, what a person must show to have finished, the sessions it was given in and who finished. Each session is an interaction, which holds its day, its place, who held it, who came and what was handed out.",
    folder: "sales/partner-courses",
    data: "transactional",
    lifecycle: "program",
    standard: "Schema.org Course and CourseInstance (teaches, about, instructor); xAPI 1.0.3 statement (a person completed something on a day)",
    source_role: "of-record",
    required: ["title", "topics"],
    properties: {
      title: { ...TEXT, description: "What the course is called" },
      relationships: { type: "array", items: { type: "string", pattern: ID }, uniqueItems: true, description: "The relationship ids of the sales partners whose people it is given to" },
      topics: {
        type: "array",
        minItems: 1,
        description: "What the partner's people are to learn, one topic per line",
        items: {
          type: "object",
          required: ["id", "topic", "required"],
          additionalProperties: false,
          properties: {
            id: { type: "string", pattern: ID, description: "A short name for the topic" },
            topic: { ...TEXT, description: "What a person can do afterwards, such as show the product or answer an objection to its price" },
            product: { type: "string", pattern: ID, description: "The product id the topic is about, when it is about one" },
            required: { type: "boolean", description: "True when nobody has finished the course without this topic" },
          },
        },
      },
      finished_when: { ...TEXT, description: "What a person must do or show to have finished, such as every required topic and a practice sale" },
      sessions: { type: "array", items: { type: "string", pattern: ID }, uniqueItems: true, description: "The interaction ids of the sessions it was given in. Who came to each is read from there" },
      finished: {
        type: "array",
        description: "Each person who has finished the course, one line per person",
        items: {
          type: "object",
          required: ["person", "on"],
          additionalProperties: false,
          properties: {
            person: { type: "string", pattern: ID, description: "The party id of the person at the partner. No contact details are kept here" },
            on: { type: "string", format: "date", description: "The day the person finished" },
            shown_by: { ...TEXT, description: "What showed it, such as a practice sale, with no personal details" },
          },
        },
      },
      replaces: { type: "string", pattern: ID, description: "The partner course id this one takes the place of, such as when a product changed. Who finished the earlier one stays there" },
    },
    refs: [
      { field: "topics[].product", to: "product" },
      { field: "sessions[]", to: "interaction" },
      { field: "finished[].person", to: "party" },
      { field: "replaces", to: "partner-course" },
    ],
    still_open: { active: ["sessions", "finished"] },
    need_now: { discovery: 0, validation: 0, beachhead: 0.3, scale: 0.6, platform: 0.7 },
    why: "Once a partner's people sell for the business, it has to know what each of them was taught and who has finished, before a customer finds out",
  },
  aFactBecause: "The business chose what these people must learn and saw who could do it. A session record says that somebody was in the room, and neither the required topics nor the finish can be worked out from it.",
  nearest: [
    { type: "training-plan", differs: "A training plan covers the skill gaps of the business's own people over a period, with the money and hours it may cost, and Human Capital owns it. Its people are people of the business, and its topics are skills on our own register. A partner's people are neither." },
    { type: "training-record", differs: "A training record is one person of the business and one thing they were trained in. Its person is required and is one of our own people, and it cannot say which topics a course must cover." },
    { type: "interaction", differs: "An interaction is one session: its day, its place, who held it, who came and what was handed out. It is written once and says nothing of what had to be learned or who finished. This points to the sessions and repeats nothing of them." },
    { type: "knowledge-article", differs: "A knowledge article answers one question for whoever reads it. It has no learners and nobody finishes it." },
  ],
  writers: [
    {
      activity: E3_5_5_1,
      fills: ["title", "relationships", "topics", "finished_when", "sessions", "finished", "replaces"],
      reads: ["partner-agreement", "relationship", "product", "interaction"],
      missing: { answer: "wait", days: 14, says: "Until a partner has signed, nobody there sells for the business, so it waits and asks after 14 days. Before the first session the course has topics and no finishers." },
      notGoodEnough: { answer: "ask-its-maker", days: 7, says: "The topics start from the products the agreement names, or from everything the business sells when it names none. When it is not clear which of them the partner means to sell first, whoever drew it up is asked." },
      changed: { answer: "start-again", says: "A changed product or agreement means a new draft course that names the old one in replaces and waits for a person. The course already running stays as it is, and its sessions and finishers are still added to it with no new yes, since they are what happened and not what a person approved." },
      takenBack: { answer: "stop", says: "When the agreement ends no more sessions are planned, and a person cancels the course. Who finished stays on record." },
    },
  ],
  closes: [
    { activity: E3_5_5_1, item: "The topics the partner must learn, such as the product, how to sell it and how to answer objections, and which are required", fields: ["topics[].topic", "topics[].product", "topics[].required"] },
    { activity: E3_5_5_1, item: "Who from the partner attended and who finished the required training", fields: ["sessions", "finished_when", "finished[].person", "finished[].on"] },
  ],
  waitingRefs: [{ field: "relationships[]", to: "relationship" }],
  dropped: [
    { what: "The day, the place and the teacher, and who came", why: "The draft was only described and never written out. Each session is an interaction, which holds all of these already." },
    { what: "Who signed up", why: "No document of ours asks for it, and who came is on the session." },
    { what: "The certificate it leads to and what the exam asks", why: "A certificate is a fact of its own, drafted as partner-certificate. What a person must show to finish is kept here in finished_when." },
    { what: "The price", why: "No document of ours asks for it. A course that is sold is a product with a price on a price list." },
    { what: "How people with disabilities take part", why: "No document of ours asks for it. Where the law requires it, it is an obligation of Risk and compliance." },
  ],
  examples: [
    { id: "test-first-course", status: "proposed", title: "Test course on the first test product", relationships: ["test-partner-one-partner"], topics: [{ id: "show-it", topic: "Show the test product to a buyer", product: "test-product", required: true }] },
    {
      id: "test-second-course", status: "completed", title: "Test course on the changed test product", relationships: ["test-partner-one-partner", "test-partner-two-partner"],
      topics: [
        { id: "show-it", topic: "Show the changed test product to a buyer", product: "test-product", required: true },
        { id: "price-objection", topic: "Answer a buyer who says the test product costs too much", required: true },
        { id: "test-history", topic: "Tell how the test product came about", required: false },
      ],
      finished_when: "Both required topics are shown in one practice sale", sessions: ["test-session-one", "test-session-two"],
      finished: [{ person: "test-seller-one", on: "2026-05-12", shown_by: "A practice sale in the second test session" }], replaces: "test-first-course",
    },
  ],
};
