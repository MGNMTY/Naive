/** The services outside the kernel that a program needs (EE-497): it names them, tsc holds its body to them, a model without them does not start, and a reader asks what stops while one is down. */
import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { Context, Effect, Layer } from "effect";
import ts from "typescript";
import { act, localModel, look, perform, program, sign, type AnyKind, type FieldPath, type KindId, type NodeKind, type Reader } from "./index.ts";
import { mayStill } from "./reads/index.ts";

interface Line { readonly say: (what: string) => Effect.Effect<void>; readonly said: Effect.Effect<boolean | null> }
export class Mail extends Context.Service<Mail, Line>()("till/Mail") {}
export class Bank extends Context.Service<Bank, Line>()("till/Bank") {}
export const Clerk = Context.Reference<Line>("till/Clerk", { defaultValue: () => ({ say: () => Effect.void, said: Effect.succeed(true) }) });
export const Pay = program("till/Pay", Bank, Mail), Notify = program("till/Notify", Mail), Log = program("till/Log");

type Moves = { open: { owner: string }; pay: object; fine: object; close: object };
const parse = <P>(raw: unknown) => ({ ok: true, value: raw as P }) as const;
const person = { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person says so", parse } as const;
const OWNER = { who: "party", field: "owner" as FieldPath } as const, asked = { bound: { seconds: 30 }, undo: "irreversible", approval: "person" } as const;
const invoice: NodeKind<"absent" | "filed" | "open" | "due" | "paid" | "closed", { readonly owner?: string }, Moves> = {
  id: "invoice" as KindId, source: "events", visibility: { node: OWNER, history: OWNER },
  states: { absent: { stage: "absent" }, filed: { stage: "open", type: "compound", initial: "open" }, open: { stage: "open", parent: "filed" }, due: { stage: "open", parent: "filed" }, paid: { stage: "done", absorbing: true }, closed: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: {} }, events: { open: person, pay: person, fine: person, close: person },
  moves: [{ from: "absent", on: "open", to: "filed" }, { from: "filed", on: "pay", to: "paid" }, { from: "open", on: "fine", to: "due" }, { from: "filed", on: "close", to: "closed" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  effects: [{ on: "pay", program: Pay, ...asked }, { on: "fine", program: Notify, ...asked }],
};
const ada = generateKeyPairSync("ed25519"), ADA: Reader = { actor: "ada", as: "act" };
const model = <P>(programs?: Layer.Layer<never, never, P>, kind: unknown = invoice) => localModel({ source: "till", products: [{ product: "till", words: [], kinds: [kind as AnyKind] }], signers: [{ actor: "ada", as: "act", publicKey: ada.publicKey }], ...(programs ? { programs } : {}) });
const says = Effect.fnUntraced(function* (node: string, event: string, set = {}) {
  yield* act(yield* sign({ actor: "ada", as: "act", key: ada.privateKey }, { source: "till", events: [{ node, event, set, seen: (yield* look(ADA)).node(node)?.seen ?? 0 }] }));
});

/** A service whose answer never comes, and which will not say what happened, is one that is down. */
const heard: string[] = [];
const up = (name: string): Line => ({ say: (what) => Effect.sync(() => { heard.push(`${name}: ${what}`); }), said: Effect.succeed(true) });
const down: Line = { say: () => Effect.never, said: Effect.succeed(null) };
const pay = perform(Pay, Effect.fnUntraced(function* (key, step) {
  yield* step({ name: "charge", run: Bank.use((b) => b.say(key.node)), happened: Effect.flatMap(Bank, (b) => b.said), undo: "stays" });
  yield* step({ name: "receipt", run: Mail.use((m) => m.say(key.node)), happened: Effect.flatMap(Mail, (m) => m.said), undo: "stays" });
}));
const notify = perform(Notify, (key, step) => step({ name: "tell", run: Mail.use((m) => m.say(key.node)), happened: Effect.flatMap(Mail, (m) => m.said), undo: "stays" }));
const both = Layer.mergeAll(pay, notify), over = (bank: Line) => both.pipe(Layer.provide(Layer.mergeAll(Layer.succeed(Bank, bank), Layer.succeed(Mail, up("mail")))));
const runsAre = (want: string) => look(ADA).pipe(Effect.map((v) => v.nodes("run").map((r) => r.s).sort().join()), Effect.tap(() => Effect.sleep("5 millis")), Effect.repeat({ until: (s) => s === want, times: 200 }), Effect.tap((s) => Effect.sync(() => assert.equal(s, want))));

test("a program reaches the services it named, and the model that has them starts", () => Effect.runPromise(Effect.gen(function* () {
  yield* says("invoice/a", "open", { owner: "ada" });
  yield* says("invoice/a", "pay");
  yield* runsAre("done");
  assert.deepEqual(heard, ["bank: invoice/a", "mail: invoice/a"]);
}).pipe(Effect.provide(model(over(up("bank")))))));

test("a reader asks which actions stop while a service is down: those that may still start and those begun, of the nodes they may read", () => Effect.runPromise(Effect.gen(function* () {
  for (const id of ["a", "b", "c", "d"]) yield* says(`invoice/${id}`, "open", { owner: id === "d" ? "ben" : "ada" });
  yield* says("invoice/a", "pay");
  yield* says("invoice/b", "fine");
  yield* says("invoice/c", "close");
  yield* runsAre("done,running");
  const needs = (service: string, who: Reader | null = ADA) => Effect.map(look(who), (v) => v.needing(service).map(({ node, on, program: p, run }) => `${node} ${on} ${p}${run ? " begun" : ""}`));
  // a is paid and its run waits on the bank. b was fined once, which no row does again, and may still be paid. c is closed, and d is not ada's.
  assert.deepEqual(yield* needs(Bank.key), ["invoice/a pay till/Pay begun", "invoice/b pay till/Pay"]);
  assert.deepEqual(yield* needs(Mail.key), ["invoice/a pay till/Pay begun", "invoice/b pay till/Pay"]);
  assert.deepEqual([yield* needs(Bank.key, null), yield* needs("till/Fax")], [[], []]);
}).pipe(Effect.provide(model(over(down))))));

test("what may still happen to a node follows its rows into nested states, out of them, and into every region of a parallel one", () => {
  const row = (from: string, on: string, to: string) => ({ from, on, to, when: [] });
  const table: Parameters<typeof mayStill>[0] = {
    states: Object.entries({
      draft: {}, work: { type: "parallel" }, over: {}, shelf: { type: "compound", initial: "new" }, new: { parent: "shelf" }, old: { parent: "shelf" },
      text: { type: "compound", parent: "work", initial: "writing" }, writing: { parent: "text" }, read: { parent: "text" },
      money: { type: "compound", parent: "work", initial: "quoted" }, quoted: { parent: "money" }, agreed: { parent: "money" },
    } as const).map(([s, nested]) => ({ s, stage: "open", absorbing: false, nested })),
    moves: [row("draft", "begin", "work"), row("draft", "skip", "read"), row("writing", "finish", "read"), row("read", "praise", "same"), row("quoted", "agree", "agreed"), row("work", "drop", "over"), row("over", "bill", "over"), row("over", "shelve", "old"), row("new", "sort", "old"), row("shelf", "burn", "same")],
  };
  const events = [...new Set(table.moves.map((m) => m.on))], may = (rows: typeof table, ...active: string[]) => events.filter((e) => mayStill(rows, active, e)).join(" ");
  assert.equal(may(table, "draft"), "begin skip finish praise agree drop bill shelve burn");
  assert.equal(may({ ...table, moves: table.moves.filter((m) => m.on !== "begin") }, "draft"), "skip finish praise agree drop bill shelve burn", "into one region from outside, the other starts too, and what is around it may be left");
  assert.equal(may(table, "work", "text", "read", "money", "quoted"), "praise agree drop bill shelve burn", "nothing goes back to writing");
  assert.equal(may(table, "work", "text", "writing", "money", "agreed"), "finish praise drop bill shelve burn", "a move inside one region starts no other afresh");
  assert.equal(may(table, "over"), "bill shelve burn", "deep into a state, what is around it is entered and its other states are not");
});

/** Why a model does not start, or null. The cast is what lets one with a service missing past tsc. */
const refusal = <P>(programs?: Layer.Layer<never, never, P>, kind?: unknown) => Effect.runPromise(look(ADA).pipe(Effect.as(null), Effect.provide(model(programs as Layer.Layer<never> | undefined, kind)), Effect.catchTag("NotPerformed", (e) => Effect.succeed(`${e.program}: ${e.why}`))));
test("a model that names a service with no layer does not start, past tsc, and says which", async () => {
  assert.equal(await refusal(over(down)), null);
  assert.equal(await refusal(both.pipe(Layer.provide(Layer.succeed(Mail, down)))), "till/Pay: it needs till/Bank, and nothing here provides that");
  assert.equal(await refusal(both), "till/Pay: it needs till/Bank and till/Mail, and nothing here provides that");
  assert.equal(await refusal(), "till/Pay: nothing here gives it a body, or provides till/Bank and till/Mail");
  assert.equal(await refusal(pay.pipe(Layer.provide(Layer.mergeAll(Layer.succeed(Bank, down), Layer.succeed(Mail, down))))), "till/Notify: nothing here gives it a body, or provides till/Mail");
  // A service with a default is always there, and a message is the kernel's own work.
  const asks = program("till/Ask", Clerk), one = (effect: object) => ({ ...invoice, effects: [{ on: "pay", ...asked, ...effect }] });
  assert.equal(await refusal(perform(asks, (key, step) => step({ name: "ask", run: Clerk.use((c) => c.say(key.node)), happened: Effect.succeed(true), undo: "stays" })), one({ program: asks })), null);
  assert.equal(await refusal(undefined, one({ program: program("till/Tell"), message: () => ({ to: "shop", events: [] }) })), null);
});

const here = fileURLToPath(import.meta.url), options: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, skipLibCheck: true };
test("tsc refuses a body that needs a service its program did not name, wherever the body needs it, and a named one with no layer", () => {
  const head = 'import { Effect, Layer } from "effect";\nimport { localModel, look, perform, Timeline } from "./index.ts";\nimport { Bank, Log, Mail, Notify, Pay } from "./outside-services-test.ts";\nconst mail = { run: Mail.use((m) => m.say("a")), happened: Effect.succeed(true), undo: "stays" } as const;\nconst start = <P>(programs: Layer.Layer<never, never, P>) => look().pipe(Effect.provide(localModel({ source: "till", products: [], signers: [], programs })));\n';
  const cases: readonly (readonly [string, RegExp | null])[] = [
    ['perform(Notify, (_, step) => step({ name: "tell", ...mail }))', null],
    ['perform(Pay, (_, step) => step({ name: "tell", ...mail, happened: Effect.as(Bank, true) }))', null],
    ['perform(Log, (_, step) => step({ name: "tell", ...mail }))', /'Mail' is not assignable to type/],
    ['perform(Notify, (_, step) => step({ name: "tell", ...mail, run: Bank.use((b) => b.say("a")) }))', /'Bank' is not assignable to type/],
    ['perform(Notify, (_, step) => step({ name: "tell", ...mail, happened: Effect.as(Bank, true) }))', /'Bank' is not assignable to type/],
    ['perform(Notify, (_, step) => step({ name: "tell", ...mail, undo: Effect.asVoid(Bank) }))', /'Bank' is not assignable to type/],
    ['perform(Notify, () => Effect.asVoid(Bank))', /'Bank' is not assignable to type/],
    ['perform(Notify, Effect.fnUntraced(function* (_, step) { yield* Bank; yield* step({ name: "tell", ...mail }); }))', /'Bank' is not assignable to type/],
    ["perform(Log, () => Effect.asVoid(Timeline))", null],
    ['Effect.runPromise(start(perform(Notify, (_, step) => step({ name: "tell", ...mail })).pipe(Layer.provide(Layer.succeed(Mail, null as never)))))', null],
    ['Effect.runPromise(start(perform(Notify, (_, step) => step({ name: "tell", ...mail }))))', /'Mail' is not assignable to type 'never'/],
    ["Effect.runPromise(start(perform(Notify, () => Effect.void)))", /'Mail' is not assignable to type 'never'/],
  ];
  const at = here.replace(/[^/]+$/, "outside-services-cases.ts"), host = ts.createCompilerHost(options), { readFile, fileExists } = host;
  host.readFile = (f) => (f === at ? head + cases.map(([code], i) => `export const case${i} = ${code};`).join("\n") : readFile(f));
  host.fileExists = (f) => f === at || fileExists(f);
  const built = ts.createProgram([at], options, host), file = built.getSourceFile(at)!, before = head.split("\n").length - 1;
  const said = new Map<number, string>();
  for (const d of ts.getPreEmitDiagnostics(built, file)) { const n = file.getLineAndCharacterOfPosition(d.start ?? 0).line - before; said.set(n, `${said.get(n) ?? ""} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`); }
  cases.forEach(([code, why], n) => (why ? assert.match(said.get(n) ?? "tsc said nothing", why, code) : assert.equal(said.get(n), undefined, code)));
  assert.deepEqual([...said.keys()].filter((n) => n < 0), []);
});
