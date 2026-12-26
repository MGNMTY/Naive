// Takes one thing at a time out of a whole design and holds the check to naming it (./check-design-grid.ts, EE-556).
//   node packages/daedalus/src/checks/check-design-grid-test.ts
import { strict as assert } from "node:assert";
import { test } from "node:test";
import { DateTime } from "effect";
import { ASPECTS, cellName, cellsOwed, Question, type Design, type Receipt, type Requirement } from "../standard/shape.ts";
import { filesAsked, gridFindings, isDone, printed, provedBy, type GridReport, type Rule } from "./check-design-grid.ts";

const FILES: ReadonlyMap<string, string> = new Map([
  ["store/tables.sql", "create table contact (id text, said_no_at timestamptz);\ncreate function keep() returns void language sql as $$ select 1 $$;"],
  ["port/mail.ts", "export const send = () => 'sent';\n"],
  ["store/keep-test.ts", "test(\"a contact is kept\", () => {});\ntest(`two at once keep one`, () => {});\n"],
  ["store/one-test.ts", "test('the mail leaves once', () => {});\n"],
  ["package.json", "{\"scripts\":{\"prove\":\"node x\"}}"],
]);
const PLACES = ["records", "outside-tools", "records -> outside-tools"] as const;
const PART = { "records": "contact", "outside-tools": "send", "records -> outside-tools": "keep" } as const;

/** A whole design over two layers and their connection: a requirement for `works`, a reason for the rest. */
const whole: Design = {
  id: "keep-and-send",
  groundwork: { done: [["node", "store/one-test.ts"]], touches: [{ place: "records" }, { place: "outside-tools" }, { place: "records -> outside-tools", passes: ["one mail, as a row"] }], decidedBefore: [], usedAs: [] },
  aspectTests: { purpose: { missing: "-" }, function: { missing: "-" }, authority: { missing: "-" }, behavior: { missing: "-" }, structure: { missing: "-" }, derivation: { missing: "-" }, effects: { missing: "-" }, observation: { missing: "-" } },
  plumbing: {
    contact: { layer: "records", kind: "table", file: "store/tables.sql", name: "contact" },
    keep: { layer: "records", kind: "function", file: "store/tables.sql", name: "keep" },
    send: { layer: "outside-tools", kind: "function", file: "port/mail.ts", name: "send" },
  },
  outside: [{ service: "gmail", needs: "two test accounts", from: "Torian" }],
  requirements: PLACES.flatMap((place) => ASPECTS.map((aspect) => ({ id: `${place}/${aspect}`, place, aspect, question: "works" as const, says: `The ${aspect} of ${place} holds.`, plumbing: [PART[place]], proof: place === "records" ? { run: ["node", "store/one-test.ts"] } : { run: ["node", "store/one-test.ts"], standsInFor: "gmail" } } satisfies Requirement))),
  notApplicable: PLACES.flatMap((place) => ASPECTS.map((aspect) => ({ place, aspect, questions: ["each-error", "edges", "two-at-once", "dies-halfway"] as const, because: `Nothing else is asked of the ${aspect} of ${place}.` }))),
};
const found = (d: Design, files = FILES, receipts?: ReadonlyMap<string, Receipt | string>) => gridFindings(d, files, receipts);
/** The one finding a change makes, which must be of this rule and name this. */
const names = (d: Design, rule: Rule, what: string, files = FILES) => {
  const f = found(d, files);
  assert.ok(f.some((x) => x.rule === rule && x.message.includes(what)), `no ${rule} finding names ${what}: ${JSON.stringify(f)}`);
};
const first = whole.requirements[0]!;
const change = (over: Partial<Requirement>): Design => ({ ...whole, requirements: [{ ...first, ...over }, ...whole.requirements.slice(1)] });
const proven = (...run: [string, ...string[]]) => found(change({ proof: { run } }));

test("a whole design has nothing to answer for", () => assert.deepEqual(found(whole), []));

test("whichever one cell is taken out, that cell and no other is named blank", () => {
  for (const cell of cellsOwed(whole)) {
    const same = (x: { place: string; aspect: string }) => x.place === cell.place && x.aspect === cell.aspect;
    const without: Design = {
      ...whole,
      requirements: whole.requirements.filter((r) => !(same(r) && r.question === cell.question)),
      notApplicable: whole.notApplicable.map((n) => {
        const questions = n.questions.filter((q) => !(same(n) && q === cell.question));
        return { ...n, questions: questions as [Question, ...Question[]] };
      }),
    };
    assert.deepEqual(found(without).filter((f) => f.rule === "blank").map((f) => f.message), [cellName(cell)]);
  }
});

test("a whole aspect or layer taken out is named cell by cell", () => {
  const noAuthority = { ...whole, requirements: whole.requirements.filter((r) => r.aspect !== "authority"), notApplicable: whole.notApplicable.filter((n) => n.aspect !== "authority") };
  assert.equal(found(noAuthority).filter((f) => f.rule === "blank" && f.message.includes("/ authority /")).length, 15);
  const noRecords = { ...whole, requirements: whole.requirements.filter((r) => r.place !== "records"), notApplicable: whole.notApplicable.filter((n) => n.place !== "records") };
  assert.equal(found(noRecords).filter((f) => f.rule === "blank" && f.message.startsWith("records /")).length, 40);
});

test("a cell answered both ways, and one id for two requirements, are refused", () => {
  names({ ...whole, notApplicable: [...whole.notApplicable, { place: "records", aspect: "purpose", questions: ["works"], because: "Said again." }] }, "twice", "records / purpose / works");
  names({ ...whole, notApplicable: [...whole.notApplicable, { place: "records", aspect: "purpose", questions: ["edges"], because: "Said again." }] }, "twice", "records / purpose / edges");
  names(change({ id: whole.requirements[1]!.id }), "twice", whole.requirements[1]!.id);
});

test("one sentence cannot fill two cells, whatever its case, spaces or last full stop", () => {
  const [n, m, ...rest] = whole.notApplicable;
  names({ ...whole, notApplicable: [n!, { ...m!, because: `  ${n!.because.toUpperCase().replace(/\.$/, "")}` }, ...rest] }, "filler", n!.because);
  names(change({ says: whole.requirements[1]!.says }), "filler", whole.requirements[1]!.says);
});

test("a place where nothing applies was not touched", () => {
  const empty: Design = { ...whole, requirements: whole.requirements.filter((r) => r.place !== "outside-tools"), notApplicable: whole.notApplicable.map((n) => (n.place === "outside-tools" ? { ...n, questions: Question.literals as unknown as [Question, ...Question[]] } : n)) };
  names(empty, "filler", "outside-tools");
});

test("a place `touches` leaves out is named, wherever the design uses it", () => {
  const touching = (keep: (place: string) => boolean): Design => ({ ...whole, groundwork: { ...whole.groundwork, touches: whole.groundwork.touches.filter((t) => keep(t.place)) as unknown as Design["groundwork"]["touches"] } });
  names(touching((p) => p !== "records"), "untouched", "records/purpose");
  names(touching((p) => p !== "outside-tools"), "untouched", "records -> outside-tools");
  names(touching((p) => p !== "outside-tools"), "untouched", "send");
  names(touching((p) => !p.includes("->")), "untouched", "records -> outside-tools/purpose");
});

test("plumbing taken out of the design, out of the code or out of use is named", () => {
  const { keep: _, ...two } = whole.plumbing;
  names({ ...whole, plumbing: two }, "plumbing", "keep");
  names(whole, "plumbing", "contact", new Map([...FILES, ["store/tables.sql", "-- create table contact (id text);\ncreate function keep() returns void language sql as $$ select 1 $$;"]]));
  names(whole, "plumbing", "port/mail.ts", new Map([...FILES].filter(([f]) => f !== "port/mail.ts")));
  names({ ...whole, plumbing: { ...whole.plumbing, spare: { layer: "records", kind: "column", file: "store/tables.sql", name: "contact.said_no_at" } } }, "plumbing", "spare");
});

test("a requirement about one place that lives only in another is refused", () => names(change({ plumbing: ["send"] }), "plumbing", first.id));

test("a proof that is not there is named: its program, file, script or test", () => {
  for (const run of [["trust-me"], ["node"], ["node", "store/gone-test.ts"], ["npm", "run", "gone"], ["node", "--test-name-pattern=a contact is lost", "store/keep-test.ts"], ["node", "--test-name-pattern=(", "store/keep-test.ts"]] as [string, ...string[]][]) {
    assert.deepEqual(proven(...run).map((f) => f.rule), ["proof"], run.join(" "));
  }
});

test("a proof that is there passes, and so does one that waits or is missing and says so", () => {
  assert.deepEqual(proven("node", "--test-name-pattern=a contact is kept", "store/keep-test.ts"), []);
  assert.deepEqual(proven("node", "--test", "--test-name-pattern", "two at once", "store/keep-test.ts"), []);
  assert.deepEqual(proven("npm", "run", "prove"), []);
  assert.deepEqual(found(change({ proof: { missing: "The table is not written yet." } })), []);
  assert.equal(found(change({ proof: { run: ["node", "gone.ts"], waitsFor: "gmail" } })).length, 1);
});

test("a file with several tests proves no one requirement until the command names the test", () => {
  assert.deepEqual(proven("node", "store/keep-test.ts").map((f) => f.rule), ["proof"]);
});

test("a test file that picks its own cases is asked for words one of its cases holds", () => {
  const files = new Map([...FILES, ["store/cases-test.ts", 'const cases = [["a key stops working when it runs out", 1]]; for (const c of cases) console.log(c);']]);
  const asked = (words: string) => found(change({ proof: { run: ["node", "store/cases-test.ts", words] } }), files).map((f) => f.rule);
  assert.deepEqual([asked("a key stops working"), asked("a key never stops")], [[], ["proof"]]);
});

test("on a place somebody else runs, a proof that does not say what it ran against is refused", () => {
  const plainRun = (place: string): Design => ({ ...whole, requirements: whole.requirements.map((r) => (r.id === `${place}/effects` ? { ...r, proof: { run: ["node", "store/one-test.ts"] } } : r)) });
  names(plainRun("outside-tools"), "proof", "outside-tools/effects");
  names(plainRun("records -> outside-tools"), "proof", "records -> outside-tools/effects");
  assert.deepEqual(found(plainRun("records")), []);
});

const REAL = { run: ["node", "store/real-test.ts"], reaches: "gmail", receipt: "store/sent.json" } as const;
const RECEIPT: Receipt = { service: "gmail", run: REAL.run, at: DateTime.makeUnsafe("2026-12-25T22:00:00Z"), ids: ["18f3a2b4c5d6e7f8"] };
const claims = (code: string, receipt: Receipt | string | null) => found(change({ proof: REAL }), new Map([...FILES, ["store/real-test.ts", code], ["store/mail-for-tests.ts", "export const mail = 1;"]]), new Map(receipt === null ? [] : [["store/sent.json", receipt]]));
const TRUE = 'import { send } from "../port/mail.ts";\ntest("a mail leaves", () => { send(); });';

test("a real run holds only with the receipt of that same run, from that same service", () => {
  assert.deepEqual(claims(TRUE, RECEIPT), []);
  assert.deepEqual([null, "it is not JSON", { ...RECEIPT, service: "neon" as const }, { ...RECEIPT, run: ["node", "another.ts"] as const }].map((r) => claims(TRUE, r).map((f) => f.rule)), [["proof"], ["proof"], ["proof"], ["proof"]]);
});

test("a proof that says it reaches the real service and loads a stand-in is refused, whatever its receipt says", () => {
  const f = claims('import { mail } from "./mail-for-tests.ts";\ntest("a mail leaves", () => { mail; });', RECEIPT);
  assert.deepEqual(f.map((x) => x.rule), ["proof"]);
  assert.ok(f[0]!.message.includes("store/mail-for-tests.ts"));
});

test("a service a proof names has a line that says what it needs and who gives it", () => names({ ...whole, outside: [] }, "proof", "gmail"));

test("an aspect's own test is held to the same: it is there, and an outside effect says what it ran against", () => {
  const effects = (proof: Design["aspectTests"]["effects"]): Design => ({ ...whole, aspectTests: { ...whole.aspectTests, effects: proof } });
  names(effects({ run: ["node", "store/gone-test.ts"], standsInFor: "gmail" }), "proof", "store/gone-test.ts");
  names(effects({ run: ["node", "store/one-test.ts"] }), "proof", "the test of effects");
  assert.deepEqual(found(effects({ run: ["node", "store/one-test.ts"], standsInFor: "gmail" })), []);
});

test("the report puts what is not proven for real first, with what is missing and from whom, and the design is not done", () => {
  const run = ["node", "store/one-test.ts"] as const;
  const [a, b, c, d, e] = whole.requirements;
  const proofs = provedBy([{ ...a!, proof: { run } }, { ...b!, proof: { run, standsInFor: "gmail" } }, { ...c!, proof: REAL }, { ...d!, proof: { run, waitsFor: "gmail" } }, { ...e!, proof: { missing: "Nobody wrote it." } }], whole.outside);
  assert.deepEqual(proofs, { here: [a!.id], real: [c!.id], notReal: [{ ...whole.outside[0]!, standIn: [b!.id], waiting: [d!.id] }], missing: [{ id: e!.id, why: "Nobody wrote it." }] });
  const report: GridReport = { file: "x.design.ts", refused: null, cells: 1, requirements: 5, proofs, findings: [] };
  const lines = printed(report);
  assert.match(lines[0]!, /^NOT DONE x\.design\.ts/);
  assert.match(lines[1]!, /not proven for real: 2 of 5/);
  assert.match(lines.join("\n"), /gmail needs two test accounts, from Torian/);
  assert.ok(lines.some((l) => l.includes(b!.id)) && lines.some((l) => l.includes(d!.id)) && lines.some((l) => l.includes("Nobody wrote it.")));
  assert.equal(isDone(report), false);
  assert.equal(isDone({ ...report, proofs: provedBy([{ ...a!, proof: { run } }, { ...c!, proof: REAL }], whole.outside) }), true);
  assert.equal(isDone({ ...report, proofs: { ...proofs, notReal: [], missing: [] }, findings: [{ rule: "blank", message: "-" }] }), false);
});

test("the files a design asks for are those its plumbing and proofs name", () => {
  assert.deepEqual([...filesAsked(whole)].sort(), ["package.json", "port/mail.ts", "store/one-test.ts", "store/tables.sql"]);
});
