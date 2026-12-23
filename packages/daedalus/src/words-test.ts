/** Daedalus's own words (EE-498): each under its prefix, clash-free beside the kernel's, and the ones the vocabulary view names. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Effect } from "effect";
import { KERNEL_WORDS } from "../../kernel/src/vocabulary/kernel-words.ts";
import { merge, unknownWords } from "../../kernel/src/vocabulary/vocabulary.ts";
import { DAEDALUS_WORDS } from "./words.ts";

test("the kernel's words and Daedalus's merge with no clash, and need no other product", () => {
  const all = Effect.runSync(merge(KERNEL_WORDS, [DAEDALUS_WORDS]));
  assert.equal(all.words.length, KERNEL_WORDS.length + DAEDALUS_WORDS.words.length);
  const use = { group: "edge", word: "daedalus:uses", at: "a kind" } as const;
  assert.deepEqual(unknownWords(all, [use]), []);
  assert.deepEqual(unknownWords({ words: KERNEL_WORDS }, [use]), [use], "a vocabulary without Daedalus has no such word");
});

test("Daedalus's words are the ones the vocabulary view moves out of the kernel", () => {
  const view = readFileSync(new URL("../../../docs/master/kernel/vocabulary/README.md", import.meta.url), "utf8");
  const moved = (row: string): readonly string[] =>
    [...view.split("\n").find((l) => l.startsWith(`| ${row}`))!.split("|")[3]!.matchAll(/`(daedalus:[\w-]+)`/g)].map((m) => m[1]!).sort();
  for (const [row, group] of [["Causes", "cause"], ["Edge kinds", "edge"], ["System actors", "system"]] as const) {
    assert.deepEqual(DAEDALUS_WORDS.words.filter((w) => w.group === group).map((w) => w.word).sort(), moved(row), row);
  }
});
