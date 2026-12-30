// A run of every rule checks every model in the repository (EE-762): each config is found wherever its folder is, held to
// the verdict its case gives, and never counted as checked when it was not. A stand-in process answers for TLC.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer, Schema } from "effect";
import { MemoryFs, NodeFs } from "../../../effect-base/src/fs.ts";
import { Process, type ProcessResult } from "../../../effect-base/src/process.ts";
import { Case } from "./case.ts";
import { checkEveryModel, modelConfigs, unspoken } from "./every-model.ts";
import { loadCorpus } from "./runner.ts";

const repository = fileURLToPath(new URL("../../../../", import.meta.url));
const holds: ProcessResult = { status: 0, stdout: "Model checking completed. No error has been found.", stderr: "" };
const breaks = (rule: string): ProcessResult => ({ status: 12, stdout: `Error: Invariant ${rule} is violated.`, stderr: "" });
const crash: ProcessResult = { status: 151, stdout: "The constant parameter PinOn is not assigned a value", stderr: "" };
const tlcCase = (cfg: string, verdict: { expect: "pass" } | { expect: "fail"; says: string }, module?: string) =>
  ({ id: `m-${cfg.replace(".cfg", "").toLowerCase()}`, check: "daedalus:tlc", source: { _tag: "seed" }, args: ["docs/m", cfg, ...(module === undefined ? [] : [module])], about: "a", ...verdict });

/** Runs the check in a repository whose folder docs/m holds the modules A and B and these configs, with TLC answering from `answers`. */
const run = async (configs: readonly string[], cases: readonly object[], answers: Readonly<Record<string, ProcessResult>>) => {
  const root = mkdtempSync(join(tmpdir(), "daedalus-every-model-"));
  const modules: string[] = [];
  const put = (file: string, text: string) => { mkdirSync(dirname(join(root, file)), { recursive: true }); writeFileSync(join(root, file), text); };
  for (const f of ["A.tla", "B.tla", ...configs]) put(`docs/m/${f}`, "");
  put("packages/daedalus/corpus/checks.json", JSON.stringify([{ id: "daedalus:tlc", file: "tla.ts", about: "tlc", run: { _tag: "tlc" } }]));
  put("packages/daedalus/corpus/baseline.json", JSON.stringify({ about: "", checks: [], models: [] }));
  put("packages/daedalus/corpus/cases/m.json", JSON.stringify(cases));
  put("packages/daedalus/scripts/tla.ts", `import { Effect } from ${JSON.stringify(import.meta.resolve("effect"))};\nexport const moduleFor = (files, cfg) => files.find((f) => f.endsWith(".tla") && cfg.startsWith(f.slice(0, -4)));\nexport const tlaJar = () => Effect.succeed("/jar");\n`);
  const tlc = Layer.succeed(Process, {
    run: (spec) => Effect.sync(() => {
      const args = spec.args ?? [];
      if (!args.includes("-config")) return { status: 0, stdout: "", stderr: "" };
      modules.push(args.at(-1)!);
      return answers[args[args.indexOf("-config") + 1]!] ?? crash;
    }),
  });
  try {
    return { modules, ...(await Effect.runPromise(checkEveryModel(root).pipe(Effect.match({ onSuccess: (report) => ({ report, refused: undefined }), onFailure: (e) => ({ report: undefined, refused: e.message }) }), Effect.provide(Layer.mergeAll(NodeFs, tlc))))) };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
};

test("a config is found wherever its folder is, and not in installed, built or vendored code, nor beside no module", async () => {
  const fs = MemoryFs({
    "/r/docs/v/models/a/A.tla": "", "/r/docs/v/models/a/a.cfg": "", "/r/docs/v/models/a/deep/D.tla": "", "/r/docs/v/models/a/deep/d.cfg": "",
    "/r/packages/x/test/T.tla": "", "/r/packages/x/test/t.cfg": "", "/r/packages/x/setup.cfg": "",
    "/r/node_modules/n/N.tla": "", "/r/node_modules/n/n.cfg": "", "/r/tools/repos/V.tla": "", "/r/tools/repos/v.cfg": "", "/r/.git/G.tla": "", "/r/.git/g.cfg": "",
  });
  const found = await Effect.runPromise(modelConfigs("/r").pipe(Effect.provide(fs)));
  assert.deepEqual(found.map((m) => `${m.folder}/${m.cfg}`), ["docs/v/models/a/a.cfg", "docs/v/models/a/deep/d.cfg", "packages/x/test/t.cfg"]);
});

test("every config that reaches its verdict passes the rule: a design config holds and a bug config breaks the rule it names", async () => {
  const { report } = await run(["A.cfg", "ABug.cfg"], [tlcCase("A.cfg", { expect: "pass" }), tlcCase("ABug.cfg", { expect: "fail", says: "breaks Safe" })], { "A.cfg": holds, "ABug.cfg": breaks("Safe") });
  assert.equal(report!.ok, true);
  assert.deepEqual(report!.findings, []);
  assert.match(report!.summary, /2 of 2 model configs/);
});

test("a design config that breaks, a bug config that holds and one that breaks another rule are each a finding that names the config", async () => {
  const { report } = await run(["A.cfg", "ABug.cfg", "AOther.cfg"], [tlcCase("A.cfg", { expect: "pass" }), tlcCase("ABug.cfg", { expect: "fail", says: "breaks Safe" }), tlcCase("AOther.cfg", { expect: "fail", says: "breaks Safe" })],
    { "A.cfg": breaks("Safe"), "ABug.cfg": holds, "AOther.cfg": breaks("Live") });
  assert.equal(report!.ok, false);
  assert.deepEqual(report!.findings, [
    { file: "docs/m/A.cfg", message: "should hold, and TLC says it breaks Safe" },
    { file: "docs/m/ABug.cfg", message: 'should print "breaks Safe", and TLC says it holds' },
    { file: "docs/m/AOther.cfg", message: 'should print "breaks Safe", and TLC says it breaks Live' },
  ]);
});

test("a config no case speaks for is a finding, so a new model cannot go unchecked", async () => {
  const { report } = await run(["A.cfg", "ANew.cfg"], [tlcCase("A.cfg", { expect: "pass" })], { "A.cfg": holds, "ANew.cfg": holds });
  assert.equal(report!.ok, false);
  assert.deepEqual(report!.findings!.map((f) => f.file), ["docs/m/ANew.cfg"]);
});

test("a config TLC cannot run is a finding with TLC's words, never a pass, and the others are still checked", async () => {
  const { report } = await run(["A.cfg", "ABug.cfg"], [tlcCase("A.cfg", { expect: "pass" }), tlcCase("ABug.cfg", { expect: "fail", says: "breaks Safe" })], { "A.cfg": holds });
  assert.deepEqual(report!.findings!.map((f) => f.file), ["docs/m/ABug.cfg"]);
  assert.match(report!.findings![0]!.message, /could not be checked: .*PinOn is not assigned/);
});

test("when TLC can run nothing, or the repository holds no model, the rule could not run", async () => {
  assert.match((await run(["A.cfg"], [tlcCase("A.cfg", { expect: "pass" })], {})).refused!, /could check none of the 1/);
  assert.match((await run([], [], {})).refused!, /holds no model/);
});

test("a case names the module when the config's name does not say which", async () => {
  const { modules, report } = await run(["A.cfg", "design.cfg"], [tlcCase("A.cfg", { expect: "pass" }), tlcCase("design.cfg", { expect: "pass" }, "B.tla")], { "A.cfg": holds, "design.cfg": holds });
  assert.equal(report!.ok, true);
  assert.deepEqual([...modules].sort(), ["A.tla", "B.tla"]);
});

test("a case of another check speaks for no config", () => {
  const other = Schema.decodeUnknownSync(Case)({ ...tlcCase("A.cfg", { expect: "pass" }), check: "daedalus:other" });
  assert.equal(unspoken([{ folder: "docs/m", cfg: "A.cfg" }], [other]).length, 1);
});

test("every model config of this repository has a case, and no case runs a config that is not there", async () => {
  const [configs, corpus] = await Effect.runPromise(Effect.all([modelConfigs(repository), loadCorpus(repository)]).pipe(Effect.provide(NodeFs)));
  assert.deepEqual(unspoken(configs, corpus.cases), []);
  const there = new Set(configs.map((m) => `${m.folder}/${m.cfg}`));
  assert.deepEqual(corpus.cases.filter((c) => c.check === "daedalus:tlc" && !there.has(`${c.args?.[0]}/${c.args?.[1]}`)).map((c) => c.id), []);
});
