// The context pack per build (EE-415, Torian 2026-12-17 23:06Z): a builder reads only what its build record names, and a
// build whose pack does not resolve or passes its budget is not claimable.
import { test } from "node:test";
import assert from "node:assert/strict";
import { BUDGET, contextPack, effectPath, packGaps, sectionOf, slug, tokensOf } from "./context-pack.ts";

const doc = [
  "# V", "", "| Field | Value |", "|---|---|", "| Stage | x |", "",
  "## Black box", "", "provided", "", "### 4.1 Detail", "", "deeper", "",
  "## White box", "", "how", "```md", "## Not a heading", "```", "more", "",
  "## Models", "", "m",
].join("\n");

test("a section runs from its heading to the next heading of its level or above, and a heading inside a fence is not one", () => {
  const black = sectionOf(doc, "Black box")!;
  assert.match(black, /provided/);
  assert.match(black, /deeper/);
  assert.doesNotMatch(black, /how/);
  const white = sectionOf(doc, "White box")!;
  assert.match(white, /Not a heading/);
  assert.match(white, /more/);
  assert.doesNotMatch(white, /^m$/m);
  assert.equal(sectionOf(doc, "Gap table"), null);
});
test("a numbered heading matches its title, as the view-shape check reads it", () => {
  assert.match(sectionOf("## 4. Black box\n\nx\n## 5. White box\n\ny", "Black box")!, /x/);
});
test("anchors are GitHub's slugs", () => {
  assert.equal(slug("5.2 What the door checks"), "52-what-the-door-checks");
  assert.equal(slug("Pull requests and the verifier"), "pull-requests-and-the-verifier");
});
test("tokens are bytes over four, rounded up", () => {
  assert.equal(tokensOf(""), 0);
  assert.equal(tokensOf("abcde"), 2);
});
test("vendored Effect paths resolve under tools/, and an anchor names one export", () => {
  assert.deepEqual(effectPath("repos/effect/packages/effect/src/Effect.ts"), { path: "tools/repos/effect/packages/effect/src/Effect.ts", anchor: null });
  assert.deepEqual(effectPath("repos/effect/packages/effect/src/ai/Skill.ts#make"), { path: "tools/repos/effect/packages/effect/src/ai/Skill.ts", anchor: "make" });
});

const files: Record<string, string> = {
  "docs/master/builds/b.json": "{}",
  "packages/x-test.ts": "test".repeat(10),
  "packages/x.ts": "code",
  "docs/master/B8-inputs/README.md": doc,
  "docs/master/B8-inputs/kinds/request.json": "{\"kind\":\"request\"}",
  "tools/repos/effect/packages/effect/src/ai/Skill.ts": "/** doc */\nexport const make = 1\n\n/** other */\nexport const toFiles = 2\n",
  "AGENTS.md": "# A\n\n## Pick up a build\n\nsteps\n\n## Effect is the foundation\n\nfx\n\n## Docs\n\nskip me\n\n### Commits\n\nc\n\n### Pull requests and the verifier\n\np\n",
};
const record = {
  id: "b", realizes: ["B8"],
  spec: { kinds: [{ kind: "request" }], effect: ["repos/effect/packages/effect/src/ai/Skill.ts#make"], acceptance: ["packages/x-test.ts"], frozen: ["packages/x-test.ts"] },
};
const read = (p: string) => files[p];
const folders = new Map([["B8", "docs/master/B8-inputs"]]);
const contracts = new Map([["request", "docs/master/B8-inputs/kinds/request.json"]]);

test("the pack holds the record, the tests once, the skeleton's files, the view's two faces, the contracts, the cited exports and the builder's AGENTS.md sections", () => {
  const p = contextPack(record, ["packages/x.ts"], { read, folders, contracts });
  assert.deepEqual(p.missing, []);
  const at = p.entries.map((e) => e.anchor ? `${e.path}#${e.anchor}` : e.path);
  assert.deepEqual(at, [
    "docs/master/builds/b.json",
    "packages/x-test.ts",
    "packages/x.ts",
    "docs/master/B8-inputs/README.md#black-box",
    "docs/master/B8-inputs/README.md#white-box",
    "docs/master/B8-inputs/kinds/request.json",
    "tools/repos/effect/packages/effect/src/ai/Skill.ts#make",
    "AGENTS.md#pick-up-a-build",
    "AGENTS.md#effect-is-the-foundation",
    "AGENTS.md#commits",
    "AGENTS.md#pull-requests-and-the-verifier",
  ]);
  assert.ok(!p.entries.some((e) => /skip me/.test(read(e.path) ?? "") && e.path === "AGENTS.md" && e.anchor === "docs"));
  const skill = p.entries.find((e) => e.path.endsWith("Skill.ts"))!;
  assert.ok(skill.bytes < files["tools/repos/effect/packages/effect/src/ai/Skill.ts"]!.length);
  assert.equal(p.tokens, Math.ceil(p.entries.reduce((n, e) => n + e.bytes, 0) / 4));
});
test("a file, a section, a contract or an export that does not resolve is missing, named", () => {
  const p = contextPack({ ...record, realizes: ["B8", "Z9"], spec: { ...record.spec, kinds: [{ kind: "ghost" }], effect: ["repos/effect/nope.ts", "repos/effect/packages/effect/src/ai/Skill.ts#gone"] } }, ["packages/gone.ts"], { read, folders, contracts });
  for (const m of ["packages/gone.ts", "Z9", "ghost", "repos/effect/nope.ts", "#gone"]) assert.ok(p.missing.some((x) => x.includes(m)), m);
});
test("a pack is claimable only when nothing is missing and it is within the budget", () => {
  assert.deepEqual(packGaps({ entries: [], missing: [], tokens: 10 }), []);
  assert.match(packGaps({ entries: [], missing: ["x"], tokens: 10 })[0]!, /x/);
  assert.match(packGaps({ entries: [], missing: [], tokens: BUDGET + 1 })[0]!, /budget/);
  assert.equal(BUDGET, 40_000);
});
