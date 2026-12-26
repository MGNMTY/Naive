// The claim kind and its pure rules (D11, "Claims: one agent per build"). Build spec d11-claims, tests 1 to 13,
// written before the bodies. Tests 6 and 7 replay the TLC bug paths in docs/master/daedalus/models/claim/ on plain values.
import { test } from "node:test";
import assert from "node:assert/strict";
import type { EdgeKind, Effective, Instant, NodeId } from "../../../../kernel/src/machine/machine.ts";
import {
  CAP, REGISTERED, STATES, TTL_MS, claimGate, claimTrailer, claimKind, claimLines, claimState, factsFromEdges, mayRelease, refuseTake,
  type Claim, type ClaimFacts, type CommitClaims, type GateInput, type LiveClaim, type OtherClaim,
} from "./claim.ts";

const T0 = "2026-12-16T00:00:00.000Z";
const at = (ms: number) => new Date(Date.parse(T0) + ms).toISOString() as Instant;
const claim = (build: string, agent: string, over: Partial<Claim> = {}): Claim =>
  ({ build, agent, harness: agent.split(":")[0] ?? agent, branch: `${agent.split(":")[0]}/${build}`, claimed_at: T0, ...over });
const facts = (over: Partial<ClaimFacts> = {}): ClaimFacts => ({ claim: claim("b1", "claude:s1"), last_push: null, pull: "none", ...over });
const live = (build: string, agent: string, state: "claimed" | "building" = "claimed"): LiveClaim => ({ claim: claim(build, agent), state });
const noShared = () => false;
const signed = (build: string, agent: string): CommitClaims[] => [{ sha: "c1", claims: [`${build} ${agent}`] }];
const gate = (over: Partial<GateInput> & Pick<GateInput, "builds" | "paths">): GateInput =>
  ({ mine: new Set(), hold: false, commits: signed("b1", "claude:s1"), ...over });

test("claim 1: the four states, first match wins", () => {
  assert.equal(claimState(facts(), at(1000)).s, "claimed");
  assert.equal(claimState(facts({ pull: "open" }), at(1000)).s, "building");
  assert.equal(claimState(facts({ pull: "merged" }), at(1000)).s, "released");
  assert.equal(claimState(facts({ claim: null }), at(1000)).s, "released", "a deleted ref reads released");
  assert.equal(claimState(facts({ pull: "closed" }), at(1000)).s, "claimed", "a PR closed without merge goes back to claimed");
  assert.equal(claimState(facts({ pull: "open" }), at(TTL_MS)).s, "expired", "expiry beats building");
  assert.equal(claimState(facts({ pull: "merged" }), at(TTL_MS * 2)).s, "released", "a merged claim never reads expired");
});
test("claim 2: expiry counts from the last push GitHub saw, or from claimed_at when nothing was pushed", () => {
  assert.equal(claimState(facts(), at(TTL_MS - 1)).s, "claimed");
  assert.equal(claimState(facts(), at(TTL_MS)).s, "expired", "24 hours exactly is expired");
  const pushed = facts({ last_push: at(TTL_MS - 1000) });
  assert.equal(claimState(pushed, at(TTL_MS)).s, "claimed", "a push restarts the 24 hours");
  assert.equal(claimState(pushed, at(TTL_MS)).data.expires_at, at(2 * TTL_MS - 1000));
  assert.equal(claimState(facts({ claim: null }), at(0)).data.expires_at, null);
});
test("claim 3: take is refused when the build is taken, the agent holds the cap, or the build is not ready", () => {
  assert.equal(refuseTake("b1", "claude:s1", "claude/b1", [], "ready"), null);
  assert.deepEqual(refuseTake("b1", "hermes:r1", "hermes/b1", [live("b1", "claude:s1")], "ready"), { reason: "taken", by: "claude:s1" });
  const three = ["a", "b", "c"].map((b) => live(b, "claude:s1"));
  assert.equal(three.length, CAP);
  assert.deepEqual(refuseTake("d", "claude:s1", "claude/d", three, "ready"), { reason: "cap", held: ["a", "b", "c"] });
  assert.equal(refuseTake("d", "hermes:r1", "hermes/d", three, "ready"), null, "the cap is per agent");
  assert.deepEqual(refuseTake("b1", "claude:s1", "claude/b1", [], "designed"), { reason: "not-ready", state: "designed" });
  assert.equal(refuseTake("b1", "claude:s1", "claude/b1", [live("b1", "claude:s1")], "ready"), null, "a retried take of one's own claim is not refused");
  assert.deepEqual(refuseTake("b1", "claude:s1", "claude/other", [live("b1", "claude:s1")], "ready"), { reason: "taken", by: "claude:s1" },
    "the same agent on another branch is a second claim, refused");
});
test("claim 4: release by the holder or a person any time, by the expiry job only once expired, never by another agent", () => {
  const c = claim("b1", "claude:s1");
  assert.equal(mayRelease({ kind: "agent", agent: "claude:s1" }, c, "building"), true);
  assert.equal(mayRelease({ kind: "person", person: "torian" }, c, "claimed"), true);
  assert.equal(mayRelease({ kind: "expiry" }, c, "claimed"), false);
  assert.equal(mayRelease({ kind: "expiry" }, c, "expired"), true);
  assert.equal(mayRelease({ kind: "agent", agent: "hermes:r1" }, c, "expired"), false, "NeverStolen: another agent waits for the job");
});
test("claim 5: the gate passes the holder's change and the hold label", () => {
  const claims = new Map([["b1", live("b1", "claude:s1", "building")]]);
  assert.deepEqual(claimGate(gate({ builds: ["b1"], paths: ["scripts/a.ts"], mine: new Set(["b1"]) }), claims, [], noShared), []);
  assert.deepEqual(claimGate(gate({ builds: ["b9"], paths: ["scripts/a.ts"], hold: true, commits: [] }), claims, [], noShared), []);
});
test("claim 6: the noguard.cfg bug path: Claude's claim expired, Hermes claimed b1, Claude's change fails the gate", () => {
  // Claim; Expire; OpenPR(claude); TakeClaim(hermes); Merge(hermes) ... the guard stops Claude's Merge.
  const claims = new Map([["b1", live("b1", "hermes:r1", "building")]]);
  const fail = claimGate(gate({ builds: ["b1"], paths: ["scripts/a.ts"] }), claims, [], noShared);
  assert.deepEqual(fail, ["build b1 is claimed by hermes:r1"]);
  const none = claimGate(gate({ builds: ["b2"], paths: ["scripts/a.ts"], commits: signed("b2", "claude:s1") }), claims, [], noShared);
  assert.deepEqual(none, ["build b2 is not claimed"]);
  const expired = new Map([["b1", { claim: claim("b1", "claude:s1"), state: "expired" as const }]]);
  assert.deepEqual(claimGate(gate({ builds: ["b1"], paths: ["scripts/a.ts"], mine: new Set(["b1"]) }), expired, [], noShared),
    ["build b1: the claim by claude:s1 expired"]);
});
test("claim 7: a path another live claim's branch changes fails the gate, docs and shared paths do not", () => {
  const claims = new Map([["b1", live("b1", "claude:s1", "building")]]);
  const others: OtherClaim[] = [{ ...live("b2", "hermes:r1", "building"), paths: ["scripts/a.ts", "docs/master/README.md", "gen.json"] }];
  const r = claimGate(gate({ builds: ["b1"], paths: ["scripts/a.ts", "docs/master/README.md", "gen.json"], mine: new Set(["b1"]) }),
    claims, others, (p) => p === "gen.json");
  assert.deepEqual(r, ["path scripts/a.ts is also changed by build b2, claimed by hermes:r1"]);
});
test("claim 8: the kind reads the ref and the pull request, and has no events", () => {
  const node = (id: string, s: string, data: unknown): Effective => ({
    id: id as NodeId, own: { s, data, causes: [] }, stage: "open", standing: "sound", level: null, capped_by: [], causes: [],
  });
  const depends = (e: EdgeKind): readonly Effective[] =>
    e === "requires" ? [node("ref/b1", "present", { claim: claim("b1", "claude:s1"), last_push: null })] : e === "relates" ? [node("pr/1", "open", null)] : [];
  assert.deepEqual(factsFromEdges(depends), { claim: claim("b1", "claude:s1"), last_push: null, pull: "open" });
  assert.deepEqual(factsFromEdges(() => []), { claim: null, last_push: null, pull: "none" });
  assert.equal(claimKind.derive(depends, at(1000)).s, "building");
  assert.deepEqual(Object.keys(claimKind.states), [...STATES]);
  const [k] = REGISTERED;
  assert.equal(k!.source, "edges");
  assert.equal(k!.stepRaw({ s: "claimed", data: null, causes: [] }, "take", {}, { actor: { kind: "agent", id: "a", session: "s" }, at: T0 as Instant, depends: () => [], override: null, party: () => false, admitted: false }).refused?.rule, "no-event");
});
test("claim 9: the roadmap lines name build, agent, state and until when", () => {
  const c = claim("b1", "claude:s1");
  const r = claimState(facts({ claim: c }), at(1000));
  assert.deepEqual(claimLines([{ claim: c, state: r.s, data: r.data }]), [`b1  claimed by claude:s1 until ${at(TTL_MS)}`]);
});
test("claim 10: every commit carries a Claim trailer that matches the claim; a missing or wrong one fails", () => {
  const c = claim("b1", "claude:s1");
  assert.equal(claimTrailer(c), "Claim: b1 claude:s1");
  const claims = new Map([["b1", { claim: c, state: "building" as const }]]);
  const base = { builds: ["b1"], paths: ["scripts/a.ts"], mine: new Set(["b1"]) };
  assert.deepEqual(claimGate(gate({ ...base, commits: [{ sha: "c1", claims: ["b1 claude:s1"] }, { sha: "c2", claims: ["b1 claude:s1"] }] }), claims, [], noShared), []);
  assert.deepEqual(claimGate(gate({ ...base, commits: [{ sha: "c1", claims: ["b1 claude:s1"] }, { sha: "c2", claims: [] }] }), claims, [], noShared),
    ["commit c2 has no Claim trailer"]);
  assert.deepEqual(claimGate(gate({ ...base, commits: [{ sha: "c1", claims: ["b1 hermes:r1"] }] }), claims, [], noShared),
    ["commit c1 says Claim: b1 hermes:r1, but b1 is claimed by claude:s1"]);
});
test("claim 11: a stack belongs to one agent: a build that follows another agent's live claim is refused", () => {
  const b1 = [live("b1", "claude:s1", "building")];
  assert.deepEqual(refuseTake("b2", "hermes:r1", "hermes/b2", b1, "ready", ["b1"]), { reason: "stacked", on: "b1", by: "claude:s1" });
  assert.equal(refuseTake("b2", "claude:s1", "claude/b2", b1, "ready", ["b1"]), null, "the holder of b1 may stack b2");
  assert.equal(refuseTake("b2", "hermes:r1", "hermes/b2", [], "ready", ["b1"]), null, "an unclaimed earlier build does not hold the stack");
});
test("claim 12: claim.json may name the expired branch it continues", () => {
  const c: Claim = { ...claim("b1", "hermes:r1"), from: "claude/b1" };
  assert.equal(c.from, "claude/b1");
  assert.equal(claimState(facts({ claim: c }), at(1000)).s, "claimed");
});
test("claim 13: the holder owns its pull request to merge: a building claim with red checks reads failing", () => {
  const red = claimState(facts({ pull: "open", checks: "red" }), at(1000));
  assert.equal(red.s, "building");
  assert.equal(red.data.failing, true);
  assert.equal(claimState(facts({ pull: "open", checks: "green" }), at(1000)).data.failing, false);
  assert.equal(claimState(facts({ pull: "merged", checks: "red" }), at(1000)).data.failing, false, "a merged claim is never failing");
  const c = claim("b1", "claude:s1");
  assert.deepEqual(claimLines([{ claim: c, ...(({ s, data }) => ({ state: s, data }))(red) }]), [`b1  building by claude:s1 until ${at(TTL_MS)}, failing`]);
});
