// The two scans of the code Daedalus builds (EE-729): no key or password in the files, and no installed package with a
// known weakness. The scanners here are STAND-INS: small shell scripts that write the log they are told to. They show
// what our own code does with a scanner's answer. That the real scanners find a planted key and a weak package is shown
// by the corpus cases daedalus:scan-secrets and daedalus:scan-packages, which run them.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runPromise } from "../../../effect-base/src/run.ts";
import { PINS } from "../../scripts/check-stack-register.ts";
import { tlaJar } from "../../scripts/tla.ts";
import { answer, rootIn } from "./answer.ts";
import * as packages from "./packages.ts";
import { pathIn, seenIn, type Seen } from "./read.ts";
import { BASELINES, moveProblems } from "../../scripts/preflight-baselines.ts";
import * as scanners from "./scanners.ts";
import * as secrets from "./secrets.ts";

type Scanner = scanners.Scanner;
const { assetFor, GITLEAKS } = scanners;
/** Every scanner the module pins, one added later included. */
const PINNED = Object.values(scanners).filter((v): v is Scanner => typeof v === "object" && "sha256" in (Object.values(v.files)[0] ?? {}));

const top = mkdtempSync(join(tmpdir(), "scan-test-"));
process.env["XDG_CACHE_HOME"] = join(top, "cache");
const cache = join(top, "cache", "naive");
mkdirSync(cache, { recursive: true });
after(() => rmSync(top, { recursive: true, force: true }));

const machine = `${process.platform}-${process.arch}`;
let made = 0;
/** A stand-in for a scanner: it notes its arguments, writes `log` where it is told to and ends with `status`. */
function standIn(over: { log?: string; status?: number; says?: string; packed?: boolean; sha256?: string; tool?: string } = {}): { scanner: Scanner; args: () => string[]; kept: string } {
  const version = `${++made}`, folder = join(top, `scanner-${version}`), noted = join(folder, "args");
  mkdirSync(folder);
  writeFileSync(join(folder, "log"), over.log ?? "");
  writeFileSync(join(folder, "tool"), over.tool ?? `#!/bin/sh
printf '%s\\n' "$@" > '${noted}'
while [ $# -gt 0 ]; do case "$1" in --report-path|--output-file) ${over.log === undefined ? ":" : `cp '${join(folder, "log")}' "$2"`};; esac; shift; done
echo '${over.says ?? ""}' >&2
exit ${over.status ?? 0}
`, { mode: 0o755 });
  const file = over.packed ? "tool.tar.gz" : "tool", kept = join(cache, `${version}-${file}`);
  if (over.packed) spawnSync("tar", ["-czf", kept, "-C", folder, "tool"]);
  else writeFileSync(kept, readFileSync(join(folder, "tool")));
  const sha256 = over.sha256 ?? createHash("sha256").update(readFileSync(kept)).digest("hex");
  const scanner: Scanner = { name: "stand-in", version, from: "https://nowhere.invalid", ...(over.packed ? { inside: "tool" } : {}), files: { [machine]: { file, sha256 } } };
  return { scanner, args: () => readFileSync(noted, "utf8").trim().split("\n"), kept };
}

/** A repository that tracks `files`, and holds `loose` beside them. */
function repo(files: Record<string, string>, loose: Record<string, string> = {}): string {
  const root = mkdtempSync(join(top, "repo-"));
  const put = (all: Record<string, string>) => { for (const [p, text] of Object.entries(all)) { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text); } };
  spawnSync("git", ["init", "-q"], { cwd: root });
  put(files);
  spawnSync("git", ["add", "-A"], { cwd: root });
  put(loose);
  return root;
}

/** A scanner's log: a rule, a file, a line and the words of each result. */
const log = (...at: [string, string, number, string][]): string => JSON.stringify({ version: "2.1.0", runs: [{ results: at.map(([ruleId, uri, startLine, text]) => ({ ruleId, message: { text }, locations: [{ physicalLocation: { artifactLocation: { uri }, region: { startLine } } }] })) }] });
const list = (...known: { file: string; kind: string; count: number }[]) => ({ [secrets.KNOWN]: JSON.stringify({ says: "a", known: known.map((k) => ({ ...k, why: "a made-up key" })) }) });
const stopped = (run: Promise<unknown>, says: RegExp) => assert.rejects(run, (e) => e instanceof CannotRun && says.test(e.message));

test("a key in a file is a finding with its file, line and kind, and the scanner's own words are never repeated", async () => {
  const s = standIn({ log: log(["aws-key", "src/a.ts", 4, "found hunter2"]), status: 3, packed: true });
  const { text, code } = await runPromise(secrets.program(["--root", repo({ "src/a.ts": "x" })], s.scanner));
  assert.equal(code, 1);
  assert.match(text, /^FAIL {2}src\/a\.ts:4: looks like a key or password \(aws-key\)/);
  assert.doesNotMatch(text, /hunter2/);
  assert.ok(s.args().includes("--redact=100"), "the key is taken out before the log is written");
  assert.ok(s.args().includes("--ignore-gitleaks-allow"), "a comment can't hide a line");
});

test("a file git does not track is no finding, and a repository that tracks nothing starts no scanner", async () => {
  const s = standIn({ log: log(["aws-key", "loose.ts", 1, "a"]), status: 3 });
  assert.deepEqual(await runPromise(secrets.secretsIn(repo({ "a.ts": "x" }, { "loose.ts": "x" }), s.scanner)), []);
  const never = standIn({ status: 9 });
  assert.deepEqual(await runPromise(secrets.secretsIn(repo({}), never.scanner)), []);
  assert.throws(never.args);
});

/** A stand-in that passes over files by their name, as Gitleaks does, and marks each other file that says PLANTED. */
const CHOOSY = `#!/bin/sh
while [ $# -gt 0 ]; do case "$1" in --report-path) out="$2";; esac; shift; done
found=$(grep -rl PLANTED . --exclude-dir=.git | grep -vE 'package-lock.json$|[.]svg$|/vendor/bundle/' | sed 's/.*/{"ruleId":"k","message":{"text":"a"},"locations":[{"physicalLocation":{"artifactLocation":{"uri":"&"},"region":{"startLine":1}}}]}/' | paste -sd, -)
echo "{\\"version\\":\\"2.1.0\\",\\"runs\\":[{\\"results\\":[$found]}]}" > "$out"
`;

test("a file Gitleaks passes over by its name is read too, and an environment file, a vendored source and a link are not", async () => {
  const holds = { "a.ts": "PLANTED", "package-lock.json": "PLANTED", "site/logo.SVG": "PLANTED", "vendor/bundle/x.rb": "PLANTED", "clean.svg": "x" };
  const root = repo({ ...holds, ".env.svg": "PLANTED", "tools/repos/a/package-lock.json": "PLANTED" }, { "loose.svg": "PLANTED" });
  symlinkSync(join(root, ".env.svg"), join(root, "link.svg"));
  writeFileSync(join(root, "gone.svg"), "PLANTED");
  spawnSync("git", ["add", "link.svg", "gone.svg"], { cwd: root });
  rmSync(join(root, "gone.svg"));
  const found = await runPromise(secrets.secretsIn(root, standIn({ tool: CHOOSY }).scanner));
  assert.deepEqual(found.map((s) => s.file).sort(), ["a.ts", "package-lock.json", "site/logo.SVG", "vendor/bundle/x.rb"]);
  for (const name of ["go.sum", "yarn.lock", "a/pnpm-lock.yaml", "poetry.lock", "gradlew.bat", "docs/a.PDF", "js/jquery-3.1.min.js", "x/venv/lib/a.py", "my-gitleaks.toml"]) assert.ok(secrets.passedOver(name), name);
  for (const name of ["a.ts", "package.json", "lib/a.ts", "vendor/a.ts", "bun.lock"]) assert.ok(!secrets.passedOver(name), name);
});

test("a scan that did not finish is never a clean one: a wrong status, no log, a log of another shape, a file that hides places, no git", async () => {
  const root = repo({ "a.ts": "x", "package-lock.json": "{}" });
  for (const scan of [(r: string, s: Scanner) => runPromise(secrets.secretsIn(r, s)), (r: string, s: Scanner) => runPromise(packages.weakPackagesIn(r, s))]) {
    await stopped(scan(root, standIn({ status: 7, log: log() }).scanner), /ended with 7/);
    await stopped(scan(root, standIn().scanner), /cannot|not found/);
    await stopped(scan(root, standIn({ log: "{}" }).scanner), /did not write a SARIF 2\.1\.0 log/);
    await stopped(scan(mkdtempSync(join(top, "bare-")), standIn().scanner), /git ls-files/);
  }
  await stopped(runPromise(secrets.secretsIn(repo({ ".gitleaksignore": "a.ts:aws-key:1" }), standIn({ log: log() }).scanner)), /hides places/);
});

const seen = (file: string, rule: string, line = 1): Seen => ({ file, rule, line, words: "a" });
const known = (count: number) => ({ says: "a", known: [{ file: "a.ts", kind: "aws-key", count, why: "a made-up key" }] });

test("a change can't raise a line of the list, or put a line in another's place", () => {
  assert.deepEqual(BASELINES.find((b) => b.file === secrets.KNOWN)?.moves, ["known"]);
  const held = (after: unknown) => moveProblems(["known"], known(2), after);
  assert.deepEqual([held(known(2)), held(known(1)), held({ known: [] })], [[], [], []]);
  assert.deepEqual(held({ known: [{ ...known(2).known[0], why: "said in other words" }] }), []);
  assert.match(held(known(3))[0]!, /a\.ts.* counts 3 .* 2 before/);
  assert.match(held({ known: [{ ...known(1).known[0], file: "b.ts" }] })[0]!, /b\.ts.* is new under known/);
});

test("a listed made-up key passes, one more of its kind in that file does not, and another kind or file does not", () => {
  assert.deepEqual(secrets.problems([seen("a.ts", "aws-key")], known(1)), []);
  assert.equal(secrets.problems([seen("a.ts", "aws-key"), seen("a.ts", "aws-key", 2)], known(1)).length, 2);
  assert.equal(secrets.problems([seen("a.ts", "aws-key"), seen("a.ts", "other")], known(1)).length, 1);
  assert.equal(secrets.problems([seen("a.ts", "aws-key"), seen("b.ts", "aws-key")], known(1)).length, 1);
});

test("the list only shrinks: a line that counts too many is a finding, --fix lowers it and never adds a line", async () => {
  assert.match(secrets.problems([], known(1))[0]!.message, /none is there; lower it/);
  assert.match(secrets.problems([seen("a.ts", "aws-key")], known(2))[0]!.message, /1 are there; lower it/);
  assert.deepEqual(secrets.lowered([seen("a.ts", "aws-key"), seen("b.ts", "aws-key")], known(2)), known(1));
  const root = repo({ "a.ts": "x", ...list({ file: "a.ts", kind: "aws-key", count: 2 }, { file: "gone.ts", kind: "aws-key", count: 1 }) });
  const { text, code } = await runPromise(secrets.program(["--root", root, "--fix"], standIn({ log: log(["aws-key", "a.ts", 1, "a"], ["new", "a.ts", 2, "a"]), status: 3 }).scanner));
  assert.deepEqual([text, code], [`${secrets.KNOWN} holds 1 line(s)`, 0]);
  assert.deepEqual((await runPromise(secrets.knownIn(root))).known.map((k) => [k.file, k.kind, k.count]), [["a.ts", "aws-key", 1]]);
});

test("a repository with no list has an empty one, and a list of another shape stops the scan", async () => {
  assert.deepEqual((await runPromise(secrets.knownIn(repo({ "a.ts": "x" })))).known, []);
  await stopped(runPromise(secrets.knownIn(repo({ [secrets.KNOWN]: "{}" }))), /does not have the list's shape/);
  mkdirSync(join(top, "folder", secrets.KNOWN), { recursive: true });
  await stopped(runPromise(secrets.knownIn(join(top, "folder"))), /known-secrets\.json: /);
});

test("a weak package is a finding in the scanner's words with its lock file, and every lock file is read but the vendored ones", async () => {
  const root = repo({ "package-lock.json": "{}", "site/package-lock.json": "{}", "tools/repos/x/package-lock.json": "{}", "a/pnpm-lock.yaml": "", "b/yarn.lock": "", "c/bun.lock": "{}", "d/npm-shrinkwrap.json": "{}" });
  const s = standIn({ log: log(["CVE-1", `file://${root}/site/package-lock.json`, 0, "Package 'a@1'\n is weak"]), status: 1 });
  const { text, code } = await runPromise(packages.program(["--root", root], s.scanner));
  assert.deepEqual([text, code], ["FAIL  site/package-lock.json: CVE-1: Package 'a@1' is weak", 1]);
  assert.deepEqual(s.args().filter((_, i, all) => all[i - 1] === "--lockfile"), ["a/pnpm-lock.yaml", "b/yarn.lock", "c/bun.lock", "d/npm-shrinkwrap.json", "package-lock.json", "site/package-lock.json"]);
});

test("no lock file starts no scanner, and a lock file that names no package has no weakness", async () => {
  const never = standIn({ status: 9 });
  assert.deepEqual(await runPromise(packages.weakPackagesIn(repo({ "a.ts": "x" }), never.scanner)), []);
  assert.throws(never.args);
  const root = repo({ "package-lock.json": "{}" });
  assert.deepEqual(await runPromise(packages.weakPackagesIn(root, standIn({ status: 128, says: "No package sources found, --help for usage" }).scanner)), []);
  await stopped(runPromise(packages.weakPackagesIn(root, standIn({ status: 128, says: "another reason" }).scanner)), /ended with 128: another reason/);
});

test("a scanner whose file has another checksum is never started, and its file is thrown away", async () => {
  const s = standIn({ log: log(), sha256: "0".repeat(64) });
  await stopped(runPromise(secrets.secretsIn(repo({ "a.ts": "x" }), s.scanner)), /not the pinned stand-in/);
  assert.throws(() => readFileSync(s.kept));
  assert.throws(s.args);
});

test("the model checker's program is held to its checksum the same way, and a copy someone names is refused but kept", async () => {
  const copy = join(top, "copy.jar"), before = process.env["TLA2TOOLS"];
  writeFileSync(copy, "another program");
  process.env["TLA2TOOLS"] = copy;
  try { await stopped(runPromise(tlaJar()), /not the pinned tla2tools/); } finally { if (before === undefined) delete process.env["TLA2TOOLS"]; else process.env["TLA2TOOLS"] = before; }
  assert.equal(readFileSync(copy, "utf8"), "another program");
});

test("the stack register reads the version of every scanner", () => {
  const pin = PINS.find((p) => p.path.endsWith("/scan/scanners.ts"));
  const read = pin?.read(readFileSync(new URL("scanners.ts", import.meta.url), "utf8"));
  assert.ok(PINNED.length >= 2);
  assert.deepEqual(read, PINNED.map(({ name, version }) => ({ name, version })));
});

test("a scanner that can't be fetched, unpacked or run on this machine says so", async () => {
  const root = repo({ "a.ts": "x" });
  const away = standIn(); rmSync(away.kept);
  await stopped(runPromise(secrets.secretsIn(root, away.scanner)), /cannot download https:\/\/nowhere\.invalid/);
  await stopped(runPromise(secrets.secretsIn(root, { ...standIn({ packed: true }).scanner, inside: "another" })), /cannot unpack/);
  const none = assetFor(GITLEAKS, "win32-x64");
  assert.ok(none instanceof CannotRun && /pinned for linux-x64/.test(none.message));
  await stopped(runPromise(secrets.secretsIn(root, { ...standIn().scanner, files: {} })), /this machine is/);
  for (const s of PINNED) assert.ok(Object.values(s.files).every((f) => /^[0-9a-f]{64}$/.test(f.sha256)), `${s.name} is held to a checksum on every machine`);
});

test("a scanner's address becomes a path inside the repository, and a log without a line keeps none", () => {
  assert.equal(pathIn("/r", "file:///r/a%20b.ts"), "a b.ts");
  assert.equal(pathIn("/r/", "./a.ts"), "a.ts");
  const none = JSON.stringify({ version: "2.1.0", runs: [{}, { results: [{ ruleId: "k", message: { text: "w" }, locations: [{ physicalLocation: { artifactLocation: { uri: "a.ts" } } }] }] }] });
  assert.deepEqual(seenIn("s", "/r", none), [{ rule: "k", file: "a.ts", words: "w" }]);
});

test("each finding is handed over as data when asked, and a clean scan says so", () => {
  const found = [{ message: "a", file: "b.ts" }, { message: "c" }];
  assert.deepEqual(JSON.parse(answer(["--findings"], found, "clean").text), { findings: found });
  assert.deepEqual(answer([], found, "clean"), { text: "FAIL  b.ts: a\nFAIL  c", code: 1 });
  assert.deepEqual(answer([], [], "clean"), { text: "pass  clean", code: 0 });
  assert.ok(rootIn([]).length > 1 && rootIn(["--root", "/x"]) === "/x");
});

test("both commands run from the command line and end with their verdict", () => {
  const root = repo({});
  for (const [file, says] of [["secrets.ts", "pass  no key or password in the files, save 0 known line(s) of made-up ones"], ["packages.ts", "pass  no installed package has a known weakness"]] as const) {
    const ran = spawnSync(process.execPath, [fileURLToPath(new URL(file, import.meta.url)), "--root", root], { encoding: "utf8" });
    assert.deepEqual([ran.status, ran.stdout.trim()], [0, says], ran.stderr);
  }
});

test("a change of any file has the quick check look for keys, so a key is found before a push and on the pull request", () => {
  const root = fileURLToPath(new URL("../../../../", import.meta.url));
  const listed = spawnSync("node", ["packages/daedalus/scripts/quick-check.ts", "--base", "HEAD", "--list", "--among", "LICENSE"], { cwd: root, encoding: "utf8" });
  assert.equal(listed.status, 0, listed.stderr);
  assert.match(listed.stdout, /no password or key stands in our own files/);
});
