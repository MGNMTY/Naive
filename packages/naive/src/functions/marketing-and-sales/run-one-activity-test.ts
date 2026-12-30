// Proves the acceptance tests fail for the right reasons. 3.2.6.1 is written here a second time, in a stand-in program that
// no business ever runs: with it every check holds, and each fault put into it is found.
//   node packages/naive/src/functions/marketing-and-sales/run-one-activity-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { create, modify, placeOf } from "../../engine/program/acts.ts";
import { activity, both, every, has, process as programOf, task, type Facts, type Guard, type Program, type Rec } from "../../engine/program/program.ts";
import { Campaign } from "../../records/types/campaign.record.ts";
import { MarketingPlan } from "../../records/types/marketing-plan.record.ts";
import { e3_2_6 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/element.ts";
import { e3_2_6_1 } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/element.ts";
import { specification } from "./3.2-develop-marketing-strategy/3.2.6-develop-marketing-communication-strategy/3.2.6.1-develop-customer-communication-calendar/what-it-writes.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Interaction } from "../../records/types/interaction.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { E3_2_6_1 } from "./handles.ts";
import { faultsOf, problemsOf } from "./run-one-activity-for-tests.ts";
import { TEST_NOW, input, rec, writes, type Specification } from "./what-an-activity-writes.ts";

const CAMPAIGNS = placeOf(Campaign);
const isOurs = (r: Rec): boolean => r.value["status"] !== "cancelled" && r.value["kind"] !== "trade-program";
const open = (f: Facts): readonly Rec[] => (f.records.get(CAMPAIGNS) ?? []).filter(isOurs);
const dated = (r: { readonly value: Readonly<Record<string, unknown>> }): boolean => typeof r.value["starts"] === "string" && Array.isArray(r.value["channels"]) && r.value["channels"].length > 0;
const ready: Guard = { says: "every campaign has a first day and a channel", reads: [CAMPAIGNS], holds: (f) => open(f).every(dated) };
/** Lines that start before the campaign does were drawn up for days it no longer has. */
const early = (v: Readonly<Record<string, unknown>>): boolean => Array.isArray(v["schedule"]) && v["schedule"].some((l: { readonly on?: string }) => String(l.on) < String(v["starts"]));
const built = (entry: Guard, picks: (f: Facts) => readonly Rec[], own: readonly ["schedule", ...("name" | "schedule")[]] = ["schedule"]): Program => programOf(e3_2_6, { title: "A stand-in", maxTries: 1, activities: { "3.2.6.1": activity({
  title: "Draw up the calendar", entry, exit: every(CAMPAIGNS, "has its lines", (r) => !isOurs(r) || (Array.isArray(r.value["schedule"]) && !early(r.value)) ? null : "has no lines for its days"),
  tasks: { "3.2.6.1.N1": task.worker.generate({ title: "Write the lines", act: modify(Campaign, own), reads: [Campaign], mayRead: [MarketingPlan], fills: ["id", ...own], prompt: { id: "lines", text: "LINES" }, each: (f) => picks(f).map((r) => ({ about: r.id, inputs: { campaign: r.value, period: (f.records.get(placeOf(MarketingPlan)) ?? [])[0]?.value["period"] } })), check: every(CAMPAIGNS, "has lines", () => null) }) },
}) } });
const element = { ...e3_2_6_1, outputs: [{ record: Campaign, type: "stored", place: "inside" }] } as unknown as typeof e3_2_6_1;
const whole = built(both(has(CAMPAIGNS), ready), open);

test("an activity built to its specification passes every check", async () => {
  assert.deepEqual(await problemsOf(specification, element, whole), []);
});
test("a run that ignores the campaign's days is found", async () => {
  assert.match((await problemsOf(specification, element, built(has(CAMPAIGNS), open))).join("\n"), /with campaign not good enough: schedule of campaign open-day was changed/);
});
test("a run that dates a cancelled campaign is found", async () => {
  assert.match((await problemsOf(specification, element, built(both(has(CAMPAIGNS), ready), (f) => f.records.get(CAMPAIGNS) ?? []))).join("\n"), /with campaign taken back: schedule of campaign open-day was changed/);
});
test("a run that never looks at a changed campaign again is found", async () => {
  const deaf = built(both(has(CAMPAIGNS), ready), (f) => open(f).filter((r) => r.value["schedule"] === undefined));
  assert.match((await problemsOf(specification, element, deaf)).join("\n"), /after campaign changed: campaign open-day: schedule is/);
});
test("a run that takes the model's word for a field that is not the model's to give is found", async () => {
  assert.match((await problemsOf(specification, element, built(both(has(CAMPAIGNS), ready), open, ["schedule", "name"]))).join("\n"), /with every input in order: campaign open-day: name is "[^"]+-made-up"/);
});
test("an activity nobody has written is found, and so is an element that does not name the record", async () => {
  const nameless = { ...e3_2_6_1, outputs: [] } as unknown as typeof e3_2_6_1;
  const unbuilt = (await problemsOf(specification, nameless, built({ says: "the activity is written", reads: [], holds: () => false }, open))).join("\n");
  assert.match(unbuilt, /the element does not name campaign among its outputs/);
  assert.match(unbuilt, /with every input in order: campaign open-day: schedule is undefined/);
  assert.match(unbuilt, /with campaign missing: the run does not say it waits for campaign/);
});

// The same for what 3.2.6.1 never does, on an activity that exists only here: it opens a question for a person, draws the
// question up again while it is open, leaves an answer alone, and writes down what only a person can say.
const party = { id: "test-fair", name: "Test fair", kind: "event", status: "active", starts: "2026-04-06", ends: "2026-04-18", owner: "test-founder" } as const;
const asks = (name: string) => ({ id: "fair-test-fair", question: "Do we go to the fair again?", status: "open" as const, reasons: [{ claim: `${name} ends soon`, kind: "for" as const }] });
const talk = { id: "talk-test-fair", kind: "meeting" as const, happened_at: TEST_NOW, about: "The fair", by: "test-founder", outcome: "They want us back" };
const made: Specification = {
  activity: E3_2_6_1, says: "A stand-in.", closes: [],
  inputs: [input(Campaign, ["name", "starts", "status", "owner"], {
    missing: { answer: "stop", says: "Nothing to ask about." }, notGoodEnough: { answer: "ask-its-maker", days: 5, when: "it has no first day", says: "Its owner is asked." },
    changed: { answer: "start-again", says: "The open question is drawn up again." }, takenBack: { answer: "stop", says: "Nothing to ask about." },
  })],
  writes: [
    writes(create(DecisionRecord), DecisionRecord, {
      id: { by: "code", from: [], says: "One for each fair." }, question: { by: "code", from: [], says: "Always the same." }, status: { by: "code", from: [], says: "Open." },
      reasons: { by: "worker", from: ["campaign.name"], says: "What speaks for it." },
    }, { fields: ["reasons"], until: "a person has answered it", after: { nothing: "An answer stands." } }),
    writes(create(Interaction), Interaction, {
      id: { by: "code", from: [], says: "One for each fair." }, kind: { by: "code", from: [], says: "A meeting." }, happened_at: { by: "code", from: [], says: "Now." }, about: { by: "code", from: [], says: "The fair." }, by: { by: "code", from: ["campaign.owner"], says: "Its owner." },
      outcome: { by: "person", from: [], says: "What was said." },
    }),
  ],
  example: {
    business: [rec(Campaign, party)], leaves: [rec(DecisionRecord, asks("Test fair")), rec(Interaction, talk)],
    missing: [{ input: Campaign, set: null }], notGoodEnough: [{ input: Campaign, set: { starts: undefined } }], takenBack: [{ input: Campaign, set: { status: "cancelled" } }],
    changed: [{ input: Campaign, set: { name: "Old fair" }, leaves: [rec(DecisionRecord, asks("Old fair")), rec(Interaction, talk)] }, { input: Campaign, set: { owner: "test-other-founder" }, leaves: [rec(DecisionRecord, asks("Test fair")), rec(Interaction, talk)] }],
    answered: [{ record: DecisionRecord, set: { status: "decided", answer: "Yes" }, then: { input: Campaign, set: { name: "Old fair" }, leaves: [] } }],
  },
};
const DECISIONS = placeOf(DecisionRecord), TALKS = placeOf(Interaction);
type Faults = { readonly overwrites?: true; readonly blind?: true; readonly lazy?: true; readonly invents?: true; readonly adds?: true; readonly meddles?: true; readonly nags?: true; readonly forgets?: true };
const stand = (x: Faults): Program => {
  const live = (f: Facts): readonly Rec[] => (f.records.get(CAMPAIGNS) ?? []).filter((r) => r.value["status"] !== "cancelled");
  const mine = (f: Facts): Rec | undefined => (f.records.get(DECISIONS) ?? []).find((r) => r.id === "fair-test-fair");
  const stale = (f: Facts): boolean => { const d = mine(f), name = String(live(f)[0]?.value["name"]); return d !== undefined && (x.overwrites === true || d.value["status"] === "open") && !JSON.stringify(d.value["reasons"]).includes(name); };
  const shows = (f: Facts) => live(f).map((r) => ({ about: "fair-test-fair", inputs: { fair: x.blind ? "a fair" : r.value["name"] }, fixed: { id: "fair-test-fair", question: "Do we go to the fair again?", ...(x.lazy ? {} : { status: "open" }) } }));
  return programOf(e3_2_6, { title: "A stand-in", maxTries: 1, activities: { "3.2.6.1": activity({
    title: "Ask", entry: { says: "a fair with a first day", reads: [CAMPAIGNS], holds: (f) => live(f).length > 0 && live(f).every((r) => typeof r.value["starts"] === "string") },
    exit: { says: "asked", reads: [CAMPAIGNS, DECISIONS, TALKS], check: (f) => !x.forgets && mine(f) !== undefined && !stale(f) && (f.records.get(TALKS) ?? []).some((t) => t.value["outcome"] !== undefined) ? { ok: true, why: "asked" } : { ok: false, why: "not asked yet" } },
    tasks: {
      "3.2.6.1.N1": task.worker.generate({ title: "Ask", act: create(DecisionRecord), reads: [Campaign], mayRead: [DecisionRecord], fills: ["id", "reasons"], prompt: { id: "ask", text: "ASK" }, each: (f) => mine(f) ? [] : shows(f) }),
      "3.2.6.1.N2": task.worker.generate({ title: "Ask again", act: modify(DecisionRecord, ["reasons"]), reads: [Campaign, DecisionRecord], fills: ["id", "reasons"], prompt: { id: "again", text: "AGAIN" }, each: (f) => stale(f) ? shows(f) : [] }),
      "3.2.6.1.N3": task.code.compute({ title: "Note the talk", act: create(Interaction), reads: [Campaign], mayRead: [Interaction], compute: (f) => live(f).map((r) => ({ id: talk.id, value: { id: talk.id, kind: "meeting", about: "The fair", happened_at: `${f.today}T09:00:00Z`, by: String(r.value["owner"]), ...(x.invents ? { outcome: talk.outcome } : {}) } })) }),
      ...(x.adds ? { "3.2.6.1.N5": task.code.compute({ title: "Ask for money too", act: create(Request), reads: [Campaign], mayRead: [Request], compute: (f) => live(f).map(() => ({ id: "wants-budget--campaign--test-fair", value: { id: "wants-budget--campaign--test-fair", wants: "budget", about: "Money for the fair", from: "3.2.6.1", basis: [], raised: f.today, status: "requested" } })) }) } : {}),
      ...(x.meddles ? { "3.2.6.1.N6": task.code.compute({ title: "Move the last day", act: modify(Campaign, ["ends"]), reads: [Campaign], compute: (f) => live(f).filter((r) => r.value["ends"] !== "2026-04-19").map((r) => ({ id: r.id, value: { ...r.value, ends: "2026-04-19" } })) }) } : {}),
      "3.2.6.1.N4": task.person({ title: "Say how it went", act: modify(Interaction, ["outcome"]), reads: [Interaction], asks: { id: "went", text: "What did they say?" }, fill: ["outcome"], only: (r) => x.nags === true || r.value["outcome"] === undefined, confirm: x.nags ? () => ({}) : {} }),
    },
  }) } });
};
const both2 = { ...e3_2_6_1, outputs: [DecisionRecord, Interaction].map((record) => ({ record, type: "stored", place: "inside" })) } as unknown as typeof e3_2_6_1;

test("an activity that asks a person, draws its question up again and leaves an answer alone passes every check", async () => {
  assert.deepEqual(await problemsOf(made, both2, stand({})), []);
});
for (const [says, fault, found] of [
  ["draws up again what a person has answered", { overwrites: true }, /after a person answered the decision-record and campaign changed/],
  ["never shows the model what its words come from", { blind: true }, /the model was never shown campaign\.name/],
  ["leaves to the model what code settles", { lazy: true }, /with every input in order: (no decision-record fair-test-fair was written|decision-record fair-test-fair: status is undefined)/],
  ["writes a record of a type its specification does not name", { adds: true }, /with every input in order: operations\/requests\/wants-budget--campaign--test-fair\.json was written too/],
  ["changes a field of a record it only reads", { meddles: true }, /with every input in order: campaign test-fair: ends is "2026-04-19" and not "2026-04-18"/],
  ["asks a person again for what they have said", { nags: true }, /after campaign changed: the run asks a person again, and nothing is left for them to say/],
  ["does not see that its work is done", { forgets: true }, /with every input in order: the run tried again until it gave up/],
  ["makes up what only a person can say", { invents: true }, /with nobody answering: outcome of interaction talk-test-fair was filled in/],
] as const) test(`a run that ${says} is found`, async () => { assert.match((await problemsOf(made, both2, stand(fault))).join("\n"), found); });

test("a request that is not named after what it wants, or does not say what it is about, is a fault of the specification", () => {
  const named = (id: string): Specification => ({ ...made, example: { ...made.example, leaves: [...made.example.leaves, rec(Request, { id, wants: "budget", about: "Money for a test fair", from: "3.2.6.1", basis: [], raised: "2026-03-02", status: "requested" })] } });
  const faults = (id: string): readonly string[] => faultsOf(named(id), { activity: E3_2_6_1, contents: [], writes: [] } as unknown as Parameters<typeof faultsOf>[1]).filter((f) => f.includes("is not named"));
  for (const wrong of ["fair-money-2026", "wants-budget", "wants-budget-", "wants-budget-test-fair", "wants-goal--campaign--test-fair"]) assert.deepEqual(faults(wrong), [`3.2.6.1: the test request ${wrong} is not named wants-budget--<record type>--<record it is about>`]);
  assert.deepEqual(faults("wants-budget--campaign--test-fair"), []);
});

test("an example that leaves something its own activity could not have left is a fault of the specification", () => {
  const faults = (example: Partial<Specification["example"]>): readonly string[] => faultsOf({ ...made, example: { ...made.example, ...example } }, { activity: E3_2_6_1, contents: [], writes: [] } as unknown as Parameters<typeof faultsOf>[1]).filter((f) => f.includes("after") || f.includes("with every input"));
  assert.deepEqual(faults({}), []);
  assert.deepEqual(faults({ leaves: [...made.example.leaves, rec(Campaign, { ...party, name: "Another fair" })] }), ["3.2.6.1 with every input in order: it does not fill name of campaign test-fair, which is \"Test fair\" when it runs and \"Another fair\" after"]);
  // A change that brings the open question up to date still does so once a person has answered something else.
  assert.deepEqual(faults({ answered: [{ record: Interaction, set: { outcome: "They want us back next year" }, then: { input: Campaign, set: { name: "Old fair" }, leaves: [] } }] }), ["3.2.6.1 after a person answered the interaction and campaign changed: it does not say what becomes of the decision-record fair-test-fair, which the same change brings up to date"]);
});

test("a content that an activity closes is held in the register by a record the activity writes", () => {
  const item = "The words of each invitation";
  const faults = (state: string, fields: readonly string[]): readonly string[] => faultsOf({ ...made, closes: [item] }, { activity: E3_2_6_1, contents: [{ item, state, fix: null, fields }], writes: [] } as unknown as Parameters<typeof faultsOf>[1]).filter((f) => f.includes("closes"));
  const found = [`3.2.6.1 closes "${item}", and the register does not say that a record it writes holds it`];
  assert.deepEqual(faults("held", ["interaction.outcome"]), []);
  assert.deepEqual(faults("absent", []), found);
  assert.deepEqual(faults("held", ["price-list.name"]), found);
});
