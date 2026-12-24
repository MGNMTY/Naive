/** The kind contract (EE-497): a kind gives each of the eight aspects a value, or the model it is in does not start. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import * as Workflow from "effect/workflow/Workflow";
import ts from "typescript";
import { act, aspectsOf, edgeWord, edgeWordsOf, guard, KindRegistry, localModel, look, none, program, sign, type AnyKind, type GuardCtx, type KindId, type NodeKind, type Product } from "./index.ts";

declare module "./index.ts" { interface WordTypes { readonly till: { readonly cause: never; readonly edge: "till:feeds" | "till:cites"; readonly system: never } } }
const ada = generateKeyPairSync("ed25519"), signer = { actor: "ada", as: "act" } as const;
export const Transfer = program("Transfer");
type State = "absent" | "open" | "paid";
export type Moves = { open: object; pay: object };
export type Invoice = NodeKind<State, object, Moves>;
const parse = (raw: unknown) => ({ ok: true, value: raw as object }) as const;
export const invoice: Invoice = {
  id: "invoice" as KindId, source: "events",
  states: { absent: { stage: "absent" }, open: { stage: "open" }, paid: { stage: "done", absorbing: true } }, initial: { s: "absent", data: {} },
  events: {
    open: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person opens an invoice", parse },
    pay: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person pays an invoice", parse },
  },
  moves: [{ from: "absent", on: "open", to: "open" }, { from: "open", on: "pay", to: "paid", when: ["alone"] }],
  guards: { alone: guard({ kinds: ["invoice"] }, ({ nodes }) => (nodes("invoice").length === 1 ? null : "another invoice is there")) },
  effects: none("no-outside-world"), visibility: none("public-to-box"),
};
const shelf = { id: "shelf", source: "edges", states: { bare: { stage: "open" } }, reads: ["till:feeds"], after: [], derive: () => ({ s: "bare", data: null }), visibility: none("public-to-box") };
const till = (...kinds: readonly unknown[]): Product => ({ product: "till", words: edgeWordsOf({ "till:feeds": edgeWord("the dependent is fed by the other node", []) }), kinds: kinds as readonly AnyKind[] });
const model = (...kinds: readonly unknown[]) => localModel({ source: "till", products: [till(...kinds)], signers: [{ ...signer, publicKey: ada.publicKey }] });
/** What a model of these kinds says when it is asked for: null when it starts, else every reason it does not. */
const refusal = (...kinds: readonly unknown[]): Promise<readonly string[] | null> => Effect.runPromise(look().pipe(
  Effect.as(null), Effect.provide(model(...kinds)), Effect.catchTag("KindsRefused", (e) => Effect.succeed(e.problems))));
const pay = Effect.fnUntraced(function* () {
  for (const event of ["open", "pay"]) yield* act(yield* sign({ ...signer, key: ada.privateKey }, { source: "till", events: [{ node: "invoice/a", event, set: {}, seen: (yield* look()).node("invoice/a")?.seen ?? 0 }] }));
  return (yield* look()).node("invoice/a")?.s;
});

test("a kind that gives all eight a value starts a model and moves in it", async () => {
  assert.equal(await refusal(invoice, shelf), null);
  assert.equal(await Effect.runPromise(pay().pipe(Effect.provide(model(invoice)))), "paid");
});

/** The kind with one thing about it left out or wrong, as JavaScript or a cast could hand it over. */
const without = (key: string): unknown => { const { [key]: _gone, ...rest } = invoice as unknown as Record<string, unknown>; return rest; };
const irreversible = { on: "pay", program: Transfer, bound: { seconds: 60 }, undo: "irreversible", approval: "person" };
const skips: readonly (readonly [string, unknown, RegExp])[] = [
  ["structure", without("states"), /names no states/],
  ["behavior", without("moves"), /how it moves/],
  ["behavior", without("initial"), /where a node starts/],
  ["function", without("events"), /names its events/],
  ["function", { ...invoice, guards: { alone: () => null } }, /the guard alone does not say what it reads/],
  ["function", { ...invoice, guards: { alone: Object.assign(() => null, { reads: { edges: "till:feeds" } }) } }, /the guard alone does not say what it reads/],
  ["effects", without("effects"), /or none\(no-outside-world or undecided\)/],
  ["effects", { ...invoice, effects: [] }, /effects lists/],
  ["effects", { ...invoice, effects: none("public-to-box") }, /effects lists/],
  ["effects", { ...invoice, effects: [{ ...irreversible, approval: "none" }] }, /an irreversible one after a person's approval/],
  ["effects", { ...invoice, effects: [{ ...irreversible, on: "refund" }] }, /what its events start/],
  ["effects", { ...invoice, effects: [{ ...irreversible, program: Workflow.make("Transfer", { payload: {}, idempotencyKey: () => "one" }) }] }, /made with program\(tag, \.\.\.needs\)/],
  ["derivation", { ...invoice, reduce: "last write wins" }, /reduce folds/],
  ["authority", without("visibility"), /who may read a node and its history, or none\(public-to-box or undecided\)/],
  ["authority", { ...invoice, visibility: none("no-outside-world") }, /who may read/],
  ["authority", { ...invoice, visibility: { node: { who: "anyone" } } }, /who may read a node and its history/],
  ["authority", { ...invoice, events: { ...invoice.events, pay: { ...invoice.events.pay, by: undefined } } }, /who may fire it/],
];
for (const [aspect, kind, says] of skips) test(`a kind that skips ${aspect} is refused by name when the model starts (${says.source})`, async () => {
  const [why = "", ...more] = await refusal(kind) ?? [];
  assert.equal(why.startsWith(`till: invoice skips ${aspect}: `), true, why || "the model started");
  assert.match(why, says);
  assert.deepEqual(more, []);
});

test("a derived kind is held to it too, an earlier version with the kind, and every skip is named at once", async () => {
  const { visibility: _v, ...open } = shelf;
  for (const [key, aspect] of [["reads", "function"], ["after", "behavior"], ["derive", "derivation"]] as const) assert.equal((await refusal({ ...shelf, [key]: undefined }))?.join().startsWith(`till: shelf skips ${aspect}: ${key} `), true, key);
  assert.match((await refusal(open))?.join() ?? "", /^till: shelf skips authority/);
  assert.match((await refusal({ ...invoice, earlier: { kind: without("effects"), carry: (x: unknown) => x } }))?.join() ?? "", /^till: its earlier version: invoice skips effects/);
  assert.deepEqual((await refusal(open, { id: "invoice", source: "events" }))?.map((why) => /^till: (\w+ skips \w+): /.exec(why)?.[1]),
    ["shelf skips authority", "invoice skips structure", "invoice skips authority", "invoice skips behavior", "invoice skips function", "invoice skips effects"]);
  assert.deepEqual(await refusal(null), ["till: a kind with no id gives no aspect a value"]);
});

test("a kind writes nothing for observation and purpose, because the timeline and the goals give them", () => {
  const goal = { _tag: "Goal", id: "goal/cash" } as const, of = aspectsOf(invoice, { goalsReading: (kind) => (kind === invoice.id ? [goal] : []) });
  assert.deepEqual([of.observation, of.purpose, aspectsOf(invoice, { goalsReading: () => [] }).purpose], [{ timeline: true }, [goal], []]);
  assert.deepEqual(of.function, { inputs: { edges: [], kinds: ["invoice"] }, controls: ["alone"], outputs: { events: ["open", "pay"], causes: false, record: null }, mechanisms: [{ who: "person" }, { who: "person" }] });
  assert.deepEqual([of.effects, of.authority.read], [none("no-outside-world"), none("public-to-box")]);
});

/** A guard that reads what it does not say it reads, past tsc. */
const sly = (reads: Parameters<typeof guard>[0], look: (ctx: GuardCtx<State, object>) => unknown): Invoice => ({ ...invoice, guards: { alone: guard(reads, (ctx) => (look(ctx as never), null)) } });
test("a guard that reads what it does not say it reads holds nothing, and says so", async () => {
  const said = (kind: Invoice) => Effect.runPromise(pay().pipe(Effect.catchTag("Refused", (e) => Effect.succeed(e.message)), Effect.provide(model(kind))));
  assert.match(String(await said(sly({}, ({ nodes }) => nodes("invoice")))), /alone reads every invoice, and does not say it does/);
  assert.match(String(await said(sly({ kinds: ["run"] }, ({ nodes }) => nodes("invoice")))), /alone reads every invoice, and does not say it does/);
  assert.match(String(await said(sly({ edges: ["till:feeds"] }, ({ depends }) => depends("contains")))), /alone reads what contains leads to, and does not say it does/);
  assert.equal(await said(sly({ kinds: "any" }, ({ nodes }) => nodes("invoice"))), "paid");
  assert.equal(await said(sly({ edges: ["till:feeds"] }, ({ depends }) => depends("till:feeds"))), "paid");
});

test("a guard that says it reads a word no product of the model has is refused when the model starts", async () => {
  assert.match((await refusal(sly({ edges: ["till:cites"] }, () => null)))?.join() ?? "", /^invoice: what it reads uses the edge till:cites, which is not a word/);
});

test("a kind's table is the same whatever it says of its effects, its readers and its guards' reads, so old lines read as they did", async () => {
  const table = (kind: unknown) => Effect.runPromise(KindRegistry.pipe(Effect.map(({ kinds }) => kinds.get(invoice.id)?.machine), Effect.provide(KindRegistry.layer([till(kind)]))));
  const now = await table(invoice);
  assert.match(now ?? "", /^[0-9a-f]{64}$/);
  assert.equal(await table({ ...invoice, effects: [irreversible], visibility: { node: { who: "anyone" }, history: { who: "anyone" } }, guards: { alone: guard({ edges: ["till:feeds"] }, () => null) } }), now);
});

const here = fileURLToPath(import.meta.url), options: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, skipLibCheck: true };
test("tsc refuses the same at the author's desk, and a read a guard does not name", () => {
  const head = 'import { guard, none } from "./index.ts";\nimport { invoice, Transfer, type Invoice } from "./kind-aspects-test.ts";\nconst { effects: _e, ...noEffects } = invoice, { visibility: _v, ...noReaders } = invoice;\n';
  const cases: readonly (readonly [string, RegExp | null])[] = [
    ["invoice", null],
    ["noEffects", /'effects' is missing/],
    ["noReaders", /'visibility' is missing/],
    ["{ ...invoice, effects: [] }", /Source has 0 element\(s\)/],
    ['{ ...invoice, effects: none("public-to-box") }', /"public-to-box"' is not assignable/],
    ['{ ...invoice, effects: [{ on: "pay", program: Transfer, bound: { seconds: 1 }, undo: "irreversible", approval: "none" }] }', /'"none"' is not assignable to type '"person"'/],
    ["{ ...invoice, guards: { alone: () => null } }", /'reads' is missing/],
    ['{ ...invoice, guards: { alone: guard({ edges: ["feeds"] }, () => null) } }', /"feeds"' is not assignable/],
    ['{ ...invoice, guards: { alone: guard({ edges: ["till:feeds"] }, ({ depends }) => (depends("till:cites"), null)) } }', /"till:cites"' is not assignable to parameter of type '"till:feeds"'/],
    ['{ ...invoice, guards: { alone: guard({ kinds: ["invoice"] }, ({ nodes }) => (nodes("run"), null)) } }', /"run"' is not assignable to parameter of type '"invoice"'/],
  ];
  const at = here.replace(/[^/]+$/, "kind-aspects-cases.ts"), host = ts.createCompilerHost(options), { readFile, fileExists } = host;
  host.readFile = (f) => (f === at ? head + cases.map(([kind], i) => `export const case${i}: Invoice = ${kind};`).join("\n") : readFile(f));
  host.fileExists = (f) => f === at || fileExists(f);
  const built = ts.createProgram([at], options, host), file = built.getSourceFile(at)!, before = head.split("\n").length - 1;
  const said = new Map<number, string>();
  for (const d of ts.getPreEmitDiagnostics(built, file)) { const n = file.getLineAndCharacterOfPosition(d.start ?? 0).line - before; said.set(n, `${said.get(n) ?? ""} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`); }
  cases.forEach(([kind, why], n) => (why ? assert.match(said.get(n) ?? "", why, kind) : assert.equal(said.get(n), undefined, kind)));
  assert.equal(said.get(-1), undefined);
});
