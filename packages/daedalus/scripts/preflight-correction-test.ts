// The preflight (D11 gates 5 and 6): a build corrects one of its own locked tests, because a person agreed something the
// test contradicts. The build's spec says so in one line of `corrections`: the file, the commit it is right again at,
// what changed and the decision that agreed it, in force on main. The preflight then holds the file to that commit,
// prints the decision and the difference for the reviewer, and still asks that the corrected test fails without the
// build. Without such a line the change is refused as before. Every case is a real repository, and the check is
// `preflight.ts` in a process of its own.
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";

const PREFLIGHT = new URL("./preflight.ts", import.meta.url).pathname;
const RECORD = "docs/master/daedalus/builds/b2.json", TEST = "src/add-test.mjs", OTHER = "src/zero-test.mjs", BODY = "src/add.mjs";
const folders: string[] = [];
after(() => { for (const f of folders) rmSync(f, { recursive: true, force: true }); });

type Texts = Readonly<Record<string, string>>;
interface Correction { readonly file: string; readonly at: string; readonly what: string; readonly agreed_by: string }

const asserts = (sum: number, from = "./add.mjs"): string =>
  [`import { add } from "${from}";`, 'import assert from "node:assert/strict";', "", "// one", "// two", "// three", "", `assert.equal(add(2, 3), ${sum});`, ""].join("\n");
const ZERO = 'import { add } from "./add.mjs";\nif (add(0, 0) !== 0) process.exit(1);\n';
const body = (text: string): Texts => ({ [BODY]: `export const add = (a, b) => ${text};\n` });

/** A build with two locked tests, built and passing; then somebody agrees that add multiplies, which contradicts TEST. */
function built() {
  const root = mkdtempSync(join(tmpdir(), "correction-"));
  folders.push(root);
  const git = (...args: string[]): string => {
    const r = spawnSync("git", ["-c", "user.name=a", "-c", "user.email=a@example.test", ...args], { cwd: root, encoding: "utf8" });
    assert.equal(r.status, 0, `git ${args.join(" ")}: ${r.stderr}`);
    return r.stdout.trim();
  };
  const commit = (texts: Texts): string => {
    for (const [path, text] of Object.entries(texts)) { mkdirSync(dirname(join(root, path)), { recursive: true }); writeFileSync(join(root, path), text); }
    git("add", "--all");
    git("commit", "--quiet", "--allow-empty", "--message", Object.keys(texts).join(", "));
    return git("rev-parse", "HEAD");
  };
  const record = (over: { readonly skeleton?: string; readonly corrections?: readonly Correction[] }): Texts => ({ [RECORD]: JSON.stringify({
    id: "b2", realizes: ["D11"], five_step: "e1", decisions: ["EE-1"], no_design: "a test",
    spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: [TEST, OTHER], skeleton: "", frozen: [TEST, OTHER], agreed_by: "cmsg_1", ...over },
  }) });
  git("init", "--quiet", "--initial-branch=main");
  commit({
    "docs/master/D11-build-readiness/README.md": "| Fold pass | verified by Torian |\n", "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }),
    "docs/decisions/EE-2.json": JSON.stringify({ status: "in-force", decision: "Add multiplies" }), "docs/decisions/EE-3.json": JSON.stringify({ status: "superseded", decision: "Add divides" }),
    "docs/master/five-step/e1.json": JSON.stringify({ id: "e1", date: "2026-12-26", lines: [{ paths: "src/**", verdict: "add", why: "a test" }] }),
    "docs/master/no-spec-builds.json": JSON.stringify({ about: "builds older than specs", builds: [] }),
  });
  git("switch", "--quiet", "--create", "build");
  const skeleton = commit({ ...body("undefined"), [TEST]: asserts(5), [OTHER]: ZERO, ...record({}) });
  commit({ ...body("a + b"), ...record({ skeleton }) });
  const check = () => {
    const args = [PREFLIGHT, "--root", root, "--base", "main", "--head", "build"];
    const json = spawnSync(process.execPath, [...args, "--json"], { encoding: "utf8" });
    assert.ok(json.stdout.startsWith("{"), json.stdout + json.stderr);
    const { failing } = JSON.parse(json.stdout) as { failing: string[] };
    return { merges: json.status === 0, failing, text: spawnSync(process.execPath, args, { encoding: "utf8" }).stdout };
  };
  const correct = (at: string, over: Partial<Correction> = {}) =>
    commit(record({ skeleton, corrections: [{ file: TEST, at, what: "add multiplies, as agreed", agreed_by: "EE-2", ...over }] }));
  return { git, commit, check, correct, skeleton };
}

test("a recorded correction passes, also when the code was right first and another locked test already passes, and the reviewer sees what changed", () => {
  const b = built();
  b.correct(b.commit({ ...body("a * b"), [TEST]: asserts(6) }));
  const r = b.check();
  assert.deepEqual(r.failing, []);
  assert.equal(r.merges, true);
  for (const shown of [TEST, "add multiplies, as agreed", "EE-2", "Add multiplies", "-assert.equal(add(2, 3), 5);", "+assert.equal(add(2, 3), 6);"]) assert.ok(r.text.includes(shown), `${shown} is not in:\n${r.text}`);
});
test("the same change with no correction in the record is refused", () => {
  const b = built();
  b.commit({ ...body("a * b"), [TEST]: asserts(6) });
  assert.deepEqual(b.check().failing, ["frozen/b2"]);
});
test("a locked file the correction does not name is still refused", () => {
  const b = built();
  b.correct(b.commit({ ...body("a * b"), [TEST]: asserts(6), [OTHER]: `${ZERO}// changed\n` }));
  assert.deepEqual(b.check().failing, ["frozen/b2"]);
});
test("a change to the file after the commit the correction names is refused", () => {
  const b = built();
  b.correct(b.commit({ ...body("a * b"), [TEST]: asserts(6) }));
  b.commit({ [TEST]: `${asserts(6)}// one more\n` });
  assert.deepEqual(b.check().failing, ["frozen/b2"]);
});
test("a correction that empties the test is refused: the corrected test must still fail without the build", () => {
  const b = built();
  b.correct(b.commit({ ...body("a * b"), [TEST]: "// nothing left to check\n" }));
  assert.deepEqual(b.check().failing, [`test/${TEST}`]);
});
test("a correction with no agreement of its own, with nothing said, or at a commit this change does not hold is refused", () => {
  for (const over of [{ agreed_by: "cmsg_1" }, { agreed_by: "" }, { agreed_by: "we talked" }, { what: "  " }, { at: "0123456789abcdef0123456789abcdef01234567" }]) {
    const b = built();
    b.correct(b.commit({ ...body("a * b"), [TEST]: asserts(6) }), over);
    const r = b.check();
    assert.equal(r.merges, false, JSON.stringify(over));
    assert.ok(r.failing.includes(`agreed/b2/${TEST}`), `${JSON.stringify(over)}: ${r.failing.join(", ")}`);
  }
});
test("a correction that cites a message, or a decision main does not hold in force, is refused", () => {
  const added = { "docs/decisions/EE-4.json": JSON.stringify({ status: "in-force", decision: "Add multiplies" }) };
  for (const [agreed_by, more] of [["cmsg_2", {}], ["EE-3", {}], ["EE-9", {}], ["EE-4", added]] as const) {
    const b = built();
    b.correct(b.commit({ ...body("a * b"), [TEST]: asserts(6), ...more }), { agreed_by });
    assert.ok(b.check().failing.includes(`agreed/b2/${TEST}`), agreed_by);
  }
});
test("main changes another part of the corrected file and is merged in: the correction still holds", () => {
  const b = built();
  // Main has to hold the file for that, so it holds it as the skeleton has it, and the build takes main in.
  b.git("switch", "--quiet", "main");
  b.commit({ [TEST]: asserts(5) });
  b.git("switch", "--quiet", "build");
  b.git("merge", "--quiet", "--no-edit", "main");
  b.correct(b.commit({ ...body("a * b"), [TEST]: asserts(6) }));
  b.git("switch", "--quiet", "main");
  b.commit({ [TEST]: asserts(5, "./../src/add.mjs") });
  b.git("switch", "--quiet", "build");
  b.git("merge", "--quiet", "--no-edit", "main");
  assert.deepEqual(b.check().failing, []);
});
