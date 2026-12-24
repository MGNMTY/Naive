// Tests check-owed-names.ts (EE-483): owed names are found in the values the modules export, counted by kind and
// function, and refused only when the thing they stand for has a module, when one name is owed as two kinds, or when
// the committed report is stale. The last cases read the shipped elements and programs.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { E5, E5_1, E5_3_4 } from "../functions/service-delivery/handles.ts";
import { hole, open, objectOf, proposed, type Element } from "../functions/metamodel/element.ts";
import { Governance } from "../functions/metamodel/head-nouns.ts";
import { computation } from "../records/computation.ts";
import { owed } from "../records/record-type.ts";
import { Goal } from "../records/types/goal.record.ts";
import { contradictions, countsOf, findOwed, REPORT, staleProblems, thingsOf, type Real, type Report, type Root } from "./check-owed-names.ts";

const root = new URL("../../../..", import.meta.url).pathname;
const nothing: Real = { records: new Set(), computations: new Map() };
const el = (slots: Partial<Element>, id = "5.1.1"): Element => ({ ...open({ id, level: 3, parent: E5_1, pcf_id: 20027 }), ...slots });
const of = (value: Element, fn = "service-delivery"): Root => ({ id: value.id, fn, value });
const uses = (...roots: Root[]) => findOwed(roots).uses;

const Plan = owed("staffing-plan", "record-type", "no record type exists");
const Lead = owed("delivery-lead", "role", "no role module exists");
const Margin = owed("engagement-margin", "record-type", "a derived record type with no module");
const MarginBy = owed("engagement-margin", "computation", "a computation with no module");
const computedMargin = proposed([{ record: Margin, type: "computed" as const, place: "inside" as const, by: MarginBy }], "a test");
const goalCount = computation({ id: "goal-count", states: "how many goals there are", from: { goal: Goal }, compute: () => 1 });

test("an owed name is found in every slot, declared or proposed, with the place it is used", () => {
  const e = el({
    outputs: [{ record: Plan, type: "stored", place: "inside" }],
    inputs: proposed([{ record: Goal, place: "inside" }, { record: owed("skills-map", "record-type", "none"), place: "inside" }], "a test"),
    controls: [{ ref: owed("staffing-policy", "control", "none"), source: E5 }],
    mechanism: proposed({ role: Lead, place: "inside" }, "a test"),
    trigger: [{ kind: "event", ref: owed("offer-signed", "trigger", "none", "an offer is signed") }],
    object: objectOf(Governance, { of: owed("crew", "record-type", "none"), words: "the crew" }, {
      decisions: proposed([{ decision: owed("scope-change", "decision", "none") }], "a test"), rights: { record: Goal }, rules: hole("none"),
      watching: { computed: owed("crew-load", "computation", "none"), from: E5_3_4 }, remedy: { request: owed("remedy", "request", "none"), raised_by: E5_3_4 }, amendment: { none: "a test" },
    }),
  });
  const found = Object.fromEntries(uses(of(e)).map((u) => [u.id, [u.kind, u.at]]));
  assert.deepEqual(found, {
    "staffing-plan": ["record-type", "5.1.1 outputs.0.record"],
    "skills-map": ["record-type", "5.1.1 inputs.1.record"],
    "staffing-policy": ["control", "5.1.1 controls.0.ref"],
    "delivery-lead": ["role", "5.1.1 mechanism.role"],
    "offer-signed": ["trigger", "5.1.1 trigger.0.ref"],
    crew: ["record-type", "5.1.1 object.subject.of"],
    "scope-change": ["decision", "5.1.1 object.parts.decisions.0.decision"],
    "crew-load": ["computation", "5.1.1 object.parts.watching.computed"],
    remedy: ["request", "5.1.1 object.parts.remedy.request"],
  });
  assert.equal(uses(of(e)).find((u) => u.id === "offer-signed")?.words, "an offer is signed");
});

test("a program's owed name is found, and the element it performs is read once, not again through the program", () => {
  const e = el({ outputs: [{ record: Plan, type: "stored", place: "inside" }] });
  const program: Root = { id: "program 5.1.1", fn: "service-delivery", value: { id: "5.1.1", element: e, inputs: [{ type: owed("rota", "record-type", "none") }] } };
  assert.deepEqual(uses(of(e), program).map((u) => u.at), ["5.1.1 outputs.0.record", "program 5.1.1 inputs.0.type"]);
});

test("one name used in three places is one thing, counted once in each function that owes it", () => {
  const out = { record: Plan, type: "stored" as const, place: "inside" as const };
  const found = uses(of(el({ outputs: [out], inputs: [{ record: Plan, place: "inside" }], mechanism: { role: Lead, place: "inside" } })), of(el({ outputs: [out] }, "9.2.1"), "finance"));
  assert.deepEqual(thingsOf(found).map((t) => [t.kind, t.id, t.functions, t.at.length]), [["record-type", "staffing-plan", ["service-delivery", "finance"], 3], ["role", "delivery-lead", ["service-delivery"], 1]]);
  assert.deepEqual(countsOf(found), { "service-delivery": { "record-type": 1, role: 1 }, finance: { "record-type": 1 } });
});

test("an owed name whose thing has no module, however many there are, is no problem", () => {
  assert.deepEqual(contradictions(uses(of(el({ outputs: [{ record: Plan, type: "stored", place: "inside" }], mechanism: { role: Lead, place: "inside" } }))), nothing), []);
});

test("an owed record type or control whose record type has a module fails, naming the place and the module to import", () => {
  const real: Real = { ...nothing, records: new Set(["staffing-plan", "staffing-policy"]) };
  const found = uses(of(el({ outputs: [{ record: Plan, type: "stored", place: "inside" }], controls: [{ ref: owed("staffing-policy", "control", "none"), source: E5 }] })));
  const problems = contradictions(found, real);
  assert.equal(problems.length, 2);
  assert.match(problems.join("\n"), /staffing-plan is owed as a record-type at 5\.1\.1 outputs\.0\.record.*records\/types\/staffing-plan\.record\.ts.*import/);
  assert.match(problems.join("\n"), /staffing-policy is owed as a control/);
});

test("a kind with no module to import is never contradicted by a record type of the same name", () => {
  const real: Real = { ...nothing, records: new Set(["delivery-lead", "scope-change", "one-pager", "remedy"]) };
  const found = uses(of(el({ mechanism: { role: Lead, place: "inside" }, outputs: [{ record: owed("one-pager", "document-kind", "none"), type: "compiled", place: "inside" }] })));
  assert.equal(found.length, 2);
  assert.deepEqual(contradictions(found, real), []);
});

test("an owed computation fails once any element imports the real one, directly or as another computation's source", () => {
  const owes = of(el({ object: objectOf(Governance, { of: E5, words: "service delivery" }, { decisions: hole("a"), rights: hole("a"), rules: hole("a"), remedy: hole("a"), amendment: hole("a"), watching: { computed: owed("goal-count", "computation", "none"), from: E5_3_4 } }) }));
  const over = computation({ id: "goal-load", states: "goals per person", from: { goals: goalCount }, compute: () => 1 });
  for (const by of [goalCount, over]) {
    const found = findOwed([owes, of(el({ outputs: [{ record: Margin, type: "computed", place: "inside", by }] }, "9.2.1"), "finance")]);
    const problems = contradictions(found.uses, { records: new Set(), computations: found.computations });
    assert.equal(problems.length, 1, problems.join("\n"));
    assert.match(problems[0] ?? "", /goal-count is owed as a computation at 5\.1\.1 object\.parts\.watching\.computed.*9\.2\.1/);
  }
});

test("one name owed as two kinds fails, naming both and where", () => {
  const found = uses(of(el({ mechanism: { role: Lead, place: "inside" } })), of(el({ inputs: [{ record: owed("delivery-lead", "record-type", "none"), place: "inside" }] }, "9.2.1"), "finance"));
  const problems = contradictions(found, nothing);
  assert.equal(problems.length, 1);
  assert.match(problems[0] ?? "", /delivery-lead is owed as two kinds.*role at 5\.1\.1 mechanism\.role.*record-type at 9\.2\.1 inputs\.0\.record|delivery-lead is owed as two kinds.*record-type at 9\.2\.1 inputs\.0\.record.*role at 5\.1\.1 mechanism\.role/);
});

test("a derived record type and the computation behind it may share a name, but only where one computed output names both", () => {
  const output = of(el({ outputs: computedMargin }));
  const watched = of(el({ inputs: [{ record: MarginBy, place: "inside" }] }, "5.4.2"));
  assert.deepEqual(contradictions(uses(output), nothing), []);
  assert.deepEqual(contradictions(uses(output, watched), nothing), []);
  assert.equal(contradictions(uses(watched, of(el({ inputs: [{ record: Margin, place: "inside" }] }, "5.4.3"))), nothing).length, 1);
  const third = of(el({ mechanism: { role: owed("engagement-margin", "role", "none"), place: "inside" } }, "5.4.3"));
  assert.equal(contradictions(uses(output, third), nothing).length, 1);
});

test("the report is stale when any count differs, up or down, or a function is missing or extra", () => {
  const report: Report = { says: "a test", counts: { finance: { role: 2 }, it: { decision: 1 } } };
  assert.deepEqual(staleProblems(report, { finance: { role: 2 }, it: { decision: 1 } }), []);
  assert.match(staleProblems(report, { finance: { role: 3 }, it: { decision: 1 } }).join("\n"), /finance: role is 2 in .*owed-names\.json and 3 in the code/);
  assert.match(staleProblems(report, { finance: { role: 1 }, it: { decision: 1 } }).join("\n"), /finance: role is 2 .* 1 in the code/);
  assert.match(staleProblems(report, { finance: { role: 2 } }).join("\n"), /it: decision is 1 .* 0 in the code/);
  assert.match(staleProblems(report, { finance: { role: 2 }, it: { decision: 1 }, assets: { control: 4 } }).join("\n"), /assets: control is 0 .* 4 in the code/);
});

const run = (...args: string[]) => spawnSync("node", ["packages/naive/src/checks/check-owed-names.ts", ...args], { cwd: root, encoding: "utf8" });

test("the shipped elements and programs pass: no owed name contradicts the code and the committed report is today's", () => {
  const r = run();
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /^pass {2}\d+ owed names/m);
  assert.match(r.stdout, /^[a-z-]+ \(\d+ names?, \d+ places?\)$/m);
  assert.match(r.stdout, /^ {2}[a-z-]+ \(\d+\): [a-z0-9-]+/m);
  assert.equal(run("--report").stdout, readFileSync(root + REPORT, "utf8"));
});

test("--json gives the totals, the counts and every place, and they agree", () => {
  type Json = { names: number, places: number, by_kind: Record<string, { names: number, places: number }>, by_function: Record<string, Record<string, number>>, owed: { id: string, kind: string, functions: string[], at: string[] }[], problems: string[] };
  const j = JSON.parse(run("--json").stdout) as Json;
  assert.deepEqual(j.problems, []);
  assert.equal(j.names, j.owed.length);
  assert.equal(j.places, j.owed.reduce((n, o) => n + o.at.length, 0));
  assert.equal(Object.values(j.by_kind).reduce((n, k) => n + k.names, 0), j.names);
  assert.deepEqual(j.by_function, (JSON.parse(readFileSync(root + REPORT, "utf8")) as Report).counts);
  assert.ok(j.owed.length > 0 && j.owed.every((o) => o.at.length > 0 && o.functions.length > 0));
});

test("every module that owes a name is one whose values the check reads: an element module, what elements share or a function's level 1 contract", () => {
  const src = `${root}packages/naive/src/`;
  const files = (readdirSync(src, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts") && !f.endsWith("-test.ts") && !f.endsWith(".d.ts"));
  const owing = files.filter((f) => /^import \{[^}]*\bowed\b[^}]*\} from "[^"]*record-type\.ts";$/m.test(readFileSync(src + f, "utf8")));
  assert.ok(owing.length > 0, `${owing.length} modules owe a name`);
  assert.deepEqual(owing.filter((f) => !/^functions\/(?:[a-z-]+\/(?:(?:\d[^/]*\/)*(?:element|from-parent)|level-1-contract)|shared\/owed)\.ts$/.test(f)), []);
});

test("the report is no shrink-only list: the preflight does not register it, and the data model says it is not a record", () => {
  assert.doesNotMatch(readFileSync(`${root}packages/daedalus/scripts/preflight-baselines.ts`, "utf8"), /owed-names\.json/);
  const model = JSON.parse(readFileSync(`${root}packages/naive/src/records/data-model.json`, "utf8")) as { ignore: { path: string }[] };
  assert.ok(model.ignore.some((f) => f.path === REPORT));
});
