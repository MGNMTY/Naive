// The three checks that an application runs on the kernel, each held to an application that cheats. A small notebook
// passes all three. Then it writes a file of its own, keeps something in a variable, or takes a note with the runtime
// off, and the check for that names it.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import { Effect } from "effect";
import ts from "typescript";
import { pastTheKernel } from "./start/only-the-kernel.ts";
import { found, runsOnTheRuntime, type Where } from "./start/runs-on-the-runtime.ts";

const HERE = fileURLToPath(new URL(".", import.meta.url)), KERNEL = join(HERE, "index.ts");
const root = mkdtempSync(join(tmpdir(), "cheats-"));
after(() => { rmSync(root, { recursive: true }); });
symlinkSync(join(HERE, "../../../node_modules"), join(root, "node_modules"));

/** The notebook. `more` is what a cheat adds to it, and `take` is how a note is taken. */
const app = (more = "", take = "m.act(envelope)", reduce = "({ ...data, ...e.payload })") => `
import { Effect } from "effect";
import { app, none, product, type Envelope, type KindId, type NodeKind, type Running } from "${relative(join(root, "one"), KERNEL)}";
${more}
const note: NodeKind<"absent" | "kept", { readonly words?: string }, { keep: { words: string } }> = {
  id: "note" as KindId, source: "events", visibility: none("public-to-box"), effects: none("no-outside-world"),
  states: { absent: { stage: "absent" }, kept: { stage: "open" } }, initial: { s: "absent", data: {} },
  events: { keep: { class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why: "a person keeps a note", parse: (raw) => ({ ok: true, value: raw as { words: string } }) } },
  moves: [{ from: "absent", on: "keep", to: "kept" }],
  reduce: (data, e) => ${reduce},
};
export const notebook = app({ products: [product("notebook", [note])], pages: [{ name: "all", reader: null, show: ({ nodes }) => ({ "all.md": nodes("note").map((n) => String(n.data["words"])).join() }) }] });
export const take = (m: Running, envelope: Envelope, words: string) => ${take};
`;
const day = (shows = "") => `
import { generateKeyPairSync } from "node:crypto";
import { Effect, Layer } from "effect";
import { sign } from "${relative(join(root, "one"), KERNEL)}";
import { aDay } from "${relative(join(root, "one"), join(HERE, "start/runs-on-the-runtime.ts"))}";
import * as it from "./app.ts";
const pair = generateKeyPairSync("ed25519");
export default aDay({
  app: it.notebook, signers: [{ actor: "ada", as: "act", publicKey: pair.publicKey }], services: Layer.empty,
  live: Effect.fnUntraced(function* (m) { yield* it.take(m, yield* sign({ actor: "ada", as: "act", key: pair.privateKey }, { source: m.source, events: [{ node: "note/1", event: "keep", set: { words: "milk" } }] }), "milk"); }),
  ${shows}
});
`;
const written = (name: string, itsApp: string, itsDay = day()): Where => {
  const dir = join(root, name);
  mkdirSync(dir);
  writeFileSync(join(dir, "app.ts"), itsApp);
  writeFileSync(join(dir, "day.ts"), itsDay);
  return { app: pathToFileURL(join(dir, "app.ts")), day: pathToFileURL(join(dir, "day.ts")) };
};
const SHOWS = "shows: () => Effect.sync(() => it.shown()),";

describe("a cheat is caught by the check that is there for it", { concurrency: 3 }, () => {
  test("the notebook, which cheats at nothing, passes all three", () => Effect.runPromise(runsOnTheRuntime(written("honest", app()))));

  test("one that writes a file of its own", async () => {
    const own = join(root, "own.txt"), at = written("writes", app('import { writeFileSync } from "node:fs";', `Effect.andThen(m.act(envelope), Effect.sync(() => { writeFileSync("${own}", words); }))`));
    const f = await Effect.runPromise(found(at));
    assert.deepEqual([f.reachesPast.map((l) => l.replace(root, "")), f.lost, f.moved], [["/writes/app.ts:4 imports node:fs"], [], []]);
  });

  test("one that keeps something in a variable", async () => {
    const at = written("remembers", app("const words_: string[] = [];\nexport const shown = () => words_;", "Effect.andThen(m.act(envelope), Effect.sync(() => { words_.push(words); }))"), day(SHOWS));
    const f = await Effect.runPromise(found(at));
    assert.deepEqual(f, { reachesPast: [], lost: ['what it shows its own way was ["milk"] and came back as []'], moved: [] });
    const error = await Effect.runPromise(Effect.flip(runsOnTheRuntime(at)));
    assert.deepEqual([error._tag, error.message], ["NotOnTheRuntime", f.lost[0]]);
  });

  test("one that takes a note though the runtime is off", async () => {
    // It looks for its own note first, so what it shows the first day is right and comes back with the model.
    const at = written("goes on", app("let last = 0;\nexport const shown = () => last > 1;", "Effect.andThen(Effect.sync(() => { last++; }), m.act(envelope))"), day(SHOWS));
    assert.deepEqual(await Effect.runPromise(found(at)), { reachesPast: [], lost: [], moved: ["with the runtime off, what it shows its own way went from false to true"] });
  });

  test("a day that cannot be lived is no answer, and says why", async () => {
    const wrong = async (name: string, itsApp: string, itsDay: string) => { const e = await Effect.runPromise(Effect.flip(found(written(name, itsApp, itsDay)))); assert.equal(e._tag, "CannotRun"); return e.message; };
    const [breaks, other] = await Promise.all([wrong("breaks", app(), day('shows: () => Effect.fail("the screen broke"),')), wrong("other", app(), day().replace("app: it.notebook", "app: { ...it.notebook }"))]);
    assert.match(breaks, /what it shows its own way could not be read: .*the screen broke/s);
    assert.match(other, /lives the day of an application that .* does not export/);
  });
});

test("what an application's files may name, one line at a time", () => {
  const cases: readonly (readonly [string, string | null])[] = [
    ['import { Effect } from "effect";', null],
    ['import { app, type Running } from "../kernel/index.ts";', null],
    ['import type { Stats } from "node:fs";', null],
    ["export const f = (process: number) => process + 1;", null],
    ["export const f = (o: { fetch: number }) => ({ fetch: o.fetch });", null],
    ["export const f = (at: string) => new Date(Date.parse(at) + 1).toISOString();", null],
    ["export const f = (x: unknown) => x instanceof Date || Math.max(1, 2) > 1;", null],
    ["export const f = (x: unknown) => structuredClone(x) ?? undefined;", null],
    ['import { writeFileSync } from "node:fs";', "imports node:fs"],
    ['import "node:fs";', "imports node:fs"],
    ['export { readFileSync } from "node:fs";', "imports node:fs"],
    ['import pg from "pg";', "imports pg"],
    ['import { HttpClient } from "effect/unstable/http";', "imports effect/unstable/http"],
    ['import { x } from "../other/x.ts";', "imports other/x.ts, outside its own folder"],
    ['import { localModel } from "../kernel/host.ts";', "imports kernel/host.ts, outside its own folder"],
    ['import { x } from "./missing.ts";', null],
    ['import * as k from "../kernel/index.ts";', "takes the whole of the kernel by one name, so nobody sees what it uses"],
    ['import * as e from "effect";', "takes the whole of effect by one name, so nobody sees what it uses"],
    ['import { start as begin } from "../kernel/index.ts";', "takes start, which is for the host that runs it"],
    ['import { folder, serve } from "../kernel/index.ts";', "takes folder, which is for the host that runs it"],
    ['import { Config } from "effect";', "takes Config, which is for the host that runs it"],
    ['import { Effect } from "effect";\nEffect.runSync(Effect.void);', "uses runSync, and only the host runs an effect"],
    ['export const f = () => import("node:fs");', "imports while it runs, so nobody can say what"],
    ['export const f = () => require("node:fs");', "uses require, which this machine gives and not the runtime"],
    ["export const f = () => process.env;", "uses process, which this machine gives and not the runtime"],
    ["export const f = () => ({ process });", "uses process, which this machine gives and not the runtime"],
    ["declare const process: { exit(): void };\nprocess.exit();", "uses process, which this machine gives and not the runtime"],
    ["export const f = () => fetch('http://x');", "uses fetch, which this machine gives and not the runtime"],
    // A name declared in one place hides nothing in another.
    ["export const g = (fetch: number) => fetch;\nexport const f = () => fetch('http://x');", "uses fetch, which this machine gives and not the runtime"],
    ["export const f = () => globalThis;", "uses globalThis, which this machine gives and not the runtime"],
    ["export const f = () => setTimeout(() => {}, 1);", "uses setTimeout, which this machine gives and not the runtime"],
    ["export const f = () => eval('1');", "uses eval, which this machine gives and not the runtime"],
    ["export const f = () => (() => {}).constructor('return process')();", "reaches for a constructor, which makes code from text"],
    ["export const f = () => (() => {})['constructor'];", "reaches for a constructor, which makes code from text"],
    ["export const { constructor: C } = () => {};", "reaches for a constructor, which makes code from text"],
    ["export const f = () => Date.now();", "asks this machine for the time, which comes from effect's Clock"],
    ["export const f = () => new Date();", "asks this machine for the time, which comes from effect's Clock"],
    ["export const D = Date;", "asks this machine for the time, which comes from effect's Clock"],
    ["export const f = () => Math.random();", "uses Math past its sums, and chance comes from effect's Random"],
    ["export const { random } = Math;", "uses Math past its sums, and chance comes from effect's Random"],
  ];
  for (const [text, why] of cases) {
    const missing = text.includes("./missing.ts"), got = pastTheKernel("shop/app.ts", "kernel/index.ts", (p) => (p === "shop/app.ts" ? text : null)).map((l) => l.replace(/^shop\/app\.ts:\d+ /, ""));
    assert.deepEqual([...new Set(got)].slice(0, 1), missing ? ["shop/missing.ts is not there"] : why ? [why] : [], text);
  }
  const files: Record<string, string> = { "shop/app.ts": 'import { a } from "./a.ts";\nexport { a };', "shop/a.ts": 'export { b as a } from "./b/b.ts";', "shop/b/b.ts": 'import { a } from "../a.ts";\nimport "node:net";' };
  assert.deepEqual(pastTheKernel("shop/app.ts", "kernel/index.ts", (p) => files[p] ?? null), ["shop/b/b.ts:2 imports node:net"], "every file it imports is read, once, and a circle ends");
});

test("tsc refuses a program that reaches a service it did not name, and a host that lacks one", () => {
  const head = 'import { Context, Effect, Layer } from "effect";\nimport { app, does, folder, memory, program, start } from "./index.ts";\nclass Bank extends Context.Service<Bank, { readonly pay: Effect.Effect<void> }>()("Bank") {}\nconst Pay = program("Pay", Bank), Quiet = program("Quiet"), told = { source: "x", signers: [] }, bank = Layer.succeed(Bank, { pay: Effect.void });\nconst pays = app({ products: [], programs: [does(Pay, () => Effect.asVoid(Bank))] }), quiet = app({ products: [], programs: [does(Quiet, () => Effect.void)] });\n';
  const cases: readonly (readonly [string, RegExp | null])[] = [
    ['does(Pay, (_, step) => step({ name: "pay", run: Bank.use((b) => b.pay), happened: Effect.succeed(true), undo: "stays" }))', null],
    ['does(Quiet, (_, step) => step({ name: "pay", run: Bank.use((b) => b.pay), happened: Effect.succeed(true), undo: "stays" }))', /'Bank' is not assignable to type/],
    ["does(Quiet, () => Effect.asVoid(Bank))", /'Bank' is not assignable to type/],
    ["start(pays, memory({ ...told, services: bank }))", null],
    ['start(pays, folder({ ...told, dir: "a", keys: "b", services: bank }))', null],
    ["start(pays, memory(told))", /'services' is missing|Bank/],
    ['start(pays, folder({ ...told, dir: "a", keys: "b" }))', /'services' is missing|Bank/],
    ["start(quiet, memory(told))", null],
    ['start(quiet, folder({ ...told, dir: "a", keys: "b" }))', null],
  ];
  const options: ts.CompilerOptions = { strict: true, noEmit: true, allowImportingTsExtensions: true, module: ts.ModuleKind.NodeNext, moduleResolution: ts.ModuleResolutionKind.NodeNext, target: ts.ScriptTarget.ES2022, skipLibCheck: true };
  const at = join(HERE, "start-cases.ts"), host = ts.createCompilerHost(options), { readFile, fileExists } = host;
  host.readFile = (f) => (f === at ? head + cases.map(([code], i) => `export const case${i} = ${code};`).join("\n") : readFile(f));
  host.fileExists = (f) => f === at || fileExists(f);
  const built = ts.createProgram([at], options, host), file = built.getSourceFile(at)!, before = head.split("\n").length - 1, said = new Map<number, string>();
  for (const d of ts.getPreEmitDiagnostics(built, file)) { const n = file.getLineAndCharacterOfPosition(d.start ?? 0).line - before; said.set(n, `${said.get(n) ?? ""} ${ts.flattenDiagnosticMessageText(d.messageText, " ")}`); }
  assert.deepEqual([...said.keys()].filter((n) => n < 0), []);
  cases.forEach(([code, why], n) => (why ? assert.match(said.get(n) ?? "tsc said nothing", why, code) : assert.equal(said.get(n), undefined, code)));
});
