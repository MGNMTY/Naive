// The build kind's rule (EE-339, D11): the state is the first unmet gate, read in order, and a build has no events.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { EdgeKind, Effective, NodeId } from "../../../../statechart/src/machine.ts";
import { buildState, GATES, REGISTERED } from "./build.ts";

const node = (id: string, done: boolean): Effective => ({
  id: id as NodeId, own: { s: "x", data: null, causes: [] }, stage: done ? "done" : "open", standing: "sound", level: null, capped_by: [], causes: [],
});
const edges = (m: Partial<Record<EdgeKind, Effective[]>>) => (e: EdgeKind) => m[e] ?? [];
const all = { requires: [node("view/D11", true)], contains: [node("path/a.ts", true)], "naive:cites": [node("decision/EE-1", true)] };

test("ready when every gate holds", () => {
  assert.deepEqual(buildState(edges(all)), { s: "ready", data: { gate: null, failing: [] } });
});
test("each gate fails as its own state and names what fails it", () => {
  assert.equal(buildState(edges({ ...all, requires: [node("view/D11", false)] })).s, "unplanned");
  const designed = buildState(edges({ ...all, contains: [node("path/a.ts", true), node("path/b.ts", false)] }));
  assert.equal(designed.s, "designed");
  assert.deepEqual(designed.data.failing, ["path/b.ts"]);
  assert.equal(buildState(edges({ ...all, "naive:cites": [node("decision/EE-1", false)] })).s, "passed");
});
test("the first unmet gate wins, in the table's order", () => {
  const r = buildState(edges({ requires: [node("view/D11", false)], contains: [node("path/b.ts", false)], "naive:cites": [node("decision/EE-1", false)] }));
  assert.equal(r.s, "unplanned");
  assert.equal(r.data.gate, GATES[0].gate);
});
test("the TLC bug path: a new uncovered path after ready makes it designed again, because nothing is stored", () => {
  assert.equal(buildState(edges(all)).s, "ready");
  assert.equal(buildState(edges({ ...all, contains: [...all.contains, node("path/new.ts", false)] })).s, "designed");
});
test("a build has no events: every event is refused", () => {
  const [k] = REGISTERED;
  assert.equal(k!.source, "edges");
  assert.equal(k!.stepRaw({ s: "ready", data: null, causes: [] }, "merge", {}, { actor: { kind: "person", id: "p", verified: true }, at: "2026-01-01T00:00:00Z" as never, depends: () => [], override: null, party: () => false, admitted: false }).refused?.rule, "no-event");
});

// Gates 4 to 6 (D11 build specs, docs/master/daedalus/models/build-spec/). Written before the bodies: the acceptance tests of
// docs/master/daedalus/builds/d11-gates-4-6.json.
const spec = {
  requires: [node("build-record", true), node("view/D11", true), node("spec/b", true), node("model/build-spec/BuildSpec.cfg", true),
    node("skeleton/abc", true), node("agreed/b", true), node("spec-hash/b", true), node("test/packages/daedalus/scripts/preflight-test.ts", true), node("frozen/b", true)],
  contains: [node("path/a.ts", true)], "naive:cites": [node("decision/EE-1", true)],
};
const without = (id: string) => ({ ...spec, requires: spec.requires.map((n) => n.id === id ? node(id, false) : n) });

test("spec 1: ready only when all six gates hold", () => {
  assert.equal(GATES.length, 6);
  assert.equal(buildState(edges(spec)).s, "ready");
});
test("spec 2: each new gate fails as its own state and names its node", () => {
  const decided = buildState(edges(without("model/build-spec/BuildSpec.cfg")));
  assert.equal(decided.s, "decided");
  assert.deepEqual(decided.data.failing, ["model/build-spec/BuildSpec.cfg"]);
  assert.equal(buildState(edges(without("agreed/b"))).s, "modeled");
  assert.equal(buildState(edges(without("test/packages/daedalus/scripts/preflight-test.ts"))).s, "encoded");
});
test("spec 3: the first unmet gate wins across all six; a later gate's node never fails an earlier gate", () => {
  const r = buildState(edges({ ...without("frozen/b"), requires: without("frozen/b").requires.map((n) => n.id === "spec/b" ? node("spec/b", false) : n) }));
  assert.equal(r.s, "decided");
  assert.deepEqual(r.data.failing, ["spec/b"]);
  assert.equal(buildState(edges({ ...without("frozen/b"), contains: [node("path/a.ts", false)] })).s, "designed");
});
test("spec 4: BuildSpecNoFreeze, a frozen test changed after the skeleton, is encoded and never ready", () => {
  const r = buildState(edges(without("frozen/b")));
  assert.equal(r.s, "encoded");
  assert.equal(r.data.gate, GATES[5].gate);
});
test("spec 5: BuildSpecNoVersion, the spec amended after the skeleton, is modeled until a new skeleton and agreement", () => {
  const r = buildState(edges(without("spec-hash/b")));
  assert.equal(r.s, "modeled");
  assert.deepEqual(r.data.failing, ["spec-hash/b"]);
});
test("spec: the kind lists all seven states", () => {
  const [k] = REGISTERED;
  assert.deepEqual(k!.table.states.map((s) => s.s), ["unplanned", "designed", "passed", "decided", "modeled", "encoded", "ready"]);
});

// The gates on real repositories: main and a change are commits in a temporary folder, and the check is the one main
// requires, `preflight.ts`, in a process of its own. A change merges when it exits 0.
const PREFLIGHT = new URL("../../../../daedalus/scripts/preflight.ts", import.meta.url).pathname;
const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });

type Files = Record<string, string>;
function repository(): { git: (...args: string[]) => string; commit: (files: Files) => string; check: (head: string) => { merges: boolean; state: string; failing: string[] } } {
  const root = mkdtempSync(join(tmpdir(), "build-rules-"));
  folders.push(root);
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  git("init", "--quiet", "--initial-branch=main");
  return {
    git,
    commit: (files) => {
      for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
      git("add", "--all");
      git("commit", "--quiet", "--message", Object.keys(files).join(", "));
      return git("rev-parse", "HEAD");
    },
    check: (head) => {
      const r = spawnSync(process.execPath, [PREFLIGHT, "--root", root, "--base", "main", "--head", head, "--json"], { encoding: "utf8" });
      assert.ok(r.stdout.startsWith("{"), r.stdout + r.stderr);
      const { state, failing } = JSON.parse(r.stdout) as { state: string; failing: string[] };
      return { merges: r.status === 0, state, failing };
    },
  };
}
const VIEW = "docs/master/D11-build-readiness/README.md", FIVE = "docs/master/five-step/e1.json", DECISION = "docs/decisions/EE-1.json", NO_SPEC = "docs/master/no-spec-builds.json";
const readme = (fold: string): string => `| Fold pass | ${fold} |\n`;
const fiveStep = (...paths: string[]): string => JSON.stringify({ id: "e1", date: "2026-12-15", lines: paths.map((p) => ({ paths: p, verdict: "add", why: "a test" })) });
const decided = (status: string): string => JSON.stringify({ status });
const stopped = (state: string, ...failing: string[]) => ({ merges: false, state, failing });
const merges = { merges: true, state: "ready", failing: [] };

test("a change merges only while its view, its paths and its decisions all stand, on main or in the change, read again at every commit", () => {
  const { git, commit, check } = repository();
  const onMain = (files: Files): void => { git("switch", "--quiet", "main"); commit(files); git("switch", "--quiet", "work"); };
  commit({ [VIEW]: readme("folded"), [FIVE]: fiveStep("src/other/**"), [DECISION]: decided("proposed"), [NO_SPEC]: JSON.stringify({ about: "builds older than specs", builds: ["b1"] }) });
  git("switch", "--quiet", "--create", "work");
  commit({ "src/a.ts": "export const a = 1;\n", "docs/master/daedalus/builds/b1.json": JSON.stringify({ id: "b1", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"] }) });
  assert.deepEqual(check("work"), stopped("unplanned", "view/D11"));

  git("switch", "--quiet", "--create", "helps-itself");
  commit({ [VIEW]: readme("verified by me"), [FIVE]: fiveStep("src/**"), [DECISION]: decided("in-force") });
  assert.deepEqual(check("helps-itself"), merges, "the plan may arrive with the code (EE-777)");
  commit({ [VIEW]: readme("folded") });
  assert.deepEqual(check("helps-itself"), stopped("unplanned", "view/D11"), "a view the change leaves unverified");

  onMain({ [VIEW]: readme("verified by Torian") });
  assert.deepEqual(check("work"), stopped("designed", "path/src/a.ts"));
  onMain({ [FIVE]: fiveStep("src/a.ts") });
  assert.deepEqual(check("work"), stopped("passed", "decision/EE-1"));
  onMain({ [DECISION]: decided("in-force") });
  assert.deepEqual(check("work"), merges);

  commit({ "src/b.ts": "export const b = 1;\n" });
  assert.deepEqual(check("work"), stopped("designed", "path/src/b.ts"), "a push after ready is judged afresh");
  onMain({ [FIVE]: fiveStep("src/a.ts", "src/b.ts") });
  assert.deepEqual(check("work"), merges);
  onMain({ [VIEW]: readme("reopened") });
  assert.deepEqual(check("work"), stopped("unplanned", "view/D11"));
  onMain({ [VIEW]: readme("verified by Torian"), [DECISION]: decided("superseded") });
  assert.deepEqual(check("work"), stopped("passed", "decision/EE-1"));
});

test("a build whose spec freezes its tests merges only with those tests and that spec, unchanged since the skeleton and passing", () => {
  const { git, commit, check } = repository();
  const TEST = "src/add-test.mjs", RECORD = "docs/master/daedalus/builds/b2.json";
  const asserts = (sum: number): string => `import assert from "node:assert/strict";\nimport { add } from "./add.mjs";\nassert.equal(add(2, 3), ${sum});\n`;
  const body = (text: string): Files => ({ "src/add.mjs": `export const add = (a, b) => ${text};\n` });
  const spec = { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST], skeleton: "", frozen: [TEST], agreed_by: "EE-1" };
  const record = (over: Partial<Record<keyof typeof spec, unknown>>): Files => ({ [RECORD]: JSON.stringify({ id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test", spec: { ...spec, ...over } }) });
  commit({ [VIEW]: readme("verified by Torian"), [FIVE]: fiveStep("src/**"), [DECISION]: decided("in-force"), [NO_SPEC]: JSON.stringify({ about: "builds older than specs", builds: [] }) });
  git("switch", "--quiet", "--create", "skeleton");
  const skeleton = commit({ ...body("undefined"), [TEST]: asserts(5), ...record({}) });
  commit(record({ skeleton }));
  assert.deepEqual(check("skeleton"), stopped("encoded", `test/${TEST}`), "an empty body");

  const from = (branch: string, files: Files) => { git("switch", "--quiet", "--create", branch, "skeleton"); commit(files); return check(branch); };
  assert.deepEqual(from("right", body("a + b")), merges);
  assert.deepEqual(from("wrong", body("a - b")), stopped("encoded", `test/${TEST}`));
  assert.deepEqual(from("weakened", { ...body("a - b"), [TEST]: asserts(-1) }), stopped("encoded", "frozen/b2"), "the test was bent to the code");
  assert.deepEqual(from("amended", { ...body("a + b"), ...record({ skeleton, edge_cases: [{ source: "x", case: "a new one", test: TEST }] }) }), stopped("modeled", "agreed/b2", "spec-hash/b2"));
  assert.deepEqual(from("thawed", { ...body("a - b"), [TEST]: asserts(-1), ...record({ skeleton, frozen: [] }) }), stopped("modeled", "agreed/b2", "spec-hash/b2"), "the frozen list is part of the spec");
  assert.deepEqual(from("not-agreed", { ...body("a + b"), ...record({ skeleton, agreed_by: "" }) }), stopped("modeled", "agreed/b2"));
});
