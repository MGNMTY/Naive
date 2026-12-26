// The record types several functions share, as a specification a check can read (open build shared-record-types).
// Frozen: a builder builds to it and never edits it.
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
// Each field has its shape and says whether a record must carry it, and a reference names the record type it points
// at. The shapes are those of the December 23 drafts where a draft has the field, and the plain reading where it
// does not. Each type has right records with made-up values that together fill every field, and wrong records,
// each a copy of a right one with one fault. The rules work out many more wrong records from the right ones
// (wrongsOf). needed-record-types-shared-spec-test.ts holds this file to itself, and
// needed-record-types-shared-test.ts holds the repository to it.
//
// packages/naive/src/functions/shared/record-types-needed.md says why each type is specified as it is.
import {
  changed, currency, day, flag, group, id, list, may, must, number, one, ref, text, theirs, whole as wholeNumber, without,
  type Example, type Fields, type Needed, type StoredClass, type Wrong,
} from "./needed-record-types.ts";
import { NEEDED as STRATEGY } from "./needed-record-types-strategy.ts";

/** The owner of a type that more than one function writes. */
export const VENTURE = "venture";

/** One content of one function's register, and the fields of the type that will hold it. Its activity writes the type. */
export type SharedHeld = { readonly function: string; readonly activity: string; readonly item: string; readonly fields: readonly string[] };

export type Shared = {
  readonly id: string;
  /** A departments.json id, or the venture. */
  readonly owner: string;
  readonly data: StoredClass;
  readonly fields: Fields;
  /** What its schema must not define, because it is worked out on read or said by a later record. */
  readonly computed: readonly string[];
  readonly holds: readonly SharedHeld[];
  readonly right: readonly Example[];
  readonly wrong: readonly Wrong[];
  /** Where the rest of the type is specified, when only some fields are asked of it here. */
  readonly elsewhere?: string;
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

/** A sum of money: how much, and in which currency. */
const money = (least?: number) => group({ value: must(number(least)), currency: must(currency) });
/** The kinds of thing a ranking orders, which the model it names is for. */
const RANKS = ["market-opportunity", "it-opportunity", "outcome", "project", "risk", "opportunity", "maintenance-task", "other"] as const;
/** The ways an answer or a message can reach somebody. */
const WAYS = ["web-form", "email", "phone", "text-message", "messaging-app", "paper", "in-person"] as const;

// Right records. Every value is made up.
const unit: Example = {
  id: "returned-kettle-118204", item: "kettle-k2", return: "return-2026-0412", serial: "K2-118-204", lot: "lot-2026-31", received_on: "2026-11-03",
  checks: [{ on: "2026-11-04", by: "person-14", how: "Filled it, boiled it twice and watched the base for a leak", condition: "repairable" }],
  ended: { where: "stock", on: "2026-11-12" },
};

const yes: Example = {
  id: "consent-ana-lima-2026-10-02", party: "ana-lima", purpose: "loyalty-program", answer: "yes", means: ["email", "text-message"], answered_on: "2026-10-02",
  source: { way: "web-form" }, told: { wording: "We keep what you buy to work out your points. You can leave the program at any time." }, loyalty_program: "regulars",
};
const no: Example = { id: "consent-ana-lima-2026-11-20", party: "ana-lima", purpose: "selling-messages", answer: "no", answered_on: "2026-11-20", source: { way: "email" } };

const awards: Example = {
  id: "service-awards", name: "Service awards", kind: "engagement", purpose: "People who serve customers well stay, and others see what good service looks like",
  reaches: { whom: "Everyone in the shops after one year" },
  joining: { grounds: "Put forward by a colleague for work a customer praised", picked_by: ["shop-manager"] },
  gives: [{ kind: "recognition", what: "A day off and a voucher", worth: { value: 150, currency: "EUR" }, when: "Each quarter, at the staff meeting" }],
  cost: { value: 2400, currency: "EUR", per: "year" },
  periods: [{ found: "Twice as many people were put forward, and two winners stayed who had meant to leave" }],
  run_by: [{ part: "runs", person: "person-7" }],
};

const regulator: Example = {
  id: "food-safety-office-regulator", party: "regional-food-safety-office", role: "government-body", why_them: "It licenses the kitchen and inspects it each year",
  owner: "person-3", owner_since: "2026-02-01", owner_duties: ["Keep the licence current", "Answer the inspector within two days"],
  standing_wanted: "strong", member: "The business itself", review_due: "2027-02-01", government_level: "regional",
  speaks_for_them: [{ person: "inspector-reyes", part: "The inspector for our district", checked_on: "2026-09-15" }],
  gains: { us: "A licence that is renewed without a second visit", them: "A kitchen that reports its own faults early" },
};
const paper: Example = {
  id: "the-harbour-weekly-journalist", party: "the-harbour-weekly", role: "journalist",
  reach: { medium: "print", area: "The harbour district", audience: "People who live and shop there", size: 12000, read_on: "2026-08-30" },
  found: { way: "introduction", where: "The traders' evening in May", introduced_by: "food-safety-office-regulator" },
};
const applicant: Example = {
  id: "ines-marques-candidate", party: "ines-marques", role: "employee", keep_until: "2027-06-30",
  found: { way: "referral", referred_by: "person-7" },
  candidate: {
    requisition: "shop-assistant-2026-3", applied_on: "2026-10-10", skills: ["till", "stock-count"], wants: "Thirty hours a week in the harbour shop, from January",
    worked_here_before: false, choice: "in-reserve", reason: "Strong at the till, and the opening needed someone who can also order stock", told_on: "2026-10-28", ask_again_for: "The next opening at the till",
  },
};

const round: Example = {
  id: "it-projects-2026-q4", name: "IT projects for the first half of 2027", ranks: "project", model: "it-value-questions", scored_on: "2026-11-18",
  judges: [{ person: "person-3", role: "head-of-it" }], method: { technique: "expert-panel" },
  items: [
    {
      id: "till-upgrade", name: "Replace the tills", record: "it/projects/till-upgrade", why: "The supplier ends support in June",
      scores: [{ criterion: "strategic-fit", score: 4, why: "It keeps the shops able to sell", evidence: ["The supplier's end of support notice"] }],
      cost: { value: 18000, currency: "EUR" }, work_days: 40, ready_by: "2027-05-31",
      moved: { place: 1, why: "A legal date outranks its score", by: "person-3" },
    },
  ],
  means: { budget: "it-2027", money: { value: 30000, currency: "EUR" }, work_days: 90 },
  replaces: "it-projects-2026-q3", decision: "it-projects-2027-h1",
};

const plan: Example = {
  id: "new-rota-system-2027", title: "What we tell the shops about the new rota system", period: { starts: "2027-01-05", ends: "2027-03-31" },
  aim: "Every shop worker knows when the rota moves, why, and where to ask",
  serves: { project: "rota-system", change_request: "rota-cutover", services: ["rota"], goals: ["fewer-missed-shifts"] },
  groups: [{ id: "shop-staff", name: "Shop staff", units: ["harbour-shop"], roles: ["shop-assistant"] }],
  channels: [{ id: "morning-huddle", name: "The morning huddle", way: "in-person", read_by: ["shop-staff"], keeper: "person-7" }],
  messages: [
    {
      id: "cutover-date", groups: ["shop-staff"], says: "The rota moves to the new system on the first of March", reason: "The old one cannot swap shifts",
      channel: "morning-huddle", speaker: "person-7", writer: "person-9", checker: "person-3", moment: "before", send_on: "2027-02-15", repeats: "weekly",
      help: "Ask your shop manager, or write in the staff chat",
    },
  ],
  replaces: "new-rota-system-2026",
};

export const NEEDED: readonly Shared[] = [
  {
    // One unit that came back, from the day it arrived to where it ended up: one event with a case, never a list
    // of units, so the number that arrived is counted from the records. Its three writers are all Customer Service's,
    // in process groups 6.2 and 6.3, so the function owns it.
    id: "returned-item", owner: "customer-service", data: "transactional",
    fields: {
      item: must(ref("inventory-item")),
      return: may(ref("return-authorisation")),
      serial: may(text),
      lot: may(ref("lot")),
      received_on: may(day),
      checks: may(list(group({
        on: must(day),
        by: may(ref("people")),
        how: may(text),
        condition: must(one("as-new", "used", "repairable", "beyond-repair")),
      }))),
      ended: may(group({ where: must(one("stock", "customer", "supplier", "used-for-parts", "recycled", "scrapped")), on: must(day) })),
    },
    computed: ["quantity"],
    holds: [
      service("6.2.4.1", "Each product going back with its quantity and its lot or serial number", "item", "lot", "serial"),
      service("6.2.4.2", "How many units actually arrived against how many were authorized", "return", "received_on"),
      service("6.2.4.2", "What was finally done with the units, and when", "ended.where", "ended.on"),
      service("6.3.2.3", "How the item was examined, by whom and when", "checks[].how", "checks[].by", "checks[].on"),
    ],
    right: [unit],
    wrong: [
      { what: "a unit of no product", record: without(unit, ["item"]) },
      { what: "a condition that is none of the four", record: changed(unit, ["checks", 0, "condition"], "broken") },
      { what: "a look at the unit on no day", record: without(unit, ["checks", 0, "on"]) },
      { what: "an end in no place", record: without(unit, ["ended", "where"]) },
      { what: "a day it arrived that no calendar has", record: changed(unit, ["received_on"], "2026-11-31") },
      { what: "a count of units, which is counted from the records", record: changed(unit, ["quantity"], 3) },
    ],
  },
  {
    // One answer one person gave to one use of their details: a yes or a no on a day, never changed. Taking a yes
    // back is a later answer of no, so the record has no withdrawn field, and whether a yes still stands is read
    // from the newest answer. Three functions write it.
    id: "consent", owner: VENTURE, data: "transactional",
    fields: {
      party: must(ref("party")),
      purpose: must(one("selling-messages", "loyalty-program", "feedback", "future-jobs", "service-contact", "data-use", "paperless-documents", "other")),
      answer: must(one("yes", "no")),
      means: may(list(one("email", "phone-call", "automatic-or-recorded-call", "text-message", "messaging-app", "post", "in-person"))),
      answered_on: must(day),
      source: must(group({ way: must(one(...WAYS)) })),
      told: may(group({ wording: must(text) })),
      loyalty_program: may(ref("loyalty-program")),
    },
    computed: ["withdrawn", "in_force"],
    holds: [
      sales("3.2.6.3", "Who has agreed to be contacted, by which method, and who has opted out", "party", "means", "answer"),
      sales("3.2.7.2", "The member's agreement to the program holding and using their details", "loyalty_program", "answer", "told.wording"),
      service("6.2.2.6", "That the customer agreed to be contacted, and when", "answer", "answered_on"),
      service("6.5.2.1", "Whether the customer agrees to be asked again", "purpose", "answer"),
      people("7.2.2.3", "Their consent to be kept in mind for later jobs", "purpose", "answer"),
      people("7.2.2.3", "What they were told: how their details are used, that they may leave at any time and that no job is promised", "told.wording"),
    ],
    right: [yes, no],
    wrong: [
      { what: "an answer that was not given", record: without(yes, ["answer"]) },
      { what: "an answer that is neither yes nor no", record: changed(yes, ["answer"], "maybe") },
      { what: "a use of the details that is none of the eight", record: changed(yes, ["purpose"], "anything") },
      { what: "an answer that came by no way", record: changed(yes, ["source"], {}) },
      { what: "a person given by name where an id belongs", record: changed(yes, ["party"], "Ana Lima") },
      { what: "a yes with the day it was taken back written onto it", record: changed(yes, ["withdrawn"], { on: "2026-11-20" }) },
      { what: "an answer that stores whether it still stands", record: changed(yes, ["in_force"], true) },
    ],
  },
  {
    // One program the business runs for its people: what it is for, who it reaches, what it gives and what it costs.
    // A lasting fact with dated versions. The draft lacked three fields both functions ask for: what each thing given
    // is worth, how often or when it is given, and what the program costs. A right to leave is no program and stays
    // in the pay plan. Human Capital and Capabilities write it.
    id: "people-program", owner: VENTURE, data: "master",
    fields: {
      name: must(text),
      kind: must(one("recruiting", "onboarding", "development", "high-performer", "leadership", "succession", "inclusion", "engagement", "services", "change", "knowledge", "other")),
      purpose: must(text),
      reaches: may(group({ whom: must(text) })),
      joining: may(group({ grounds: may(text), picked_by: may(list(ref("role"))) })),
      gives: may(list(group({
        kind: must(one("recognition", "task", "guidance", "service", "event", "introduction", "information")),
        what: must(text),
        worth: may(money(0)),
        when: may(text),
      }))),
      cost: may(group({ value: must(number(0)), currency: must(currency), per: must(one("once", "month", "quarter", "year")) })),
      periods: may(list(group({ found: must(text) }))),
      run_by: may(list(group({ part: must(one("owns", "runs", "guides", "backs", "hears")), person: may(ref("people")) }))),
    },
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
    right: [awards],
    wrong: [
      { what: "a program for nothing", record: without(awards, ["purpose"]) },
      { what: "a kind that is none of the twelve", record: changed(awards, ["kind"], "perks") },
      { what: "a worth in no currency", record: without(awards, ["gives", 0, "worth", "currency"]) },
      { what: "a currency written out in words", record: changed(awards, ["gives", 0, "worth", "currency"], "euro") },
      { what: "a cost below nothing", record: changed(awards, ["cost", "value"], -1) },
      { what: "a cost for a stretch of time that is none of the four", record: changed(awards, ["cost", "per"], "decade") },
      { what: "a part in running it that is none of the five", record: changed(awards, ["run_by", 0, "part"], "watches") },
    ],
  },
  {
    // One party in one role to the business, the one kind the relationships view decides, into which today's
    // partner folds. A lasting fact with dated versions. How well it is aligned is worked out from its evidence and
    // stored nowhere. The fields added to partner for External Relationships' documents move here, and the level of
    // government a body works at is new. Every function that deals with someone outside writes it.
    id: "relationship", owner: VENTURE, data: "master",
    fields: {
      party: must(ref("party")),
      role: must(one("cofounder", "employee", "advisor", "customer", "investor", "lender", "board-member", "partner", "supplier", "government-body", "association", "union", "journalist", "community")),
      why_them: may(text),
      owner: may(ref("people")),
      owner_since: may(day),
      owner_duties: may(list(text)),
      standing_wanted: may(one("weak", "sound", "strong")),
      member: may(text),
      review_due: may(day),
      government_level: may(one("local", "regional", "national", "international")),
      speaks_for_them: may(list(group({ person: must(ref("party")), part: may(text), checked_on: may(day) }))),
      reach: may(group({
        medium: may(one("print", "broadcast", "online", "podcast", "newsletter", "social", "other")),
        area: may(text),
        audience: may(text),
        size: may(wholeNumber(0)),
        read_on: may(day),
      })),
      found: may(group({
        way: must(one("they-came", "referral", "introduction", "event", "search", "public-list", "agency", "other")),
        where: may(text),
        referred_by: may(ref("people")),
        introduced_by: may(ref("relationship")),
      })),
      gains: may(group({ us: may(text), them: may(text) })),
      keep_until: may(day),
      candidate: may(group({
        requisition: may(ref("job-requisition")),
        applied_on: may(day),
        skills: may(list(ref("skill"))),
        wants: may(text),
        worked_here_before: may(flag),
        choice: may(one("chosen", "in-reserve", "refused", "withdrew")),
        reason: may(text),
        told_on: may(day),
        ask_again_for: may(text),
      })),
    },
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
    right: [regulator, paper, applicant],
    wrong: [
      { what: "a relationship with nobody", record: without(regulator, ["party"]) },
      { what: "a role that is none of the fourteen", record: changed(regulator, ["role"], "friend") },
      { what: "a level of government that is none of the four", record: changed(regulator, ["government_level"], "galactic") },
      { what: "somebody who speaks for them and is not named", record: without(regulator, ["speaks_for_them", 0, "person"]) },
      { what: "a readership below nothing", record: changed(paper, ["reach", "size"], -1) },
      { what: "a relationship found in no way", record: without(paper, ["found", "way"]) },
      { what: "a candidate who may or may not have worked here before", record: changed(applicant, ["candidate", "worked_here_before"], "perhaps") },
      { what: "an answer to a candidate that is none of the four", record: changed(applicant, ["candidate", "choice"], "pending") },
      { what: "a relationship that stores how well it is aligned", record: changed(regulator, ["alignment"], 0.8) },
      { what: "a relationship that stores how it stands now, which is a dated judgement", record: changed(regulator, ["standing"], { how: "good", on: "2026-09-15" }) },
    ],
  },
  {
    // One round of scoring: things of one kind, each given a score on each criterion of one model, on one day, by
    // named judges, with the money and the days of work at hand. One event, never changed: a new round is a new
    // ranking that names the one it replaces. The criteria and their weights are the model's and are not copied
    // in. The weighted total and the order are worked out on read, and a place is stored only where a person moved
    // an item by hand and said why. What is done about an item is a decision. Four functions write it.
    id: "ranking", owner: VENTURE, data: "transactional",
    fields: {
      name: must(text),
      ranks: must(one(...RANKS)),
      model: must(ref("prioritization-model")),
      scored_on: must(day),
      judges: may(list(group({ person: may(ref("people")), role: may(ref("role")) }))),
      method: may(group({ technique: must(one("figures", "scenarios", "site-visit", "expert-panel", "judgement")) })),
      items: must(list(group({
        id: must(id),
        name: must(text),
        record: may(text),
        why: may(text),
        scores: may(list(group({ criterion: must(id), score: must(number()), why: may(text), evidence: may(list(text)) }))),
        cost: may(money()),
        work_days: may(number(0)),
        ready_by: may(day),
        moved: may(group({ place: must(wholeNumber(1)), why: must(text), by: must(ref("people")) })),
      }), 1)),
      means: may(group({ budget: may(ref("budget")), money: may(money()), work_days: may(number(0)) })),
      replaces: may(ref("ranking")),
      decision: may(ref("decision-record")),
    },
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
    right: [round],
    wrong: [
      { what: "a round that names no model", record: without(round, ["model"]) },
      { what: "a round scored on no day", record: without(round, ["scored_on"]) },
      { what: "a round of nothing", record: changed(round, ["items"], []) },
      { what: "a score on no criterion", record: without(round, ["items", 0, "scores", 0, "criterion"]) },
      { what: "a score in words", record: changed(round, ["items", 0, "scores", 0, "score"], "high") },
      { what: "an item moved by hand with no reason", record: without(round, ["items", 0, "moved", "why"]) },
      { what: "an item moved to no place at all", record: changed(round, ["items", 0, "moved", "place"], 0) },
      { what: "a round that keeps criteria of its own", record: changed(round, ["criteria"], [{ id: "strategic-fit", weight: 3 }]) },
      { what: "an item that stores its total, which is worked out", record: changed(round, ["items", 0, "total"], 12) },
      { what: "an item that stores what is done about it, which is a decision", record: changed(round, ["items", 0, "answer"], { choice: "act" }) },
    ],
  },
  {
    // The plan of what the business tells its own people over one period, or about one project or change: what it
    // should bring about, the groups spoken to, the ways used, and each message planned with who says it and when.
    // A lasting fact with dated versions, because a plan is revised and an event never is. The finished words of a
    // message and the day it went out are an internal message, so the plan stores neither. Human Capital, IT and
    // Capabilities each draw one up.
    id: "employee-communication", owner: VENTURE, data: "master",
    fields: {
      title: must(text),
      period: must(group({ starts: must(day), ends: may(day) })),
      aim: must(text),
      serves: may(group({ project: may(ref("project")), change_request: may(ref("change-request")), services: may(list(ref("service"))), goals: may(list(ref("goal"))) })),
      groups: may(list(group({ id: must(id), name: must(text), units: may(list(ref("org-unit"))), roles: may(list(ref("role"))) }))),
      channels: may(list(group({
        id: must(id),
        name: must(text),
        way: must(one("in-person", "meeting", "course", "visit", "email", "chat", "app", "website", "paper", "post", "notice-board", "other")),
        read_by: may(list(id)),
        keeper: may(ref("people")),
      }))),
      messages: may(list(group({
        id: must(id),
        groups: must(list(id)),
        says: must(text),
        reason: may(text),
        channel: may(id),
        speaker: may(ref("people")),
        writer: may(ref("people")),
        checker: may(ref("people")),
        moment: may(one("before", "during", "after")),
        send_on: may(day),
        repeats: may(one("once", "daily", "weekly", "monthly", "quarterly", "yearly")),
        help: may(text),
      }))),
      replaces: may(ref("employee-communication")),
    },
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
    right: [plan],
    wrong: [
      { what: "a plan with no aim", record: without(plan, ["aim"]) },
      { what: "a plan that starts on no day", record: without(plan, ["period", "starts"]) },
      { what: "a way of telling that is none of the twelve", record: changed(plan, ["channels", 0, "way"], "rumour") },
      { what: "a message that says nothing", record: without(plan, ["messages", 0, "says"]) },
      { what: "a message for nobody named", record: without(plan, ["messages", 0, "groups"]) },
      { what: "a message at a moment that is none of the three", record: changed(plan, ["messages", 0, "moment"], "whenever") },
      { what: "a plan that stores the finished words of a message", record: changed(plan, ["messages", 0, "text"], "From the first of March the rota is in the new system.") },
      { what: "a plan that stores the day a message went out", record: changed(plan, ["messages", 0, "sent_on"], "2027-02-15") },
    ],
  },
];

// Strategy's own specification of the scoring model, whose fields are read here and never written a second time.
const model = STRATEGY.find((n) => n.id === "prioritization-model")!;
const criteria = model.fields["criteria"]!.shape;
const criterion: Fields = criteria.is === "list" && criteria.of.is === "group" ? criteria.of.fields : {};

// Fields asked of a type another thread specifies. Only the rules about fields, shapes, references, writers and
// contents are run on it: whether it exists, who owns it, its class, the other fields a record must carry and the
// whole records it takes are that thread's to say.
export const ASKED: readonly Shared[] = [
  {
    // One visit, session or job, which Service Delivery specifies. A visit to service a customer's product names the
    // service case it serves, and a last mile delivery names the shipment it delivers, whose handing over the
    // shipment itself states. Each try is a run of its own, so a list of tries is stored nowhere and how many
    // succeeded first time is counted. case, shipment and parts_used are the fields its draft lacks.
    // Their shapes are Service Delivery's to say, so those fields are asked for by name, and the three new ones have a shape.
    id: "service-run", owner: VENTURE, data: "transactional", elsewhere: "Service Delivery, pull request 1775",
    fields: {
      case: may(ref("support-case")),
      shipment: may(ref("shipment")),
      parts_used: may(list(group({ item: must(ref("inventory-item")), quantity: must(number(0)) }))),
      status: may(theirs),
      due: may(theirs),
      due_end: may(theirs),
      performers: may(theirs),
      started_at: may(theirs),
      ended_at: may(theirs),
      shortfall: may(group({ what: may(theirs), cause: may(theirs) })),
      confirmed_by: may(theirs),
      confirmed_on: may(theirs),
    },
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
    right: [],
    wrong: [],
  },
  {
    // The criteria every score is read against, which Strategy specifies in pull request 1845 for its initiatives:
    // each criterion with what it means, its weight, its scale and its anchors, and who set them. IT, Marketing
    // and Sales and Assets set such criteria too, and every ranking names its model. ranks, set_on and
    // criteria[].goal are the fields its draft lacks for them: what kind of thing the model is for, the day the
    // criteria were settled, which comes before any score, and the goal a criterion comes from.
    // The fields Strategy specified keep the shapes of its own specification, read from it. The three new ones may
    // be left out, because Strategy's right record has none of them.
    id: "prioritization-model", owner: VENTURE, data: "reference", elsewhere: "Strategy, pull request 1845",
    fields: {
      ranks: may(one(...RANKS)),
      set_on: may(day),
      ...model.fields,
      criteria: must(list(group({ goal: may(ref("goal")), ...criterion }), 1)),
    },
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
    right: [],
    wrong: [],
  },
];

// One fact has one specification. A type another pull request specifies is named here only under ASKED.
export const ELSEWHERE: readonly { readonly id: string; readonly where: string }[] = [
  { id: "customer-account", where: "Marketing and Sales, pull request 1854" },
  { id: "service-order", where: "no type: the service case and service-run hold it" },
  { id: "prioritization-model", where: "Strategy, pull request 1845" },
  { id: "internal-message", where: "nobody yet: the finished words of one message, which no thread has specified" },
  { id: "interest-declaration", where: "External Relationships, pull request 1831" },
];

/** Record types a reference here points at that the data model does not have yet, and where each comes from. */
export const TO_COME: readonly { readonly id: string; readonly where: string }[] = [
  { id: "prioritization-model", where: "Strategy, pull request 1845" },
  { id: "job-requisition", where: "Human Capital, pull request 1840" },
  ...NEEDED.map((s) => ({ id: s.id, where: "this specification" })),
];

/** The same type as one function's register sees it: the activity that writes it there and the contents it holds there. */
export const seenBy = (s: Shared, fn: string, writer: string): Needed => ({
  id: s.id, function: s.owner, data: s.data, writer, fields: s.fields, computed: s.computed,
  holds: s.holds.filter((h) => h.function === fn).map(({ activity, item, fields }) => ({ activity, item, fields })),
  right: s.right, wrong: s.wrong, ...(s.elsewhere === undefined ? {} : { elsewhere: s.elsewhere }),
});
/** The type with every content it holds, whichever register states it. */
export const whole = (s: Shared): Needed => ({ ...seenBy(s, "", ""), holds: s.holds.map(({ activity, item, fields }) => ({ activity, item, fields })) });
export const functionsOf = (s: Shared): string[] => [...new Set(s.holds.map((h) => h.function))];
export const writersOf = (s: Shared, fn: string): string[] => [...new Set(s.holds.filter((h) => h.function === fn).map((h) => h.activity))];
