// The roadmap's state (D12): a view's level from its records, the roadmap's problems, and items derived in order.
import { test } from "node:test";
import assert from "node:assert/strict";
import { derive, factsOf, header, problems, report, viewLevel, type Facts, type Item, type Roadmap, type ViewFacts } from "./roadmap-state.ts";

const readme = (fold: string, implemented: string, stage: string) =>
  [`| Stage (ISO/IEC/IEEE 15288) | ${stage} |`, `| Implemented | ${implemented} |`, `| Fold pass | ${fold} |`].join("\n");
const facts = (o: Partial<ViewFacts> = {}): ViewFacts =>
  ({ verified: true, hasGapTable: true, implemented: true, openLines: 0, stageDone: true, ...o });
type Row = { id: string; phase: number; title: string; after: string[]; views: string[]; milestone?: boolean };
const roadmap = (rows: readonly Row[]): Roadmap => ({
  plan: { says: "", phases: [{ phase: 0, title: "zero" }, { phase: 1, title: "one" }], agreed_by: "EE-1" },
  items: rows.map((r): Item => ({ ...r, agreed_by: "EE-1" })),
});
const withViews = (views: ReadonlyMap<string, ViewFacts>): Facts => ({ views, decisions: new Map(), builds: new Set() });

test("a view's level is the first of its own gates it fails", () => {
  assert.equal(viewLevel(undefined), "undesigned");
  assert.equal(viewLevel(facts({ verified: false })), "undesigned");
  assert.equal(viewLevel(facts({ hasGapTable: false })), "gapped");
  assert.equal(viewLevel(facts({ implemented: false })), "building");
  assert.equal(viewLevel(facts({ openLines: 2 })), "built");
  assert.equal(viewLevel(facts({ stageDone: false })), "built");
  assert.equal(viewLevel(facts()), "done");
});
test("the facts come from the header, the gap table list and the ledger count", () => {
  const f = factsOf("D12", readme("verified by Torian 21:46Z", "yes", "implemented and verified"), new Set(["view:B4"]), 0);
  assert.deepEqual(f, { verified: true, hasGapTable: true, implemented: true, openLines: 0, stageDone: true });
  const g = factsOf("B4", readme("folded", "partly: x", "design definition"), new Set(["view:B4"]), 3);
  assert.deepEqual(g, { verified: false, hasGapTable: false, implemented: false, openLines: 3, stageDone: false });
  assert.equal(header(readme("a", "no", "s"), "Implemented"), "no");
});
test("problems: an unknown item, a duplicate and a cycle", () => {
  const p = problems(roadmap([
    { id: "a", phase: 0, title: "", after: ["z"], views: [] },
    { id: "a", phase: 0, title: "", after: [], views: [] },
  ]));
  assert.ok(p.some((x) => x.startsWith("duplicate item a")));
  assert.ok(p.some((x) => x.includes("unknown item z")));
  const c = problems(roadmap([
    { id: "a", phase: 0, title: "", after: ["b"], views: [] },
    { id: "b", phase: 0, title: "", after: ["a"], views: [] },
  ]));
  assert.ok(c.some((x) => x.startsWith("cycle")));
  assert.deepEqual(problems(roadmap([{ id: "a", phase: 0, title: "", after: [], views: [] }])), []);
});
test("items derive in dependency order, and a phase takes its earliest item", () => {
  const r = roadmap([
    { id: "a", phase: 0, title: "A", after: [], views: ["B1"] },
    { id: "b", phase: 1, title: "B", after: ["a"], views: ["B2"] },
    { id: "m", phase: 1, title: "M", after: ["a"], views: [], milestone: true },
  ]);
  const views = new Map([["B1", facts({ implemented: false })], ["B2", facts()]]);
  const [p0, p1] = derive(r, withViews(views));
  assert.equal(p0!.items[0]!.state, "building");
  assert.equal(p1!.items[0]!.state, "waiting");
  assert.deepEqual(p1!.items[0]!.views, { B2: "done" });
  assert.equal(p1!.items[1]!.state, "waiting");
  assert.equal(p1!.state, "waiting");
  assert.ok(report([p0!, p1!]).some((l) => l.includes("its views: B2 done")));
});
test("the TLC bug path: when B1 is finished, b is done on the next read with nothing rewritten", () => {
  const r = roadmap([
    { id: "a", phase: 0, title: "A", after: [], views: ["B1"] },
    { id: "b", phase: 1, title: "B", after: ["a"], views: ["B2"] },
  ]);
  assert.equal(derive(r, withViews(new Map([["B1", facts({ openLines: 1 })], ["B2", facts()]])))[1]!.state, "waiting");
  assert.equal(derive(r, withViews(new Map([["B1", facts()], ["B2", facts()]])))[1]!.state, "done");
});

import { Effect, Layer, Schema } from "effect";
import {
  LIFECYCLE_EXIT_GATES,
  LIFECYCLE_PHASES,
  LifecyclePhase,
  VerificationLevel,
  createStarterRoadmapPlan,
  defaultVerificationLevel,
  resolveVerificationLevel,
  scaffoldRoadmap,
} from "../src/lifecycle-roadmap.ts";
import { runPromise } from "../../effect-base/src/run.ts";
import { Item as ItemSchema, criticalPath, planChanges, roadmapState } from "./roadmap-state.ts";
import { Files } from "../../effect-base/src/fs.ts";
import { NotFound } from "../../effect-base/src/errors.ts";

const memFs = (files: Map<string, string>) =>
  Layer.succeed(Files, {
    exists: (p: string) => Effect.succeed(files.has(p)),
    readText: (p: string) =>
      files.has(p) ? Effect.succeed(files.get(p)!) : Effect.fail(new NotFound({ what: p, path: p })),
    writeText: (p: string, text: string) => Effect.sync(() => { files.set(p, text); }),
    makeDirectory: () => Effect.void,
    list: () => Effect.succeed([]),
  } as unknown as typeof Files.Service);

test("lifecycle_phase and verification_level accept canonical values and reject invalid ones like hardening", () => {
  for (const lp of LIFECYCLE_PHASES) {
    const decoded = Schema.decodeUnknownSync(ItemSchema)({
      id: `item-${lp}`,
      phase: 0,
      lifecycle_phase: lp,
      verification_level: defaultVerificationLevel(lp),
      title: lp,
      after: [],
      agreed_by: "EE-1",
    });
    assert.equal(decoded.lifecycle_phase, lp);
    assert.equal(decoded.verification_level, LIFECYCLE_EXIT_GATES[lp].verificationLevel);
  }
  assert.throws(() =>
    Schema.decodeUnknownSync(LifecyclePhase)("hardening"),
  );
  assert.throws(() =>
    Schema.decodeUnknownSync(ItemSchema)({
      id: "bad-phase",
      phase: 0,
      lifecycle_phase: "hardening",
      title: "Bad",
      after: [],
      agreed_by: "EE-1",
    }),
  );
  assert.throws(() =>
    Schema.decodeUnknownSync(VerificationLevel)("smoke"),
  );
  assert.equal(resolveVerificationLevel({ lifecycle_phase: "elaboration" }), "system_verification");
  assert.equal(resolveVerificationLevel({ lifecycle_phase: "construction", verification_level: "unit" }), "unit");
  assert.equal(resolveVerificationLevel({}), undefined);
});

test("problems() rejects invalid lifecycle_phase or verification_level passed programmatically, and planChanges flags uncited lifecycle edits", () => {
  const badItem = { id: "x", phase: 0, title: "X", after: [], agreed_by: "EE-1", lifecycle_phase: "hardening" as unknown as LifecyclePhase };
  const errs = problems({ plan: { says: "", phases: [{ phase: 0, title: "zero" }], agreed_by: "EE-1" }, items: [badItem] });
  assert.ok(errs.some((e) => e.includes("invalid lifecycle_phase")));

  const before: Roadmap = {
    plan: { says: "", phases: [{ phase: 0, title: "zero" }], agreed_by: "EE-1" },
    items: [{ id: "a", phase: 0, lifecycle_phase: "elaboration", title: "A", after: [], builds: ["b1"], agreed_by: "EE-1" }],
  };
  const afterSameCitation: Roadmap = {
    plan: before.plan,
    items: [{ id: "a", phase: 0, lifecycle_phase: "construction", title: "A", after: [], builds: ["b1"], agreed_by: "EE-1" }],
  };
  assert.ok(planChanges(before, afterSameCitation, []).some((m) => m.includes("changes what was agreed")));
});

test("report() and criticalPath() organize each Release by inception -> elaboration -> construction -> transition with V-Model exit gates", () => {
  const r: Roadmap = {
    plan: { says: "", products: [{ id: "daedalus", title: "Daedalus" }], phases: [{ product: "daedalus", phase: 1, title: "Daedalus Core" }], agreed_by: "EE-1" },
    items: [
      { id: "rel", product: "daedalus", phase: 1, lifecycle_phase: "transition", title: "Release", after: ["feat"], builds: ["b3"], agreed_by: "EE-1" },
      { id: "feat", product: "daedalus", phase: 1, lifecycle_phase: "construction", title: "Feature", after: ["skel"], builds: ["b2"], agreed_by: "EE-1" },
      { id: "skel", product: "daedalus", phase: 1, lifecycle_phase: "elaboration", title: "Skeleton", after: ["scope"], builds: ["b1"], agreed_by: "EE-1" },
      { id: "scope", product: "daedalus", phase: 1, lifecycle_phase: "inception", title: "Scope", after: [], builds: ["b0"], agreed_by: "EE-1" },
    ],
  };
  const derived = derive(r, { views: new Map(), decisions: new Map(), builds: new Set(["b0", "b1"]) });
  const rep = report(derived).join("\n");
  assert.match(rep, /Release daedalus 1\. Daedalus Core/);
  assert.ok(rep.indexOf("Lifecycle phase: Inception") < rep.indexOf("Lifecycle phase: Elaboration"));
  assert.ok(rep.indexOf("Lifecycle phase: Elaboration") < rep.indexOf("Lifecycle phase: Construction"));
  assert.ok(rep.indexOf("Lifecycle phase: Construction") < rep.indexOf("Lifecycle phase: Transition"));
  assert.match(rep, /feat: building \[gate: integration\]/);
  assert.match(rep, /rel: waiting \[gate: acceptance_validation\]/);

  const cp = criticalPath(derived).join("\n");
  assert.match(cp, /Release daedalus 1\. Daedalus Core/);
  assert.ok(cp.indexOf("Inception [exit gate: system_verification]:") < cp.indexOf("Elaboration [exit gate: system_verification]:"));
  assert.ok(cp.indexOf("Elaboration [exit gate: system_verification]:") < cp.indexOf("Construction [exit gate: integration]:"));
  assert.ok(cp.indexOf("Construction [exit gate: integration]:") < cp.indexOf("Transition [exit gate: acceptance_validation]:"));
});

test("createStarterRoadmapPlan and scaffoldRoadmap ship valid lifecycle defaults out of the box for any Daedalus consumer", async () => {
  const starter = createStarterRoadmapPlan({ productId: "acme", productTitle: "Acme", agreedBy: "EE-1" });
  assert.deepEqual(problems(starter), []);
  assert.deepEqual(starter.items.map((i) => i.lifecycle_phase), ["inception", "elaboration", "construction", "transition"]);
  assert.deepEqual(starter.items.map((i) => i.verification_level), ["system_verification", "system_verification", "integration", "acceptance_validation"]);

  const store = new Map<string, string>();
  const first = await Effect.runPromise(
    Effect.provide(scaffoldRoadmap("/repo", { productId: "acme", productTitle: "Acme", agreedBy: "EE-1" }), memFs(store)),
  );
  assert.equal(first.wrote.length, 5);
  assert.ok(store.has("/repo/docs/master/roadmap/plan.json"));
  assert.ok(store.has("/repo/docs/master/roadmap/items/acme-elaboration.json"));

  const second = await Effect.runPromise(
    Effect.provide(scaffoldRoadmap("/repo", { productId: "acme", productTitle: "Acme", agreedBy: "EE-1" }), memFs(store)),
  );
  assert.deepEqual(second.wrote, []);
});

import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { execFileSync } from "node:child_process";

test("--init-roadmap CLI wires scaffoldRoadmap end to end and produces a valid plan under problems(), planChanges(), and derive()", () => {
  const starter = createStarterRoadmapPlan({ productId: "acme", productTitle: "Acme", agreedBy: "EE-1" });
  assert.deepEqual(problems(starter), []);
  assert.deepEqual(planChanges(undefined, starter, []), []);
  const [rel0] = derive(starter, { views: new Map(), decisions: new Map(), builds: new Set() });
  assert.equal(rel0!.items[0]!.state, "building");
  assert.equal(rel0!.items[1]!.state, "waiting");

  const dir = mkdtempSync(join(tmpdir(), "daedalus-init-roadmap-"));
  try {
    const script = new URL("./roadmap-state.ts", import.meta.url).pathname;
    const out1 = execFileSync(process.execPath, [
      script, "--init-roadmap", "--product", "acme", "--title", "Acme", "--agreed-by", "EE-1", "--root", dir,
    ], { encoding: "utf8" });
    assert.ok(out1.includes("wrote docs/master/roadmap/plan.json"));
    assert.ok(out1.includes("wrote docs/master/roadmap/items/acme-transition.json"));
    const out2 = execFileSync(process.execPath, [
      script, "--init-roadmap", "--product", "acme", "--title", "Acme", "--agreed-by", "EE-1", "--root", dir,
    ], { encoding: "utf8" });
    assert.match(out2, /0 files written/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("Truthful: at every commit of a real repository the shown state is the one its records give, when a view moves forward and when it moves back", async () => {
  const root = mkdtempSync(join(tmpdir(), "roadmap-truthful-"));
  try {
    const git = (...args: string[]): string => execFileSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" }).trim();
    /** Writes the files, removes the ones given as null, and commits. */
    const commit = (says: string, files: Record<string, string | null>): string => {
      for (const [path, text] of Object.entries(files)) {
        if (text === null) { rmSync(join(root, path)); continue; }
        mkdirSync(dirname(join(root, path)), { recursive: true });
        writeFileSync(join(root, path), text);
      }
      git("add", "--all");
      git("commit", "--quiet", "--allow-empty", "--message", says);
      return git("rev-parse", "HEAD");
    };
    const shown = async (ref: string) => {
      const { phases } = await runPromise(roadmapState(root, ref));
      const printed = report(phases);
      const [first, second] = phases.flatMap((p) => p.items);
      return { first: first!.state, second: second!.state, phases: phases.map((p) => p.state), printed: ["first", "second"].map((id) => /: ([a-z-]+)/.exec(printed.find((l) => l.trim().startsWith(`${id}:`)) ?? "")?.[1]) };
    };
    const B1 = "docs/master/B1-one/README.md", B2 = "docs/master/B2-two/README.md";
    const NO_TABLE = "packages/daedalus/src/checks/gap-table/b1.json", OPEN_LINE = "docs/debt/not-built/1--docs__master__B1-one__README.md.json";
    const item = (id: string, over: object): string => JSON.stringify({ id, title: id, agreed_by: "EE-1", ...over });
    git("init", "--quiet", "--initial-branch=main");
    // Somebody typed a state into the first item's record. Nothing may show it.
    commit("the plan", {
      "docs/master/roadmap/plan.json": JSON.stringify({ says: "", phases: [{ phase: 0, title: "zero" }, { phase: 1, title: "one" }], agreed_by: "EE-1" }),
      "docs/master/roadmap/items/first.json": item("first", { phase: 0, after: [], views: ["B1"], state: "done" }),
      "docs/master/roadmap/items/second.json": item("second", { phase: 1, after: ["first"], views: ["B2"] }),
    });
    const walk: readonly (readonly [string, Record<string, string | null>, string, string])[] = [
      ["no view yet", {}, "undesigned", "waiting"],
      ["the first view is written", { [B1]: readme("folded", "no", "design definition") }, "undesigned", "waiting"],
      ["it is verified, with no gap table", { [B1]: readme("verified by Torian", "no", "design definition"), [NO_TABLE]: JSON.stringify({ missing: "view:B1" }) }, "gapped", "waiting"],
      ["its gap table is there", { [NO_TABLE]: null }, "building", "waiting"],
      ["it is built, with one line open", { [B1]: readme("verified by Torian", "yes", "implemented and verified"), [OPEN_LINE]: "{}" }, "built", "waiting"],
      ["the second view is finished first", { [B2]: readme("verified by Torian", "yes", "implemented and verified") }, "built", "waiting"],
      ["the line is closed", { [OPEN_LINE]: null }, "done", "done"],
      ["a line opens again", { [OPEN_LINE]: "{}" }, "built", "waiting"],
      ["the first view is reopened", { [OPEN_LINE]: null, [B1]: readme("reopened", "yes", "implemented and verified") }, "undesigned", "waiting"],
      ["it is verified again", { [B1]: readme("verified by Torian", "yes", "implemented and verified") }, "done", "done"],
      ["the second view goes back to building", { [B2]: readme("verified by Torian", "no", "design definition") }, "done", "building"],
    ];
    const commits: string[] = [];
    for (const [says, files, first, second] of walk) {
      commits.push(commit(says, files));
      assert.deepEqual(await shown("HEAD"), { first, second, phases: [first, second], printed: [first, second] }, says);
    }
    const again = await Promise.all(commits.map((c) => shown(c)));
    assert.deepEqual(again.map((s) => [s.first, s.second]), walk.map(([, , first, second]) => [first, second]), "each commit still shows its own state, read in any order");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
