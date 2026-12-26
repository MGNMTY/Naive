// Acceptance tests for the record types several functions share (open build shared-record-types).
//   node packages/naive/src/checks/needed-record-types-shared-test.ts
//
// Frozen: this file is the specification in the form a check can read. A builder adds each type to the catalog of
// its owner, has each activity named here write it and marks each register's contents held, until these pass, and
// never edits this file. They fail today because none of the five types exists, service-run does not exist either,
// and eleven of the registers are still on their own branches.
//
// Six types were drafted on December 23 as shared: service-order, returned-item, consent, customer-account,
// people-program and relationship. Five are specified here. service-order is not: the service case that Customer
// Service's view decided holds the order, and service-run, which Service Delivery specifies, holds each visit.
// What service-run still lacks for that is asked of it below, and its owner and class are left to that thread.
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
    // What the business keeps to look after one customer: who looks after them, the people there, how they want to
    // be reached, their memberships and the plan for them. A lasting fact with dated versions. What a member has
    // not spent is counted from what they earned and redeemed, and a contact point names where a detail is kept
    // and never the detail. Marketing and Sales and Customer Service write it.
    id: "customer-account", owner: VENTURE, data: "master",
    fields: [
      "relationship", "owner", "key.level", "key.reason", "contacts[].party", "contacts[].part", "contacts[].decides",
      "contact_points[].kind", "contact_points[].system", "contact_points[].reference", "contact_wishes.channels", "contact_wishes.language",
      "memberships[].program", "memberships[].number", "memberships[].joined_on", "memberships[].joined_through", "memberships[].left_on",
      "plan.category", "plan.goals[].what", "plan.goals[].by", "plan.goals[].quantity", "plan.goals[].metric",
      "plan.steps[].what", "plan.steps[].side", "plan.steps[].owner", "plan.steps[].due", "plan.steps[].done_on",
      "plan.means[].side", "plan.means[].amount.value", "plan.review_due", "plan.changes[].on", "plan.changes[].what",
    ],
    computed: ["memberships[].unspent"],
    holds: [
      sales("3.2.7.4", "Who joined, through which channel, and who has left", "memberships[].joined_on", "memberships[].joined_through", "memberships[].left_on"),
      sales("3.4.2.4", "How deeply this customer is planned with, from the basics to joint investment, and why", "key.level", "key.reason"),
      sales("3.4.2.4", "The role each product category plays for the customer, such as drawing visits or earning margin", "plan.category"),
      sales("3.4.2.4", "The long-term objectives for the customer, each with a measure, a target and a date", "plan.goals[].what", "plan.goals[].metric", "plan.goals[].quantity", "plan.goals[].by"),
      sales("3.4.2.6", "Each action agreed, which side holds it, when it is due and whether it is done", "plan.steps[].what", "plan.steps[].side", "plan.steps[].due", "plan.steps[].done_on"),
      sales("3.4.2.11", "The sales objectives for this customer, near and long term, each with a number and a date", "plan.goals[].what", "plan.goals[].quantity", "plan.goals[].by"),
      sales("3.4.2.11", "The actions this period, each with an owner and a due date", "plan.steps[].what", "plan.steps[].owner", "plan.steps[].due"),
      sales("3.4.2.11", "The money set aside for the account", "plan.means[].side", "plan.means[].amount.value"),
      sales("3.4.2.12", "Who has to be told at each customer", "contacts[].party"),
      sales("3.5.2.1", "The tier the account was put in and the one-line reason", "key.level", "key.reason"),
      sales("3.5.2.2", "The people at the customer who matter to the plan and the part each plays in a decision", "contacts[].party", "contacts[].part", "contacts[].decides"),
      sales("3.5.2.2", "What is done next for the account as a whole, by whom and by when", "plan.steps[].what", "plan.steps[].owner", "plan.steps[].due"),
      sales("3.5.2.3", "The actions agreed, each with an owner, a due date and what became of it", "plan.steps[].what", "plan.steps[].owner", "plan.steps[].due", "plan.steps[].done_on"),
      sales("3.5.2.3", "What the review changed in the plan and when the next one is due", "plan.changes[].on", "plan.changes[].what", "plan.review_due"),
      sales("3.5.2.4", "The one person on our side who holds the relationship", "owner"),
      sales("3.5.2.4", "Whom to contact at the customer on which subject, and how each likes to be reached", "contacts[].party", "contacts[].part", "contact_wishes.channels"),
      sales("3.5.4.2", "Where the addresses, phone numbers and emails are kept", "contact_points[].kind", "contact_points[].system", "contact_points[].reference"),
      sales("3.5.4.2", "The people to deal with there and what each is for", "contacts[].party", "contacts[].part"),
      service("6.3.1", "How to reach the holder: name, address, email and phone", "contact_points[].kind", "contact_points[].system", "contact_points[].reference"),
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
