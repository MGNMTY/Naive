// Claims, the program around the pure rules (D11). Build spec d11-claims, tests 11 to 19, written before the bodies.
// Every test runs over ClaimRefsMemory; the git implementation is checked by hand against a scratch remote (spec 6).
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Exit, Result } from "effect";
import type { Instant } from "../../../packages/naive/src/platform/graph/machine.ts";
import { TTL_MS, type Claim } from "../../../packages/naive/src/engine/kinds/claim.ts";
import { KINDS } from "../../../packages/naive/src/engine/kinds/index.ts";
import { ClaimRefs, ClaimRefsMemory, claimCheck, expireClaims, releaseClaim, takeClaim, type ClaimRead, type MemoryClaims } from "./claims.ts";

const T0 = "2026-12-16T00:00:00.000Z";
const at = (ms: number) => new Date(Date.parse(T0) + ms).toISOString() as Instant;
const claim = (build: string, agent: string, branch = `${agent.split(":")[0]}/${build}`): Claim =>
  ({ build, agent, harness: agent.split(":")[0] ?? agent, branch, claimed_at: T0 });
const read = (c: Claim, over: Partial<ClaimRead> = {}): ClaimRead => ({ claim: c, last_push: null, pull: "none", ...over });
const run = <A, E>(start: MemoryClaims, program: Effect.Effect<A, E, "naive/ClaimRefs">) =>
  Effect.runPromiseExit(program.pipe(Effect.provide(ClaimRefsMemory(start))));
const refs = Effect.gen(function* () { return yield* (yield* ClaimRefs).list(); });

test("claims 11: take writes claim.json with the agent, harness, branch and time", async () => {
  const exit = await run({}, Effect.gen(function* () {
    const c = yield* takeClaim("b1", "claude:s1", "claude/b1", "ready", at(0));
    return { c, all: yield* refs };
  }));
  assert.ok(Exit.isSuccess(exit));
  assert.deepEqual(exit.value.c, claim("b1", "claude:s1", "claude/b1"));
  assert.equal(exit.value.all.length, 1);
});
test("claims 12: the noatomic.cfg bug path: Claude and Hermes both take b1 at once, one wins and nothing is overwritten", async () => {
  const exit = await run({}, Effect.gen(function* () {
    const both = yield* Effect.all([
      Effect.result(takeClaim("b1", "claude:s1", "claude/b1", "ready", at(0))),
      Effect.result(takeClaim("b1", "hermes:r1", "hermes/b1", "ready", at(0))),
    ], { concurrency: "unbounded" });
    return { both, all: yield* refs };
  }));
  assert.ok(Exit.isSuccess(exit));
  const won = exit.value.both.filter(Result.isSuccess);
  assert.equal(won.length, 1);
  assert.equal(exit.value.all.length, 1);
  assert.equal(exit.value.all[0]!.claim.agent, won[0]!.success.agent, "the ref still names the winner");
  const lost = exit.value.both.find(Result.isFailure);
  assert.ok(lost && Result.isFailure(lost));
  assert.ok(["ClaimTaken", "Refused"].includes(lost.failure._tag));
});
test("claims 13: take is refused over the cap and for a build that is not ready, and writes nothing", async () => {
  const three = ["a", "b", "c"].map((b) => read(claim(b, "claude:s1")));
  const cap = await run({ claims: three }, Effect.gen(function* () {
    const e = yield* Effect.flip(takeClaim("d", "claude:s1", "claude/d", "ready", at(0)));
    return { e, all: yield* refs };
  }));
  assert.ok(Exit.isSuccess(cap));
  assert.equal(cap.value.e._tag, "Refused");
  assert.equal(cap.value.all.length, 3);
  const notReady = await run({}, Effect.flip(takeClaim("b1", "claude:s1", "claude/b1", "designed", at(0))));
  assert.ok(Exit.isSuccess(notReady));
  assert.equal(notReady.value._tag, "Refused");
});
test("claims 15: release by the holder works, by another agent is refused, and the claim stays", async () => {
  const start = { claims: [read(claim("b1", "claude:s1"))] };
  const other = await run(start, Effect.gen(function* () {
    const e = yield* Effect.flip(releaseClaim("b1", { kind: "agent", agent: "hermes:r1" }, at(0)));
    return { e, all: yield* refs };
  }));
  assert.ok(Exit.isSuccess(other));
  assert.equal(other.value.e._tag, "Refused");
  assert.equal(other.value.all.length, 1);
  const own = await run(start, Effect.gen(function* () {
    yield* releaseClaim("b1", { kind: "agent", agent: "claude:s1" }, at(0));
    return yield* refs;
  }));
  assert.ok(Exit.isSuccess(own));
  assert.equal(own.value.length, 0);
});
test("claims 16: the expiry job deletes only claims with no push for 24 hours, and never a merged one", async () => {
  const start = {
    claims: [
      read(claim("old", "claude:s1")),
      read(claim("pushed", "claude:s1"), { last_push: at(TTL_MS - 1000) }),
      read(claim("merged", "hermes:r1"), { pull: "merged" }),
    ],
  };
  const exit = await run(start, Effect.gen(function* () {
    const gone = yield* expireClaims(at(TTL_MS));
    return { gone, left: (yield* refs).map((r) => r.claim.build).sort() };
  }));
  assert.ok(Exit.isSuccess(exit));
  assert.deepEqual(exit.value.gone, ["old"]);
  assert.deepEqual(exit.value.left, ["merged", "pushed"]);
});
test("claims 17: the preflight check reads the head commit against the claim's branch, and the other branches' paths", async () => {
  const start: MemoryClaims = {
    claims: [read(claim("b1", "claude:s1"), { pull: "open" }), read(claim("b2", "hermes:r1"), { pull: "open" })],
    branches: {
      "claude/b1": { paths: ["scripts/a.ts"], commits: ["c1"] },
      "hermes/b2": { paths: ["scripts/a.ts", "docs/reference/RULE_MAP.md"], commits: ["h1"] },
    },
    history: { c1: [{ sha: "c1", claims: ["b1 claude:s1"] }], h1: [{ sha: "h1", claims: ["b2 hermes:r1"] }] },
  };
  const mine = await run(start, claimCheck(["b1"], ["scripts/b.ts", "docs/reference/RULE_MAP.md"], "c1", false, at(1000)));
  assert.ok(Exit.isSuccess(mine));
  assert.deepEqual(mine.value, [], "RULE_MAP is a shared output, never overlap");
  const overlap = await run(start, claimCheck(["b1"], ["scripts/a.ts"], "c1", false, at(1000)));
  assert.ok(Exit.isSuccess(overlap));
  assert.deepEqual(overlap.value, ["path scripts/a.ts is also changed by build b2, claimed by hermes:r1"]);
  const stray = await run(start, claimCheck(["b1"], ["scripts/b.ts"], "h1", false, at(1000)));
  assert.ok(Exit.isSuccess(stray));
  assert.deepEqual(stray.value, ["build b1 is claimed by claude:s1"]);
});
test("claims 14: a take retried after a lost answer returns the agent's own claim, and still writes one ref", async () => {
  const exit = await run({}, Effect.gen(function* () {
    const first = yield* takeClaim("b1", "claude:s1", "claude/b1", "ready", at(0));
    const again = yield* takeClaim("b1", "claude:s1", "claude/b1", "ready", at(5000));
    return { first, again, all: yield* refs };
  }));
  assert.ok(Exit.isSuccess(exit));
  assert.deepEqual(exit.value.again, exit.value.first, "the claim keeps its first claimed_at");
  assert.equal(exit.value.all.length, 1);
});
test("claims 18: when GitHub cannot be read, take and the merge check fail with CannotRun, never pass", async () => {
  const take = await run({ down: true }, Effect.flip(takeClaim("b1", "claude:s1", "claude/b1", "ready", at(0))));
  assert.ok(Exit.isSuccess(take));
  assert.equal(take.value._tag, "CannotRun");
  const check = await run({ down: true }, Effect.flip(claimCheck(["b1"], ["scripts/a.ts"], "c1", false, at(0))));
  assert.ok(Exit.isSuccess(check));
  assert.equal(check.value._tag, "CannotRun");
});
test("claims 19: claim is a registered kind, so graph coverage counts it", () => {
  assert.ok(KINDS.some((k) => k.id === "claim"));
});
