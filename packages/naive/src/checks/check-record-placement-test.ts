// The record placement check's rules, each broken on a copy of a small tree (T8, the theorems view).
import { test } from "node:test";
import assert from "node:assert/strict";
import { hole, open, proposed, type Element } from "../functions/metamodel/element.ts";
import { elementId } from "../core/element-id.ts";
import { Invoice } from "../records/types/invoice.record.ts";
import { isPrefix, lcp2, lifted, owner, pathOf, verdictOf, type Path } from "../records/record-placement.ts";
import { placementProblems, placements, shrink, writersOf, type Baseline, type Source } from "./check-record-placement.ts";
import { casesOf, FIXED, render } from "./record-placement-cases.ts";

const ids = ["1.0", "1.1", "1.1.1", "1.1.1.1", "1.1.2", "1.2", "1.2.1", "9.0", "9.7", "9.7.4", "9.7.4.5"];
const parent = (id: string): string | null => (id.endsWith(".0") && id.split(".").length === 2 ? null : id.split(".").length === 2 ? `${id.split(".")[0]}.0` : id.split(".").slice(0, -1).join("."));
const el = (id: string): Element => open({ id, level: (id.endsWith(".0") ? 1 : id.split(".").length) as Element["level"], parent: elementId(parent(id) ?? "0"), pcf_id: null });
const base: Source = {
  elements: ids.map((id) => ({ id, parent: parent(id) })),
  functions: [{ id: "strategy", category: "1.0" }, { id: "finance", category: "9.0" }],
  workflows: [{ function: "strategy", steps: [{ activity: "1.1.1.1", writes: ["strategy/competitors/[id]"] }, { writes: ["strategy/notes/[id]"] }, { activity: "1.1.2", writes: ["requests/[id]"] }] }],
  routes: { "strategy/competitors/[id]": ["competitor"], "strategy/notes/[id]": ["note"], "requests/[id]": ["request"] },
  contracts: ids.map(el),
  declared: [
    { id: "competitor", function: "strategy", level: "venture", data: "master" },
    { id: "note", function: "strategy", level: "venture" },
    { id: "request", function: null, level: "venture" },
    { id: "invoice", function: "finance", level: "venture" },
    { id: "register", function: null, level: "venture", data: "derived" },
    { id: "pcf", function: null, level: "method" },
  ],
};
const baseline: Baseline = { says: "", no_writer: ["invoice"], unproved: ["request"] };
const v = (...rest: string[]): Path => ["venture", ...rest];
const row = (s: Source, type: string) => placements(s).find((r) => r.type === type);

test("a path is read from the tree, root first, and an element off the tree is the venture and itself", () => {
  const parentOf = new Map(base.elements.map((e) => [e.id, e.parent]));
  assert.deepEqual(pathOf("9.7.4.5", parentOf), v("9.0", "9.7", "9.7.4", "9.7.4.5"));
  assert.deepEqual(pathOf("9.0", parentOf), v("9.0"));
  assert.deepEqual(pathOf("x", parentOf), v("x"));
});

test("a step under an activity of our own, in a process with no APQC activity, writes for that process", () => {
  const ours: Source = { ...base, workflows: [{ function: "strategy", steps: [{ activity: "1.1.2.N1", writes: ["strategy/competitors/[id]"] }] }] };
  assert.deepEqual(row(ours, "competitor")?.writers, ["1.1.2"]);
  assert.deepEqual(row(ours, "competitor")?.computed, v("1.0", "1.1"));
});

test("the owner is the lowest common ancestor of the writers, raised to the process group, and nothing written has no owner", () => {
  assert.equal(owner([]), null);
  assert.equal(lifted([]), null);
  assert.deepEqual(owner([v("9.0", "9.7", "9.7.4", "9.7.4.5")]), v("9.0", "9.7", "9.7.4", "9.7.4.5"));
  assert.deepEqual(lifted([v("9.0", "9.7", "9.7.4", "9.7.4.5")]), v("9.0", "9.7"));
  assert.deepEqual(lifted([v("9.0", "9.7", "9.7.4"), v("9.0", "9.2")]), v("9.0"));
  assert.deepEqual(lifted([v("9.0", "9.7"), v("1.0", "1.1")]), v());
  assert.deepEqual(lcp2(v("1.0", "1.1"), v("1.0", "1.10")), v("1.0"));
});

test("adding writers only moves the owner up: every owner of more writers is an ancestor of the owner of fewer", () => {
  const paths = FIXED.flatMap((c) => c.writers);
  for (let i = 0; i < paths.length; i += 1) for (let j = 0; j < paths.length; j += 1) for (let k = 0; k < paths.length; k += 7) {
    const few = [paths[i] as Path, paths[j] as Path], more = [...few, paths[k] as Path];
    assert.ok(isPrefix(owner(more) as Path, owner(few) as Path), `${JSON.stringify(more)}`);
    assert.ok(isPrefix(lifted(more) as Path, lifted(few) as Path));
    for (const w of more) assert.ok(isPrefix(lifted(more) as Path, w));
    assert.ok((lifted(more) as Path).length <= 3);
  }
});

test("a verdict: no writer, proved, unproved above the known writers, contradicted anywhere else", () => {
  assert.equal(verdictOf(v("9.0"), null), "no-writer");
  assert.equal(verdictOf(v("9.0"), v("9.0", "9.7")), "proved");
  assert.equal(verdictOf(v("9.0"), v("9.0")), "proved");
  assert.equal(verdictOf(v(), v()), "proved");
  assert.equal(verdictOf(v(), v("9.0", "9.7")), "unproved");
  assert.equal(verdictOf(v("9.0"), v("7.0", "7.5")), "contradicted");
  assert.equal(verdictOf(v("9.0"), v()), "contradicted");
});

test("writers come from a step's writes on its activity, or its function when it names none, and from settled stored outputs at level 3 and below", () => {
  const w = writersOf(base);
  assert.deepEqual(w.get("competitor"), ["1.1.1.1"]);
  assert.deepEqual(w.get("note"), ["1.0"]);
  assert.equal(w.get("invoice"), undefined);
  const out = (id: string, type: "stored" | "computed"): Element => ({ ...el(id), outputs: [{ record: Invoice, type, place: "inside" }] });
  const settledOut = (contracts: Element[]) => writersOf({ ...base, contracts }).get("invoice");
  assert.deepEqual(settledOut([out("9.7.4", "stored")]), ["9.7.4"]);
  assert.equal(settledOut([out("9.7.4", "computed")]), undefined, "a computed output is not a write");
  assert.equal(settledOut([out("9.7", "stored")]), undefined, "a process group's outputs are computed from its processes");
  assert.equal(settledOut([{ ...el("9.7.4"), outputs: hole("not derived yet") }]), undefined);
  assert.equal(settledOut([{ ...el("9.7.4"), outputs: proposed([{ record: Invoice, type: "stored", place: "inside" }], "a model") }]), undefined, "a proposal is not settled");
});

test("an activity a process numbers itself writes for that process", () => {
  const own: Source = { ...base, workflows: [{ function: "strategy", steps: [{ activity: "1.1.2.N3", writes: ["strategy/competitors/[id]"] }] }] };
  assert.deepEqual([...writersOf(own)].flatMap(([, w]) => w).filter((w) => w.startsWith("1.1.2")), ["1.1.2"]);
});

test("the tree as declared passes: a function's type proved, the venture's type unproved and listed, an unwritten type listed", () => {
  assert.equal(row(base, "competitor")?.verdict, "proved");
  assert.deepEqual(row(base, "competitor")?.computed, v("1.0", "1.1"));
  assert.equal(row(base, "request")?.verdict, "unproved");
  assert.equal(row(base, "invoice")?.verdict, "no-writer");
  assert.equal(row(base, "register"), undefined, "a derived type is not placed by its writers");
  assert.equal(row(base, "pcf"), undefined, "a type outside the box is not placed");
  assert.deepEqual(placementProblems(placements(base), baseline), []);
});

test("a declared owner the writers contradict fails, and no list can hold it", () => {
  const wrong: Source = { ...base, declared: base.declared.map((d) => (d.id === "competitor" ? { ...d, function: "finance" } : d)) };
  assert.match(placementProblems(placements(wrong), baseline).join("\n"), /competitor: declared at venture > 9\.0, but 1\.1\.1\.1 write it, which places it at venture > 1\.0 > 1\.1/);
  assert.match(placementProblems(placements(wrong), { ...baseline, unproved: ["request", "competitor"], no_writer: ["invoice", "competitor"] }).join("\n"), /competitor: declared at/);
  const two: Source = { ...base, workflows: [...base.workflows, { function: "finance", steps: [{ activity: "9.7.4.5", writes: ["strategy/competitors/[id]"] }] }] };
  assert.match(placementProblems(placements(two), baseline).join("\n"), /competitor: declared at venture > 1\.0, but 1\.1\.1\.1, 9\.7\.4\.5 write it, which places it at venture/);
});

test("a type with no writer, or a declaration above its writers, fails unless listed, and the lists only shrink", () => {
  assert.match(placementProblems(placements(base), { ...baseline, no_writer: [] }).join("\n"), /invoice: no element is declared to write it/);
  assert.match(placementProblems(placements(base), { ...baseline, unproved: [] }).join("\n"), /request: declared at venture, above venture > 1\.0 > 1\.1/);
  assert.match(placementProblems(placements(base), { ...baseline, no_writer: ["invoice", "competitor"] }).join("\n"), /competitor: listed under no_writer .* but it is now proved; remove it/);
  assert.match(placementProblems(placements(base), { ...baseline, no_writer: ["invoice", "gone"] }).join("\n"), /gone: listed under no_writer .* not a placed record type/);
  const grown = shrink(placements(base), { says: "", no_writer: ["competitor", "invoice", "gone"], unproved: ["note", "request"] });
  assert.deepEqual([grown.no_writer, grown.unproved], [["invoice"], ["request"]]);
  assert.deepEqual(shrink(placements(base), { says: "", no_writer: [], unproved: [] }).no_writer, [], "shrinking never adds an entry");
});

test("a second writer in another function moves the venture's type from unproved to proved", () => {
  const two: Source = { ...base, workflows: [...base.workflows, { function: "finance", steps: [{ activity: "9.7.4", writes: ["requests/[id]"] }] }] };
  assert.equal(row(two, "request")?.verdict, "proved");
  assert.deepEqual(row(two, "request")?.computed, v());
});

test("the Lean cases hold the fixed edge cases and one case per written record type, each with the TypeScript's answer", () => {
  const cases = casesOf(base);
  assert.equal(cases.length, FIXED.length + 3);
  const lean = render(cases);
  assert.match(lean, /^import Naive\.Placement$/m);
  assert.match(lean, /example : owner \(\[\] : List \(List String\)\) = none := by decide/);
  assert.match(lean, /-- record type competitor, written by 1\.1\.1\.1\nexample : owner \(\[\["venture", "1\.0", "1\.1", "1\.1\.1", "1\.1\.1\.1"\]\] : List \(List String\)\) = some \["venture", "1\.0", "1\.1", "1\.1\.1", "1\.1\.1\.1"\] := by decide\nexample : lifted .* = some \["venture", "1\.0", "1\.1"\] := by decide/);
  assert.doesNotMatch(lean, /sorry|admit|axiom/);
  assert.equal(lean, render(casesOf(base)), "the same input gives the same file");
});
