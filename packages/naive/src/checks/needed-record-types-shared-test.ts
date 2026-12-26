// Acceptance tests for the record types several functions share (open build shared-record-types).
//   node packages/naive/src/checks/needed-record-types-shared-test.ts
//
// Frozen: this file is the specification in the form a check can read. A builder adds each type to the catalog of
// its owner, has each activity named here write it and marks each register's contents held, until these pass, and
// never edits this file. They fail today because none of the six types exists, service-run and prioritization-model
// do not exist either, and eleven of the registers are still on their own branches.
//
// Six types were drafted on December 23 as shared: service-order, returned-item, consent, customer-account,
// people-program and relationship. Four are specified here. service-order is not: the service case that Customer
// Service's view decided holds the order, and service-run, which Service Delivery specifies, holds each visit.
// What service-run still lacks for that is asked of it below, and its owner and class are left to that thread.
// customer-account is not either: Marketing and Sales specifies it in pull request 1854, and a fact has one
// specification. What that one lacks beside the draft, and the content of Customer Service that waits on it, are
// in the build record's table of shared changes.
//
// Two more drafts of December 23 are specified here, because function threads wait on them and none specified them.
// ranking is one round of scoring: its criteria and weights are not in it, because they are set before anything is
// scored and are read by every later round, which is the prioritization-model Strategy specifies. The two are halves
// of one thing, so what the model still lacks for the other functions is asked of it below. employee-communication
// is the plan of what the business tells its own people, a lasting fact and not an event. The finished words of one
// message are another record, the internal message, which nobody has specified yet.
//
// A type written by one function is owned by that function. A type written by more than one is owned by the
// venture, which the data model writes as a type with no function. The rules compare names, so the venture is
// given one here.
//
// packages/naive/src/functions/shared/record-types-needed.md says why each type is specified as it is.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { readDataModel, ROOT } from "../records/index.ts";
import { definesPath, type Register, type Row } from "./check-document-contents.ts";
import { heldProblems, modelProblems, schemaProblems, specProblems, writerProblems, type Needed, type StoredClass, type TypeEntry } from "./needed-record-types.ts";

/** The owner of a type that more than one function writes. */
const VENTURE = "venture";

/** One content of one function's register, and the fields of the type that will hold it. Its activity writes the type. */
type SharedHeld = { readonly function: string; readonly activity: string; readonly item: string; readonly fields: readonly string[] };

type Shared = {
  readonly id: string;
  /** A departments.json id, or the venture. */
  readonly owner: string;
  readonly data: StoredClass;
  readonly fields: readonly string[];
  /** What its schema must not define, because it is worked out on read or said by a later record. */
  readonly computed: readonly string[];
  readonly holds: readonly SharedHeld[];
};

const at = (fn: string) => (activity: string, item: string, ...fields: string[]): SharedHeld => ({ function: fn, activity, item, fields });
const sales = at("marketing-and-sales");
const supply = at("supply-chain");
const service = at("customer-service");
const people = at("human-capital");
const external = at("external-relationships");
const capabilities = at("capabilities");
const it = at("it");
const assets = at("assets");
const delivery = at("service-delivery");

const NEEDED: readonly Shared[] = [
  {
    // One unit that came back, from the day it arrived to where it ended up: one event with a case, never a list
    // of units, so the number that arrived is counted from the records. Its three writers are all Customer Service's,
    // in process groups 6.2 and 6.3, so the function owns it.
    id: "returned-item", owner: "customer-service", data: "transactional",
    fields: ["item", "return", "serial", "lot", "received_on", "checks[].on", "checks[].by", "checks[].how", "checks[].condition", "ended.where", "ended.on"],
    computed: ["quantity"],
    holds: [
      service("6.2.4.1", "Each product going back with its quantity and its lot or serial number", "item", "lot", "serial"),
      service("6.2.4.2", "How many units actually arrived against how many were authorized", "return", "received_on"),
      service("6.2.4.2", "What was finally done with the units, and when", "ended.where", "ended.on"),
      service("6.3.2.3", "How the item was examined, by whom and when", "checks[].how", "checks[].by", "checks[].on"),
    ],
  },
  {
    // One answer one person gave to one use of their details: a yes or a no on a day, never changed. Taking a yes
    // back is a later answer of no, so the record has no withdrawn field, and whether a yes still stands is read
    // from the newest answer. Three functions write it.
    id: "consent", owner: VENTURE, data: "transactional",
    fields: ["party", "purpose", "answer", "means", "answered_on", "source.way", "told.wording", "loyalty_program"],
    computed: ["withdrawn", "in_force"],
    holds: [
      sales("3.2.6.3", "Who has agreed to be contacted, by which method, and who has opted out", "party", "means", "answer"),
      sales("3.2.7.2", "The member's agreement to the program holding and using their details", "loyalty_program", "answer", "told.wording"),
      service("6.2.2.6", "That the customer agreed to be contacted, and when", "answer", "answered_on"),
      service("6.5.2.1", "Whether the customer agrees to be asked again", "purpose", "answer"),
      people("7.2.2.3", "Their consent to be kept in mind for later jobs", "purpose", "answer"),
      people("7.2.2.3", "What they were told: how their details are used, that they may leave at any time and that no job is promised", "told.wording"),
    ],
  },
  {
    // One program the business runs for its people: what it is for, who it reaches, what it gives and what it costs.
    // A lasting fact with dated versions. The draft lacked three fields both functions ask for: what each thing given
    // is worth, how often or when it is given, and what the program costs. A right to leave is no program and stays
    // in the pay plan. Human Capital and Capabilities write it.
    id: "people-program", owner: VENTURE, data: "master",
    fields: [
      "name", "kind", "purpose", "reaches.whom", "joining.grounds", "joining.picked_by",
      "gives[].kind", "gives[].what", "gives[].worth.value", "gives[].worth.currency", "gives[].when",
      "cost.value", "cost.currency", "cost.per", "periods[].found", "run_by[].part", "run_by[].person",
    ],
    computed: [],
    holds: [
      people("7.1.2.4", "What the program is for and what it should bring the business", "purpose"),
      people("7.1.2.4", "What earns an award, for strong work and for leading others well", "joining.grounds"),
      people("7.1.2.4", "Who can win, how often, and who is left out", "reaches.whom", "gives[].when"),
      people("7.1.2.4", "What each award is, what it is worth and how often it is given", "gives[].what", "gives[].worth.value", "gives[].when"),
      people("7.1.2.4", "How people are put forward, who chooses and by what marks", "joining.picked_by", "joining.grounds"),
      people("7.1.2.4", "How it is judged whether the program works, and whether it goes on", "periods[].found"),
      people("7.1.2.9", "The one person who coordinates it", "run_by[].person"),
      capabilities("13.3.4.6", "How good quality work is noticed and rewarded", "joining.grounds", "gives[].what"),
      capabilities("13.4.2.6", "What the rewards are meant to bring about", "purpose"),
      capabilities("13.4.2.6", "Who can earn one and who cannot", "reaches.whom"),
      capabilities("13.4.2.6", "What somebody must do to earn one", "joining.grounds"),
      capabilities("13.4.2.6", "What is given, money or otherwise, and what each is worth", "gives[].kind", "gives[].what", "gives[].worth.value"),
      capabilities("13.4.2.6", "How often and when rewards are given", "gives[].when"),
    ],
  },
  {
    // One party in one role to the business, the one kind the relationships view decides, into which today's
    // partner folds. A lasting fact with dated versions. How well it is aligned is worked out from its evidence and
    // stored nowhere. The fields added to partner for External Relationships' documents move here, and the level of
    // government a body works at is new. Every function that deals with someone outside writes it.
    id: "relationship", owner: VENTURE, data: "master",
    fields: [
      "party", "role", "why_them", "owner", "owner_since", "owner_duties", "standing_wanted", "member", "review_due", "government_level",
      "speaks_for_them[].person", "speaks_for_them[].part", "speaks_for_them[].checked_on",
      "reach.medium", "reach.area", "reach.audience", "reach.size", "reach.read_on",
      "found.way", "found.where", "found.referred_by", "found.introduced_by", "gains.us", "gains.them", "keep_until",
      "candidate.requisition", "candidate.applied_on", "candidate.skills", "candidate.wants", "candidate.worked_here_before",
      "candidate.choice", "candidate.reason", "candidate.told_on", "candidate.ask_again_for",
    ],
    computed: ["alignment"],
    holds: [
      sales("3.2.7.3", "Which members brought in new members", "found.introduced_by"),
      sales("3.4.2.1", "What each side would gain from working together", "gains.us", "gains.them"),
      people("7.2.1.6", "People already known who could suit, from inside or from earlier searches", "candidate.requisition"),
      people("7.2.2.3", "What they were found able to do", "candidate.skills"),
      people("7.2.2.3", "The work they would want, where and on what terms", "candidate.wants"),
      people("7.2.2.3", "Who in the business looks after them", "owner"),
      people("7.2.2.3", "The day they leave the pool unless they ask to stay", "keep_until"),
      people("7.2.2.5", "Who put each candidate forward", "found.referred_by"),
      people("7.2.2.6", "Which source brought each person who was hired", "found.where"),
      people("7.2.3.4", "Who is recommended, and who else would be suitable", "candidate.choice"),
      people("7.2.3.4", "Who was turned down or withdrew, each with a reason in terms of the job", "candidate.choice", "candidate.reason"),
      people("7.2.3.4", "The day each candidate was told the answer", "candidate.told_on"),
      people("7.2.4.2", "What matters most to the candidate", "candidate.wants"),
      people("7.2.5.2", "The job applied for and the day of the application", "candidate.requisition", "candidate.applied_on"),
      people("7.2.5.2", "The pay expected, the hours wanted and when they could start", "candidate.wants"),
      people("7.2.5.2", "Their schooling, training and skills", "candidate.skills"),
      people("7.2.5.2", "How they heard of the job or who sent them, and whether they worked here before", "found.way", "candidate.worked_here_before"),
      people("7.2.5.3", "Each applicant with the opening they applied for", "candidate.requisition"),
      people("7.2.5.3", "The day each one applied and who referred them", "candidate.applied_on", "found.referred_by"),
      people("7.2.5.3", "The pay each one asks for", "candidate.wants"),
      people("7.2.5.4", "The day each person's record may be destroyed, counted from the end of hiring", "keep_until"),
      people("7.2.5.4", "Which later work each person could be asked for, with remarks", "candidate.ask_again_for"),
      external("12.2.1.1", "Each government body the business deals with, grouped by level of government", "party", "role", "government_level"),
      external("12.2.1.1", "How strong it needs to be, so the gap shows where to put effort", "standing_wanted"),
      external("12.2.1.2", "The day the appointment starts", "owner_since"),
      external("12.2.2.1", "Each agency and the role it has toward the business", "party", "role", "why_them"),
      external("12.2.2.3", "Each regulator and government body the business may need to reach", "party", "role"),
      external("12.2.2.3", "Who in the business keeps the register", "owner"),
      external("12.2.3.1", "Whether the business itself or one named person holds the membership", "member"),
    ],
  },
  {
    // One round of scoring: things of one kind, each given a score on each criterion of one model, on one day, by
    // named judges, with the money and the days of work at hand. One event, never changed: a new round is a new
    // ranking that names the one it replaces. The criteria and their weights are the model's and are not copied
    // in. The weighted total and the order are worked out on read, and a place is stored only where a person moved
    // an item by hand and said why. What is done about an item is a decision. Four functions write it.
    id: "ranking", owner: VENTURE, data: "transactional",
    fields: [
      "name", "ranks", "model", "scored_on", "judges[].person", "judges[].role", "method.technique",
      "items[].id", "items[].name", "items[].record", "items[].why",
      "items[].scores[].criterion", "items[].scores[].score", "items[].scores[].why", "items[].scores[].evidence",
      "items[].cost.value", "items[].cost.currency", "items[].work_days", "items[].ready_by",
      "items[].moved.place", "items[].moved.why", "items[].moved.by",
      "means.budget", "means.money.value", "means.money.currency", "means.work_days", "replaces", "decision",
    ],
    computed: ["items[].total", "items[].place", "criteria", "items[].answer"],
    holds: [
      it("8.1.4.4", "The score each opportunity got on each test", "items[].scores[].criterion", "items[].scores[].score"),
      it("8.1.4.4", "A rough cost and effort for each", "items[].cost.value", "items[].work_days"),
      it("8.1.4.5", "How well each design does on those tests, where it does badly, and why", "items[].scores[].score", "items[].scores[].why"),
      it("8.1.4.6", "How each outcome scored and the order that gives", "items[].scores[].criterion", "items[].scores[].score"),
      it("8.1.5.7", "Where it ranks against the other improvements waiting", "items[].record", "items[].scores[].score", "items[].work_days"),
      it("8.1.7.2", "The order the breaches will be worked in", "items[].record", "items[].scores[].score"),
      it("8.2.2.3", "The marks the project earned on each value question", "items[].scores[].criterion", "items[].scores[].score", "items[].scores[].why"),
      it("8.2.2.4", "The place of each project in the queue, first to last", "items[].record", "items[].moved.place"),
      it("8.2.2.4", "The total score that earned each project its place", "model", "items[].scores[].score"),
      it("8.2.2.5", "The strategic work in order of importance, so that people and systems go to the top of it first", "items[].record", "means.work_days"),
      it("8.2.5.6", "Which work goes first when there is not enough to go round", "items[].record", "items[].scores[].score", "items[].moved.why"),
      it("8.2.5.9", "How each option did on the same tests of fit, cost and safety", "items[].scores[].criterion", "items[].scores[].score", "items[].scores[].why"),
      it("8.2.6.1", "The mark each project earned on each test and what proves it", "items[].scores[].score", "items[].scores[].evidence"),
      it("8.2.6.2", "How the projects stand against each other once valued", "items[].record", "items[].scores[].score"),
      it("8.2.7.7", "The order in which they are funded", "items[].record", "means.money.value"),
      it("8.3.2.3", "The place each risk ends at, and the reason when size alone did not put it there", "items[].record", "items[].moved.place", "items[].moved.why"),
      it("8.4.4.1", "Which data does the most harm when it is wrong", "items[].name", "items[].scores[].score"),
      it("8.7.2.6", "How each tool scored on every test, including a trial with real requests", "items[].scores[].score", "items[].scores[].why", "items[].scores[].evidence"),
      it("8.7.6.3", "Which service goes first when not all of the work fits", "items[].record", "items[].scores[].score"),
      sales("3.1.1.4", "Which rivals and substitutes were compared and why each was chosen", "items[].name", "items[].why"),
      sales("3.1.1.4", "Our product set beside each rival and substitute on ease of use, durability and other attributes, with the evidence", "items[].scores[].criterion", "items[].scores[].score", "items[].scores[].evidence"),
      sales("3.1.1.5", "Where buyers place each product against its rivals on what matters to them", "items[].scores[].criterion", "items[].scores[].score"),
      sales("3.1.2.2", "Each segment scored on the same criteria: size, reach, urgency, willingness to pay, competition, strategic value and fit", "items[].record", "items[].scores[].criterion", "items[].scores[].score"),
      sales("3.1.2.3", "The attractiveness score of each opportunity, with the evidence", "items[].scores[].score", "items[].scores[].evidence"),
      sales("3.1.2.3", "How well each opportunity serves the business strategy", "items[].scores[].criterion", "items[].scores[].score"),
      sales("3.1.2.3", "The opportunities in order of preference", "items[].record", "items[].moved.place"),
      sales("3.2.7.4", "How it compares with rivals' programs", "items[].name", "items[].scores[].score"),
      sales("3.3.3.11", "Which rivals and which matching products were compared, and why those", "items[].name", "items[].why"),
      sales("3.5.2.1", "The score of each candidate account on each criterion, with what the score rests on", "items[].record", "items[].scores[].criterion", "items[].scores[].score", "items[].scores[].evidence"),
      assets("10.2.1.1", "Its place in the order when the money does not cover every request", "items[].record", "items[].scores[].score", "means.money.value"),
      delivery("5.2.2.3", "What each way costs and how soon it would help", "items[].cost.value", "items[].ready_by"),
    ],
  },
  {
    // The plan of what the business tells its own people over one period, or about one project or change: what it
    // should bring about, the groups spoken to, the ways used, and each message planned with who says it and when.
    // A lasting fact with dated versions, because a plan is revised and an event never is. The finished words of a
    // message and the day it went out are an internal message, so the plan stores neither. Human Capital, IT and
    // Capabilities each draw one up.
    id: "employee-communication", owner: VENTURE, data: "master",
    fields: [
      "title", "period.starts", "period.ends", "aim", "serves.project", "serves.change_request", "serves.services", "serves.goals",
      "groups[].id", "groups[].name", "groups[].units", "groups[].roles",
      "channels[].id", "channels[].name", "channels[].way", "channels[].read_by", "channels[].keeper",
      "messages[].id", "messages[].groups", "messages[].says", "messages[].reason", "messages[].channel",
      "messages[].speaker", "messages[].writer", "messages[].checker", "messages[].moment", "messages[].send_on",
      "messages[].repeats", "messages[].help", "replaces",
    ],
    computed: ["messages[].text", "messages[].sent_on"],
    holds: [
      people("7.1.1.7", "Why people are told, and what that should bring about", "aim"),
      people("7.1.1.7", "The message in plain words: what is wrong today, what will be done and what it brings", "messages[].says", "messages[].reason"),
      people("7.1.1.7", "Who says it", "messages[].speaker"),
      people("7.1.1.7", "The ways it goes out, such as a talk, an email or a page", "channels[].way"),
      people("7.8.1", "What staff should know, feel or do because of it", "aim"),
      people("7.8.1", "Which staff each message is for", "messages[].groups"),
      people("7.8.1", "The message itself, with the goal or value it explains", "messages[].says", "serves.goals"),
      people("7.8.1", "The way each message is sent", "messages[].channel"),
      people("7.8.1", "Who leads each action and by when", "messages[].speaker", "messages[].send_on"),
      people("7.8.1", "How staff can answer back, ask and raise worries", "messages[].help"),
      it("8.1.1.1", "How IT and each group keep in touch, and which messages each group really reads", "channels[].way", "channels[].read_by"),
      it("8.1.3.5", "Which service is promoted to which group", "serves.services", "messages[].groups"),
      it("8.1.3.5", "The ways of reaching each group, such as a chat channel, an email or a short session", "channels[].name", "channels[].way"),
      it("8.1.3.5", "The date each message goes out and what sets it off", "messages[].send_on", "messages[].moment"),
      it("8.6.2.6", "Which message goes to whom, over which channel and on what day", "messages[].groups", "messages[].channel", "messages[].send_on"),
      capabilities("13.4.2.4", "The key messages: what is happening, why, what is known now and what will be told later", "messages[].says", "messages[].reason"),
      capabilities("13.4.2.4", "The schedule: each message with its date, its channel and its audience", "messages[].send_on", "messages[].channel", "messages[].groups"),
      capabilities("13.4.2.4", "Who writes each message and in whose name it goes out", "messages[].writer", "messages[].speaker"),
      capabilities("13.5.1.7", "The message for each audience, and the form, channel and date it goes out in", "messages[].says", "messages[].groups", "messages[].channel", "messages[].send_on"),
      capabilities("13.5.1.8", "What each group is told, through which channel, how often and by whom", "messages[].says", "messages[].channel", "messages[].repeats", "messages[].speaker"),
      capabilities("13.5.3.3", "What staff are told about its purpose, their part and the dates", "messages[].says", "messages[].groups", "messages[].send_on"),
      capabilities("13.5.4.2", "The two or three messages each audience should remember", "messages[].says", "messages[].groups"),
      capabilities("13.5.4.2", "When, by which channel and in whose name each message goes out", "messages[].send_on", "messages[].channel", "messages[].speaker"),
      capabilities("13.6.1.6", "Each message, who hears it, by which channel and who sends it", "messages[].says", "messages[].groups", "messages[].channel", "messages[].speaker"),
    ],
  },
];

// Fields asked of a type another thread specifies. Only the rules about fields, writers and contents are run on it:
// whether it exists, who owns it and its class are that thread's to say.
const ASKED: readonly Shared[] = [
  {
    // One visit, session or job, which Service Delivery specifies. A visit to service a customer's product names the
    // service case it serves, and a last mile delivery names the shipment it delivers, whose handing over the
    // shipment itself states. Each try is a run of its own, so a list of tries is stored nowhere and how many
    // succeeded first time is counted. case, shipment and parts_used are the fields its draft lacks.
    id: "service-run", owner: VENTURE, data: "transactional",
    fields: [
      "case", "shipment", "parts_used[].item", "parts_used[].quantity",
      "status", "due", "due_end", "performers", "started_at", "ended_at", "shortfall.what", "shortfall.cause", "confirmed_by", "confirmed_on",
    ],
    computed: ["attempts"],
    holds: [
      supply("4.4.5.3", "Each try that failed, why, and when the next one is", "shipment", "shortfall.cause", "due"),
      service("6.3.4.2", "Who does each order, and when it starts and ends", "case", "performers", "due", "due_end"),
      service("6.3.4.2", "Where each order stands", "case", "status"),
      service("6.3.4.3", "Who did the work, and when they arrived and left", "performers", "started_at", "ended_at"),
      service("6.3.4.3", "The parts and materials used", "parts_used[].item", "parts_used[].quantity"),
      service("6.3.4.3", "Whether the order was delivered in full, in part or not at all", "status", "shortfall.what"),
      service("6.3.4.3", "The customer's confirmation that the work was done, with its date", "confirmed_by", "confirmed_on"),
    ],
  },
  {
    // The criteria every score is read against, which Strategy specifies in pull request 1845 for its initiatives:
    // each criterion with what it means, its weight, its scale and its anchors, and who set them. IT, Marketing
    // and Sales and Assets set such criteria too, and every ranking names its model. ranks, set_on and
    // criteria[].goal are the fields its draft lacks for them: what kind of thing the model is for, the day the
    // criteria were settled, which comes before any score, and the goal a criterion comes from.
    id: "prioritization-model", owner: VENTURE, data: "reference",
    fields: ["ranks", "set_on", "criteria[].goal", "criteria[].id", "criteria[].definition", "criteria[].weight", "criteria[].scale", "criteria[].anchors", "set_by"],
    computed: ["sensitivity"],
    holds: [
      it("8.1.4.4", "The tests each is scored on and how much each test counts", "criteria[].id", "criteria[].weight"),
      it("8.1.4.5", "The tests the designs are compared on", "criteria[].id", "criteria[].definition"),
      it("8.1.4.6", "The tests of need, effect and economy the outcomes are ranked on", "criteria[].id", "criteria[].definition"),
      it("8.2.2.1", "Each thing that counts as value, put as a question that can be asked of any IT project", "ranks", "criteria[].definition"),
      it("8.2.2.1", "How heavily each question counts in the total", "criteria[].weight"),
      it("8.2.2.1", "The business goal that makes each question worth asking", "criteria[].goal"),
      it("8.2.6.1", "The value tests agreed beforehand, with the weight of each", "criteria[].id", "criteria[].weight", "set_on"),
      it("8.2.7.1", "The tests every idea is marked on, with the weight of each", "criteria[].id", "criteria[].weight", "criteria[].scale"),
      it("8.3.2.3", "What counts besides size, such as a promise to a customer or a legal date", "criteria[].definition", "criteria[].weight"),
      it("8.5.1.1", "The criteria the options are judged on and how much each counts", "criteria[].id", "criteria[].weight"),
      it("8.7.1.5", "What the options are scored on and how much each point counts", "criteria[].id", "criteria[].weight"),
      it("8.7.2.4", "The tests the ways are judged by, and how much each test counts", "criteria[].id", "criteria[].weight"),
      it("8.7.2.6", "The wishes that earn a tool points, and how much each counts", "criteria[].definition", "criteria[].weight", "criteria[].scale"),
      sales("3.1.2.3", "The criteria for an attractive market and the weight of each, agreed before scoring", "criteria[].id", "criteria[].weight", "set_on"),
      sales("3.1.2.3", "How well each opportunity serves the business strategy", "criteria[].goal"),
      assets("10.2.2.1", "What the options are judged by, and how much each point weighs", "criteria[].id", "criteria[].weight"),
    ],
  },
];

// The venture's types have no function in the data model.
const types: readonly TypeEntry[] = readDataModel().records.map((t) => ({ id: t.id, function: t.function ?? VENTURE, data: t.data }));

/** A function's register. Until its branch lands the register is not here, and then it has no rows to hold anything. */
const registers = new Map<string, readonly Row[]>();
const rowsOf = (fn: string): readonly Row[] => {
  const known = registers.get(fn);
  if (known) return known;
  const path = join(ROOT, "packages/naive/src/functions", fn, "document-contents.json");
  const rows = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as Register).rows : [];
  registers.set(fn, rows);
  return rows;
};

/** The same type as one function's register sees it: the activity that writes it there and the contents it holds there. */
const seenBy = (s: Shared, fn: string, writer: string): Needed => ({
  id: s.id, function: s.owner, data: s.data, writer, fields: s.fields, computed: s.computed,
  holds: s.holds.filter((h) => h.function === fn).map(({ activity, item, fields }) => ({ activity, item, fields })),
});
const whole = (s: Shared): Needed => ({ ...seenBy(s, "", ""), holds: s.holds.map(({ activity, item, fields }) => ({ activity, item, fields })) });
const functionsOf = (s: Shared): string[] => [...new Set(s.holds.map((h) => h.function))];
const writersOf = (s: Shared, fn: string): string[] => [...new Set(s.holds.filter((h) => h.function === fn).map((h) => h.activity))];

const fieldRules = (s: Shared): void => {
  test(`${s.id}: every content it is specified to hold rests on one of its fields`, () => assert.deepEqual(specProblems(whole(s)), []));
  test(`${s.id}: its schema defines the fields the registers' notes name, and stores nothing that is worked out on read`, () => assert.deepEqual(schemaProblems(whole(s), definesPath), []));
  for (const fn of functionsOf(s)) {
    test(`${s.id}: the activities of ${fn} that state it write it`, () => assert.deepEqual(writersOf(s, fn).flatMap((w) => writerProblems(seenBy(s, fn, w), rowsOf(fn), types)), []));
    test(`${s.id}: the contents of the ${fn} register it was specified for are held by its fields`, () => assert.deepEqual(heldProblems(seenBy(s, fn, ""), rowsOf(fn)), []));
  }
};

for (const s of NEEDED) {
  test(`${s.id}: the data model has it, owned by ${s.owner === VENTURE ? "the venture" : s.owner}, as a ${s.data} record`, () => assert.deepEqual(modelProblems(whole(s), types), []));
  fieldRules(s);
}
for (const s of ASKED) fieldRules(s);

// One fact has one specification. A type another pull request specifies is named here only under ASKED.
const ELSEWHERE: readonly { readonly id: string; readonly where: string }[] = [
  { id: "customer-account", where: "Marketing and Sales, pull request 1854" },
  { id: "service-order", where: "no type: the service case and service-run hold it" },
  { id: "prioritization-model", where: "Strategy, pull request 1845" },
  { id: "internal-message", where: "nobody yet: the finished words of one message, which no thread has specified" },
  { id: "interest-declaration", where: "External Relationships, pull request 1831" },
];

// A ranking keeps no criteria of its own: each score names a criterion of the model the ranking names.
test("ranking: it names its model, and the model's criteria are not among its fields", () => {
  const ranking = NEEDED.find((s) => s.id === "ranking");
  const model = ASKED.find((s) => s.id === "prioritization-model");
  assert.ok(ranking && model);
  assert.ok(ranking.fields.includes("model") && ranking.fields.includes("items[].scores[].criterion"));
  assert.deepEqual(ranking.fields.filter((f) => f.startsWith("criteria")), []);
  assert.ok(model.fields.includes("criteria[].id") && model.fields.includes("criteria[].weight"));
});
for (const e of ELSEWHERE) test(`${e.id} is not specified here (${e.where})`, () => assert.equal(NEEDED.some((s) => s.id === e.id), false));
