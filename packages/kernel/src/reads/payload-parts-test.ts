// A payload holds one part per event: what the event changed, with its own salt, digest and key.
import assert from "node:assert/strict";
import test from "node:test";
import { type Change, contentAsOf, contentOf, openParts, partDigest, payloadDigest } from "./payload-parts.ts";

const set = (fields: Record<string, unknown>, removed: string[] = []): Change => ({ set: fields, removed });
const lines = [
  { valid: "2026-01-01", moves: true, change: set({ amount: 5 }) },
  { valid: "2026-03-01", moves: true, change: set({ closed_by: "dana" }) },
  { valid: "2026-01-15", moves: false, change: set({ amount: 6 }) },
];

test("a correction stated for January shows in February without what March recorded", () => {
  assert.deepEqual(contentAsOf(lines, "2026-02-01"), { amount: 6 });
  assert.deepEqual(contentAsOf(lines, "2026-03-01"), { amount: 6, closed_by: "dana" });
  // Had each line held the whole content, February would show a closing that had not happened.
  const whole = lines.map((l, i) => ({ ...l, change: set(contentOf(lines.slice(0, i + 1).map((x) => x.change))) }));
  assert.deepEqual(contentAsOf(whole, "2026-02-01"), { amount: 6, closed_by: "dana" });
});

test("a removed field is gone, and an event that changes nothing leaves the content", () => {
  assert.deepEqual(contentOf([set({ a: 1, b: 2 }), null, set({}, ["a"])]), { b: 2 });
});

test("after one person is erased, the other person's part is still proved", () => {
  const ana = { salt: "s1", text: JSON.stringify(set({ name: "Ana" })) }, ben = { salt: "s2", text: JSON.stringify(set({ name: "Ben" })) };
  const digests = [ana, ben].map(partDigest), signed = payloadDigest(digests);
  assert.deepEqual(openParts(signed, digests, [null, ben]), { _tag: "Opened", changes: [null, set({ name: "Ben" })], erased: [0] });
  assert.deepEqual(openParts(signed, digests, [null, { ...ben, text: JSON.stringify(set({ name: "Bob" })) }]), { _tag: "NotSigned", part: 1 });
  assert.deepEqual(openParts(signed, [digests[0]!, partDigest(ana)], [null, ana]), { _tag: "NotSigned", part: null });
});

test("a part that was signed and is no change opens to nothing, and one that changes nothing is null", () => {
  for (const text of ["NaN", "[]", "{}", '{"set":{"a":1}}', '{"set":null,"removed":[]}', '{"set":{},"removed":"a"}']) {
    const part = { salt: "s", text }, digests = [partDigest(part)];
    assert.deepEqual(openParts(payloadDigest(digests), digests, [part]), { _tag: "NotAChange", part: 0 }, text);
  }
  const none = { salt: "s", text: "null" }, digests = [partDigest(none)];
  assert.deepEqual(openParts(payloadDigest(digests), digests, [none]), { _tag: "Opened", changes: [null], erased: [] });
});
