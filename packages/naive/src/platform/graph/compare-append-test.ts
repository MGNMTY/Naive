import { test } from "node:test";
import assert from "node:assert/strict";
import { expectedFor, moved, signedFields } from "./compare-append.ts";

const seqs = new Map([["a", 3], ["b", 7]]);
const last = (n: string) => seqs.get(n) ?? 0;

test("the append names what the judgment read and what the line writes", () => {
  const e = expectedFor(new Map([["b", 7]]), ["a"], last);
  assert.deepEqual([...e].sort(), [["a", 3], ["b", 7]]);
});

test("a dependency that moved after the judgment refuses the line (guard-read)", () => {
  const e = expectedFor(new Map([["b", 7]]), ["a"], last);
  seqs.set("b", 8);
  assert.deepEqual(moved(e, last), ["b"]);
  seqs.set("b", 7);
  assert.deepEqual(moved(e, last), []);
});

test("one line writing two nodes is compared on both", () => {
  const e = expectedFor(new Map(), ["a", "c"], last);
  assert.deepEqual(moved(e, last), []);
  seqs.set("c", 1);
  assert.deepEqual(moved(e, last), ["c"]);
});

test("expected is never signed, so a judged-again act needs no new signature", () => {
  assert.ok(!(signedFields as readonly string[]).includes("expected"));
});
