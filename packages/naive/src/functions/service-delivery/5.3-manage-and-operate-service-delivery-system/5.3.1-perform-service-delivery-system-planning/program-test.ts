// What Perform service delivery system planning leaves in a business, run for real: the equipment it asks for, the plan
// it has drafted and agreed, and the parts it asks for. The cases are the ones two and then a third reviewer chose for the
// version of December 23.
//   node "packages/naive/src/functions/service-delivery/5.3-manage-and-operate-service-delivery-system/5.3.1-perform-service-delivery-system-planning/program-test.ts"
//
// Real: the program, the runner, the router with its gate, and the files. The model and the person are scripts, so this
// says nothing of how well a model plans. Every record is practice text. It stands for no business and no person.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { ModelFake } from "../../../../core/effect/model.ts";
import type { Program } from "../../../../engine/program/program.ts";
import { programLayer, runProgram, type Question, type RunTrace } from "../../../../engine/program/run.ts";
import type { ServiceSystem as SystemRecord } from "../../../../records/types/records.d.ts";
import { fileOf, holds, runs, type Leaf, type Rec, type Records } from "../../run-an-activity-for-tests.ts";
import { program } from "./program.ts";

const TODAY = "2026-12-01";
type Part = SystemRecord["parts"][number];

// ---------------------------------------------------------------- a business whose model and person are scripts

/** What the model is shown and what it is told of its last answer. */
interface Seen { readonly inputs: Rec; readonly told: string; readonly prompt: string }
/** A script for the model: the parts it writes, or its whole reply as text. */
type Script = (_seen: Seen) => readonly unknown[] | string;
/** What the person says to the next question: yes with what they fill in, no with why, or a word to a run that gave up. */
type Says = { readonly yes: Rec } | { readonly no: string } | "retry" | "end";
interface Played {
  readonly trace: RunTrace;
  /** Every question put to the person, in the words they read, in order. */
  readonly asked: readonly string[];
  /** What the model was shown in this run, call by call. */
  readonly seen: readonly Seen[];
}
interface Business {
  readonly put: (_records: Records) => void;
  readonly remove: (_type: string, _id: string) => void;
  /** Changes fields of a record that is there. */
  readonly set: (_type: string, _id: string, _fields: Rec) => void;
  readonly all: (_type: string) => readonly Rec[];
  readonly get: (_type: string, _id: string) => Rec;
  /** Runs the process for one offer and gives the answers in turn, until it ends or asks more than was scripted. */
  readonly run: (_offer: string, ..._says: readonly Says[]) => Promise<Played>;
  model: Script;
}

const wordsOf = (q: Question | undefined): string => q?.kind === "confirm" ? q.records.map((r) => [q.text, r.shows ?? "", ...(r.back ? [`sent back: ${r.back}`] : [])].join("\n")).join("\n") : q?.kind === "retry" ? `retry: ${q.why}` : JSON.stringify(q);

const business = async (given: Records, model: Script, play: (_b: Business) => Promise<void>): Promise<void> => {
  const dir = mkdtempSync(join(tmpdir(), "naive-service-system-")), seen: Seen[] = [];
  const at = (type: string, id: string) => join(dir, fileOf(type, id));
  const write = (path: string, v: unknown) => { mkdirSync(dirname(path), { recursive: true }); writeFileSync(path, `${JSON.stringify(v, null, 2)}\n`); };
  const get = (type: string, id: string): Rec => JSON.parse(readFileSync(at(type, id), "utf8")) as Rec;
  const all = (type: string): readonly Rec[] => { try { return readdirSync(dirname(at(type, "x"))).filter((f) => f.endsWith(".json")).toSorted().map((f) => get(type, f.slice(0, -5))); } catch { return []; } };
  const put = (records: Records) => { for (const [type, rs] of Object.entries(records)) for (const r of rs) write(at(type, String(r["id"])), r); };
  write(join(dir, "venture.json"), { id: "practice", name: "Practice", parent: null, phase: "beachhead", owner: "self", status: "active", layers: { purpose: true, knowledge: true, operations: true, evidence: true } });
  put(given);
  const b: Business = {
    model, put, get, all, remove: (type, id) => rmSync(at(type, id)), set: (type, id, fields) => put({ [type]: [{ ...get(type, id), ...fields }] }),
    run: async (offer, ...says) => {
      const from = seen.length, asked: string[] = [], left = [...says];
      const go = (more = {}): Promise<RunTrace> => rt.runPromise(runProgram(program, dir, { subject: offer, ...more }).pipe(Effect.timeout("30 seconds")));
      let trace = await go();
      while (trace.outcome === "waiting" && trace.run !== undefined && trace.waitsOn !== undefined) {
        const wait = trace.waitsOn;
        asked.push(wordsOf(trace.lines.findLast((l) => l.wait === wait)?.question));
        const next = left.shift();
        if (next === undefined) break;
        const said = typeof next === "string" ? { answer: next } : "yes" in next ? { answer: "confirm" as const, by: "practice-person", fill: next.yes } : { answer: "reject" as const, by: "practice-person", why: next.no };
        trace = await go({ answer: { run: trace.run, wait, ...said } });
      }
      assert.deepEqual(left, [], `the person was asked ${asked.length} times, and more answers were ready: ${trace.why}`);
      return { trace, asked, seen: seen.slice(from) };
    },
  };
  const fake = ModelFake((ask) => {
    const prompt = ask.messages.map((m) => m.content).join("\n\n"), line = (start: string) => prompt.split("\n\n").find((l) => l.startsWith(start))?.slice(start.length) ?? "";
    const now: Seen = { inputs: JSON.parse(line("Inputs: ")) as Rec, told: `${line("The last check failed: ")}${line("Your last answer was refused: ")}`, prompt };
    seen.push(now);
    const says = b.model(now);
    return { text: typeof says === "string" ? says : JSON.stringify([{ parts: says }]), calls: [], usage: null, model: "stand-in" };
  });
  const rt = ManagedRuntime.make(programLayer(program, dir, { model: fake }, layerMemory));
  try { await play(b); } finally { await rt.dispose(); rmSync(dir, { recursive: true, force: true }); }
};

// ---------------------------------------------------------------- practice records

const ONE = "First promise", TWO = "Second promise", THREE = "Third promise";
const OFFER = { id: "practice-offer", name: "Practice offer", outcome: "The customer has a report", includes: [ONE, TWO], price_model: "fixed", status: "offered" };
const asset = (id: string, name: string, more: Rec = {}): Rec => ({ id, name, category: "vehicle", holds_data: false, custodian: null, acquired: "2026-01-10", cost: 100, currency: "USD", ownership: "owned", status: "in-use", ...more });
const SOLD = { status: "disposed", disposal: { date: "2026-11-30", method: "sold", wiped: null } };
const supplier = (id: string, status = "approved"): Rec => ({ id, name: `Practice ${id}`, supplies: ["carrying"], status });
const lease = (id: string, status = "active"): Rec => ({ id, kind: "premises", counterparty: "Practice landlord", start: "2026-01-01", end: null, rent: { amount: 100, currency: "USD", cadence: "monthly" }, auto_renews: false, notice_days: 30, personal_guarantee: false, status });
const connection = (id: string, status = "connected"): Rec => ({ id, title: `Practice ${id}`, cluster: "payroll", status, authoritative_for: [], sync: { direction: "tool-to-repo" }, access: { reads: [], writes: [] }, events: [], external_id: { field: "id", provenance: true, last_synced: null }, actions: [], idempotency: { key: "id", retries: 0, reconciliation: "none" }, exit: { deletion: "none", export: "none", disconnect: "none" }, failure: { stale: "none", blocks: [], owner: "practice-person" } });

const part = (id: string, kind: Part["kind"], what: Rec, ...needed_for: readonly string[]): Part => ({ id, kind, ...what, needed_for } as unknown as Part);
const WORKER = part("worker", "role", { role: "practice worker" }, ONE);
const CARRIER = part("carrier", "fixed-asset", { other: "a carrier" }, TWO);
const FIRM = part("firm", "supplier", { other: "a carrying firm" }, TWO);
const FOB = part("fob", "other", { other: "a door fob" }, ONE);
const LADDER = part("ladder", "fixed-asset", { other: "a ladder" }, THREE);
const CAPACITY = { amount: 10, unit: "jobs", per: "week" }, FILL = { owner: "Practice owner", capacity: CAPACITY };
const YES: Says = { yes: FILL }, AS_IT_IS: Says = { yes: {} };
const SYSTEM = "practice-offer-system", WANTS = "wants-fixed-asset--service-offer--practice-offer-carrier", BASIS = ["service-offer/practice-offer", `service-system/${SYSTEM}`];
const DEMAND = "the demand is not worked out yet, so nobody has held what the plan can carry against it";
const PLANNED = { id: SYSTEM, name: "Practice offer delivery", offer: "practice-offer", status: "planned", considered: [], parts: [WORKER, CARRIER], ...FILL };

const system = (b: Business, id = SYSTEM): Rec => b.get("service-system", id);
const parts = (b: Business, id = SYSTEM): unknown => system(b, id)["parts"];
const requests = (b: Business): Rec => Object.fromEntries(b.all("request").map((r) => [String(r["id"]), r["status"]]));
const everything = (b: Business): string => JSON.stringify(["service-offer", "service-system", "request", "fixed-asset"].map((t) => b.all(t)));
const lowered = (p: Played): string => (p.trace.lowered ?? []).join("; ");
const last = (p: Played): string => p.asked.at(-1) ?? "";
/** A practice business whose plan with a missing carrier was agreed, and what it was asked for. */
const agreed = (play: (_b: Business) => Promise<void>, given: Records = {}, model: Script = () => [WORKER, CARRIER], fill: Rec = FILL): Promise<void> => business({ "service-offer": [OFFER], ...given }, model, async (b) => {
  assert.equal((await b.run("practice-offer", { yes: fill })).trace.outcome, "done");
  await play(b);
});

// ---------------------------------------------------------------- 5.3.1.N1, the agreed row

// The row is held on every offer at once. The process runs once for each offer, so the activity is taken out of it here
// and the tests after this one run it as the process does.
const { subject: _subject, ...whole } = program;
const row: Program = { ...whole, activities: { "5.3.1": program.activities["5.3.1.N1"]! } };
const NEEDS = { ...OFFER, equipment: [{ what: "Practice machine", quantity: 2 }, { what: "Practice cable" }] };
const HELD = { ...OFFER, id: "held-offer", name: "Held offer", equipment: [{ what: "held  TOOL" }] };
const DRAFT = { ...OFFER, id: "draft-offer", name: "Draft offer", status: "draft", equipment: [{ what: "Draft tool" }] };
const TOOL = asset("tool-1", "Held tool");
const equipment = (offer: string, ...about: string[]): Leaf => ({ record: "request", value: { id: `wants-fixed-asset--service-offer--${offer}`, wants: "fixed-asset", from: "5.3.1", basis: [`service-offer/${offer}`], raised: TODAY, status: "requested" }, says: { about }, never: { about: ["Draft tool", ...(offer === "held-offer" ? [] : ["TOOL"])] } });
const ASKED = equipment("practice-offer", "Practice offer", "Practice machine, 2", "Practice cable"), TOOL_ASKED = equipment("held-offer", "Held offer", "held TOOL");

holds(row, "5.3.1", {
  given: { "service-offer": [NEEDS, HELD, DRAFT], "fixed-asset": [TOOL], request: [{ id: "wants-fixed-asset--service-offer--other", wants: "fixed-asset", about: "Practice request", from: "4.1.1", basis: ["service-offer/other"], raised: "2026-11-20", status: "requested" }] },
  leaves: [ASKED],
  without: [{ record: "fixed-asset", put: null, leaves: [ASKED, TOOL_ASKED] }],
  notGoodEnough: [
    { record: "service-offer", put: [OFFER], leaves: [], said: "service-offer/practice-offer names no equipment" },
    { record: "service-offer", put: [{ ...OFFER, equipment: [] }], leaves: [], said: "service-offer/practice-offer names no equipment" },
    { record: "fixed-asset", put: [{ ...TOOL, ...SOLD }], leaves: [ASKED, TOOL_ASKED] },
    { record: "fixed-asset", put: [{ ...TOOL, name: "Another name for it" }], leaves: [ASKED, TOOL_ASKED] },
    { record: "fixed-asset", put: [{ ...TOOL, status: "in-storage" }], leaves: [ASKED] },
  ],
  changed: [
    { record: "service-offer", put: [{ ...NEEDS, name: "Renamed offer" }], leaves: [equipment("practice-offer", "Renamed offer", "Practice machine, 2", "Practice cable")] },
    { record: "service-offer", put: [{ ...NEEDS, equipment: [{ what: "Practice machine", quantity: 3 }] }], leaves: [equipment("practice-offer", "Practice machine, 3")] },
    { record: "service-offer", put: [{ ...DRAFT, status: "offered", equipment: [{ what: "New tool" }] }], leaves: [ASKED, equipment("draft-offer", "Draft offer", "New tool")] },
    { record: "fixed-asset", put: [asset("machine-1", "practice machine")], leaves: [equipment("practice-offer", "Practice machine, 1", "Practice cable")] },
    { record: "fixed-asset", put: null, leaves: [ASKED, TOOL_ASKED] },
  ],
  takenBack: [
    { record: "service-offer", put: [{ ...NEEDS, status: "retired" }], leaves: [ASKED] },
    { record: "service-offer", put: [OFFER], leaves: [ASKED] },
    { record: "fixed-asset", put: [asset("machine-1", "Practice machine"), asset("machine-2", "Practice machine"), asset("cable-1", "Practice cable")], leaves: [ASKED] },
  ],
});

test("5.3.1.N1 run for one offer asks for that offer's equipment and leaves the others to their own runs", async () => {
  const given = { "service-offer": [NEEDS, { ...HELD, equipment: [{ what: "Missing tool" }] }] };
  const [first, again] = await runs(program, "5.3.1.N1", [{ put: given }, {}], "practice-offer");
  const file = fileOf("request", "wants-fixed-asset--service-offer--practice-offer");
  assert.deepEqual([...first!.files.keys()].filter((f) => f.startsWith("operations/")), [file]);
  assert.equal(first!.files.get(file)?.["about"], "every piece of equipment Practice offer needs and the register does not hold: Practice machine, 2; Practice cable");
  assert.deepEqual([...again!.files], [...first!.files]);
});

test("5.3.1.N1 never asks to withdraw a request for a part of the plan, which has the same number and the same first words", async () => {
  const ofPlan = { id: WANTS, wants: "fixed-asset", about: "a carrier. Practice offer needs it for: Second promise", from: "5.3.1", basis: BASIS, raised: TODAY, status: "requested" };
  const [only] = await runs(program, "5.3.1.N1", [{ put: { "service-offer": [OFFER], request: [ofPlan] } }], "practice-offer");
  assert.deepEqual(only!.asked, []); assert.deepEqual(only!.files.get(fileOf("request", WANTS)), ofPlan);
});

// ---------------------------------------------------------------- 5.3.1.N2, the plan

test("a first plan is drafted, put to a person in full, agreed by them and written as they agreed it (case 1)", () =>
  business({ "service-offer": [OFFER], "fixed-asset": [asset("tool-1", "Practice tool")], supplier: [supplier("firm-1")] }, () => [
    part("tool", "fixed-asset", { fixed_asset: "tool-1" }, ONE), part("worker", "role", { role: "practice worker" }, ONE, TWO), part("firm", "supplier", { supplier: "firm-1" }, TWO), CARRIER], async (b) => {
    const waits = await b.run("practice-offer");
    assert.equal(waits.trace.outcome, "waiting"); assert.equal(system(b)["status"], "draft", "nobody but a person agrees a plan"); assert.deepEqual(requests(b), {}, "a plan nobody agreed asks for nothing");
    const p = await b.run("practice-offer", YES);
    assert.equal(p.asked[0]!.slice(p.asked[0]!.indexOf("What Practice offer")), [
      "What Practice offer promises:", "1. First promise", "2. Second promise", "What it is delivered on:",
      "- tool (you have Practice tool, vehicle, on record as tool-1), for promise 1.",
      "- practice worker (a person's work), for every promise.",
      "- firm (you have a supplier of carrying, on record as firm-1), for promise 2.",
      "- a carrier (you do not have it, so it will be asked for), for promise 2.",
      "Nobody answers for the whole yet.", "How much it can carry is not said yet.",
    ].join("\n"));
    assert.equal(p.trace.outcome, "done"); assert.equal(p.seen.length, 0, "the plan that waited is not drafted twice");
    assert.deepEqual(system(b), { ...PLANNED, considered: ["fixed-asset/tool-1", "supplier/firm-1"], parts: [
      part("tool", "fixed-asset", { fixed_asset: "tool-1" }, ONE), part("worker", "role", { role: "practice worker" }, ONE, TWO), part("firm", "supplier", { supplier: "firm-1" }, TWO), CARRIER] });
    assert.deepEqual(b.all("request"), [{ id: WANTS, wants: "fixed-asset", about: "a carrier. Practice offer needs it for: Second promise", from: "5.3.1", basis: BASIS, raised: TODAY, status: "requested" }]);
    assert.equal(lowered(p), `5.3.1.N3: a carrier was asked for and is not here yet; ${DEMAND}`);
    const was = everything(b), again = await b.run("practice-offer");
    assert.equal(everything(b), was, "a second run writes nothing"); assert.equal(again.seen.length + again.asked.length, 0, "a second run asks nobody, no model and no person");
  }));

test("a model's plan that breaks a rule is refused with the reason, and never written (cases 1, 16 and 22)", async () => {
  const wrong: readonly (readonly [readonly unknown[] | string, string])[] = [
    ["The plan is simple: get a carrier.", "JSON"],
    [[], "parts"],
    [[{ ...WORKER, id: "Worker" }, CARRIER], "does not match"],
    [[WORKER], 'no part is there for "Second promise"'],
    [[WORKER, { ...CARRIER, needed_for: [TWO, "Another promise"] }], 'carrier is needed for "Another promise", which the offer does not promise in those words'],
    [[WORKER, part("carrier", "fixed-asset", { fixed_asset: "made-up" }, TWO)], "the business has no fixed-asset called made-up"],
    [[WORKER, part("carrier", "fixed-asset", {}, TWO)], "carrier names no fixed-asset the business has, so `other` has to say what is needed"],
    [[WORKER, { ...CARRIER, role: "practice driver" }], "carrier is a fixed-asset and also names a role"],
    [[part("worker", "role", {}, ONE), CARRIER], "worker does not say which role it is"],
    [[WORKER, CARRIER, { ...CARRIER, id: "carrier-2" }], "a carrier is in two parts: name it once, with everything it is needed for"],
    [[WORKER, { ...CARRIER, id: "worker" }], "two parts are called worker"],
    [[{ ...WORKER, owner: "Practice person" }, CARRIER], "worker: who answers for a part, when it is ready and whether it was checked is a person's to say"],
    [[WORKER, { ...CARRIER, ready_by: "2027-01-10" }], "carrier: who answers for a part"],
    [[WORKER, { ...CARRIER, check: { passed: true, on: TODAY } }], "carrier: who answers for a part"],
  ];
  for (const [reply, why] of wrong) await business({ "service-offer": [OFFER] }, ({ told }) => told ? [WORKER, CARRIER] : reply, async (b) => {
    const p = await b.run("practice-offer", YES);
    assert.ok(p.seen[1]?.told.includes(why), `the model is not told "${why}" but "${p.seen[1]?.told}"`);
    assert.deepEqual(parts(b), [WORKER, CARRIER]);
  });
});

test("a model that never gets it right leaves no plan, and a person is told why and may end it (cases 16 and 38)", () => business({ "service-offer": [OFFER] }, () => [WORKER], async (b) => {
  const p = await b.run("practice-offer", "retry", "end");
  assert.equal(p.trace.outcome, "ended"); assert.deepEqual(b.all("service-system"), []);
  assert.match(p.asked[0]!, /retry: practice-offer has no plan; what the model wrote was refused: draft 1: no part is there for "Second promise"/);
}));

test("the model is shown what is promised and what the business can use, and nobody's contact details or names (cases 15, 49 and 54)", () => business({
  "service-offer": [{ ...OFFER, includes: [ONE, "Second promise,\n  ring 555-201-0142"], outcome: "A report for my client Practice Person", excludes: ["Practice exclusion"], prerequisites: ["write to someone@example.com"] }],
  "fixed-asset": [asset("tool-1", "Practice Person's tool", { custodian: "practice-person", serial: "SERIAL-1" }), asset("sold-1", "Sold tool", SOLD), asset("mend-1", "Mended tool", { status: "in-repair" })],
  supplier: [supplier("firm-1"), supplier("new-firm", "candidate"), supplier("terms-firm", "conditional"), supplier("old-firm", "retired")],
  lease: [lease("room-1"), lease("room-2", "proposed"), lease("room-3", "notice-given")], connection: [connection("app-1"), connection("app-2", "failing"), connection("app-3", "declared"), connection("app-4", "revoked")],
}, ({ inputs }) => [part("worker", "role", { role: "practice worker" }, ...inputs["promises"] as string[])], async (b) => {
  const { seen: [first] } = await b.run("practice-offer", { no: "ring me on 555-201-0143, my client Practice Person was not happy" });
  assert.deepEqual(first!.inputs["promises"], [ONE, "Second promise, ring [phone number left out]"]);
  assert.deepEqual(first!.inputs["offer"], { outcome: "A report for my client [name left out]", left_out: ["Practice exclusion"], customer_brings: ["write to [email left out]"] });
  const has = first!.inputs["has_already"] as readonly { id: string; is: string; trouble?: string }[];
  assert.deepEqual(has.map((m) => [m.id, m.trouble]), [["app-1", undefined], ["app-2", "is not working now"], ["mend-1", "is being repaired"], ["tool-1", undefined], ["room-1", undefined], ["firm-1", undefined], ["terms-firm", "is approved with conditions"]]);
  assert.ok(!/SERIAL-1|landlord|person|Practice firm-1/i.test(JSON.stringify(has)), "a serial, a landlord, a keeper or a supplier's name is shown");
  const p = await b.run("practice-offer");
  assert.equal(p.seen.length, 0);
  assert.equal(system(b)["turned_down"], "ring me on 555-201-0143, my client Practice Person was not happy", "the record keeps the person's own words");
}));

test("after a no the model is told why without the names and numbers in it, and never who answers for a part (cases 7, 30 and 49)", () => business({ "service-offer": [OFFER] }, ({ inputs }) => inputs["turned_down"] ? [WORKER, FIRM] : [WORKER, CARRIER], async (b) => {
  const p = await b.run("practice-offer", { no: "No carrier, use a firm. My client Practice Person rang from 555-201-0143" }, YES);
  const second = p.seen[1]!;
  assert.equal(second.inputs["turned_down"], "No carrier, use a firm. My client [name left out] rang from [phone number left out]");
  assert.ok(!/Practice Person|0143/.test(second.prompt), "a name or a number reached the model");
  assert.match(last(p), /Why you are asked again: You said no to the last plan: No carrier, use a firm\. My client Practice Person rang from 555-201-0143\. No longer in the plan: a carrier\./);
  assert.equal(system(b)["status"], "planned"); assert.deepEqual(parts(b), [WORKER, FIRM]);
  assert.deepEqual(requests(b), { "wants-supplier--service-offer--practice-offer-firm": "requested" }, "the part they said no to was never asked for");
}));

test("a no with no reason is kept as one, and a run a person ended goes on from the no the next time (cases 7 and 32)", () => business({ "service-offer": [OFFER] }, () => [WORKER, CARRIER], async (b) => {
  const p = await b.run("practice-offer", { no: "" }, { no: "" }, { no: "" }, "end");
  assert.equal(p.trace.outcome, "ended"); assert.equal(system(b)["status"], "turned-down"); assert.equal(system(b)["turned_down"], "no reason was given"); assert.deepEqual(requests(b), {});
  assert.equal((await b.run("practice-offer", YES)).trace.outcome, "done"); assert.equal(system(b)["status"], "planned");
}));

test("a yes that says too little is sent back with the reason, and what was right in it is kept (cases 6, 17, 21, 32, 47 and 66)", async () => {
  const slips: readonly (readonly [Rec, string, Rec])[] = [
    [{}, "it still has no owner and no capacity|it does not say who answers for it; it does not say how much it can carry", FILL],
    [{ ...FILL, owner: " " }, "it does not say who answers for it", { owner: "Practice owner" }],
    [{ ...FILL, capacity: { ...CAPACITY, amount: 0 } }, "it does not say how much it can carry", { capacity: CAPACITY }],
    [{ ...FILL, capacity: { ...CAPACITY, limited_by: "nothing-here" } }, "it is limited by nothing-here, which is not one of the parts", { capacity: CAPACITY }],
    [{ ...FILL, capacity: "10 jobs a week" }, "capacity: ", { capacity: CAPACITY }],
    [{ ...FILL, parts: "a carrier" }, "parts: ", {}],
    [{ ...FILL, parts: [null] }, "parts/0: ", {}],
    [{ ...FILL, parts: [{ id: "carrier", kind: "fixed-asset" }] }, "needed_for", {}],
  ];
  for (const [fill, why, then] of slips) await business({ "service-offer": [OFFER] }, () => [WORKER, CARRIER], async (b) => {
    const p = await b.run("practice-offer", { yes: fill }, { yes: then });
    assert.ok(why.split("|").some((w) => p.asked[1]!.includes(w)), `not sent back with "${why}": ${p.asked[1]!.slice(-200)}`);
    assert.deepEqual(system(b), PLANNED);
  });
});

test("what a person changes with a yes is held to the same rules as a model's draft (cases 4, 5, 36, 37 and 50)", async () => {
  const wrong: readonly (readonly [readonly Part[], string])[] = [
    [[WORKER], 'no part is there for "Second promise"'],
    [[WORKER, { ...CARRIER, needed_for: ["The second promise"] }], 'carrier is needed for "The second promise", which the offer does not promise in those words'],
    [[WORKER, part("carrier", "fixed-asset", { fixed_asset: "made-up" }, TWO)], "the business has no fixed-asset called made-up"],
    [[WORKER, CARRIER, { ...CARRIER, id: "carrier-2" }], "a carrier is in two parts"],
    [[{ ...WORKER, owner: " " }, CARRIER], "worker has a blank owner"],
  ];
  for (const [changedParts, why] of wrong) await business({ "service-offer": [OFFER] }, () => [WORKER, CARRIER], async (b) => {
    const p = await b.run("practice-offer", { yes: { ...FILL, parts: changedParts } }, { yes: { parts: [WORKER, CARRIER] } });
    assert.ok(p.asked[1]!.includes(why), p.asked[1]); assert.deepEqual(system(b), PLANNED);
  });
});

test("a person's good changes are taken as they typed them, and are what is asked for (cases 28 and 29)", () => business({ "service-offer": [OFFER], supplier: [supplier("firm-1")] }, () => [WORKER, CARRIER], async (b) => {
  const theirs = [{ ...WORKER, owner: "Second owner", ready_by: "2027-01-10" }, part("firm", "supplier", { supplier: "firm-1" }, "second PROMISE")];
  await b.run("practice-offer", { yes: { owner: "Practice owner", capacity: { ...CAPACITY, limited_by: "worker" }, parts: theirs } });
  assert.deepEqual(parts(b), theirs); assert.deepEqual(system(b)["capacity"], { ...CAPACITY, limited_by: "worker" }); assert.deepEqual(requests(b), {});
}));

test("a part nobody records is named with who has to see to it, and a role is a person's work (case 3)", () => business({ "service-offer": [OFFER] }, () => [WORKER, part("cover", "other", { other: "practice cover" }, TWO)], async (b) => {
  const p = await b.run("practice-offer", YES);
  assert.match(p.asked[0]!, /practice cover \(nobody is asked for this, so whoever answers for it sees to it\)/);
  assert.deepEqual(requests(b), {}); assert.equal(lowered(p), `5.3.1.N3: no record holds practice cover, so Practice owner has to see to it; ${DEMAND}`);
}));

// ---------------------------------------------------------------- when something the plan rests on changes

test("an offer that promises more or less gets its plan written and agreed again, and keeps who answers for what (cases 8 and 9)", () => agreed(async (b) => {
  b.set("service-offer", "practice-offer", { includes: ["first  promise", TWO] });
  assert.equal((await b.run("practice-offer")).asked.length, 0, "a capital letter is no change");
  b.set("service-offer", "practice-offer", { includes: [ONE, TWO, THREE] });
  b.model = () => [WORKER, CARRIER, LADDER];
  const more = await b.run("practice-offer", AS_IT_IS);
  assert.match(last(more), /Why you are asked again: No part is there for Third promise\./);
  assert.deepEqual(more.seen[0]!.inputs["parts_now"], [WORKER, CARRIER], "the model is shown who answers for a part");
  assert.deepEqual(parts(b), [{ ...WORKER, owner: "Second owner", ready_by: "2027-01-10" }, CARRIER, LADDER]); assert.deepEqual([system(b)["owner"], system(b)["capacity"]], ["Practice owner", CAPACITY]);
  assert.deepEqual(requests(b), { [WANTS]: "requested", "wants-fixed-asset--service-offer--practice-offer-ladder": "requested" });
  b.set("service-offer", "practice-offer", { includes: [ONE] });
  b.model = () => [WORKER];
  const less = await b.run("practice-offer", AS_IT_IS);
  assert.match(last(less), /The offer no longer promises Second promise and Third promise\. No longer in the plan: a carrier; a ladder\./);
  assert.match(lowered(less), /wants-fixed-asset--service-offer--practice-offer-carrier and wants-fixed-asset--service-offer--practice-offer-ladder are no longer needed, and only a person can withdraw a request/);
  assert.deepEqual(requests(b), { [WANTS]: "requested", "wants-fixed-asset--service-offer--practice-offer-ladder": "requested" }, "nobody withdraws one for them");
}, {}, () => [WORKER, CARRIER], { ...FILL, parts: [{ ...WORKER, owner: "Second owner", ready_by: "2027-01-10" }, CARRIER] }));

test("what a missing part could be is looked at once: the plan is agreed again when it is used and stays agreed when it is not (cases 1, 10, 26, 33 and 34)", () => agreed(async (b) => {
  b.put({ "fixed-asset": [asset("laptop-1", "Laptop")] });
  const no = await b.run("practice-offer");
  assert.equal(no.seen.length, 1); assert.equal(no.asked.length, 0, "nobody is asked because something unrelated was bought");
  assert.deepEqual(system(b), { ...PLANNED, considered: ["fixed-asset/laptop-1"] });
  assert.equal((await b.run("practice-offer")).seen.length, 0, "the same laptop is looked at twice");
  b.put({ "fixed-asset": [asset("van-1", "Practice van")] });
  const FOUND = part("carrier", "fixed-asset", { fixed_asset: "van-1" }, TWO);
  b.model = () => [WORKER, FOUND];
  const waits = await b.run("practice-offer");
  assert.equal(waits.trace.outcome, "waiting"); assert.equal(system(b)["status"], "planned", "what a person agreed stands until they agree something else"); assert.deepEqual(parts(b), [WORKER, CARRIER]);
  const yes = await b.run("practice-offer", { yes: { owner: "Second owner" } });
  assert.match(last(yes), /The business has van-1 now, which a missing part could be\./); assert.match(last(yes), /The most it can carry, as you last said: 10 jobs a week\./);
  assert.deepEqual(parts(b), [WORKER, FOUND]); assert.equal(system(b)["owner"], "Second owner");
  assert.match(lowered(yes), /wants-fixed-asset--service-offer--practice-offer-carrier is no longer needed, and only a person can withdraw a request/);
}));

test("a part whose record is gone is asked for again as something of its own, and the agreed plan stands (cases 10, 18 and 52)", () => agreed(async (b) => {
  b.set("request", WANTS, { status: "approved" });
  assert.match(lowered(await b.run("practice-offer")), /a carrier was granted and is not on record yet/);
  b.put({ "fixed-asset": [asset("van-1", "Practice van")] });
  const KEPT = { ...part("carrier", "fixed-asset", { other: "a carrier" }, TWO), fixed_asset: "van-1" };
  b.model = () => [WORKER, KEPT];
  await b.run("practice-offer", AS_IT_IS);
  b.set("fixed-asset", "van-1", SOLD);
  const sold = await b.run("practice-offer");
  assert.equal(sold.asked.length, 0); assert.deepEqual(requests(b), { [WANTS]: "approved", [`${WANTS}-2`]: "requested" });
  assert.equal(b.get("request", `${WANTS}-2`)["about"], "a carrier, in place of van-1. Practice offer needs it for: Second promise");
  await b.run("practice-offer");
  assert.deepEqual(requests(b), { [WANTS]: "approved", [`${WANTS}-2`]: "requested" }, "it is asked for once");
}));

test("something in use that is not working is named, and what was revoked, sold or never approved is asked for by its own type (cases 2, 18 and 27)", () => business({ "service-offer": [{ ...OFFER, includes: [ONE, TWO, THREE] }],
  connection: [connection("app-1", "failing"), connection("app-2")], "fixed-asset": [asset("van-1", "Practice van", { status: "in-repair" })], lease: [lease("room-1")], supplier: [supplier("firm-1")] },
() => [part("app", "connection", { connection: "app-1" }, ONE), part("second-app", "connection", { connection: "app-2" }, ONE), part("van", "fixed-asset", { fixed_asset: "van-1" }, TWO), part("room", "lease", { lease: "room-1" }, THREE), part("firm", "supplier", { supplier: "firm-1" }, THREE)], async (b) => {
  const p = await b.run("practice-offer", YES);
  assert.match(p.asked[0]!, /on record as app-1, which is not working now/);
  assert.equal(lowered(p), `5.3.1.N3: app-1 is not working now; van-1 is being repaired; ${DEMAND}`); assert.deepEqual(requests(b), {});
  b.set("connection", "app-2", { status: "revoked" }); b.set("lease", "room-1", { status: "ended" }); b.set("supplier", "firm-1", { status: "suspended" });
  const lost = await b.run("practice-offer");
  assert.equal(lost.asked.length, 0);
  assert.deepEqual(b.all("request").map((r) => [r["id"], r["wants"], r["about"]]), [
    ["wants-connection--service-offer--practice-offer-second-app", "connection", "second app, in place of app-2. Practice offer needs it for: First promise"],
    ["wants-lease--service-offer--practice-offer-room", "lease", "room, in place of room-1. Practice offer needs it for: Third promise"],
    ["wants-supplier--service-offer--practice-offer-firm", "supplier", "firm, in place of firm-1. Practice offer needs it for: Third promise"],
  ]);
}));

test("a part that was refused is planned for in another way and never asked for again under the same words (cases 11, 38, 39, 51, 56, 57 and 63)", () => agreed(async (b) => {
  b.set("request", WANTS, { status: "rejected" });
  let tries = 0;
  // The model asks for the same thing once more under another id, and then for something else under the old one.
  b.model = () => tries++ ? [WORKER, { ...CARRIER, other: "a small trailer" }] : [WORKER, { ...CARRIER, id: "van" }];
  const p = await b.run("practice-offer", AS_IT_IS);
  assert.deepEqual(p.seen[0]!.inputs["cannot_have"], ["a carrier"]);
  assert.match(p.seen[1]!.told, /a carrier was asked for and turned down, so the plan has to do without it/);
  assert.match(last(p), /Why you are asked again: A carrier was asked for and turned down\.\n/);
  assert.deepEqual(requests(b), { [WANTS]: "rejected", [`${WANTS}-2`]: "requested" });
  assert.equal(b.get("request", `${WANTS}-2`)["about"], "a small trailer. Practice offer needs it for: Second promise");
}));

test("a person who puts a refused part back is told it was refused (case 37)", () => agreed(async (b) => {
  b.set("request", WANTS, { status: "rejected" });
  b.model = () => [WORKER, FIRM];
  const p = await b.run("practice-offer", { yes: { parts: [WORKER, CARRIER] } }, { yes: { parts: [WORKER, FIRM] } });
  assert.match(p.asked[1]!, /sent back: a carrier was asked for and turned down, so the plan has to do without it/);
  assert.deepEqual(parts(b), [WORKER, FIRM]);
}));

test("a request is known by what it asks for, whatever the offer is called now, and one a person withdrew is asked for anew while the plan needs it (cases 41, 55, 62 and 65)", () => agreed(async (b) => {
  b.set("service-offer", "practice-offer", { name: "Offer no. 2. Renamed" });
  await b.run("practice-offer");
  assert.deepEqual(requests(b), { [WANTS]: "requested" });
  b.set("request", WANTS, { status: "withdrawn" });
  await b.run("practice-offer"); await b.run("practice-offer");
  assert.deepEqual(requests(b), { [WANTS]: "withdrawn", [`${WANTS}-2`]: "requested" });
}));

test("a part only a person knew of stays when a model writes the plan again without it, in their own words (cases 35, 53, 58, 59, 61 and 67)", () => {
  const theirs = { ...FOB, other: "a door fob, ring 555-201-0142 ", owner: "Second owner" };
  return agreed(async (b) => {
    b.put({ "fixed-asset": [asset("van-1", "Practice van")] });
    b.model = () => [WORKER, part("carrier", "fixed-asset", { fixed_asset: "van-1" }, TWO)];
    const p = await b.run("practice-offer", AS_IT_IS);
    assert.ok(!p.seen[0]!.prompt.includes("0142"));
    assert.equal((parts(b) as Part[]).find((x) => x.id === "carrier")?.owner, "Third owner", "who answers for a part goes with it when its record is found");
    assert.ok((parts(b) as Part[]).some((x) => JSON.stringify(x) === JSON.stringify(theirs)), JSON.stringify(parts(b)));
    assert.match(lowered(p), /no record holds a door fob, ring \[phone number left out\], so Second owner has to see to it/);
    // The model says it back as it was shown, and it is still the person's own words.
    b.put({ "fixed-asset": [asset("laptop-1", "Laptop")] }); b.set("fixed-asset", "van-1", SOLD);
    b.model = ({ inputs }) => (inputs["parts_now"] as Part[]).map((x) => x.id === "carrier" ? CARRIER : x);
    await b.run("practice-offer", AS_IT_IS);
    assert.ok((parts(b) as Part[]).some((x) => JSON.stringify(x) === JSON.stringify(theirs)), JSON.stringify(parts(b)));
  }, {}, () => [WORKER, CARRIER], { ...FILL, parts: [WORKER, { ...CARRIER, owner: "Third owner" }, theirs] });
});

test("a missing part a person added that the next plan drops is told to them (case 58)", () => agreed(async (b) => {
  b.put({ "fixed-asset": [asset("van-1", "Practice van")] });
  b.model = () => [WORKER, part("carrier", "fixed-asset", { fixed_asset: "van-1" }, TWO)];
  assert.match(last(await b.run("practice-offer", AS_IT_IS)), /No longer in the plan: a key cabinet, which Second owner answered for\./);
}, {}, () => [WORKER, CARRIER], { ...FILL, parts: [WORKER, CARRIER, { ...part("cabinet", "fixed-asset", { other: "a key cabinet" }, ONE), owner: "Second owner" }] }));

test("the offer changes, something arrives or the offer is retired while a plan waits for its yes (cases 14 and 48)", () => business({ "service-offer": [OFFER] }, ({ inputs }) => (inputs["promises"] as string[]).includes(THREE) ? [WORKER, CARRIER, LADDER] : [WORKER, CARRIER], async (b) => {
  await b.run("practice-offer");
  b.set("service-offer", "practice-offer", { includes: [ONE, TWO, THREE] });
  const grown = await b.run("practice-offer");
  assert.match(last(grown), /No part is there for Third promise\./); assert.deepEqual(parts(b), [WORKER, CARRIER, LADDER]);
  b.put({ "fixed-asset": [asset("van-1", "Practice van")] });
  b.model = () => [WORKER, part("carrier", "fixed-asset", { fixed_asset: "van-1" }, TWO), LADDER];
  assert.match(last(await b.run("practice-offer")), /on record as van-1/);
  b.set("service-offer", "practice-offer", { status: "retired" });
  const gone = await b.run("practice-offer");
  assert.equal(gone.asked.length, 0); assert.equal(system(b)["status"], "draft"); assert.deepEqual(requests(b), {});
}));

test("an offer that is not on sale gets no plan, and what one left behind is a person's to clear (cases 19 and 23)", async () => {
  await business({ "service-offer": [{ ...OFFER, status: "draft" }] }, () => [WORKER, CARRIER], async (b) => {
    const p = await b.run("practice-offer");
    assert.equal(p.trace.outcome, "done"); assert.equal(p.seen.length, 0); assert.deepEqual(b.all("service-system"), []);
  });
  await agreed(async (b) => {
    b.set("service-offer", "practice-offer", { status: "retired" });
    const p = await b.run("practice-offer");
    assert.equal(lowered(p), `5.3.1.N2: ${SYSTEM} is no longer needed, and only a person can retire a plan; ${WANTS} is still open, and only a person can withdraw a request`);
    assert.equal(system(b)["status"], "planned"); assert.deepEqual(requests(b), { [WANTS]: "requested" });
    // Back on sale after a person retired the plan: a new one, and the carrier that was asked for is not asked for twice.
    b.set("service-system", SYSTEM, { status: "retired" }); b.set("service-offer", "practice-offer", { status: "offered" });
    await b.run("practice-offer", YES);
    assert.equal(system(b, `${SYSTEM}-2`)["status"], "planned"); assert.equal(system(b)["status"], "retired"); assert.deepEqual(requests(b), { [WANTS]: "requested" });
  });
});

test("an offer that is already served gets its next plan beside the live one, which is never touched (cases 13, 24, 43, 60 and 64)", () => agreed(async (b) => {
  b.set("service-system", SYSTEM, { status: "live", live_since: TODAY });
  const live = system(b);
  assert.equal((await b.run("practice-offer")).seen.length, 0, "a live system that covers the offer is planned again");
  b.set("service-offer", "practice-offer", { includes: [ONE, TWO, THREE] });
  b.model = () => [WORKER, CARRIER, LADDER];
  const next = `${SYSTEM}-2`, p = await b.run("practice-offer", AS_IT_IS);
  assert.match(last(p), /Why you are asked for a new plan: Practice offer delivery has no part for Third promise\. No longer in the plan: a door fob, which Second owner answered for\./);
  assert.match(last(p), /It takes over from practice-offer-system, which goes on as it is until then\./);
  assert.deepEqual(system(b), live); assert.equal(system(b, next)["replaces"], SYSTEM); assert.equal(system(b, next)["status"], "planned"); assert.deepEqual(system(b, next)["capacity"], CAPACITY);
  assert.deepEqual(requests(b), { [WANTS]: "requested", "wants-fixed-asset--service-offer--practice-offer-ladder": "requested" }, "the carrier on its way is not asked for twice");
  b.set("service-offer", "practice-offer", { includes: [ONE, TWO] });
  const back = await b.run("practice-offer");
  assert.equal(back.asked.length, 0); assert.match(lowered(back), /practice-offer-system-2 is no longer needed, and only a person can retire a plan/);
}, {}, () => [WORKER, CARRIER], { ...FILL, parts: [WORKER, CARRIER, { ...FOB, owner: "Second owner" }] }));

test("a plan that startup begins while it is being written again is left as startup has it, and the offer gets its next plan beside it", () => agreed(async (b) => {
  b.set("service-offer", "practice-offer", { includes: [ONE, TWO, THREE] });
  let begun: Rec | undefined;
  // Startup (5.3.2.N1) moves the agreed plan on after this run read it and before the model answers.
  b.model = () => { if (!begun) { b.set("service-system", SYSTEM, { status: "starting", updated: TODAY }); begun = system(b); } return [WORKER, CARRIER, LADDER]; };
  const p = await b.run("practice-offer", AS_IT_IS);
  assert.deepEqual(system(b), begun, "nothing of what startup wrote is written over");
  const next = system(b, `${SYSTEM}-2`);
  assert.deepEqual([p.trace.outcome, next["status"], next["replaces"], next["parts"]], ["done", "planned", SYSTEM, [WORKER, CARRIER, LADDER]], p.trace.why);
}));
test("each offer has its own plan and its own request, and a run touches no other offer's (cases 12 and 44)", () => business({ "service-offer": [OFFER, { ...OFFER, id: "second-offer", name: "Second offer", includes: [TWO] }] }, ({ inputs }) => (inputs["promises"] as string[]).includes(ONE) ? [WORKER, CARRIER] : [CARRIER], async (b) => {
  await b.run("practice-offer", YES);
  assert.deepEqual(b.all("service-system").map((s) => s["id"]), [SYSTEM]);
  await b.run("second-offer", { yes: { owner: "Second owner", capacity: CAPACITY } });
  assert.deepEqual(requests(b), { [WANTS]: "requested", "wants-fixed-asset--service-offer--second-offer-carrier": "requested" });
  assert.deepEqual([system(b)["owner"], system(b, "second-offer-system")["owner"]], ["Practice owner", "Second owner"]);
}));

test("an offer nobody has written down cannot be planned, and says so", () => business({ "service-offer": [OFFER] }, () => [WORKER, CARRIER], async (b) => {
  await assert.rejects(b.run("missing-offer"), /there is no service-offer missing-offer/);
}));

// ---------------------------------------------------------------- the offer's own equipment and places, in the plan

const MACHINE = part("machine", "fixed-asset", { other: "the practice machine" }, "Practice machine");
const EQUIPPED = { ...OFFER, equipment: [{ what: "Practice machine" }] }, ROW = "wants-fixed-asset--service-offer--practice-offer";

test("the equipment and the places an offer names need a part as its promises do", () => business({ "service-offer": [{ ...EQUIPPED, places: [{ used_for: "sorting", people: 2, private: true }] }] }, ({ told }) => told ? [WORKER, CARRIER, MACHINE, part("room", "lease", { other: "a private room" }, "a place for sorting, for 2 people, private")] : [WORKER, CARRIER], async (b) => {
  const p = await b.run("practice-offer", YES);
  assert.match(p.seen[1]!.told, /no part is there for "Practice machine" and "a place for sorting, for 2 people, private"/);
  assert.deepEqual(requests(b), { [ROW]: "requested", [WANTS]: "requested", "wants-lease--service-offer--practice-offer-room": "requested" }, "the machine is asked for once, with the offer's equipment");
  assert.match(lowered(p), /the practice machine was asked for and is not here yet/);
}));

test("equipment is asked for before anybody agrees a plan, and a part is that equipment whatever a model calls it", () => business({ "service-offer": [EQUIPPED] }, () => [WORKER, CARRIER, { ...MACHINE, other: "something to do the work" }], async (b) => {
  assert.equal((await b.run("practice-offer")).trace.outcome, "waiting");
  assert.deepEqual(requests(b), { [ROW]: "requested" });
  await b.run("practice-offer", YES);
  assert.deepEqual(requests(b), { [ROW]: "requested", [WANTS]: "requested" });
}));

test("what only goes with the equipment is asked for by itself", () => business({ "service-offer": [EQUIPPED] }, () => [WORKER, CARRIER, MACHINE, part("cart", "fixed-asset", { other: "a cart" }, "Practice machine")], async (b) => {
  await b.run("practice-offer", YES);
  assert.deepEqual(requests(b), { [ROW]: "requested", [WANTS]: "requested", "wants-fixed-asset--service-offer--practice-offer-cart": "requested" });
}));

test("equipment that was refused is planned for in another way, and one the answered request never named is asked for by itself", () => business({ "service-offer": [EQUIPPED] }, () => [WORKER, CARRIER, MACHINE], async (b) => {
  await b.run("practice-offer", YES);
  b.set("request", ROW, { status: "rejected" });
  const RENTED = part("machine", "supplier", { other: "a firm with a machine" }, "Practice machine");
  b.model = ({ told }) => told.includes("the practice machine was asked for and turned down") ? [WORKER, CARRIER, RENTED] : [WORKER, CARRIER, MACHINE];
  const p = await b.run("practice-offer", AS_IT_IS);
  assert.match(last(p), /The practice machine was asked for and turned down/);
  assert.deepEqual(requests(b), { [ROW]: "rejected", [WANTS]: "requested", "wants-supplier--service-offer--practice-offer-machine": "requested" });
  b.set("service-offer", "practice-offer", { equipment: [{ what: "Practice machine" }, { what: "Ladder" }] });
  b.model = () => [WORKER, CARRIER, RENTED, part("ladder", "fixed-asset", { other: "a ladder" }, "Ladder")];
  await b.run("practice-offer", AS_IT_IS);
  assert.equal(requests(b)["wants-fixed-asset--service-offer--practice-offer-ladder"], "requested"); assert.equal(requests(b)[ROW], "rejected");
}));

test("another thing in place of refused equipment is a request of its own", () => business({ "service-offer": [EQUIPPED] }, () => [WORKER, CARRIER, MACHINE], async (b) => {
  await b.run("practice-offer", YES);
  b.set("request", ROW, { status: "rejected" });
  b.model = () => [WORKER, CARRIER, { ...MACHINE, other: "a bench" }];
  await b.run("practice-offer", AS_IT_IS);
  assert.deepEqual(requests(b), { [ROW]: "rejected", [WANTS]: "requested", "wants-fixed-asset--service-offer--practice-offer-machine": "requested" });
}));

test("the first equipment an offer names while its plan waits is asked for in that run or said to be asked for at the next, and is asked for once", () => business({ "service-offer": [OFFER] }, ({ inputs }) => [WORKER, CARRIER, ...((inputs["promises"] as string[]).includes("Practice machine") ? [MACHINE] : [])], async (b) => {
  await b.run("practice-offer");
  b.put({ "service-offer": [EQUIPPED] });
  const p = await b.run("practice-offer", YES);
  // A runner that does again what rests on a changed record (EE-583) asks for it in this run already.
  const now = requests(b)[ROW] !== undefined;
  assert.equal(p.trace.outcome, "done"); assert.match(lowered(p), now ? /the practice machine was asked for and is not here yet/ : /the practice machine is equipment the offer names, and is asked for when this runs again/);
  await b.run("practice-offer");
  assert.deepEqual(requests(b), { [ROW]: "requested", [WANTS]: "requested" });
}));

test("equipment added while a plan waits goes into the open request at the next run, and is not asked for beside it", () => business({ "service-offer": [EQUIPPED] }, ({ inputs }) => [WORKER, CARRIER, MACHINE, ...((inputs["promises"] as string[]).includes("Ladder") ? [part("ladder", "fixed-asset", { other: "a ladder" }, "Ladder")] : [])], async (b) => {
  await b.run("practice-offer");
  b.set("service-offer", "practice-offer", { equipment: [{ what: "Practice machine" }, { what: "Ladder" }] });
  await b.run("practice-offer"); await b.run("practice-offer", YES); await b.run("practice-offer");
  assert.deepEqual(requests(b), { [ROW]: "requested", [WANTS]: "requested" });
  assert.match(String(b.get("request", ROW)["about"]), /Practice machine; Ladder$/);
}));

test("when the offer leaves the market a person is asked whether to withdraw the request for its equipment, and only that one", () => business({ "service-offer": [EQUIPPED] }, () => [WORKER, CARRIER, MACHINE], async (b) => {
  await b.run("practice-offer", YES);
  b.set("service-offer", "practice-offer", { status: "retired" });
  const p = await b.run("practice-offer", AS_IT_IS);
  assert.equal(p.asked.length, 1); assert.match(p.asked[0]!, /every piece of equipment Practice offer needs and the register does not hold: Practice machine/);
  assert.deepEqual(requests(b), { [ROW]: "withdrawn", [WANTS]: "requested" }); assert.match(lowered(p), new RegExp(`; ${WANTS} is still open, and only a person can withdraw a request`));
}));

test("a request for equipment a person withdrew by themselves stands for nothing, so the plan's part is asked for", () => business({ "service-offer": [EQUIPPED] }, () => [WORKER, CARRIER, MACHINE], async (b) => {
  await b.run("practice-offer", YES);
  b.set("request", ROW, { status: "withdrawn" });
  await b.run("practice-offer");
  assert.deepEqual(requests(b), { [ROW]: "withdrawn", [WANTS]: "requested", "wants-fixed-asset--service-offer--practice-offer-machine": "requested" });
}));
