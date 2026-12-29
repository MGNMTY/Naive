// Tests check-record-references.ts on businesses made in the test. The first part takes its cases from the data model
// and the schemas: for every reference that names the check, a value that points at no record is caught and one that
// points at a record passes, both through the command a person runs. How each target is held is written here again by
// hand, so the check cannot agree with itself.
//   node packages/naive/src/checks/check-record-references-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { parseFieldPath, schemaHasPath, type PathStep } from "../core/field-path.ts";
import { runPromise } from "../core/effect/run.ts";
import { readDataModel, readSchema, schemaNameOf, venturePaths } from "../records/index.ts";
import { REFERENCES_CHECK, whyUnresolved } from "../records/record-references.ts";
import { referencesOf } from "./check-record-references.ts";

const REPO = new URL("../../../..", import.meta.url).pathname;
const results: [string, boolean][] = [];
const test = async (name: string, fn: () => unknown) => { try { await fn(); results.push([name, true]); } catch (e) { results.push([name, false]); console.error(name, e); } };

type Body = Record<string, unknown>;
type Files = Record<string, unknown>;
const isObject = (v: unknown): v is Body => typeof v === "object" && v !== null && !Array.isArray(v);

/** Runs `use` on a flat business folder holding these files, by path. A .jsonl file is written one item a line. */
async function business<T>(files: Files, use: (dir: string) => T | Promise<T>): Promise<T> {
  const dir = mkdtempSync(join(tmpdir(), "record-references-"));
  try {
    const all: Files = { "venture.json": { id: "test-shop" }, ...files };
    for (const [path, body] of Object.entries(all)) {
      mkdirSync(dirname(join(dir, path)), { recursive: true });
      const text = typeof body === "string" ? body : path.endsWith(".jsonl") ? `${(body as readonly unknown[]).map((l) => JSON.stringify(l)).join("\n")}\n` : JSON.stringify(body);
      writeFileSync(join(dir, path), text);
    }
    return await use(dir);
  } finally { rmSync(dir, { recursive: true, force: true }); }
}
const found = (files: Files) => business(files, (dir) => runPromise(referencesOf(dir)));
/** What is caught, as `record field value`. */
const caught = async (files: Files): Promise<string[]> => (await found(files)).dangling.map((d) => `${d.record} ${d.field} ${d.value}`);
const command = (dir: string) => { const r = spawnSync("node", [join(REPO, REFERENCES_CHECK), dir], { encoding: "utf8" }); return { status: r.status, said: r.stdout + r.stderr }; };

const records = readDataModel().records;
const byId = new Map(records.map((r) => [r.id, r]));
const refs = records.flatMap((from) => (from.refs ?? []).map((ref) => ({ from, ref })));
const named = refs.filter((x) => x.ref.checked_by === REFERENCES_CHECK);
const schemaOf = (id: string): unknown => { const s = byId.get(id)?.schema; return s ? readSchema(schemaNameOf(s)) : null; };

// How each target is held, by hand. A type whose path has one * is a file per id. The rest are listed.
const HELD = "held-one";
const IN_ONE_FILE: Readonly<Record<string, readonly [string, Body]>> = {
  people: ["people/people.json", { people: [{ id: "someone-else" }, { id: HELD }] }],
  "support-policy": ["support/policy.json", { reasons: ["other", HELD] }],
  board: ["governance/board.json", { boards: [{ id: "other" }, { id: HELD }] }],
  delegation: ["governance/delegation.json", { grants: [{ id: "other" }, { id: HELD }] }],
  ownership: ["governance/ownership.json", { holders: [{ id: "a-holder" }], grants: [{ holder: "a-holder" }, { id: HELD }] }],
};
const SHIPPED: Readonly<Record<string, string>> = { role: "accountant", naics: "111110", reference: "google-cloud-resource-hierarchy" };
/** A type a business keeps one file of, named by its route. */
const ONLY_ONE: Readonly<Record<string, string>> = { "founder-agreement": "governance/founder-agreement" };
/** The files that hold one record of the type and the value that points at it. */
function holding(type: string): { files: Files; value: string } {
  if (SHIPPED[type]) return { files: {}, value: SHIPPED[type] };
  if (ONLY_ONE[type]) return { files: { [`${ONLY_ONE[type]}.json`]: { founders: [] } }, value: ONLY_ONE[type] };
  if (IN_ONE_FILE[type]) return { files: { [IN_ONE_FILE[type][0]]: IN_ONE_FILE[type][1] }, value: HELD };
  const [pattern] = venturePaths(byId.get(type));
  assert.equal(pattern?.split("*").length, 2, `${type}: this test does not know how its records are held`);
  return { files: { [pattern!.replace("*", HELD)]: { id: HELD } }, value: HELD };
}

/** Whether the schema declares a list at the path, so a value there is written in a list. */
const isList = (schema: unknown, field: string): boolean => schemaHasPath(schema, [...parseFieldPath(field)!, { k: "each" }]);
/** Writes the values at a path: in each list named, one item per value; at a list of strings, all of them. */
function put(at: Body, steps: readonly PathStep[], values: readonly string[], list: boolean): void {
  const [step, next, ...rest] = steps;
  assert.equal(step?.k, "field");
  const name = (step as { name: string }).name;
  if (!next) { at[name] = list ? [...values] : values.at(-1); return; }
  if (next.k === "field") { if (!isObject(at[name])) at[name] = {}; put(at[name] as Body, [next, ...rest], values, list); return; }
  if (!rest.length) { at[name] = [...values]; return; }
  const items = (Array.isArray(at[name]) ? at[name] : []) as Body[];
  at[name] = items;
  values.forEach((v, i) => { items[i] ??= {}; put(items[i], rest, list || steps.some((s, n) => n > 1 && s.k === "each") ? values : [v], list); });
}

/** One business that holds a record of every target, and a record for every type with a reference, each field set by `value`. */
function everyReference(value: (n: number, right: string) => readonly string[]): Files {
  const files: Files = {};
  const merge = (path: string, body: Body) => { files[path] = { ...(files[path] as Body | undefined), ...body }; };
  for (const { ref } of named) for (const [p, b] of Object.entries(holding(ref.to).files)) merge(p, b as Body);
  named.forEach(({ from, ref }, n) => {
    const path = venturePaths(from)[0]!.replaceAll("*", "from-one");
    const body = ((path.endsWith(".jsonl") ? (files[path] as Body[] | undefined)?.[0] : files[path]) ?? {}) as Body;
    put(body, parseFieldPath(ref.field)!, value(n, holding(ref.to).value), isList(schemaOf(from.id), ref.field));
    files[path] = path.endsWith(".jsonl") ? [body] : body;
  });
  return files;
}

await test("most references name the check, and each names a field its schema declares", () => {
  assert.ok(named.length > 290, `${named.length}`);
  for (const { from, ref } of named) assert.ok(schemaHasPath(schemaOf(from.id), ref.field), `${from.id}.${ref.field}`);
});
await test("for every reference that names the check, a value that points at a record passes", () => business(everyReference((_, right) => [right, right]), (dir) => {
  const r = command(dir);
  assert.equal(r.status, 0, r.said);
}));
await test("for every reference that names the check, a value that points at nothing is caught, last in its list and by name", () => business(everyReference((n, right) => [right, `no-such-${n}`]), (dir) => {
  const r = command(dir);
  assert.equal(r.status, 1, r.said);
  const lines = r.said.split("\n");
  named.forEach(({ from, ref }, n) => {
    const line = lines.filter((l) => l.includes(`"no-such-${n}"`));
    assert.ok(line.length > 0 && line.every((l) => l.includes(` ${ref.field} `) && l.includes(` ${ref.to}`)), `${from.id}.${ref.field} -> ${ref.to}: ${line.join(" / ") || "not caught"}`);
  });
  assert.equal(lines.filter((l) => l.startsWith("FAIL")).filter((l) => !l.includes("no-such-")).length, 0, "nothing else is caught");
}));

// The references the check does not resolve, by hand. Each keeps checked_by null and the check says so when a business uses it.
const UNRESOLVED: readonly string[] = [
  "bug.fixed_in", "competitive-landscape.launches[].signal", "competitive-landscape.rounds[].signal", "competitor-signals.funding[].signal",
  "competitor-signals.launches[].signal", "contract.document", "eval-plan.previous", "evidence.suite",
  "experiment.candidate", "idea-profile.idea", "idea-profile.slots.industry.value.code", "kit.extends.package",
  "press-release.publication", "signal-log.id", "signal-type.composes[].type", "signal.retracts",
  "signal.supersedes", "signal.type", "venture.governed_by", "venture.profile",
];
await test("a reference names no check exactly when this check cannot resolve it, and it says why", () => {
  assert.deepEqual(refs.filter((x) => !x.ref.checked_by).map(({ from, ref }) => `${from.id}.${ref.field}`).sort(), [...UNRESOLVED].sort());
  for (const { from, ref } of refs) {
    const why = whyUnresolved(from, ref, byId.get(ref.to), schemaOf(from.id));
    if (!ref.checked_by) assert.ok(why, `${from.id}.${ref.field} can be resolved, so it names the check`);
    if (ref.checked_by === REFERENCES_CHECK) assert.equal(why, null, `${from.id}.${ref.field}`);
  }
});
await test("a reference whose field its schema does not declare cannot be resolved", () => {
  const invoice = byId.get("invoice")!;
  assert.equal(whyUnresolved(invoice, { field: "customer", to: "customer" }, byId.get("customer"), schemaOf("invoice")), null);
  assert.match(whyUnresolved(invoice, { field: "lines.product", to: "product" }, byId.get("product"), schemaOf("invoice")) ?? "", /declares no field lines\.product/);
});

const goal = { "strategy/goals/more-regulars.json": { id: "more-regulars", measures: [{ id: "visits" }] } };
await test("a goal is named by its id, or its id and one of its measures", async () => {
  const metric = (g: string) => ({ ...goal, "capabilities/metrics/visits.json": { id: "visits", goal: g } });
  assert.deepEqual(await caught(metric("more-regulars")), []);
  assert.deepEqual(await caught(metric("more-regulars/visits")), []);
  assert.deepEqual(await caught(metric("more-regulars/spend")), ["capabilities/metrics/visits.json goal more-regulars/spend"]);
});
await test("a record is named by its route as well as its id, and another type's route is caught", async () => {
  const plan = (c: string) => ({ ...goal, "people/skills/baking.json": { id: "baking" }, "people/training-plans/spring.json": { id: "spring", needs: [{ competency: "baking" }, { competency: c }] } });
  assert.deepEqual(await caught(plan("people/skills/baking")), []);
  assert.deepEqual(await caught(plan("strategy/goals/more-regulars")), ["people/training-plans/spring.json needs[].competency strategy/goals/more-regulars"]);
});
await test("a record's own id names it when its file has another name, and the file name does not", async () => {
  const at = "support/recalls/jam.json";
  const files = (d: string) => ({ "decisions/venture.team.decision.json": { id: "founding-team" }, [at]: { id: "jam", decision: d } });
  assert.deepEqual(await caught(files("founding-team")), []);
  assert.deepEqual(await caught(files("venture.team")), [`${at} decision venture.team`]);
});
await test("a decision beside what it decides is found, and a draft or a private copy of a record is not one", async () => {
  const at = "support/recalls/jam.json";
  const with_ = (path: string) => ({ [path]: { id: "stop-the-jam" }, [at]: { id: "jam", decision: "stop-the-jam" } });
  assert.deepEqual(await caught(with_("products/decisions/stop-the-jam.decision.json")), []);
  assert.equal((await caught(with_("_drafts/decisions/stop-the-jam.decision.json"))).length, 1);
  const invoice = (path: string) => ({ [path]: { id: "cafe" }, "finance/invoices/one.json": { id: "one", customer: "cafe" } });
  assert.deepEqual(await caught(invoice("customers/cafe.json")), []);
  assert.equal((await caught(invoice("_drafts/customers/cafe.json"))).length, 1);
  assert.equal((await caught(invoice("codebase/old/customers/cafe.json"))).length, 1, "a file elsewhere in the folder is not a record");
  assert.deepEqual(await caught({ "_drafts/finance/invoices/one.json": { id: "one", customer: "cafe" } }), [], "a draft is not judged");
});
await test("a role is the library's or one the business adds", async () => {
  const skill = { "people/skills/baking.json": { id: "baking", needed_by: [{ role: "night-baker" }] } };
  assert.equal((await caught(skill)).length, 1);
  assert.deepEqual(await caught({ ...skill, "governance/roles/night-baker/role.json": { id: "night-baker" } }), []);
});
await test("a field left out or null points at nothing, and a value that is no string or is empty is caught", async () => {
  const at = "finance/invoices/one.json";
  assert.deepEqual(await caught({ [at]: { id: "one", customer: null } }), []);
  assert.deepEqual(await caught({ [at]: { id: "one", customer: "" } }), [`${at} customer `]);
  assert.deepEqual(await caught({ [at]: { id: "one", customer: { id: "cafe" } } }), [`${at} customer {"id":"cafe"}`]);
});
await test("a record that is not JSON fails the check by name", async () => {
  await business({ "finance/invoices/one.json": "{ not json" }, (dir) => {
    const r = command(dir);
    assert.equal(r.status, 1); assert.match(r.said, /FAIL .*finance\/invoices\/one\.json/);
  });
});
await test("a type kept in another system is said to be unread there, and is neither passed nor failed", async () => {
  const files = { "knowledge/sources.json": { sources: [{ id: "crm", connector: "github" }], records: { customer: "crm" } }, "finance/invoices/one.json": { id: "one", customer: "cafe", supplier: "mill" } };
  const f = await found(files);
  assert.deepEqual(f.dangling.map((d) => d.value), ["mill"]);
  assert.deepEqual(f.elsewhere.map((d) => [d.value, d.source]), [["cafe", "crm"]]);
  await business(files, (dir) => assert.match(command(dir).said, /note .*"cafe".*crm/));
});
await test("a reference nothing resolves is reported with the reason, never passed in silence", () => business({ "product/bugs/late.json": { id: "late", fixed_in: "1.0.0" } }, (dir) => {
  const r = command(dir);
  assert.equal(r.status, 0, r.said); assert.match(r.said, /note .*bug\.fixed_in/);
}));
await test("every business in a folder is checked on its own records, never on a neighbour's", () => business({
  "finance/invoices/one.json": { id: "one", customer: "cafe" }, "portfolio/second/venture.json": { id: "second" }, "portfolio/second/customers/cafe.json": { id: "cafe" },
}, (dir) => { const r = command(dir); assert.equal(r.status, 1); assert.match(r.said, /"cafe"/); }));
await test("a folder with no business in it cannot be checked", () => {
  const dir = mkdtempSync(join(tmpdir(), "no-business-"));
  try { assert.equal(command(dir).status, 2); } finally { rmSync(dir, { recursive: true, force: true }); }
});
await test("Naive's example businesses pass on the list of what they already lacked, and a check by name never reads that list", () => {
  const examples = spawnSync("node", [join(REPO, REFERENCES_CHECK)], { encoding: "utf8" });
  assert.equal(examples.status, 0, examples.stdout + examples.stderr);
  assert.equal(command(join(REPO, "packages/naive/src/records/examples/coaching")).status, 1);
});

for (const [name, ok] of results) console.log(`${ok ? "pass" : "FAIL"}  ${name}`);
if (results.some(([, ok]) => !ok)) process.exit(1);
