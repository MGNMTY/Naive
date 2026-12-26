// What each silent activity should write (silent-activities.ts), as acceptance tests of its program.
//   node packages/naive/src/functions/external-relationships/silent-activities-test.ts
//
// The first part holds the specification to the register, the data model and the schemas, and it passes. The second part
// calls each specified activity's own task on a business in a temporary folder, and fails until its program is written.
// The third runs the same cases against a small program written here, one that does it right and three that do not, so
// it is known that a right program passes and a wrong one is caught.
//
// Real: the program runner, the call for one record, the schemas, the files. Stood in for: the door, which here writes
// what it is given and checks nothing, and the model, which is not asked, because every write here is settled by code.
// Every record below is a test value.

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { Effect, ManagedRuntime } from "effect";
import { layerMemory } from "effect/workflow/WorkflowEngine";
import { definesPath, type Register } from "../../checks/check-document-contents.ts";
import { readJson } from "../../core/effect/fs.ts";
import { ModelFake } from "../../core/effect/model.ts";
import { useRouter, type RouterArgs } from "../../core/effect/router-port.ts";
import { runSync } from "../../core/effect/run.ts";
import { create } from "../../engine/program/acts.ts";
import { call, creatorsOf } from "../../engine/program/call.ts";
import { activity, every, has, process as processOf, task, type Facts, type Program, type Rec } from "../../engine/program/program.ts";
import { programLayer } from "../../engine/program/run.ts";
import { addDays } from "../../platform/clock.ts";
import { readDataModel } from "../../records/index.ts";
import { validateValue } from "../../records/validate.ts";
import { DecisionRecord } from "../../records/types/decision-record.record.ts";
import { Partner } from "../../records/types/partner.record.ts";
import { Request } from "../../records/types/request.record.ts";
import { elements } from "./elements.ts";
import { programs } from "./programs.ts";
import { ASKED_OF_OURSELVES, LEFT, SPECIFIED, type Specified } from "./silent-activities.ts";

const TODAY = "2027-03-01";
process.env["NAIVE_NOW"] = `${TODAY}T09:00:00Z`;

type Json = Readonly<Record<string, unknown>>;
type Files = Readonly<Record<string, Json>>;
/** One case: the business that makes the activity write, the ids it must write, and businesses that must make it write nothing. */
type Case = {
  readonly given: Files;
  readonly makes: Readonly<Record<string, readonly string[]>>;
  /** Words each record must carry, so an empty form does not pass. */
  readonly says: Readonly<Record<string, readonly string[]>>;
  readonly not: Readonly<Record<string, Files>>;
  /** A business that makes only some of the records, and which those are. */
  readonly only?: Readonly<Record<string, { readonly files: Files; readonly makes: readonly string[] }>>;
  /** The required input to take away, and the type that must then be asked for; null when nothing opens without it. */
  readonly without: Readonly<Record<string, string | null>>;
};

const soon = addDays(TODAY, 30), far = addDays(TODAY, 400), past = addDays(TODAY, -30);

const people = { venture: "test", mode: "team", people: [{ id: "person-a", name: "Test Person A", role: "founder" }, { id: "person-b", name: "Test Person B", role: "founder" }] };
const duty = { id: "duty-1", title: "Test duty", kind: "report", authority: "Test Authority", basis: "Test rule 1", recurrence: "annual", due_date: soon, prep_days: 10, owner: "person-a", status: "upcoming" };
const bareGroup = { id: "group-1", party: "test-group", kind: "trade-group", status: "proposed" };
const group = { ...bareGroup, purpose: "Test purpose", fee: { value: 500, currency: "USD" } };
const joined = { id: "join-group-1", question: "Join the test group?", status: "decided", answer: "join", options: ["join", "do not join"] };
const values = { values: [{ name: "Test value", meaning: "Test meaning", behaviours: ["Says when a test fails"] }] };
const ethics = { id: "ethics-1", status: "approved", title: "Test ethics policy", topic: "ethics", purpose: "Test", scope: "Everyone", owner: "person-a", rules: [{ id: "r1", text: "Test rule" }], effective_from: past, review_date: far };
const grant = { id: "grant-1", from: "founder", to: "test-role", classes: ["test-class"], scope: "venture", may_redelegate: false, may_merge: false, expires: past };
const register = (g: Json): Json => ({ register: "delegation", root: "founder", grants: [g] });
const risk = { id: "risk-1", title: "Test risk", cause: "Test cause", consequence: "Test consequence", category: "regulatory", owner: "person-a", likelihood: { low: 0.1, high: 0.2 }, impact: { low: 1, high: 2, currency: "USD", source: "finance/budget/test" }, treatment: "reduce", status: "open", review_date: soon };
const mark = { id: "mark-1", title: "Test mark", right_type: "trademark", status: "active", renewal_due: soon };
const licence = { id: "licence-1", title: "Test licence", counterparty: "test-party", contract_type: "licence", status: "issued", ends: soon };
const option = { id: "option-1", title: "Test option", counterparty: "test-party", contract_type: "option", status: "issued", option: { exercise_by: soon } };
const matter = { id: "matter-1", name: "Test dispute", matter_type: "dispute", status: "open", exposure: { value: 9000, currency: "USD" } };

const at = {
  people: "people/people.json", duty: "legal/obligations/duty-1.json", group: "relationships/partners/group-1.json",
  joined: "decisions/join-group-1.decision.json", values: "strategy/values.json", ethics: "legal/policies/ethics-1.json",
  delegation: "governance/delegation.json", risk: "legal/risks/risk-1.json", mark: "relationships/ip/mark-1.json",
  licence: "relationships/contracts/licence-1.json", option: "relationships/contracts/option-1.json", matter: "relationships/matters/matter-1.json",
};
/** The record type each file above holds, to hold the test values to the schemas. */
const typeOf: Readonly<Record<string, string>> = {
  [at.people]: "people", [at.duty]: "obligation", [at.group]: "partner", [at.joined]: "decision-record", [at.values]: "values", [at.ethics]: "policy",
  [at.delegation]: "delegation", [at.risk]: "risk", [at.mark]: "ip-asset", [at.licence]: "contract", [at.option]: "contract", [at.matter]: "legal-matter",
};

const CASES: Readonly<Record<string, Case>> = {
  "12.2.1.2": {
    given: { [at.people]: people, [at.duty]: duty }, makes: { "decision-record": ["who-leads-duty-1"] },
    says: { "who-leads-duty-1": ["Test Authority", "person-a", "person-b", "legal/obligations/duty-1"] },
    not: { "a duty that does not apply": { [at.people]: people, [at.duty]: { ...duty, status: "not-applicable" } } },
    without: { [at.people]: "people", [at.duty]: null },
  },
  "12.2.3.1": {
    given: { [at.group]: group }, makes: { "decision-record": ["join-group-1"] },
    says: { "join-group-1": ["test-group", "Test purpose", "500", "relationships/partners/group-1"] },
    not: { "a group with no purpose": { [at.group]: { ...bareGroup, fee: group.fee } }, "a group already joined": { [at.group]: { ...group, status: "active" } }, "a reseller": { [at.group]: { ...group, kind: "reseller" } } },
    without: { [at.group]: null },
  },
  "12.2.3.3": {
    given: { [at.group]: group, [at.joined]: joined }, makes: { request: ["contract-join-group-1", "payment-join-group-1"] },
    says: { "contract-join-group-1": ["test-group", "decisions/join-group-1"], "payment-join-group-1": ["500", "USD", "decisions/join-group-1", "relationships/partners/group-1"] },
    not: { "a decision still open": { [at.group]: group, [at.joined]: { ...joined, status: "open", answer: null } }, "a no": { [at.group]: group, [at.joined]: { ...joined, answer: "do not join" } } },
    only: { "a group whose fee nobody has stated": { files: { [at.group]: { ...bareGroup, purpose: group.purpose }, [at.joined]: joined }, makes: ["contract-join-group-1"] } },
    without: { [at.group]: "partner", [at.joined]: null },
  },
  "12.4.1": {
    given: { [at.values]: values }, makes: { request: ["policy-ethics"] }, says: { "policy-ethics": ["Says when a test fails", "strategy/values"] },
    not: { "values with no behaviours": { [at.values]: { values: [{ name: "Test value", meaning: "Test meaning" }] } }, "a policy in force": { [at.values]: values, [at.ethics]: ethics } },
    without: { [at.values]: "values" },
  },
  "12.4.2": {
    given: { [at.delegation]: register(grant) }, makes: { request: ["delegation-grant-1"] }, says: { "delegation-grant-1": ["test-role", past, "governance/delegation"] },
    not: { "a grant still running": { [at.delegation]: register({ ...grant, expires: far }) }, "a grant with no last day": { [at.delegation]: register({ ...grant, expires: null }) } },
    without: { [at.delegation]: "delegation" },
  },
  "12.4.3": {
    given: { [at.risk]: risk }, makes: { request: ["control-risk-1"] }, says: { "control-risk-1": ["Test cause", "legal/risks/risk-1"] },
    not: { "a closed risk": { [at.risk]: { ...risk, status: "closed" } }, "an accepted risk": { [at.risk]: { ...risk, treatment: "accept" } }, "a risk of another kind": { [at.risk]: { ...risk, category: "strategic" } } },
    without: { [at.risk]: null },
  },
  "12.4.4.1": {
    given: { [at.duty]: { ...duty, status: "missed", due_date: past } }, makes: { request: ["corrective-action-duty-1"] },
    says: { "corrective-action-duty-1": ["Test duty", "Test Authority", past, "legal/obligations/duty-1"] },
    not: { "a duty that was met": { [at.duty]: { ...duty, status: "met" } }, "a duty past its day that nobody has called missed": { [at.duty]: { ...duty, due_date: past } } },
    without: { [at.duty]: null },
  },
  "12.4.6.1": {
    given: { [at.mark]: mark }, makes: { request: ["ip-asset-mark-1"] }, says: { "ip-asset-mark-1": ["Test mark", soon, "relationships/ip/mark-1"] },
    not: { "a renewal far off": { [at.mark]: { ...mark, renewal_due: far } }, "a right given up": { [at.mark]: { ...mark, status: "retired" } } },
    without: { [at.mark]: null },
  },
  "12.4.6.2": {
    given: { [at.mark]: mark }, makes: { request: ["policy-use-of-mark-1"] }, says: { "policy-use-of-mark-1": ["Test mark", "relationships/ip/mark-1"] },
    not: { "a right whose limits are stated": { [at.mark]: { ...mark, restrictions: [{ limit: "Test limit" }] } }, "a right given up": { [at.mark]: { ...mark, status: "retired" } } },
    without: { [at.mark]: null },
  },
  "12.4.6.3": {
    given: { [at.licence]: licence }, makes: { request: ["contract-after-licence-1"] }, says: { "contract-after-licence-1": ["Test licence", soon, "relationships/contracts/licence-1"] },
    not: { "a licence that runs on": { [at.licence]: { ...licence, ends: far } }, "a lease": { [at.licence]: { ...licence, contract_type: "lease" } }, "a licence already void": { [at.licence]: { ...licence, status: "void" } } },
    without: { [at.licence]: null },
  },
  "12.4.6.4": {
    given: { [at.option]: option }, makes: { request: ["contract-from-option-1"] }, says: { "contract-from-option-1": ["Test option", soon, "relationships/contracts/option-1"] },
    not: { "an option taken up": { [at.option]: { ...option, option: { exercise_by: soon, exercised_on: past } } }, "an option that has lapsed": { [at.option]: { ...option, option: { exercise_by: past } } } },
    without: { [at.option]: null },
  },
  "12.4.7": {
    given: { [at.matter]: matter }, makes: { "decision-record": ["resolve-matter-1"] },
    says: { "resolve-matter-1": ["Test dispute", "settle", "defend", "do nothing", "9000", "relationships/matters/matter-1"] },
    not: { "a matter with no cost stated": { [at.matter]: { id: "matter-1", name: "Test dispute", matter_type: "dispute", status: "open" } }, "a matter that has ended": { [at.matter]: { ...matter, status: "closed" } }, "a matter that is no dispute": { [at.matter]: { ...matter, matter_type: "transaction" } } },
    without: { [at.matter]: null },
  },
};

const model = readDataModel();
const typeNamed = new Map(model.records.map((r) => [r.id, r]));
const wrongIn = (type: string, value: unknown): readonly string[] => {
  const got = validateValue(`${type}.schema.json`, value);
  return got.status === 0 ? [] : [(got.stdout || got.stderr).trim()];
};

/** Runs one activity's creating tasks of one type on a business in a temporary folder, one call for each id, and returns what was written. */
const runCase = async (all: readonly Program[], act: string, type: "request" | "decision-record", files: Files, ids: readonly string[]) => {
  const record = type === "request" ? Request : DecisionRecord;
  const mine = creatorsOf(all, record).filter((c) => c.task.startsWith(`${act}.`));
  if (!mine.length) return { built: false as const };
  const dir = mkdtempSync(join(tmpdir(), "naive-silent-"));
  const put = (rel: string, v: unknown): void => { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), JSON.stringify(v)); };
  for (const [rel, v] of Object.entries({ "venture.json": { id: "test", name: "Test" }, ...files })) put(rel, v);
  const writes: { readonly id: string; readonly value: Json }[] = [];
  const seen = (a: RouterArgs): void => {
    const id = a.route.split("/").at(-1) ?? "";
    writes.push({ id, value: a.input as Json });
    put(a.route.startsWith("decisions/") ? `${a.route}.decision.json` : `${a.route}.json`, a.input);
  };
  useRouter((a) => Effect.sync(() => { seen(a); return { ok: true }; }));
  const answers: string[] = [];
  try {
    for (const c of mine) {
      const rt = ManagedRuntime.make(programLayer(c.program, dir, { model: ModelFake(() => "no model is asked") }, layerMemory));
      try {
        for (const id of ids) {
          const got = await rt.runPromise(Effect.result(call(all, dir, { record, about: id, by: act, task: c.task })));
          answers.push(got._tag === "Success" ? "made" : got.failure._tag);
        }
      } finally { await rt.dispose(); }
    }
  } finally { rmSync(dir, { recursive: true, force: true }); }
  return { built: true as const, writes, answers };
};

/** What is wrong with how a set of programs does one specified activity. Empty when it does what the specification says. */
const problems = async (all: readonly Program[], s: Specified): Promise<string[]> => {
  const c = CASES[s.activity]!, out: string[] = [];
  for (const type of ["request", "decision-record"] as const) {
    const ids = c.makes[type];
    if (!ids) continue;
    const got = await runCase(all, s.activity, type, c.given, ids);
    if (!got.built) { out.push(`no task of ${s.activity} creates a ${type}`); continue; }
    for (const id of ids) {
      const w = got.writes.filter((x) => x.id === id);
      if (w.length !== 1) { out.push(`${id} was written ${w.length} times, not once`); continue; }
      const { value } = w[0]!, text = JSON.stringify(value), spec = s.writes.find((x) => x.record.id === type && (x.wants === undefined || id.startsWith(`${x.wants}-`)))!;
      out.push(...wrongIn(type, value).map((p) => `${id}: ${p}`));
      out.push(...Object.keys(spec.fields).filter((f) => value[f] === undefined || value[f] === "").map((f) => `${id} leaves ${f} out`));
      out.push(...c.says[id]!.filter((t) => !text.includes(t)).map((t) => `${id} does not say ${JSON.stringify(t)}`));
      if (type === "request" && (value["wants"] !== spec.wants || value["from"] !== s.activity || value["status"] !== "requested")) out.push(`${id} asks for ${String(value["wants"])} from ${String(value["from"])} as ${String(value["status"])}`);
      if (type === "decision-record" && (value["status"] !== "open" || value["answer"])) out.push(`${id} is not left open for a person`);
    }
    for (const [name, files] of Object.entries(c.not)) {
      const none = await runCase(all, s.activity, type, files, ids);
      const made = none.built ? none.writes.filter((w) => ids.includes(w.id)) : [];
      out.push(...made.map((w) => `${name} still makes ${w.id}`));
    }
    for (const [name, some] of Object.entries(c.only ?? {})) {
      const got = await runCase(all, s.activity, type, some.files, ids);
      const made = got.built ? [...new Set(got.writes.map((w) => w.id).filter((id) => ids.includes(id)))].toSorted() : [];
      if (got.built && made.join() !== some.makes.toSorted().join()) out.push(`${name} makes ${made.join(" and ") || "nothing"}, not ${some.makes.join(" and ")}`);
    }
    for (const [file, wants] of Object.entries(c.without)) {
      const less = await runCase(all, s.activity, type, Object.fromEntries(Object.entries(c.given).filter(([f]) => f !== file)), ids);
      if (!less.built) continue;
      out.push(...less.writes.filter((w) => ids.includes(w.id)).map((w) => `without ${file} it still makes ${w.id}`));
      if (wants !== null && !less.writes.some((w) => w.value["wants"] === wants)) out.push(`without ${file} nobody is asked for ${wants}`);
    }
  }
  return out;
};

let failed = 0;
const expect = (name: string, wrong: readonly string[]): void => {
  console.log(`${wrong.length ? "FAIL" : "pass"}  ${name}${wrong.length ? `: ${wrong.join("; ")}` : ""}`);
  if (wrong.length) failed++;
};

// ---- The specification, held to the register, the data model and the schemas.
const register12 = runSync(readJson(new URL("./document-contents.json", import.meta.url).pathname)) as Register;
const silent = register12.rows.filter((r) => !r.writes.length).map((r) => r.activity);
const named = [...SPECIFIED.map((s) => s.activity), ...LEFT.map((l) => l.activity)];
expect(`each of the ${silent.length} activities that write nothing is specified or left with a reason, once`, [
  ...silent.filter((a) => named.filter((n) => n === a).length !== 1).map((a) => `${a} is named ${named.filter((n) => n === a).length} times`),
  ...named.filter((a) => !silent.includes(a)).map((a) => `${a} already writes a record`),
]);
expect("every type and field the specification names exists, and every request says what it asks for", SPECIFIED.flatMap((s) => [
  ...s.writes.flatMap((w) => [
    ...Object.keys(w.fields).filter((f) => !definesPath(w.record.id, f)).map((f) => `${s.activity} fills ${w.record.id}.${f}`),
    ...(w.record.id === "request" && !typeNamed.has(w.wants ?? "") ? [`${s.activity} asks for ${w.wants}`] : []),
  ]),
  ...s.inputs.flatMap((i) => i.reads.filter((f) => !definesPath(i.record.id, f)).map((f) => `${s.activity} reads ${i.record.id}.${f}`)),
]));
expect("every specified activity has a case, and every test value fits its schema", [
  ...SPECIFIED.filter((s) => !CASES[s.activity]).map((s) => `${s.activity} has no case`),
  ...Object.entries(CASES).flatMap(([a, c]) => [c.given, ...Object.values(c.not), ...Object.values(c.only ?? {}).map((o) => o.files)].flatMap((files) => Object.entries(files).flatMap(([f, v]) => wrongIn(typeOf[f] ?? "", v).map((p) => `${a} ${f}: ${p}`)))),
]);
/** The record types an element names as inputs or controls today; an owed decision is kept as a decision-record. */
const namedBy = (id: string): ReadonlySet<string> => {
  const e = elements.find((x) => x.id === id)!;
  const inputs = "value" in e.inputs && Array.isArray(e.inputs.value) ? e.inputs.value as readonly { readonly record: { readonly id: string, readonly owed?: string } }[] : [];
  const controls = "value" in e.controls && Array.isArray(e.controls.value) ? e.controls.value as readonly { readonly ref: { readonly id: string } }[] : [];
  return new Set([...inputs.map((i) => i.record.owed === "decision" ? "decision-record" : i.record.id), ...controls.map((c) => c.ref.id)]);
};
expect("an input the element does not name today is said to be one, and no other is", SPECIFIED.flatMap((s) => {
  const has = namedBy(s.activity), said = Object.keys(s.notOnTheElement ?? {}), extra = s.inputs.map((i) => i.record.id).filter((i) => !has.has(i));
  return [...extra.filter((i) => !said.includes(i)).map((i) => `${s.activity} reads ${i}, which its element does not name`), ...said.filter((i) => !extra.includes(i)).map((i) => `${s.activity} says ${i} is not named, and it is`)];
}));
const ourselves = [...new Set(SPECIFIED.flatMap((s) => s.writes.flatMap((w) => w.wants !== undefined && typeNamed.get(w.wants)?.function === "external-relationships" ? [w.wants] : [])))].toSorted();
expect("the types a request would ask this function itself for are the ones listed", JSON.stringify(ourselves) === JSON.stringify(ASKED_OF_OURSELVES) ? [] : [`today they are ${ourselves.join(", ")}`]);

// ---- The cases themselves, on a program that does it right and three that do not.
const spec = SPECIFIED.find((s) => s.activity === "12.2.3.3")!;
const sample = (rule: (_d: Rec, _p: Rec) => boolean, wants: readonly string[], guard = has("decisions", "relationships/partners")): Program => processOf({ id: "12.2.3", level: 3 }, { maxTries: 1, activities: { "12.2.3.3": activity({
  title: "Test", entry: guard, exit: every("operations/requests", "exists", () => null),
  tasks: { "12.2.3.3.N1": task.code.compute({ title: "Ask", act: create(Request), reads: [DecisionRecord, Partner], compute: (f: Facts) => (f.records.get("decisions") ?? []).flatMap((d) => (f.records.get("relationships/partners") ?? []).filter((p) => rule(d, p)).flatMap((p) => wants.flatMap((w) => {
    const fee = p.value["fee"] as { readonly value: number; readonly currency: string } | undefined, id = `${w}-${d.id}`;
    if (w === "payment" && !fee) return [];
    return [{ id, value: { id, wants: w, about: `For ${String(p.value["party"])}, ${fee ? `${fee.value} ${fee.currency}` : "no fee stated"}`, from: "12.2.3.3", basis: [`decisions/${d.id}`, `relationships/partners/${p.id}`], status: "requested" } }];
  }))) }) },
}) } });
const yes = (d: Rec): boolean => d.value["status"] === "decided" && d.value["answer"] === "join";
expect("a program that does what the specification says passes", await problems([sample(yes, ["contract", "payment"])], spec));
const caught = async (name: string, p: Program, words: RegExp): Promise<void> => {
  const found = await problems([p], spec);
  expect(name, found.some((x) => words.test(x)) ? [] : [`it found ${found.join("; ") || "nothing"}`]);
};
await caught("a program that asks before a person has decided is caught", sample(() => true, ["contract", "payment"]), /a decision still open still makes/);
await caught("a program that asks for one of the two records is caught", sample(yes, ["contract"]), /payment-join-group-1 was written 0 times/);
await caught("a function with no program for it is caught", processOf({ id: "12.2.3", level: 3 }, { activities: {} }), /no task of 12\.2\.3\.3 creates a request/);

// ---- Each specified activity's own program. These fail until it is written.
for (const s of SPECIFIED) expect(`${s.activity} writes ${s.writes.map((w) => w.wants ? `a request for ${w.wants}` : `an open ${w.record.id}`).join(" and ")}`, await problems(programs, s));

process.exit(failed ? 1 : 0);
