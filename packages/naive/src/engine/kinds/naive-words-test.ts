/**
 * Naive's and Daedalus's own words (EE-498): each under its product's prefix, the ones the vocabulary view names, and
 * no kind that uses a word its vocabulary lacks.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Effect } from "effect";
import { DAEDALUS_WORDS } from "../../../../daedalus/src/words.ts";
import { KERNEL_WORDS } from "../../../../kernel/src/vocabulary/kernel-words.ts";
import { merge } from "../../../../kernel/src/vocabulary/vocabulary.ts";
import { registerKinds } from "./index.ts";
import { conformance } from "../../platform/graph/conformance.ts";
import { describe, kindProblems, type EdgeKind, type KindId, type RegisteredKind, type SystemId } from "../../platform/graph/machine.ts";
import { NAIVE_WORDS, WORDS } from "../../platform/graph/naive-words.ts";

test("the kernel's words, Naive's and Daedalus's merge with no clash, and Naive's list needs no other product", () => {
  const one = Effect.runSync(merge(KERNEL_WORDS, [NAIVE_WORDS]));
  assert.equal(one.words.length, WORDS.length);
  assert.equal(Effect.runSync(merge(KERNEL_WORDS, [NAIVE_WORDS, DAEDALUS_WORDS])).words.length, WORDS.length + DAEDALUS_WORDS.words.length);
});

test("the product words are the ones the vocabulary view moves out of the kernel", () => {
  const view = readFileSync(new URL("../../../../../docs/master/kernel/vocabulary/README.md", import.meta.url), "utf8");
  const moved = (row: string): readonly string[] =>
    [...view.split("\n").find((l) => l.startsWith(`| ${row}`))!.split("|")[3]!.matchAll(/`((?:naive|daedalus):[\w-]+)`/g)].map((m) => m[1]!).sort();
  for (const [row, group] of [["Causes", "cause"], ["Edge kinds", "edge"], ["System actors", "system"]] as const) {
    assert.deepEqual([...NAIVE_WORDS.words, ...DAEDALUS_WORDS.words].filter((w) => w.group === group).map((w) => w.word).sort(), moved(row), row);
  }
});

test("every registered kind uses only the words of its vocabulary", () => {
  const all = registerKinds();
  assert.ok(all.length > 100);
  assert.deepEqual(kindProblems(new Map(all.map((k) => [k.id, k]))), []);
});

test("a kind that uses a word nobody declared is a problem, named with the kind, the place and the word", () => {
  const k = describe(conformance), only = (kind: RegisteredKind) => kindProblems(new Map([[kind.id, kind]]));
  const by = (id: string): RegisteredKind => ({ ...k, table: { ...k.table, events: k.table.events.map((e) => (e.by.who === "system" ? { ...e, by: { who: "system", id: id as SystemId } } : e)) } });
  assert.deepEqual(only(by("clock")), []);
  assert.match(only(by("evidence"))[0]!, /the event \w+ uses the system evidence, which is not a word of its vocabulary/, "the bare word it had before the prefix");
  assert.match(only(by("polity:clerk"))[0]!, /uses the system polity:clerk/);
  const reads: RegisteredKind = { ...k, reads: ["daedalus:uses" as EdgeKind] };
  assert.match(only(reads)[0]!, /what it reads uses the edge daedalus:uses/);
  assert.deepEqual(kindProblems(new Map<KindId, RegisteredKind>([[k.id, reads]]), [...WORDS, ...DAEDALUS_WORDS.words]), [], "and none once Daedalus's words are in");
});
