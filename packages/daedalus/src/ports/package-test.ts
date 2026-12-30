// The package, installed in a repository that is not Naive's (EE-790): it is packed, unpacked under node_modules of a
// small repository made here, and every command is started from there. Nothing is fetched and nothing is published:
// the outside packages it needs are linked from this repository.
//
//   node packages/daedalus/src/ports/package-test.ts
import assert from "node:assert/strict";
import { spawn, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";
import { runPromise } from "../../../effect-base/src/run.ts";
import { contents, FROM_NAIVE, pack } from "../../scripts/pack.ts";
import { isSetUp } from "../../scripts/preflight.ts";
import { NEEDS, notApplicable } from "../rules/applies.ts";
import { RULES } from "../rules/registry.ts";
import { isInstalled, ownPath, repositoryOf } from "../where.ts";
import { emptied, LISTS } from "./init.ts";

const REPO = fileURLToPath(new URL("../../../..", import.meta.url));
let tmp = "", site = "";

const git = (...args: readonly string[]): string => {
  const r = spawnSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.test", ...args], { cwd: site, encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  return r.stdout.trim();
};
const write = (path: string, text: string): void => { mkdirSync(dirname(join(site, path)), { recursive: true }); writeFileSync(join(site, path), text); };
const commit = (message: string): string => { git("add", "-A"); git("commit", "-qm", message); return git("rev-parse", "HEAD"); };
const daedalus = (...args: readonly string[]) => {
  const r = spawnSync(process.execPath, [join(site, "node_modules/daedalus/packages/daedalus/src/ports/bin.mjs"), ...args], { cwd: site, encoding: "utf8" });
  return { status: r.status, out: r.stdout + r.stderr };
};

let start = "", setUp = "";

before(async () => {
  tmp = mkdtempSync(join(tmpdir(), "daedalus-package-test-"));
  // A folder a person might really use: with a space and a letter outside ASCII in its path.
  site = join(tmp, "my café", "shop");
  const { file } = await runPromise(pack(REPO, tmp));
  mkdirSync(join(site, "node_modules"), { recursive: true });
  assert.equal(spawnSync("tar", ["xzf", file, "-C", tmp]).status, 0);
  renameSync(join(tmp, "package"), join(site, "node_modules/daedalus"));
  const needs = (JSON.parse(readFileSync(join(site, "node_modules/daedalus/package.json"), "utf8")) as { dependencies: Record<string, string> }).dependencies;
  for (const name of Object.keys(needs)) {
    mkdirSync(dirname(join(site, "node_modules", name)), { recursive: true });
    symlinkSync(join(REPO, "node_modules", name), join(site, "node_modules", name));
  }
  git("init", "-q", "-b", "main");
  git("remote", "add", "origin", "https://github.com/example/shop.git");
  write(".gitignore", "node_modules\n");
  write("package.json", '{ "name": "shop", "type": "module" }\n');
  write("README.md", "# Shop\n");
  start = commit("A shop");
});
after(() => rmSync(tmp, { recursive: true, force: true }));

test("a kit under node_modules judges the folder it is started in, and any other kit its own repository", () => {
  assert.equal(isInstalled("/shop/node_modules/daedalus/"), true);
  assert.equal(isInstalled("/work/naive/"), false);
  assert.equal(repositoryOf("/shop/node_modules/daedalus/", "/shop"), "/shop/");
  assert.equal(repositoryOf("/work/naive", "/elsewhere"), "/work/naive/");
  assert.equal(ownPath("packages/daedalus/src/checks/groundwork.json", true), ".daedalus/checks/groundwork.json");
  assert.equal(ownPath("packages/daedalus/scripts/layers.json", true), ".daedalus/layers.json");
  assert.equal(ownPath("packages/daedalus/scripts/layers.json", false), "packages/daedalus/scripts/layers.json");
});

test("every rule about a repository says what it reads, and this repository holds each of those", () => {
  const about = RULES.filter((r) => !r.retired && (r.subject === "tree" || r.subject === "binding") && r.run._tag === "command" && r.run.argv.length > 0).map((r) => r.id);
  assert.deepEqual(about.filter((id) => NEEDS[id] === undefined && id !== "daedalus:draft"), []);
  assert.deepEqual(Object.keys(NEEDS).filter((id) => !RULES.some((r) => r.id === id)), []);
  assert.deepEqual(Object.values(NEEDS).flat().filter((path) => !existsSync(join(REPO, path))), []);
});

test("a rule about Naive's product or the kit's own code never applies elsewhere; another applies once its parts are there", () => {
  const rule = (subject: string) => RULES.find((r) => r.subject === subject && r.run._tag === "command" && r.run.argv.length > 0 && r.id !== "daedalus:draft")!;
  assert.match(notApplicable(rule("product"), []) ?? "", /Naive's own product/);
  assert.match(notApplicable(rule("kit"), []) ?? "", /Daedalus's own code/);
  assert.equal(notApplicable(rule("tree"), []), null);
  assert.equal(notApplicable(rule("tree"), ["docs/x"]), "this repository has no docs/x");
});

test("the package holds the files of Naive it names and no other", async () => {
  const code = (await runPromise(contents(REPO))).filter((e) => e.kind === "compile" && e.path.startsWith("packages/naive/")).map((e) => e.path);
  assert.deepEqual(code.toSorted(), FROM_NAIVE.toSorted());
});

test("init writes what is missing, empty, and the second time nothing", () => {
  const first = daedalus("init");
  assert.equal(first.status, 0, first.out);
  for (const list of LISTS) {
    const own = JSON.parse(readFileSync(join(site, ownPath(list, true)), "utf8")) as unknown;
    assert.deepEqual(own, emptied(JSON.parse(readFileSync(join(REPO, list), "utf8"))), list);
  }
  const manifest = JSON.parse(readFileSync(join(site, "daedalus.manifest.json"), "utf8")) as { owner: string; repo: string };
  assert.deepEqual([manifest.owner, manifest.repo], ["example", "shop"]);
  write("daedalus.manifest.json", `${JSON.stringify({ ...manifest, visibility: "public" }, null, 2)}\n`);
  assert.match(daedalus("init").out, /nothing to do/);
  assert.match(readFileSync(join(site, "daedalus.manifest.json"), "utf8"), /"public"/);
  setUp = commit("Set up Daedalus");
});

test("in a new repository every rule passes or says why it does not apply", () => {
  const text = daedalus("check", "all", "--text", "--base", start, "--head", setUp);
  assert.equal(text.status, 0, text.out);
  assert.match(text.out, /^\d+ passed, 0 failed, 0 could not run, \d+ do not apply to this repository$/m);
  const log = JSON.parse(daedalus("check", "all", "--base", start, "--head", setUp).out) as { runs: { results: { kind: string; ruleId: string; message: { text: string } }[] }[] };
  const results = log.runs[0]!.results;
  assert.deepEqual(new Set(results.map((r) => r.ruleId)), new Set(RULES.filter((r) => !r.retired).map((r) => r.id)));
  for (const r of results.filter((x) => x.kind === "notApplicable")) assert.match(r.message.text, /it is about|has no|it reads one page|no check is written/, r.ruleId);
});

test("code with no plan is refused, planned code is accepted, and a changed locked test is refused", () => {
  write("lib/greet.js", "export const greet = (name) => `Hello, ${name}.`;\n");
  const bare = commit("A greeting");
  const refused = daedalus("preflight", "--base", setUp, "--head", bare);
  assert.equal(refused.status, 1);
  assert.match(refused.out, /a change to code with no build record: unplanned/);

  git("reset", "-q", "--hard", setUp);
  write("docs/master/T1-greeting/README.md", "# Greeting\n\n| Field | Value |\n|---|---|\n| Fold pass | verified by TEST |\n");
  write("docs/master/five-step/greeting.json", JSON.stringify({ id: "greeting", date: "2026-12-30", lines: [{ paths: "lib/**", verdict: "add", why: "The greeting." }] }));
  write("lib/greet-test.js", 'import assert from "node:assert/strict";\nimport { greet } from "./greet.js";\nassert.equal(greet("Ada"), "Hello, Ada.");\n');
  write("lib/greet.js", 'export const greet = () => { throw new Error("not written"); };\n');
  const record = (skeleton: string) => write("docs/master/builds/greeting.json", JSON.stringify({ id: "greeting", realizes: ["T1"], five_step: "greeting", decisions: [], no_design: "One function.", spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: ["lib/greet-test.js"], skeleton, frozen: ["lib/greet-test.js"], agreed_by: "cmsg_TEST" } }));
  record("");
  record(commit("The plan and the test"));
  write("lib/greet.js", "export const greet = (name) => `Hello, ${name}.`;\n");
  const built = daedalus("preflight", "--base", setUp, "--head", commit("The greeting"));
  assert.equal(built.status, 0, built.out);
  assert.match(built.out, /build greeting: ready/);

  write("lib/greet-test.js", "");
  const loosened = daedalus("preflight", "--base", setUp, "--head", commit("An empty test"));
  assert.equal(loosened.status, 1);
  assert.match(loosened.out, /frozen\/greeting/);
  git("reset", "-q", "--hard", setUp);
});

test("only the change that brings the manifest is a set-up, and later settings need a plan", () => {
  const init = [".daedalus/checks/groundwork.json", "daedalus.manifest.json", "docs/master/builds/.gitkeep", "package.json", "pnpm-lock.yaml"];
  assert.equal(isSetUp(init, false), true);
  assert.equal(isSetUp(init, true), false);
  assert.equal(isSetUp([...init, "lib/greet.js"], false), false);
  assert.equal(isSetUp([".daedalus/layers.json"], false), false);
  write(".daedalus/layers.json", '{ "layers": {} }\n');
  const later = daedalus("preflight", "--base", setUp, "--head", commit("Add a setting"));
  assert.equal(later.status, 1, later.out);
  git("reset", "-q", "--hard", setUp);
});

test("with no branch named, a change is compared with the repository's own main branch", () => {
  assert.match(daedalus("state").out, /nothing changed/);
  git("branch", "-m", "main", "master");
  assert.match(daedalus("state").out, /nothing changed/);
  git("branch", "-m", "master", "main");
});

test("a decision that names nothing that enforces it is found", () => {
  write("docs/decisions/D-001.json", JSON.stringify({ id: "D-001", date: "2026-12-30", decision: "Greet by name.", status: "in-force" }));
  const r = daedalus("check", "decisions");
  assert.equal(r.status, 1);
  assert.match(r.out, /enforcer-missing D-001/);
  assert.match(daedalus("check", "decisions-ids").out, /OK/);
  write("docs/decisions/D-001.json", JSON.stringify({ id: "D-001", date: "2026-12-30", status: "in-force" }));
  assert.match(daedalus("check", "decisions-ids").out, /must have required property 'decision'/);
  git("clean", "-qfd");
});

test("every other command starts from the package", () => {
  for (const args of [["plan"], ["pin"], ["rules", "list"], ["contract"], ["inspect"], ["query", "nodes"], ["state"]]) {
    const r = daedalus(...args);
    assert.doesNotMatch(r.out, /ERR_|Cannot find module/, args.join(" "));
    assert.equal(r.status, 0, `${args.join(" ")}: ${r.out}`);
  }
  for (const args of [["draft"], ["claims"]]) assert.match(daedalus(...args).out, /usage/i, args.join(" "));
});

test("the MCP server and the HTTP server start from the package and answer", async () => {
  const bin = join(site, "node_modules/daedalus/packages/daedalus/src/ports/bin.mjs");
  const asked = `${JSON.stringify({ jsonrpc: "2.0", id: 1, method: "tools/list" })}\n`;
  const mcp = spawnSync(process.execPath, [bin, "mcp"], { cwd: site, encoding: "utf8", input: asked });
  assert.equal(mcp.status, 0, mcp.stderr);
  assert.match(mcp.stdout, /daedalus_check_all/);

  const served = spawn(process.execPath, [bin, "serve", "--port", "0"], { cwd: site, stdio: ["ignore", "pipe", "inherit"] });
  try {
    let said = "";
    for await (const part of served.stdout) { said += String(part); if (/\(read-only\)/.test(said)) break; }
    const at = /http:\/\/127\.0\.0\.1:\d+/.exec(said)?.[0];
    assert.ok(at, said);
    assert.equal((await fetch(`${at}/v1/health`)).status, 200);
  } finally {
    served.kill();
  }
});

test("a check that is started directly in such a folder does its work, and is not passed for saying nothing", () => {
  const check = join(site, "node_modules/daedalus/packages/daedalus/src/checks/check-decisions.mjs");
  write("docs/decisions/D-001.json", JSON.stringify({ id: "D-001", date: "2026-12-30", decision: "Greet by name.", status: "in-force" }));
  const r = spawnSync(process.execPath, [check], { cwd: site, encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout + r.stderr, /enforcer-missing D-001/);
  git("clean", "-qfd");
});

test("no file of the package tells its own place in a way such a folder breaks", async () => {
  const wrong: string[] = [];
  for (const e of await runPromise(contents(REPO))) {
    if (e.kind !== "compile") continue;
    const text = readFileSync(join(REPO, e.path), "utf8");
    if (/import\.meta\.url\)\.pathname|["`]file:\/\/["$]/.test(text)) wrong.push(e.path);
  }
  assert.deepEqual(wrong, []);
});
