// The scan of the code itself (EE-795). The rules are tried with the REAL Opengrep, on small files made for it: every rule
// marks each example it must refuse, and none it must leave alone. What the command does with an answer is tried with a
// STAND-IN, a small shell script that writes the log it is told to.
//   node packages/daedalus/src/scan/code-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { runPromise } from "../../../effect-base/src/run.ts";
import { isOurs, LIST, program, weaknessesIn } from "./code.ts";
import { CANNOT_OCCUR, PATTERNS, REASONS } from "./code-patterns.ts";
import { CODE_RULES, WORTH_READING } from "./code-rules.ts";
import type { Scanner } from "./scanners.ts";

const top = mkdtempSync(join(tmpdir(), "code-test-"));
after(() => rmSync(top, { recursive: true, force: true }));

/** A repository that tracks `files`. */
function repo(files: Record<string, string>): string {
  const root = mkdtempSync(join(top, "repo-"));
  spawnSync("git", ["init", "-q"], { cwd: root });
  for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text); }
  spawnSync("git", ["add", "-A"], { cwd: root });
  return root;
}

/** For each rule, code it must refuse and code it must leave alone. */
const EXAMPLES: Readonly<Record<string, { readonly refused: readonly string[]; readonly allowed: readonly string[] }>> = {
  "path-from-outside": {
    refused: ["export const a = (req: X) => readFileSync(join(DIR, req.url));", "export async function a(request: Request) { const { name } = await request.json(); return fs.writeFile(`/data/${name}`, \"\"); }",
      "export function a(q: IncomingMessage) { return open(q.url); }\nfunction open(p: string) { return createReadStream(p); }", "export function a(req: X) { const { url } = req; return readFileSync(url); }", "export function a(req: X) { const { url: from } = req; return readFileSync(from); }",
      "export function a(req: X) { let all = \"\"; req.on(\"data\", (c) => { all = unlinkSync(c); }); return all; }", "export const a = (req: X) => readFileSync(req.url); // nosem"],
    allowed: ["export const a = (req: X) => readFileSync(join(DIR, basename(req.url)));", "export const a = (req: X) => [readFileSync(\"a.txt\"), req.url];", "export const a = (request: X) => readFileSync(new URL(\"a.txt\", import.meta.url));", "export const a = (req: X) => readFileSync(`/data/${Number(req.query.id)}`);"],
  },
  "query-from-outside": {
    refused: ["export const a = (req: X) => db.query(`select * from t where id = '${req.query.id}'`);", "export const a = (req: X) => prisma.$queryRawUnsafe(\"select \" + req.body.field);"],
    allowed: ["export const a = (req: X) => db.query(\"select * from t where id = $1\", [req.query.id]);"],
  },
  "document-path-from-outside": {
    refused: ["export const a = (req: X) => xpath.select(`//user[name='${req.query.name}']`, doc);"],
    allowed: ["export const a = (req: X) => xpath.select(\"//user\", req.body);"],
  },
  "directory-from-outside": {
    refused: ["export const a = (req: X) => client.search(req.query.base);", "export const a = (req: X) => client.bind(req.body.dn, process.env.LDAP_PW);", "export const a = (req: X) => ldap.search(req.body.base);"],
    allowed: ["export const a = (req: X) => [client.search(\"dc=naive,dc=org\"), req.body];", "export const a = (req: X) => client.bind(encodeURIComponent(req.body.dn), process.env.LDAP_PW);", "export const a = (req: X) => route.search(req.body.base);"],
  },
  "page-from-outside": {
    refused: ["export const a = (req: X, res: Y) => res.end(`<p>${req.query.name}</p>`);", "export const a = (request: Request) => new Response(\"<p>\" + request.url);", "export const a = (req: X) => { box.innerHTML = req.body.text; };", "export const a = (req: X) => ({ __html: req.body.text });"],
    allowed: ["export const a = (req: X, res: Y) => res.end(JSON.stringify(req.body));", "export const a = (req: X, res: Y) => res.end(`<p>${escapeHtml(req.query.name)}</p>`);"],
  },
  "command-from-outside": {
    refused: ["export const a = (req: X) => execSync(`git log ${req.query.ref}`);", "export const a = (req: X) => spawnSync(\"git\", [\"log\", req.query.ref]);", "export const a = (req: X) => runProcess({ feature: \"git\", command: \"git\", args: [req.query.ref] });"],
    allowed: ["export const a = (req: X) => /^a(.*)$/.exec(req.url);", "export const a = (req: X) => [spawnSync(\"git\", [\"log\"]), req.url];"],
  },
  "code-from-outside": {
    refused: ["export const a = (req: X) => eval(req.body.sum);", "export const a = (req: X) => new Function(\"x\", req.body.sum);", "export const a = (req: X) => vm.runInNewContext(req.body.sum);"],
    allowed: ["export const a = (req: X) => [eval(\"1 + 1\"), req.url];"],
  },
  "object-from-outside": {
    refused: ["export async function a(request: Request) { return v8.deserialize(Buffer.from(await request.arrayBuffer())); }"],
    allowed: ["export const a = (req: X) => JSON.parse(req.body);"],
  },
  "index-from-outside": {
    refused: ["export const a = (req: X) => LIST[req.query.at];"],
    allowed: ["export const a = (req: X) => req.body[0];"],
  },
  "format-from-outside": {
    refused: ["export const a = (req: X) => console.log(req.url, 3);"],
    allowed: ["export const a = (req: X) => console.log(\"asked for %s\", req.url);"],
  },
  "loop-from-outside": {
    refused: ["export const a = (req: X) => { for (let i = 0; i < req.query.times; i++) work(); };", "export const a = (req: X) => { let i = 0; while (i < req.query.times) i++; };"],
    allowed: ["export const a = (req: X) => { const n = Math.min(100, req.query.times); for (let i = 0; i < n; i++) work(); };"],
  },
  "size-from-outside": {
    refused: ["export const a = (req: X) => Buffer.alloc(Number(req.body.size));", "export const a = (req: X) => new Array(req.query.n);", "export const a = (req: X) => req.body.pad.repeat(req.query.times);"],
    allowed: ["export const a = (req: X) => Buffer.alloc(Math.min(1024, req.body.size));", "export const a = (req: X) => [new Array(3), req.url];", "export const a = (req: X) => req.body.pad.repeat(10);"],
  },
  "xml-reads-others": {
    refused: ["export const a = (text: string) => libxml.parseXml(text, { noent: true });"],
    allowed: ["export const a = (text: string) => libxml.parseXml(text, { noent: false });"],
  },
  "xml-loads-its-own": {
    refused: ["export const a = (text: string) => libxml.parseXml(text, { dtdload: true });"],
    allowed: ["export const a = (text: string) => libxml.parseXml(text, { dtdload: false });"],
  },
  "library-out-of-use": {
    refused: ["export const a = (text: string) => new Buffer(text);", "export const a = () => require(\"punycode\");"],
    allowed: ["export const a = (text: string) => Buffer.from(text);"],
  },
  "wide-file-mode": {
    refused: ["export const a = (text: string) => writeFileSync(join(tmp, \"state.json\"), text, { mode: 0o666 });", "export const a = (p: string) => openSync(p, \"w\", 0o777);"],
    allowed: ["export const a = (text: string) => writeFileSync(tmp, text, { mode: 0o600 });"],
  },
  "loop-without-exit": {
    refused: ["export const a = () => { let n = 0; while (true) { n++; } return n; };"],
    allowed: ["export const a = (dir: string) => { while (true) { const next = join(dir, \"..\"); if (next === dir) return next; dir = next; } };"],
  },
  "useless-catch": {
    refused: ["export const a = () => { try { work(); } catch (e) { throw e; } };"],
    allowed: ["export const a = () => { try { work(); } catch (e) { throw new Fail(\"work failed\", { cause: e }); } };"],
  },
  "password-in-the-code": {
    refused: ["export const a = new Pool({ host: \"db\", password: \"made-up\" });", "export const a = (text: string) => createHmac(\"sha256\", \"made-up\").update(text);"],
    allowed: ["export const a = new Pool({ host: \"db\", password: process.env.DB_PASSWORD });", "export const a = { password: \"\" };"],
  },
};

test("every rule marks each example it must refuse, and leaves alone each it must", async () => {
  assert.deepEqual(Object.keys(EXAMPLES).toSorted(), CODE_RULES.map((r) => r.id).toSorted(), "a rule with no example, or an example with no rule");
  const files: Record<string, string> = {}, due: string[] = [];
  for (const [rule, { refused, allowed }] of Object.entries(EXAMPLES)) {
    assert.ok(refused.length > 0 && allowed.length > 0, rule);
    refused.forEach((text, i) => { files[`src/${rule}/refused-${i}.ts`] = text; due.push(`src/${rule}/refused-${i}.ts ${rule}`); });
    allowed.forEach((text, i) => { files[`src/${rule}/allowed-${i}.ts`] = text; });
  }
  assert.deepEqual(Object.entries(files).filter(([f, text]) => f.includes("refused") && !WORTH_READING.test(text)), [], "a file a rule would mark is always read");
  // A file that says which files to pass over is not obeyed either.
  const seen = await runPromise(weaknessesIn(repo({ ...files, ".semgrepignore": "src/\n" })));
  assert.deepEqual([...new Set(seen.map((s) => `${s.file} ${s.rule}`))].toSorted(), due.toSorted());
});

test("each of the standard's 135 patterns is held by a rule, can't occur for a fixed reason, or is on the list of what is owed, and stands in one of them only", () => {
  const { owed } = JSON.parse(readFileSync(new URL("patterns-owed.json", import.meta.url), "utf8")) as { owed: number[] };
  assert.deepEqual(PATTERNS.map(([n]) => n), Array.from({ length: 135 }, (_, i) => i + 1));
  assert.deepEqual([...CODE_RULES.flatMap((r) => r.holds), ...Object.values(CANNOT_OCCUR).flat(), ...owed].toSorted((a, b) => a - b), PATTERNS.map(([n]) => n));
  assert.deepEqual(Object.keys(CANNOT_OCCUR), Object.keys(REASONS));
  const ids = (list: string) => new Set(PATTERNS.flatMap(([, , at]) => at.split(" ").filter((l) => l.startsWith(list)).flatMap((l) => l.slice(2).split(",")))).size;
  assert.deepEqual([ids("M"), ids("P"), ids("R"), ids("S")], [29, 18, 73, 72], "the weaknesses of each of the four lists");
});

let made = 0;
/** A stand-in for Opengrep: it notes its arguments, writes `log` where it is told to and ends with `status`. */
function standIn(log: string | undefined, status = 0): { scanner: Scanner; args: () => string[] } {
  const version = `${++made}`, folder = join(top, `tool-${version}`), cache = join(top, "cache", "naive"), noted = join(folder, "args"), file = join(cache, `${version}-tool`);
  mkdirSync(folder); mkdirSync(cache, { recursive: true });
  writeFileSync(join(folder, "log"), log ?? "");
  writeFileSync(file, `#!/bin/sh\nprintf '%s\\n' "$@" > '${noted}'\nfor a in "$@"; do case "$a" in --sarif-output=*) ${log === undefined ? ":" : `cp '${join(folder, "log")}' "\${a#*=}"`};; esac; done\necho 'its reason' >&2\nexit ${status}\n`);
  return { scanner: { name: "stand-in", version, from: "https://nowhere.invalid", files: { [`${process.platform}-${process.arch}`]: { file: "tool", sha256: createHash("sha256").update(readFileSync(file)).digest("hex") } } }, args: () => readFileSync(noted, "utf8").trim().split("\n") };
}
/** Runs `use` with the stand-ins' own cache in place of the real one. */
async function apart<A>(use: () => Promise<A>): Promise<A> {
  const before = process.env["XDG_CACHE_HOME"];
  process.env["XDG_CACHE_HOME"] = join(top, "cache");
  try { return await use(); } finally { if (before === undefined) delete process.env["XDG_CACHE_HOME"]; else process.env["XDG_CACHE_HOME"] = before; }
}
const log = (...at: [string, string, number][]): string => JSON.stringify({ version: "2.1.0", runs: [{ results: at.map(([ruleId, uri, startLine]) => ({ ruleId, message: { text: "a" }, locations: [{ physicalLocation: { artifactLocation: { uri }, region: { startLine } } }] })) }] });
const READS = "export const a = (req: X) => req.url;\n";

test("a place Opengrep marks is a finding with its file, its line and what to do, and a listed one with its check is none", () => apart(async () => {
  const s = standIn(log(["tmp.x.path-from-outside", "src/a.ts", 4], ["tmp.x.loop-from-outside", "src/a.ts", 5]));
  const listed = { [LIST.path]: JSON.stringify({ says: "a", known: [{ file: "src/a.ts", kind: "loop-from-outside", count: 1, why: "a check of our own" }] }) };
  const { text, code } = await runPromise(program(["--root", repo({ "src/a.ts": READS, ...listed })], s.scanner));
  assert.equal(code, 1);
  assert.match(text, /^FAIL {2}src\/a\.ts:4: a path built from what someone outside sent .* \(path-from-outside\)$/);
}));

test("the list only shrinks: --fix lowers it and never adds a line", () => apart(async () => {
  const root = repo({ "src/a.ts": READS, [LIST.path]: JSON.stringify({ says: "a", known: [{ file: "src/a.ts", kind: "loop-from-outside", count: 2, why: "a check of our own" }] }) });
  const { text, code } = await runPromise(program(["--root", root, "--fix"], standIn(log(["loop-from-outside", "src/a.ts", 5], ["path-from-outside", "src/a.ts", 4])).scanner));
  assert.deepEqual([text, code], [`${LIST.path} holds 1 line(s)`, 0]);
  assert.deepEqual((JSON.parse(readFileSync(join(root, LIST.path), "utf8")) as { known: { count: number }[] }).known.map((k) => k.count), [1]);
}));

test("only our own code with something to start from is read, and a repository with none starts no scanner", () => apart(async () => {
  const s = standIn(log());
  const root = repo({ "src/a.ts": READS, "src/quiet.ts": "export const a = 1;\n", "src/a-test.ts": READS, "gone.ts": READS });
  rmSync(join(root, "gone.ts"));
  assert.deepEqual(await runPromise(weaknessesIn(root, s.scanner)), []);
  assert.deepEqual(s.args().slice(s.args().indexOf("--") + 1), ["src/a.ts"]);
  assert.deepEqual(["a.ts", "b/c.mjs", "app/page.tsx", "a-test.ts", "test.ts", "a.spec.ts", "a.use.ts", "a-for-tests.ts", "a.d.ts", "x/fixtures/a.ts", "tools/repos/x/a.ts", "a.md", ".env"].filter(isOurs), ["a.ts", "b/c.mjs", "app/page.tsx"]);
  const never = standIn(undefined, 9);
  assert.deepEqual(await runPromise(weaknessesIn(repo({ "src/quiet.ts": "export const a = 1;\n" }), never.scanner)), []);
  assert.throws(never.args);
}));

test("a scan that did not finish is never a clean one: a wrong status, no log, a log of another shape, no git", () => apart(async () => {
  const root = repo({ "a.ts": READS }), stopped = (where: string, s: { scanner: Scanner }, says: RegExp) => assert.rejects(runPromise(weaknessesIn(where, s.scanner)), (e) => e instanceof CannotRun && says.test(e.message));
  await stopped(root, standIn(log(), 2), /ended with 2: its reason/);
  await stopped(root, standIn(undefined), /opengrep: /);
  await stopped(root, standIn("{}"), /did not write a SARIF 2\.1\.0 log/);
  await stopped(mkdtempSync(join(top, "bare-")), standIn(log()), /git ls-files/);
}));

test("the command runs from the command line and ends with its verdict", () => {
  const ran = spawnSync(process.execPath, [fileURLToPath(new URL("code.ts", import.meta.url)), "--root", repo({})], { encoding: "utf8" });
  assert.equal(ran.status, 0, ran.stderr);
  assert.match(ran.stdout, /^pass {2}none of the \d+ kinds of weakness we look for is in the code/);
});
