import assert from "node:assert/strict";
import { limitRefusal, type Limits } from "./door-limits.ts";
import type { Instant } from "../../../../packages/naive/src/platform/graph/machine.ts";
const at = (s: string) => `2026-12-22T08:00:${s}Z` as Instant;
const L: Limits = { perSigner: { lines: 2, windowSeconds: 10 }, envelopeBytes: 100 };
// under the limit
assert.equal(limitRefusal(L, [{ signer: "ci", at: at("01") }], { signer: "ci", at: at("05"), bytes: 10 }), null);
// another signer's lines never count
assert.equal(limitRefusal(L, [{ signer: "bank", at: at("01") }, { signer: "bank", at: at("02") }], { signer: "ci", at: at("05"), bytes: 10 }), null);
// at the limit: refused, retry when the oldest leaves the window
assert.deepEqual(limitRefusal(L, [{ signer: "ci", at: at("01") }, { signer: "ci", at: at("03") }], { signer: "ci", at: at("05"), bytes: 10 }),
  { _tag: "RateLimited", inWindow: 2, max: 2, retryAfter: "2026-12-22T08:00:11.000Z" });
// a line older than the window has left it
assert.equal(limitRefusal(L, [{ signer: "ci", at: at("01") }, { signer: "ci", at: at("03") }], { signer: "ci", at: at("12"), bytes: 10 }), null);
// too large, whatever the count
assert.deepEqual(limitRefusal(L, [], { signer: "ci", at: at("05"), bytes: 101 }), { _tag: "TooLarge", bytes: 101, max: 100 });
console.log("door limits: 5 cases pass");
