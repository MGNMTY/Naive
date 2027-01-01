// The bugs of two logs of our checks (EE-804): a real git history, logs written by Daedalus's own mapping, and the real
// SARIF tool of Microsoft's doing the matching. GitHub and the claims are stood in for, so what they answer is made up.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import type { Log, Result } from "sarif";
import { MemoryFs, NodeFs } from "../../../effect-base/src/fs.ts";
import { fakeProcess, NodeProcessLive, Process, type ProcessRun } from "../../../effect-base/src/process.ts";
import { stateOf } from "../../../statechart/src/alpha.ts";
import type { Instant } from "../../../statechart/src/machine.ts";
import { ClaimRefsMemory, type MemoryClaims } from "../../scripts/claims.ts";
import type { Located, RuleRunReport } from "./dispatch.ts";
import { findRule, RULES } from "./registry.ts";
import { DaedalusKit, DaedalusKitLive } from "../ports/kit.ts";
import { GitRepoPort, MemoryGitRepoPort, RealGitRepoPort } from "../ports/driven.ts";
import { publicAddress, revisionAt } from "./revision.ts";
import { sarifOf } from "./sarif.ts";
import { BUG } from "../essence/build-things.ts";
import { type Bug, bugLines, bugsOf, failuresOf, ranIn, type Repair, type Seen } from "./bugs.ts";
import { readBugs } from "../../scripts/essence-bugs-read.ts";

const SCAN = "daedalus:scan-code", FILE = "src/a.ts", TEST_AGENT = "claude-code:TEST-builder", REVIEWER = "claude-code:TEST-reviewer";
const root = mkdtempSync(join(tmpdir(), "essence-bugs-test-"));
after(() => rmSync(root, { recursive: true, force: true }));
const git = (...args: readonly string[]): string => { const r = spawnSync("git", ["-c", "user.name=TEST", "-c", "user.email=test@example.invalid", "-c", "commit.gpgsign=false", ...args], { cwd: root, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); return r.stdout.trim(); };
const commit = (files: Readonly<Record<string, string>>, message: string): string => { for (const [p, text] of Object.entries(files)) { mkdirSync(dirname(join(root, p)), { recursive: true }); writeFileSync(join(root, p), text); } git("add", "-A"); git("commit", "-qm", message); return git("rev-parse", "HEAD"); };
git("init", "-q", "-b", "main"); git("remote", "add", "origin", "https://TEST-name:TEST-word@example.invalid/one/two.git");
const live = Layer.merge(NodeFs, NodeProcessLive);

const weak: Located = { message: "a name from outside is read as a file", file: FILE, line: 2, snippet: "readFileSync(name)" };
/** A log of the scan at the commit that stands now, as `daedalus check all` writes it. */
const logNow = async (found: readonly Located[], opts: { ran?: boolean; change?: (r: Result[]) => void } = {}): Promise<string> => {
  const rule = findRule(SCAN)!, revision = await Effect.runPromise(revisionAt(root).pipe(Effect.provide(live)));
  const report: RuleRunReport = { id: SCAN, ok: found.length === 0, severity: rule.severity, lands: rule.lands, exitCode: found.length === 0 ? 0 : 1, findingsCount: found.length, baseline: null, summary: "TEST", output: "", findings: found };
  const log = sarifOf(opts.ran === false ? [] : [report], RULES, { version: "0.0.0", revision, couldNotRun: opts.ran === false ? [{ id: SCAN, message: "TEST: no scanner" }] : [] });
  opts.change?.(log.runs[0]!.results!);
  const file = join(tmpdir(), `${root.split("/").at(-1)}-${revision?.revisionId.slice(0, 7)}-${found.length}-${opts.ran ?? true}-${opts.change === undefined}.sarif`);
  writeFileSync(file, JSON.stringify(log)); after(() => rmSync(file, { force: true }));
  return file;
};
const ask = (first: string, second: string | null, claims: MemoryClaims = {}, agent?: string) => Effect.runPromise(readBugs(root, first, second, agent).pipe(Effect.provide(Layer.merge(live, ClaimRefsMemory(claims)))));
const states = (bugs: readonly Bug[]) => bugs.map((b) => stateOf(BUG, b.facts));
const record = (id: string, repairs: unknown) => ({ [`docs/master/daedalus/builds/${id}.json`]: JSON.stringify({ id, realizes: ["D11"], five_step: "f", decisions: ["EE-1"], repairs }) });
const claimed = (build: string, agent: string, paths: readonly string[] = []): MemoryClaims => ({ branches: { b: { paths, commits: [] } }, claims: [{ claim: { build, agent, branch: "b", harness: "claude-code", claimed_at: "2027-01-01T00:00:00.000Z" as Instant }, last_push: null, pull: "none" }] });

commit({ [FILE]: "// a\nreadFileSync(name);\n", "src/b.ts": "readFileSync(name);\n" }, "two weak lines");
mkdirSync(join(root, "node_modules/@microsoft"), { recursive: true });
symlinkSync(fileURLToPath(new URL(".", import.meta.resolve("@microsoft/sarif-multitool"))).replace(/\/node_modules\/@microsoft\/.*$/, "/node_modules/@microsoft/sarif-multitool"), join(root, "node_modules/@microsoft/sarif-multitool"));
writeFileSync(join(root, ".git/info/exclude"), "node_modules\n");
const at = git("rev-parse", "HEAD"), found = await logNow([weak]), ID = `${SCAN}@${at.slice(0, 12)}:${FILE}:2`;

test("a finding is a bug with an id of its own, and waits in Detected for what nobody has said", async () => {
  const [bug, ...more] = await ask(found, null);
  assert.deepEqual([bug!.id, more.length, stateOf(BUG, bug!.facts)], [ID, 0, "Detected"]);
  assert.deepEqual([bug!.facts.level, bug!.facts.locatedIn, bug!.facts.details], ["error", [FILE], { message: weak.message, foundAt: at }]);
  assert.match(bugLines([bug!], false).join("\n"), /Bug: Detected .*\n {2}Bug::Located: "The Bug has been investigated and its impact assessed\." nobody has judged what it harms/);
  assert.equal(bugLines([bug!], true).filter((l) => /^ {2}(yes|no): /.test(l)).length, 12);
  assert.deepEqual(bugLines([], true), ["no bug: the rules that ran found nothing wrong"]);
});

test("the record of its repair says what it harms and what it takes, and the same bug is known again where its line moved", async () => {
  commit({ ...record("TEST-repair", [{ finding: ID, judged_by: REVIEWER, because: "anyone can read a file of ours", tokens: 4000 }]), [FILE]: "// a\n// b\n// c\nreadFileSync(name);\n" }, `say what it harms\n\nClaim: TEST-repair ${TEST_AGENT}`);
  const moved = await logNow([{ ...weak, line: 4 }]), bugs = await ask(found, moved);
  assert.deepEqual([bugs.map((b) => b.id), states(bugs)], [[ID], ["Located"]]);
  assert.deepEqual([bugs[0]!.facts.impact, bugs[0]!.facts.costTokens], [{ by: REVIEWER, because: "anyone can read a file of ours" }, 4000]);
  // Another agent's claim on the build that repairs it means it is not ready to be taken. One's own doesn't.
  const held = claimed("TEST-repair", TEST_AGENT);
  assert.deepEqual([states(await ask(found, moved, held)), (await ask(found, moved, held))[0]!.facts.heldBy], [["Detected"], TEST_AGENT]);
  assert.deepEqual(states(await ask(found, moved, held, TEST_AGENT)), ["Located"]);
  await assert.rejects(ask(found, moved, { down: true }), /GitHub cannot be read/);
});

test("a repair is a later commit to its file where the same rule ran and found nothing, and a rule that did not run shows nothing", async () => {
  const repair = commit({ [FILE]: "// a\nreadFileSync(ours(name));\n" }, "repair it"), now = commit({ "README.md": "x\n" }, "another");
  const [bug] = await ask(found, await logNow([]));
  assert.equal(stateOf(BUG, bug!.facts), "Fixed");
  assert.deepEqual([bug!.facts.correctedBy, bug!.facts.fixedAt, bug!.facts.absentAt, bug!.facts.closedInLog], [repair, now, now, true]);
  const [unknown] = await ask(found, await logNow([], { ran: false }));
  assert.deepEqual([stateOf(BUG, unknown!.facts), unknown!.facts.absentAt, unknown!.facts.correctedBy, unknown!.facts.closedInLog], ["Located", null, null, false]);
});

test("GitHub says who confirmed a repair: the independent verifier on the head of its pull request, and nobody for a commit GitHub doesn't have", async () => {
  const head = git("rev-parse", "HEAD"), repair = git("rev-parse", "HEAD~1");
  git("config", "remote.origin.url", "https://github.com/TEST/TEST.git");
  const a = join(tmpdir(), `${root.split("/").at(-1)}-github.sarif`); after(() => rmSync(a, { force: true }));
  writeFileSync(a, readFileSync(found, "utf8").replaceAll("https://example.invalid/one/two.git", "https://github.com/TEST/TEST.git"));
  const b = await logNow([]), asked: string[] = [];
  /** git and the SARIF tool run for real, and GitHub's answers are made up. */
  const answering = (pulls: { status: number; stdout: string; stderr: string }, verdict: string) => Layer.effect(Process, Effect.gen(function* () {
    const real = yield* Process;
    return { ...real, run: (spec: ProcessRun) => {
      if (spec.command !== "gh") return real.run(spec);
      const path = spec.args![1]!; asked.push(path);
      return Effect.succeed(path.endsWith("/pulls") ? pulls : { status: 0, stdout: JSON.stringify({ statuses: [{ context: "verifier", state: verdict }] }), stderr: "" });
    } };
  })).pipe(Layer.provide(NodeProcessLive));
  const closed = async (pulls: Parameters<typeof answering>[0], verdict = "success") => (await Effect.runPromise(readBugs(root, a, b).pipe(Effect.provide(Layer.mergeAll(NodeFs, answering(pulls, verdict), ClaimRefsMemory())))))[0]!;
  const one = { status: 0, stdout: JSON.stringify([{ number: 7, head: { sha: head } }]), stderr: "" }, lost = { status: 1, stdout: "", stderr: "gh: No commit found for SHA (HTTP 422)" };
  const bug = await closed(one);
  assert.deepEqual([stateOf(BUG, bug.facts), bug.facts.closedBy], ["Closed", "the independent verifier of pull request 7"]);
  const said = bugLines([bug], true).join("\n");
  assert.ok(said.includes(`${repair} changes a file that causes it`) && said.includes(`${head} holds that commit, and the same rule does not find it there`), said);
  assert.deepEqual(asked, [`repos/TEST/TEST/commits/${repair}/pulls`, `repos/TEST/TEST/commits/${head}/status`]);
  assert.deepEqual([(await closed(one, "failure")).facts.closedBy, (await closed(lost)).facts.closedBy], [null, null]);
  await assert.rejects(closed({ status: 1, stdout: "", stderr: "gh: server error" }), /server error/);
  git("config", "remote.origin.url", "https://example.invalid/one/two.git");
});

test("what a claimed build says of a finding is read from its own branch, before it lands", async () => {
  const main = git("rev-parse", "HEAD"), path = Object.keys(record("TEST-other", []))[0]!;
  git("checkout", "-q", "--detach", at);
  commit(record("TEST-other", [{ finding: ID, judged_by: REVIEWER, because: "said on the branch", tokens: 5 }]), `a repair under way\n\nClaim: TEST-other ${TEST_AGENT}`);
  git("update-ref", "refs/remotes/origin/b", "HEAD"); git("checkout", "-q", "--detach", at);
  const [bug] = await ask(found, null, claimed("TEST-other", TEST_AGENT, [path]));
  assert.deepEqual([bug!.facts.impact?.because, bug!.facts.heldBy], ["said on the branch", TEST_AGENT]);
  git("checkout", "-q", main);
});

test("a finding that is new in the later log is a bug of the later commit", async () => {
  const now = git("rev-parse", "HEAD"), bugs = await ask(found, await logNow([{ ...weak, file: "src/b.ts", line: 1, message: "another thing altogether", snippet: "x" }]));
  assert.deepEqual(bugs.map((b) => b.id), [ID, `${SCAN}@${now.slice(0, 12)}:src/b.ts:1`]);
  assert.deepEqual(states(bugs), ["Fixed", "Detected"]);
});

test("who built a record is known where its commits landed as one, and can't say that there was nothing to repair", async () => {
  const body = (agent: string) => `a change that landed (#1)\n\n* test: one\n\nClaim: TEST-landed ${agent}\n\n* feat: two\n\nClaim: TEST-beside claude-code:TEST-third\n\n---------\n\nCo-authored-by: TEST <test@example.invalid>`;
  const judged = async (judged_by: string) => {
    commit(record("TEST-landed", [{ finding: ID, judged_by, because: "a sample file", no_fault: true }]), body(TEST_AGENT));
    return (await ask(found, await logNow([])))[0]!.facts.noFault;
  };
  assert.equal(await judged(TEST_AGENT), null);
  assert.deepEqual([await judged("claude-code:TEST-third"), await judged(REVIEWER)], [{ by: "claude-code:TEST-third", because: "a sample file" }, { by: REVIEWER, because: "a sample file" }]);
  git("reset", "-q", "--hard", "HEAD~3");
});

test("what can't be compared is refused, and names why", async () => {
  const later = await logNow([]);
  await assert.rejects(ask(later, found), /does not come after/);
  writeFileSync(join(root, "loose.txt"), "x");
  assert.equal(await Effect.runPromise(revisionAt(root).pipe(Effect.provide(live))), null);
  await assert.rejects(async () => ask(found, await logNow([])), /does not say which one commit it was made on/);
  rmSync(join(root, "loose.txt"));
  const other = join(root, "node_modules/other.json"); writeFileSync(other, "{}");
  await assert.rejects(ask(other, null), /is no SARIF 2\.1\.0 log/);
  await assert.rejects(ask(join(root, "none.sarif"), null), /can't be read as a log/);
});

const log = (...results: Result[]): Log => ({ version: "2.1.0", runs: [{ tool: { driver: { name: "TEST" } }, results }] });
const one = (more: Partial<Result> = {}): Result => ({ ruleId: SCAN, message: { text: "m" }, correlationGuid: "1", locations: [{ physicalLocation: { artifactLocation: { uri: "src/a%20b.ts" }, region: { startLine: 1 } } }], ...more });
const seen = (revision: string, l: Log, ran: readonly string[] = [SCAN]): Seen => ({ log: l, revision, ran: new Set(ran) });
const A = "a".repeat(40), B = "b".repeat(40), none = { by: new Map<string, string>(), confirmed: new Map<string, string>() };

test("it is closed once somebody confirmed the head of its repair", () => {
  const [id] = bugsOf(seen(A, log(one())), null, [], none).map((b) => b.id);
  const told: Repair = { build: "b", finding: id!, judged_by: REVIEWER, because: "it harms", tokens: 10, builders: [TEST_AGENT], heldBy: null };
  const gone = seen(B, log(one({ baselineState: "absent" }))), by = new Map([["src/a b.ts", B]]);
  const all = (confirmed: ReadonlyMap<string, string>) => states(bugsOf(seen(A, log(one())), gone, [told], { by, confirmed }));
  assert.deepEqual([all(new Map()), all(new Map([[B, "the independent verifier of pull request 1"]]))], [["Fixed"], ["Closed"]]);
});

test("a finding dismissed in the log is closed only when somebody other than its builder showed that it is no fault", () => {
  const first = seen(A, log(one())), id = bugsOf(first, null, [], none)[0]!.id;
  const state = (judged_by: string, status?: "accepted" | "underReview" | "rejected", builders: readonly string[] = [TEST_AGENT]) => states(bugsOf(first, seen(B, log(one({ baselineState: "unchanged", suppressions: [{ kind: "external", ...(status === undefined ? {} : { status }) }] }))), [{ build: "b", finding: id, judged_by, because: "a sample file", no_fault: true, builders, heldBy: null }], none))[0];
  assert.deepEqual([state(REVIEWER), state(REVIEWER, "accepted"), state(REVIEWER, "underReview"), state(REVIEWER, "rejected"), state(TEST_AGENT), state(REVIEWER, "accepted", [])], ["Closed", "Closed", "Detected", "Detected", "Detected", "Detected"]);
});

test("only failures are matched, a rule that judges a change is left out, and two findings in one place have two ids", () => {
  const all = log(one(), one({ correlationGuid: "2" }), one({ kind: "pass", ruleId: "p" }), one({ kind: "notApplicable", ruleId: "n" }), one({ ruleId: "daedalus:lost-sentences" }));
  assert.equal(failuresOf(all).runs[0]!.results!.length, 2);
  assert.deepEqual([...ranIn(all)], [SCAN, "p", "daedalus:lost-sentences"]);
  const ids = bugsOf(seen(A, failuresOf(all)), null, [], none).map((b) => b.id);
  assert.deepEqual(ids, [`${SCAN}@aaaaaaaaaaaa:src/a b.ts:1`, `${SCAN}@aaaaaaaaaaaa:src/a b.ts:1#2`]);
});

test("a finding has one id whether its log is read alone or as the later one, and in whatever order the log gives it", () => {
  const old = one({ message: { text: "b" } }), fresh = one({ message: { text: "a" }, correlationGuid: "2" }), gone = one({ message: { text: "0" }, correlationGuid: "3", baselineState: "absent" });
  const idOf = (bugs: readonly Bug[], text: string) => bugs.find((b) => b.facts.details!.message === text && b.facts.details!.foundAt === B)?.id;
  const alone = [log(old, fresh), log(fresh, old)].map((l) => bugsOf(seen(B, l), null, [], none)).map((bugs) => [idOf(bugs, "a"), idOf(bugs, "b")]);
  const place = `${SCAN}@bbbbbbbbbbbb:src/a b.ts:1`;
  assert.deepEqual(alone, [[place, `${place}#2`], [place, `${place}#2`]]);
  const later = (...both: readonly Result[]) => idOf(bugsOf(seen(A, log(old)), seen(B, log(gone, ...both)), [], none), "b");
  // The newer one says "b" here, so the older one's "a" comes first in both readings.
  assert.equal(later(one({ message: { text: "a" }, correlationGuid: "1", baselineState: "unchanged" }), one({ message: { text: "b" }, correlationGuid: "2", baselineState: "new" })), `${place}#2`);
});

test("the log names its commit and an address without what was in it to sign in", async () => {
  const revision = await Effect.runPromise(Effect.gen(function* () { return yield* (yield* GitRepoPort).revision(root); }).pipe(Effect.provide(Layer.provide(RealGitRepoPort, live))));
  assert.deepEqual(revision, { repositoryUri: "https://example.invalid/one/two.git", revisionId: git("rev-parse", "HEAD") });
  assert.deepEqual(["git@example.invalid:one/two.git", "ssh://git@example.invalid/one", "https://k@example.invalid/a?token=k#k", "/srv/one", "../one", "file:///srv/one", "C:\\one"].map(publicAddress),
    ["ssh://example.invalid/one/two.git", "ssh://example.invalid/one", "https://example.invalid/a", null, null, null, null]);
  // A password may hold any sign, and no part of it may be taken for the host or the path.
  for (const word of ["TEST", "TE@ST", "TE/ST", "TE#ST", "TE?ST", "1/TEST", "1#TEST", "1?TEST", "TE:ST"]) for (const address of [`https://name:${word}@example.invalid/one`, `name:${word}@example.invalid:one`, `https://example.invalid/one?k=${word}@b`]) assert.doesNotMatch(publicAddress(address) ?? "", /TE|ST|name|:1/, address);
  assert.equal(publicAddress("https://name:TE@ST@example.invalid:8443/one"), "https://example.invalid:8443/one");
  assert.deepEqual(sarifOf([], RULES, { version: "0.0.0", revision }).runs[0]!.versionControlProvenance, [{ ...revision, mappedTo: { uriBaseId: "SRCROOT" } }]);
  assert.equal(sarifOf([], RULES, { version: "0.0.0", revision: null }).runs[0]!.versionControlProvenance, undefined);
});

test("the kit writes the commit that stands at the root into the log of every rule, and none where git names none", async () => {
  const revision = { repositoryUri: "https://example.invalid/one", revisionId: A }, files = MemoryFs({ "/repo/package.json": "{}" });
  const silent = Layer.succeed(Process, fakeProcess());
  const all = (at?: typeof revision) => Effect.runPromise(Effect.gen(function* () { return yield* (yield* DaedalusKit).checkAll("/repo"); }).pipe(Effect.provide(Layer.provideMerge(DaedalusKitLive, Layer.mergeAll(files, silent, MemoryGitRepoPort({ "/repo": { head: A, trackedFiles: [], ...(at === undefined ? {} : { revision: at }) } }))))));
  assert.equal((await all(revision)).runs[0]!.versionControlProvenance?.[0]?.revisionId, A);
  assert.equal((await all()).runs[0]!.versionControlProvenance, undefined);
});

test("the command asks for a log, and stops where the claims can't be read", () => {
  const ask = (...args: readonly string[]) => spawnSync(process.execPath, [fileURLToPath(new URL("../../scripts/essence-bugs.ts", import.meta.url)), ...args], { encoding: "utf8" });
  const none = ask(), unread = ask(found, "--root", root), strange = ask("--colour");
  assert.deepEqual([none.status, unread.status, strange.status].map((s) => s !== 0), [true, true, true]);
  assert.match(none.stdout + none.stderr, /daedalus bugs <log of the checks>/);
  assert.match(unread.stdout + unread.stderr, /remote origin is not a GitHub repository/);
  assert.match(strange.stdout + strange.stderr, /--colour/);
});
