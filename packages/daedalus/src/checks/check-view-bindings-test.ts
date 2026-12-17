// Breaks each rule of the white-box binding check (gate 14, EE-410): every white-box aspect answer names a binding that
// resolves, or says "none: <reason>".
import { test } from "node:test";
import assert from "node:assert/strict";
import { ASPECTS, bindingOf, bindingPath, bindingRefs, sectionMisses } from "./check-view-sections.ts";
import type { View } from "./check-design-docs-baseline.ts";

const present = new Set(["tools/repos/effect/packages/effect/src/Effect.ts", "docs/master/D13-x/kinds/box.json", "packages/naive/src/router/router.ts", "docs/master/models/m/README.md"]);
const v: View = { id: "B9", folder: "B9-x", file: "docs/master/B9-x/README.md", text: "" };
const folders = new Map([["D13", "D13-x"], ["B9", "B9-x"]]);
const resolves = (ref: string, kind: "link" | "path" | "kind") => {
  const p = bindingPath(v, folders, ref, kind);
  return p !== null && present.has(p);
};

test("a binding resolves through a link, a backticked path, vendored Effect source or a kind", () => {
  assert.equal(bindingOf("Held by [the model](../models/m/README.md).", resolves), true);
  assert.equal(bindingOf("The door, `packages/naive/src/router/router.ts`.", resolves), true);
  assert.equal(bindingOf("Durable runs, `repos/effect/packages/effect/src/Effect.ts`.", resolves), true);
  assert.equal(bindingOf("The box's lifecycle, `D13:box`.", resolves), true);
});
test("none with a reason binds; nothing, an unresolvable reference, TBD or TODO does not", () => {
  assert.equal(bindingOf("none: a box at rest runs nothing", resolves), true);
  assert.equal(bindingOf("Part 5.1 says how.", resolves), false);
  assert.equal(bindingOf("See `packages/naive/src/gone.ts`.", resolves), false);
  assert.equal(bindingOf("`D13:nothing`", resolves), false);
  assert.equal(bindingOf("TBD, `packages/naive/src/router/router.ts`", resolves), false);
  assert.equal(bindingOf("none:", resolves), false);
});
test("each white-box aspect with no binding is a binding miss; the black box needs none", () => {
  const rows = (cell: string) => ["| Aspect | Answer |", "|---|---|", ...ASPECTS.map((a) => `| ${a[0]!.toUpperCase()}${a.slice(1)} | ${cell} |`)].join("\n");
  const text = ["# B9 X", "", "## 4. Black box", "", rows("Provided."), "", "## 5. White box", "", rows("How, `packages/naive/src/router/router.ts`."), ""].join("\n");
  assert.deepEqual(sectionMisses({ ...v, text }, resolves).filter((m) => m.section.startsWith("binding:")), []);
  const bare = text.replace("## 5. White box\n\n" + rows("How, `packages/naive/src/router/router.ts`."), "## 5. White box\n\n" + rows("How."));
  assert.equal(sectionMisses({ ...v, text: bare }, resolves).filter((m) => m.section.startsWith("binding:")).length, 8);
  assert.equal(sectionMisses({ ...v, text: bare }).filter((m) => m.section.startsWith("binding:")).length, 0, "no resolver, no binding rule");
});
test("the references a text could bind with are its relative links and backticked paths and kinds", () => {
  assert.deepEqual(bindingRefs("[a](../x/README.md#y) [b](https://e.com) `a/b.ts` `D13:box` `word`").map((r) => r.ref), ["../x/README.md", "a/b.ts", "D13:box"]);
});
