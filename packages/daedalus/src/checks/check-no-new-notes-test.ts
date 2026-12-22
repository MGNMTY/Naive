// The no new notes gate: a pull request may clear a `not built` note or move one, and may not add one. The rule is
// pure and tested on entry ids, and the corpus runs the gate over a change.
import { test } from "node:test";
import assert from "node:assert/strict";
import { newNotes } from "./check-no-new-notes.ts";

const a = "aaaaaaaaaaaaaaaa--docs__A.md", b = "bbbbbbbbbbbbbbbb--docs__B.md", c = "cccccccccccccccc--docs__C.md";

test("a note the base does not hold is new", () => assert.deepEqual(newNotes([a], [a, b]), [b]));
test("clearing a note does not pay for a new one", () => assert.deepEqual(newNotes([a, b], [a, c]), [c]));
test("clearing notes, and changing none, adds nothing", () => {
  assert.deepEqual(newNotes([a, b], [a]), []);
  assert.deepEqual(newNotes([a, b], [a, b]), []);
});
test("a note moved word for word to another file is not new", () =>
  assert.deepEqual(newNotes([a], ["aaaaaaaaaaaaaaaa--docs__moved.md"]), []));
test("a note copied to another file is new, and one move excuses one entry", () => {
  assert.deepEqual(newNotes([a], [a, "aaaaaaaaaaaaaaaa--docs__copy.md"]), ["aaaaaaaaaaaaaaaa--docs__copy.md"]);
  assert.equal(newNotes([a], ["aaaaaaaaaaaaaaaa--docs__one.md", "aaaaaaaaaaaaaaaa--docs__two.md"]).length, 1);
});
