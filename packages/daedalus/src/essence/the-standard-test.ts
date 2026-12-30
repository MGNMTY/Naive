/**
 * The words of OMG Essence 1.2 stay the standard's (EE-788): one changed word fails here, and every item of the four
 * checklists is either decided by a fact, left out with a reason, or named as having no answer yet.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import test from "node:test";
import { BUG, LEFT_OUT, REQUIREMENT_ITEM, SAYS_LESS, SOFTWARE_SYSTEM_ELEMENT, TASK, UNANSWERED } from "./build-things.ts";
import { ESSENCE } from "./the-standard.ts";

const things = Object.entries(ESSENCE).map(([thing, t]) => ({ thing, states: t.states.map((s) => ({ name: s.name as string, description: s.description as string, items: [...s.checkListItem] as string[] })) }));
const items = things.flatMap((t) => t.states.flatMap((s) => s.items.map((item) => `${t.thing}::${s.name}: ${item}`)));
const alphas = [REQUIREMENT_ITEM, SOFTWARE_SYSTEM_ELEMENT, TASK, BUG];

test("every state description and checklist item is the standard's, word for word", () => {
  assert.equal(items.length, 58);
  // The digest of thing, state and sentence, one to a line, taken from the text of formal/18-10-02.
  const lines = things.flatMap((t) => t.states.flatMap((s) => [s.description, ...s.items].map((words) => `${t.thing}|${s.name}|${words}`)));
  assert.equal(createHash("sha256").update(lines.join("\n")).digest("hex"), "6e10c0f4476d417c98afa2e50095efcc8517000b70149bc95f998d0df5b24946");
});

test("the four things carry the standard's states, descriptions and items, and add none of their own", () => {
  for (const a of alphas) {
    const theirs = things.find((t) => t.thing === a.name)!;
    assert.deepEqual(a.states.map((s) => [s.name, s.description]), theirs.states.map((s) => [s.name, s.description]));
    a.states.forEach((s, i) => { for (const c of s.checkListItem) assert.ok(theirs.states[i]!.items.includes(c.name), c.name); });
  }
});

test("every item is decided by a fact, left out with a reason, or named as having no answer yet, and only one of the three", () => {
  const decided = alphas.flatMap((a) => a.states.flatMap((s) => s.checkListItem.map((c) => `${a.name}::${s.name}: ${c.name}`)));
  const said = (l: { thing: string; state: string; item: string }) => `${l.thing}::${l.state}: ${l.item}`;
  assert.deepEqual([...decided, ...LEFT_OUT.map(said), ...UNANSWERED.map(said)].toSorted(), items.toSorted());
  assert.ok(SAYS_LESS.length > 0);
  for (const l of SAYS_LESS) assert.ok(decided.includes(said(l)) && l.missing.length > 20, l.item);
});

test("the standard's copyright notice and terms stand beside its words", () => {
  const notice = readFileSync(new URL("./NOTICE.md", import.meta.url), "utf8");
  for (const part of ["formal/18-10-02", "Copyright © 1997–2018, Object Management Group", "Copyright © 2013–2018, Ivar Jacobson International AB", "both the copyright notice identified above and this permission notice appear on any copies"]) assert.ok(notice.includes(part), part);
});
