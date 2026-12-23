import assert from "node:assert/strict";
import { seal } from "./archive.ts";
// archive
const add = (s: number, l: number) => s + l;
const sealed = seal(0, [1, 2, 2, 1], 3, add)!;
assert.equal(sealed.checkpoint + sealed.live.reduce(add, 0), [1, 2, 2, 1].reduce(add, 0));
assert.deepEqual([...sealed.segment, ...sealed.live], [1, 2, 2, 1]);
assert.equal(seal(0, [1], 2, add), null);
console.log("a sealed checkpoint loses no line: 3 cases pass");
