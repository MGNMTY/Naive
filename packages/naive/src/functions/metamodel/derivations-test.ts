// The rules that work out the slots nobody writes (EE-483): each rule on a small tree, then every rule over the real one.
//   node packages/naive/src/functions/metamodel/derivations-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../../core/element-id.ts";
import { owed } from "../../records/record-type.ts";
import { derived, hole, isDerived, isHole, isProposed, open, proposed, valueOf, type Element, type Output } from "./element.ts";
import {
  controlsOfItsProcesses, heldLikeItsParent, inputsFromOutside, opensOnWhatItReads, outputsOfItsProcesses, readersOfWhatItWrites,
  readsAndWritesExist, resolvedAll, roleOfItsProcesses, RULED, servesItsParent, startsOfItsProcesses, unmadeParts, type Ruled,
} from "./derivations.ts";
import { pcfElements } from "./pcf-elements.ts";
import { ourDefinition } from "./prose.ts";

const record = (id: string) => owed(id, "record-type", "test");
const writes = (...ids: string[]) => proposed(ids.map((id): Output => ({ record: record(id), type: "stored", place: "inside" })), "test");
const reads = (...ids: string[]) => proposed(ids.map((id) => ({ record: record(id), place: "inside" as const })), "test");
const starts = (id: string) => proposed([{ kind: "event" as const, ref: owed(id, "trigger", "test", id) }], "test");
const held = (id: string, by: string) => proposed([{ ref: owed(id, "control", "test"), source: elementId(by) }], "test");
const by = (id: string) => proposed({ role: owed(id, "role", "test"), place: "inside" as const }, "test");
const at = (id: string, level: Element["level"], parent: string, slots: Partial<Element>): Element => ({ ...open({ id, level, parent: elementId(parent), pcf_id: null }), ...slots });
const RULES_BELOW = { controls: derived(heldLikeItsParent), trigger: derived(opensOnWhatItReads), conditions: derived(readsAndWritesExist), purpose: derived(servesItsParent), arrows: derived(readersOfWhatItWrites) };

// Group 9.1 holds two processes. 9.1.1 makes a budget from a goal; its first activity drafts it and its second one settles it.
const TREE: readonly Element[] = [
  at("9.1", 2, "9.0", { outputs: derived(outputsOfItsProcesses), inputs: derived(inputsFromOutside), controls: derived(controlsOfItsProcesses), mechanism: derived(roleOfItsProcesses), trigger: derived(startsOfItsProcesses), arrows: derived(readersOfWhatItWrites) }),
  at("9.1.1", 3, "9.1", { outputs: writes("budget"), inputs: reads("goal"), controls: held("policy", "9.0"), mechanism: by("finance-agent"), trigger: starts("year-opens"), purpose: derived(servesItsParent), arrows: derived(readersOfWhatItWrites) }),
  at("9.1.1.1", 4, "9.1.1", { outputs: writes("draft"), inputs: reads("goal"), ...RULES_BELOW }),
  at("9.1.1.2", 4, "9.1.1", { outputs: writes("budget"), inputs: reads("draft"), ...RULES_BELOW }),
  at("9.1.1.3", 4, "9.1.1", { outputs: writes("aside"), inputs: reads("goal"), ...RULES_BELOW }),
  at("9.1.2", 3, "9.1", { outputs: writes("variance"), inputs: reads("budget", "ledger"), controls: held("policy", "9.0"), mechanism: by("finance-agent"), trigger: starts("month-ends"), purpose: derived(servesItsParent), arrows: derived(readersOfWhatItWrites) }),
];
const slot = <K extends Ruled>(elements: readonly Element[], id: string, name: K) => {
  const e = resolvedAll(elements).find((x) => x.id === id);
  assert.ok(e, id);
  return e[name];
};
const names = (v: unknown): string[] => ((valueOf(v) ?? []) as readonly { record?: { id: string }, ref?: { id: string } }[]).map((x) => (x.record ?? x.ref)?.id ?? "");

test("a process group's contract is computed from its processes, and what one makes for another is not an input", () => {
  assert.deepEqual(names(slot(TREE, "9.1", "outputs")), ["budget", "variance"]);
  assert.deepEqual(names(slot(TREE, "9.1", "inputs")), ["goal", "ledger"]);
  assert.deepEqual(names(slot(TREE, "9.1", "controls")), ["policy"]);
  assert.deepEqual(names(slot(TREE, "9.1", "trigger")), ["year-opens", "month-ends"]);
  assert.equal((valueOf(slot(TREE, "9.1", "mechanism")) as { role: { id: string } }).role.id, "finance-agent");
});

test("a changed process changes its group, which holds no copy", () => {
  const changed = TREE.map((e) => e.id === "9.1.2" ? { ...e, outputs: writes("forecast") } : e);
  assert.deepEqual(names(slot(changed, "9.1", "outputs")), ["budget", "forecast"]);
});

test("a group with no process is a hole that says so", () => {
  const v = slot(TREE.filter((e) => e.level === 2), "9.1", "outputs");
  assert.ok(isHole(v));
  assert.match(v.reason, /no process/);
});

test("an activity is held to what holds its process, which hands it down", () => {
  assert.deepEqual(valueOf(slot(TREE, "9.1.1.1", "controls")), [{ ref: owed("policy", "control", "test"), source: "9.1.1" }]);
});

test("an activity opens on what an earlier sibling writes and it reads, else with its process", () => {
  assert.deepEqual(names(slot(TREE, "9.1.1.1", "trigger")), ["year-opens"]);
  assert.deepEqual(names(slot(TREE, "9.1.1.2", "trigger")), ["draft"]);
  // A later sibling's output opens nothing: the first activity would wait on the second.
  const back = TREE.map((e) => e.id === "9.1.1.1" ? { ...e, inputs: reads("budget") } : e);
  assert.deepEqual(names(slot(back, "9.1.1.1", "trigger")), ["year-opens"]);
});

test("work may start once what it reads exists and is done once what it writes exists", () => {
  assert.deepEqual(valueOf(slot(TREE, "9.1.1.2", "conditions")), ["to start: draft exists", "to finish: budget exists"]);
});

test("the purpose is the one parent output an element serves, directly or through a sibling, and one that serves none says so", () => {
  assert.equal(valueOf(slot(TREE, "9.1.1.2", "purpose")), "the budget of 9.1.1");
  assert.equal(valueOf(slot(TREE, "9.1.1.1", "purpose")), "the budget of 9.1.1");
  const none = slot(TREE, "9.1.1.3", "purpose");
  assert.ok(isHole(none));
  assert.match(none.reason, /reaches an output of 9\.1\.1/);
});

test("the arrows are the siblings that read what it writes", () => {
  assert.deepEqual(valueOf(slot(TREE, "9.1.1", "arrows")), [{ to: "9.1.2", kind: "input" }]);
  assert.deepEqual(valueOf(slot(TREE, "9.1.2", "arrows")), []);
});

test("an open slot stays open through every rule that reads it, and a rule on the wrong slot gives no value", () => {
  const openOutputs = TREE.map((e) => e.id === "9.1.1.2" ? { ...e, outputs: hole("nobody knows") } : e);
  const c = slot(openOutputs, "9.1.1.2", "conditions");
  assert.ok(isHole(c));
  assert.equal(c.reason, "nobody knows");
  const wrong = TREE.map((e) => e.id === "9.1.1" ? { ...e, purpose: derived(outputsOfItsProcesses) } : e);
  assert.ok(isHole(slot(wrong, "9.1.1", "purpose")));
});

const REAL = resolvedAll(pcfElements);

test("over the real tree every rule gives a suggestion or a hole with a reason, and no rule is left unread", () => {
  const ruled = pcfElements.flatMap((e, i) => RULED.filter((s) => isDerived(e[s])).map((s) => ({ at: `${e.id} ${s}`, now: REAL[i]?.[s] })));
  assert.ok(ruled.length > 5000, `${ruled.length} slots are worked out by a rule`);
  assert.deepEqual(ruled.filter(({ now }) => !(isProposed(now) || (isHole(now) && now.reason.length > 0))).map((x) => x.at), []);
  assert.deepEqual(ruled.flatMap(({ at: where, now }) => isHole(now) && /^no rule|needs its own answer/.test(now.reason) ? [`${where}: ${now.reason}`] : []), []);
});

test("every process group but the pinned 1.1 states a contract worked out from its processes, and no copy of it", () => {
  const groups = pcfElements.filter((e) => e.level === 2 && e.id !== "1.1");
  for (const s of ["outputs", "inputs", "controls", "mechanism", "trigger"] as const) assert.deepEqual(groups.filter((e) => !isDerived(e[s])).map((e) => e.id), [], s);
  assert.deepEqual(REAL.filter((e) => e.level === 2 && e.id !== "1.1" && isHole(e.outputs)).map((e) => e.id), []);
});

test("a computation another function makes names no element, and code finds the process that computes it", () => {
  assert.deepEqual(unmadeParts(pcfElements), []);
  const cut = pcfElements.filter((e) => !e.id.startsWith("13."));
  assert.ok(unmadeParts(cut).length > 0, "with Capabilities gone, a part that waits on it is named");
});

test("every element but the business prints a definition from its slots", () => {
  assert.deepEqual(REAL.filter((e) => e.level > 0 && ourDefinition(e) === undefined).map((e) => e.id), []);
});

test("one owed name says one thing everywhere it is owed", () => {
  const said = new Map<string, Set<string>>();
  const walk = (v: unknown): void => {
    if (typeof v !== "object" || v === null) return;
    const o = v as { owed?: unknown, id?: unknown, words?: unknown };
    if (typeof o.owed === "string" && typeof o.id === "string") {
      if (typeof o.words === "string") { const k = `${o.owed}:${o.id}`; said.set(k, (said.get(k) ?? new Set()).add(o.words)); }
      return;
    }
    for (const x of Object.values(v)) walk(x);
  };
  pcfElements.forEach(walk);
  assert.ok(said.size > 0);
  assert.deepEqual([...said].filter(([, w]) => w.size > 1).map(([k, w]) => `${k}: ${[...w].join(" | ")}`), []);
});
