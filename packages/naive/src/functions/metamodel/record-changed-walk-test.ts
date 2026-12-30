// The model docs/master/B2-the-element-contract-icom/models/record-changed walked with the real functions: every state
// one element and one record can reach, with `owedOnChange` where the model has `Answer` and `unanswered` where it has the
// phase guard. The walk holds the model's five rules, then each of its five mistakes is put in place of the real
// function and the walk names the rule that breaks. It runs with a version named by a number and by a hash.
//   node --test packages/naive/src/functions/metamodel/record-changed-walk-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { elementId } from "../../core/element-id.ts";
import { owed as owedName } from "../../records/record-type.ts";
import { ON_CHANGE, type Input } from "./element.ts";
import { owedOnChange, unanswered, type Changed, type GateAnswer, type Owed, type RecordChange, type Version } from "./record-changed.ts";

const ME = elementId("3.5.2"), RECORD = "price-list", LAST_VERSION = 3, LAST_PHASE = 2;
const input: Input = { record: owedName(RECORD, "record-type", "a name a test uses"), place: "inside" };
/** One change of a record, named as the code asks: a hash also names the place of its write on the timeline. */
const named = (id: string, version: Version, seq: number): Changed =>
  typeof version === "number" ? { record: RECORD, id, version } : { record: RECORD, id, version, seq };
type Rules = { readonly owed: typeof owedOnChange; readonly open: typeof unanswered };
const REAL: Rules = { owed: owedOnChange, open: unanswered };

type State = {
  readonly says: Input["changed"] | null; readonly v: number; readonly byMe: readonly number[]; readonly read: number | null;
  readonly said: number | null; readonly runs: readonly string[]; readonly ranFor: readonly number[]; readonly out: "none" | "draft" | "approved";
  readonly beside: boolean; readonly raised: readonly { readonly item: Owed; readonly phase: number }[]; readonly answers: readonly GateAnswer[];
  readonly asked: readonly number[]; readonly phase: number; readonly replaced: boolean; readonly ranForMine: boolean;
};

/** The first of the model's rules a state breaks, or null. */
const broken = (s: State): string | null =>
  s.read !== null && s.read < s.v && s.said !== s.v ? "NoSilence"
  : new Set(s.ranFor).size < s.ranFor.length ? "OncePerChange"
  : s.replaced ? "ApprovedIsNeverReplacedByARun"
  : s.ranForMine ? "NeverStartedByItsOwnWrite"
  : s.raised.some((r) => r.phase < s.phase && !s.answers.some((a) => a.version === r.item.version)) ? "RaisedIsAnsweredAtItsGate"
  : null;

/** Walks every reachable state and returns the first broken rule, or null, with how many states it saw. */
const walk = (rules: Rules, name: (n: number) => Version): { readonly broke: string | null; readonly states: number } => {
  const ask = (s: State, says: State["says"] = s.says): readonly Owed[] => {
    const change: RecordChange = { ...named("list-a", name(s.v), s.v), by: s.byMe.includes(s.v) ? { element: ME } : { person: "founder" } };
    return rules.owed(change, [{ element: ME, input: says === null ? input : { ...input, changed: says! }, read: s.read === null ? null : name(s.read), approved: s.out === "approved" }]);
  };
  const next = (s: State): State[] => {
    const to: State[] = [];
    if (s.read === null) to.push({ ...s, read: s.v, out: "draft" });
    if (s.out === "draft") to.push({ ...s, out: "approved" });
    if (s.beside) to.push({ ...s, beside: false });
    // A person or the element writes the next version, and the same step records what the element is owed.
    if (s.v < LAST_VERSION) for (const mine of s.read === null ? [false] : [false, true]) {
      const wrote: State = { ...s, v: s.v + 1, byMe: mine ? [...s.byMe, s.v + 1] : s.byMe };
      const got = ask(wrote);
      to.push({ ...wrote, read: mine && got[0]?._tag === "LeftAlone" ? wrote.v : s.read, said: got[0]?.version === name(wrote.v) ? wrote.v : s.said,
        raised: [...s.raised, ...got.filter((o) => o._tag === "RaiseAtGate").map((item) => ({ item, phase: s.phase }))] });
    }
    // The ask is delivered, any number of times: the input's own, or a person's at the gate for a version the element
    // has not read. The run mechanism asks again as it starts and joins runs of one key.
    const atGate = s.asked.some((n) => s.read !== null && s.read < n);
    if (s.v > 1) for (const o of [...ask(s), ...(atGate ? ask(s, "run-again") : [])]) if (o._tag === "RunAgain" && !s.runs.includes(o.key)) {
      to.push({ ...s, runs: [...s.runs, o.key], ranFor: [...s.ranFor, s.v], read: s.v, ranForMine: s.ranForMine || s.byMe.includes(s.v),
        out: s.out === "approved" ? "approved" : "draft", beside: s.beside || o.approved === "wait-beside", replaced: s.replaced || (s.out === "approved" && o.approved !== "wait-beside") });
    }
    // A person answers one raised item: keep, or run again while the element has not read the version current now
    // (the model's GateKeeps and GateRunsAgain). The business leaves the phase when none is open.
    const items = s.raised.map((r) => r.item);
    for (const i of unanswered(items, s.answers)) {
      to.push({ ...s, answers: [...s.answers, keep(i)] });
      if (s.read !== null && s.read < s.v) to.push({ ...s, answers: [...s.answers, { ...keep(i), answer: "run-again" }], asked: [...new Set([...s.asked, s.v])] });
    }
    if (s.phase < LAST_PHASE && rules.open(items, s.answers).length === 0) to.push({ ...s, phase: s.phase + 1 });
    return to;
  };
  const start = [null, ...ON_CHANGE].map((says): State => ({ says, v: 1, byMe: [], read: null, said: null, runs: [], ranFor: [], out: "none", beside: false, raised: [], answers: [], asked: [], phase: 1, replaced: false, ranForMine: false }));
  const seen = new Set(start.map((s) => JSON.stringify(s)));
  for (let at = start; at.length > 0;) {
    const then: State[] = [];
    for (const s of at.flatMap(next)) {
      const key = JSON.stringify(s);
      if (seen.has(key)) continue;
      seen.add(key);
      const rule = broken(s);
      if (rule !== null) return { broke: rule, states: seen.size };
      then.push(s);
    }
    at = then;
  }
  return { broke: null, states: seen.size };
};

const NAMES = { "a number": (n: number) => n, "a hash": (n: number) => ["", "f0c1", "0a7e", "9b22"][n]! };
const MISTAKES: Readonly<Record<string, { readonly breaks: string; readonly rules: Rules }>> = {
  "RecordChangedSilence.cfg: an input that states nothing gets no answer": { breaks: "NoSilence",
    rules: { ...REAL, owed: (c, rs) => owedOnChange(c, rs.filter((r) => r.input.changed !== undefined)) } },
  "RecordChangedTwice.cfg: every delivery of the ask is a run of its own": { breaks: "OncePerChange",
    rules: { ...REAL, owed: (c, rs) => rs.flatMap((r) => r.read !== c.version || r.input.changed !== "run-again" ? owedOnChange(c, [r])
      : owedOnChange(c, [{ ...r, read: "none" }]).map((o) => o._tag === "RunAgain" ? { ...o, key: `${o.key}:again` } : o)) } },
  "RecordChangedOverwrite.cfg: a run is not told that a person approved the record": { breaks: "ApprovedIsNeverReplacedByARun",
    rules: { ...REAL, owed: (c, rs) => owedOnChange(c, rs.map((r) => ({ ...r, approved: false }))) } },
  "RecordChangedSelfStart.cfg: an element's own write counts as a change to it": { breaks: "NeverStartedByItsOwnWrite",
    rules: { ...REAL, owed: (c, rs) => owedOnChange({ ...c, by: { person: "founder" } }, rs) } },
  "RecordChangedLostAtGate.cfg: the phase is left with a raised item open": { breaks: "RaisedIsAnsweredAtItsGate", rules: { ...REAL, open: () => [] } },
};

for (const [named, name] of Object.entries(NAMES)) {
  test(`every reachable state keeps the model's five rules, with a version named by ${named}`, () => {
    const { broke, states } = walk(REAL, name);
    assert.equal(broke, null);
    assert.ok(states > 200, `the walk saw only ${states} states`);
  });
  for (const [mistake, { breaks, rules }] of Object.entries(MISTAKES)) {
    test(`${mistake} breaks ${breaks}, with a version named by ${named}`, () => assert.equal(walk(rules, name).broke, breaks));
  }
}

test("a record that goes back to the value an element read owes it nothing", () => {
  const [got] = owedOnChange(wrote("list-a", 3, "f0c1"), [{ element: ME, input, read: "f0c1", approved: false }]);
  assert.deepEqual(got, { _tag: "LeftAlone", element: ME, record: RECORD, id: "list-a", version: "f0c1", seq: 3, why: "already-read" });
});

// Beyond the model of one record with rising versions (record-changed/RecordChangedKey.tla): a type holds many
// records, and a version named by a hash can come back. Each write is a change of its own, by the record written and
// its place on the timeline.
const wrote = (id: string, seq: number, version: Version): RecordChange => ({ ...named(id, version, seq), by: { person: "founder" } });
const owedFor = (change: RecordChange, changed: Input["changed"]): Owed => owedOnChange(change, [{ element: ME, input: { ...input, changed }, read: "before", approved: false }])[0]!;
const keyOf = (o: Owed): string => o._tag === "RunAgain" ? o.key : assert.fail(`expected a run, got ${o._tag}`);
const keep = (o: Owed): GateAnswer => ({ ...named(o.id, o.version, o.seq ?? 0), element: o.element, answer: "keep" });

test("two records of one type at the same version are two changes: neither is answered by the other's answer or run", () => {
  for (const version of [2, "f0c1"]) {
    const one = wrote("list-a", 7, version), two = wrote("list-b", 8, version);
    const raised = [owedFor(one, "raise-at-gate"), owedFor(two, "raise-at-gate")];
    assert.deepEqual(unanswered(raised, []), raised, "both are raised");
    assert.deepEqual(unanswered(raised, [keep(raised[0]!)]), [raised[1]], "the answer about list-a leaves list-b open");
    assert.notEqual(keyOf(owedFor(one, "run-again")), keyOf(owedFor(two, "run-again")), "a run for list-a is not the run for list-b");
    assert.equal(keyOf(owedFor(one, "run-again")), keyOf(owedFor(one, "run-again")), "the same change asked twice is still one run");
  }
});

test("a record that goes A, B, A raises all three changes, and the return to A is not answered by the first answer", () => {
  const writes = [wrote("list-a", 7, "aaaa"), wrote("list-a", 8, "bbbb"), wrote("list-a", 9, "aaaa")];
  const answers: GateAnswer[] = [];
  for (const [i, w] of writes.entries()) {
    const item = owedFor(w, "raise-at-gate");
    assert.equal(item._tag, "RaiseAtGate");
    assert.deepEqual(unanswered([item], answers), [item], `change ${i + 1} waits for an answer of its own`);
    answers.push(keep(item));
    assert.deepEqual(unanswered([item], answers), [], `and its own answer settles it`);
  }
  assert.equal(new Set(writes.map((w) => keyOf(owedFor(w, "run-again")))).size, 3, "three changes are three runs");
});
