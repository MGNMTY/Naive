/**
 * When a build reached each state (EE-796), worked out from what GitHub kept of its pull request: the pushes, the checks,
 * the verdicts and the merge. Asked twice, or from two copies of the repository, the answer is the same (StateTold.tla).
 */
import assert from "node:assert/strict";
import test from "node:test";
import { Effect, Schema } from "effect";
import { ProcessFake, type ProcessRun, type Scripted } from "../../../effect-base/src/process.ts";
import { BuildRecord } from "../../scripts/preflight.ts";
import type { Seen } from "./facts.ts";
import { every, historyLines, historyOf, keptOnGitHub, momentsOf, type Kept } from "./history.ts";

const one = (sha: string, at: string, ...ended: [("preflight" | "test" | "verifier"), boolean, string][]) => ({ sha, at, ended: ended.map(([what, passed, at]) => ({ what, passed, at })) });
const short = (kept: Kept) => momentsOf(kept, true).map((m) => [m.at, m.head, ...(["preflight", "testsPass", "merged"] as const).filter((k) => m.github[k]), ...(m.github.verifier === null ? [] : [m.github.verifier])].join(" "));

test("each check, verdict and the merge counts from the moment it ended", () => {
  assert.deepEqual(short({ heads: [one("a", "1", ["test", true, "4"], ["preflight", true, "2"], ["verifier", true, "3"])], mergedAt: "5" }),
    ["1 a", "2 a preflight", "3 a preflight pass", "4 a preflight testsPass pass", "5 a preflight testsPass merged pass"]);
});

test("a push starts again from nothing, and what an older head's check says after it does not count", () => {
  assert.deepEqual(short({ heads: [one("b", "5", ["preflight", true, "6"]), one("a", "1", ["preflight", true, "2"], ["test", true, "7"])], mergedAt: null }),
    ["1 a", "2 a preflight", "5 b", "6 b preflight"]);
});

test("a pull request GitHub kept no head of has no history", () => {
  assert.deepEqual(momentsOf({ heads: [], mergedAt: "9" }, true), []);
});

const record = Schema.decodeUnknownSync(BuildRecord)({ id: "b", realizes: ["D11"], five_step: "f", decisions: ["EE-1"], no_design: "a test", spec: { version: 1, kinds: [], effect: [], edge_cases: [], acceptance: ["t"], skeleton: "", frozen: [], agreed_by: "EE-1" } });
// Planned before the later questions, so only the older items are asked, as the lines of a build say.
const seen: Seen = { record, planLine: true, planned: "2026-12-01", readiness: "ready", rank: 1, github: null, tokensSpent: 5, about: "about",
  alsoGitHub: { report: "https://example.test/report", joins: true, checksWaited: [], testedJoined: true, body: "" },
  evidence: { shown: { changes: ["a.ts"], unnamed: [], undescribed: [], neededBy: ["b.ts"], reaches: [], untested: [], stubs: [], records: 1 }, builders: [], digests: { "The Requirement Item is justified as necessary and achievable.": "", "The Requirement Item is described clearly, concisely, and consistently.": "", "The Requirement Item does not specify a design or solution.": "", "It has been specified how other Software System Elements should interact with the Software System Element.": "" } } };
const twoHeads: Kept = { heads: [one("a", "1", ["preflight", true, "2"], ["test", true, "3"]), one("b", "4", ["preflight", true, "5"], ["test", true, "6"], ["verifier", true, "7"])], mergedAt: "8" };

test("a state that goes back is in the history like one that moves on, with the time it happened", () => {
  const of = (thing: string) => historyOf("b", seen, momentsOf(twoHeads, true)).filter((c) => c.thing === thing).map((c) => `${c.at} ${c.from} -> ${c.to}`);
  assert.deepEqual(of("Requirement Item"), ["1 (no state) -> Identified", "2 Identified -> Described", "3 Described -> Implemented", "4 Implemented -> Identified", "5 Identified -> Described", "6 Described -> Implemented", "8 Implemented -> Verified"]);
  assert.equal(of("Task").at(-1), "8 In Progress -> Done");
});

test("asked twice, the history is the same, because nothing is stored", () => {
  const moments = momentsOf(twoHeads, true);
  assert.deepEqual(historyOf("b", seen, moments), historyOf("b", seen, moments));
  assert.deepEqual(historyLines([{ build: "b", thing: "Task", from: "Identified", to: "Done", at: "8" }]), ["  8  Task: Identified -> Done"]);
});

const ok = (o: unknown): Scripted => ({ status: 0, stdout: JSON.stringify(o), stderr: "" });
const github = (spec: ProcessRun): Scripted => {
  const asked = (spec.args ?? []).join(" ");
  if (asked.endsWith("/pulls/7")) return ok({ created_at: "10", merged_at: "90", closed_at: "90", head: { ref: "claude/x" } });
  if (asked.includes("/actions/runs?branch=claude%2Fx&event=pull_request&created=10..90&")) return ok({ workflow_runs: [{ head_sha: "b", created_at: "50" }, { head_sha: "a", created_at: "12" }, { head_sha: "a", created_at: "11" }, { head_sha: "old", created_at: "05" }, { head_sha: "later", created_at: "95" }] });
  if (asked.includes("/check-runs")) return ok({ check_runs: [{ name: "test", conclusion: asked.includes("/a/") ? "failure" : "success", completed_at: "60" }, { name: "lean", conclusion: "success", completed_at: "61" }, { name: "preflight", conclusion: null, completed_at: null }, { name: "preflight", conclusion: "cancelled", completed_at: "55" }, { name: "test", conclusion: "skipped", completed_at: "56" }] });
  if (asked.includes("/statuses")) return ok([{ context: "verifier", state: "success", created_at: "70" }, { context: "verifier", state: "pending", created_at: "65" }, { context: "quotes", state: "success", created_at: "66" }]);
  return { status: 1, stdout: "", stderr: `not scripted: ${asked}` };
};
const kept = (script: (s: ProcessRun) => Scripted) => Effect.runPromise(keptOnGitHub("/repo", "o/n", 7).pipe(Effect.provide(ProcessFake(script))));

test("the heads are those pushed while the pull request was open, each from its first check", async () => {
  assert.deepEqual(await kept(github), { mergedAt: "90", heads: [
    { sha: "a", at: "11", ended: [{ what: "test", passed: false, at: "60" }, { what: "verifier", passed: true, at: "70" }] },
    { sha: "b", at: "50", ended: [{ what: "test", passed: true, at: "60" }, { what: "verifier", passed: true, at: "70" }] },
  ] });
});

test("a run that a newer one cancelled, or that a draft skipped, judged nothing", async () => {
  const ended = (await kept(github)).heads.flatMap((h) => h.ended);
  assert.deepEqual(ended.filter((e) => e.at === "55" || e.at === "56"), []);
});

test("a list longer than one page is read to its end, so the first push of a long pull request is not lost", async () => {
  const later = Array.from({ length: 100 }, () => ({ head_sha: "b", created_at: "50" }));
  const long = (spec: ProcessRun): Scripted => {
    const asked = (spec.args ?? []).join(" ");
    return asked.includes("/actions/runs") ? ok({ workflow_runs: asked.endsWith("page=1") ? later : [{ head_sha: "a", created_at: "11" }] }) : github(spec);
  };
  assert.deepEqual((await kept(long)).heads.map((h) => h.sha), ["a", "b"]);
});

test("a list by date is read only until a page ends before the days asked about", async () => {
  const asked: string[] = [];
  const all = await Effect.runPromise(every((page) => Effect.sync(() => { asked.push(page); return Array.from({ length: 100 }, (_, n) => 1000 - asked.length * 100 - n); }), (last) => last < 750));
  assert.deepEqual([all.length, asked], [200, ["per_page=100&page=1", "per_page=100&page=2"]]);
});

test("when GitHub cannot be read there is no history, and never an empty one", async () => {
  await assert.rejects(kept(() => ({ status: 1, stdout: "", stderr: "HTTP 502" })), /HTTP 502/);
});
