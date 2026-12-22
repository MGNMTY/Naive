import assert from "node:assert/strict";
import { admitWord, readWord, wordStep, type WordLife } from "./kernel-word.ts";
const active: WordLife = { s: "active" };
const dep = wordStep(active, { kind: "deprecate", successor: "undecided", version: 2 })!;
assert.deepEqual(dep, { s: "deprecated", successor: "undecided", since: 2 });
assert.equal(admitWord(dep), "admit-with-cause");
assert.equal(readWord("naive:undecided", dep), "undecided");
const ret = wordStep(dep, { kind: "retire", version: 3 })!;
assert.equal(admitWord(ret), "refuse");
assert.equal(readWord("naive:undecided", ret), "undecided");          // old lines still read
assert.equal(wordStep(ret, { kind: "retire", version: 4 }), null);     // retired is final
assert.equal(wordStep(dep, { kind: "deprecate", successor: "x", version: 3 }), null);
const bare = wordStep(active, { kind: "retire", version: 2 })!;
assert.equal(readWord("old", bare), "old");                            // retired with no successor reads as itself
console.log("kernel word: 8 cases pass");
