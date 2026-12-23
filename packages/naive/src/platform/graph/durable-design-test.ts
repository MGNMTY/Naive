import assert from "node:assert/strict";
import { test } from "node:test";
import { seal } from "./archive.ts";

const add = (s: number, l: number) => s + l;

test("a sealed segment and the live tail replay to what every line does, at every cut (models/archive, offbyone)", () => {
  const lines = [1, 2, 4, 8], whole = lines.reduce(add, 0);
  for (const k of [1, 2, 3, 4]) {
    const sealed = seal(0, lines, k, add)!;
    assert.equal(sealed.live.reduce(add, sealed.checkpoint), whole);
    assert.deepEqual([...sealed.segment, ...sealed.live], lines);
  }
});

test("a segment longer than the live lines is not sealed", () => {
  assert.equal(seal(0, [1], 2, add), null);
});
