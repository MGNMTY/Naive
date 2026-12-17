// Breaks each rule of check-design-docs-text.ts on in-memory text, and runs its gates on the repository (EE-346).
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  bindingFindings, bindsOf, citedIds, coverageOf, isScopedReadme, moduleNames, platformFindings, split, TEXT_GATES, textFindings, unboundFindings,
} from "./check-design-docs-text.ts";
import { runMain } from "../../../naive/src/core/effect/run.ts";

const FILE = "docs/master/B9-x/README.md";
const words = (text: string) => platformFindings(FILE, text).map((f) => f.message);
const MODULES = moduleNames(["Effect.ts", "Schema.ts", "Ref.ts", "index.ts", "internal/core.ts", "workflow/Workflow.ts", "workflow/internal/x.ts", "unstable/ai/LanguageModel.ts", "http/FindMyWay/Deep.ts"]);
const terms = (text: string, id = "B9") => bindingFindings({ id, file: FILE, text }, MODULES).map((f) => f.message);

test("fenced blocks are set apart from prose, with their tag", () => {
  const s = split("a\n```ts\nconst x = 1\n```\nb\n~~~\n~~~\n");
  assert.deepEqual(s.lines.map((l) => l.n), [1, 5, 8]);
  assert.deepEqual(s.fences.map((f) => f.tag), ["ts", ""]);
});

test("platform-word: a bare platform fails, one finding each, with the line", () => {
  const out = words("Intro.\nThe platform keeps it, and the platform reads it.\n");
  assert.equal(out.length, 2);
  assert.match(out[0]!, /README\.md:2: a bare "platform"/);
  assert.equal(words("Built on platforms.\n").length, 1);
  assert.equal(words("Platform rules hold.\n").length, 1);
  assert.equal(words("The web platform.\n").length, 1);
  assert.equal(words("a harness platform\n").length, 1);
});

test("platform-word: the Naive platform, the Effect platform and a named tool's pass", () => {
  for (const ok of ["the Naive platform", "Naive platform's router", "the Effect platform", "on the GitHub platform", "the Vercel platform", "Naive's platform", "[GitHub] platform"]) {
    assert.deepEqual(words(`${ok} is there.\n`), [], ok);
  }
  assert.equal(words("The platform.\n").length, 1);
});

test("platform-word: code, fences, link targets, URLs, the header label, mentions and paths do not count", () => {
  const text = [
    "| Platform (MDA, relative) | Specific to the Effect platform |",
    "See `platform` and ``the platform``.",
    "[the Naive platform](../platform/README.md) and https://example.com/platform",
    "```",
    "the platform",
    "```",
    "A \"platform\" is always qualified.",
    "Under packages/naive/src/platform/ and cross-platform builds.",
  ].join("\n");
  assert.deepEqual(words(text), []);
  assert.equal(words("| Platform (MDA, relative) | the platform |\n").length, 1);
});

test("binding-terms: an Effect module name in a code span fails, by its head", () => {
  assert.match(terms("Run it with `Effect.fn`.\n").join("\n"), /`Effect\.fn` names the Effect module Effect/);
  assert.equal(terms("`Workflow.make`, `LanguageModel`, `Ref<T>`, `Effect<A, E>`\n").length, 4);
  assert.deepEqual(terms("`effect`, `index`, `core`, `Deep`, `FindMyWay`, `EffectLike`, `Decision.tla`\n"), []);
});

test("binding-terms: module names come from the source's file names, skipping internal, index and deep folders", () => {
  assert.deepEqual([...MODULES].sort(), ["Effect", "LanguageModel", "Ref", "Schema", "Workflow"]);
});

test("binding-terms: a file path in a code span fails", () => {
  for (const p of ["packages/naive/src/x.ts", "models/build/Build.tla", "../models/a/b.cfg", "scripts/foo", "src/a", "records/lifecycles.json", "a/b.mjs"]) {
    assert.equal(terms(`See \`${p}\`.\n`).length, 1, p);
  }
  for (const p of ["effect/ai", "Build.tla", "a.ts", "box/zone"]) assert.deepEqual(terms(`See \`${p}\`.\n`), [], p);
});

test("binding-terms: a ts, typescript or tsx fence fails; other fences and link targets do not", () => {
  assert.equal(terms("```ts\nx\n```\n```TypeScript\ny\n```\n```tsx\nz\n```\n").length, 3);
  assert.deepEqual(terms("```json\n{}\n```\n```\n`Effect.fn`\n```\n[B1](../B1-levels/README.md) and [x](../../packages/naive/src/a.ts)\n"), []);
});

test("binding-terms: the subject is the view id", () => {
  assert.deepEqual(bindingFindings({ id: "C3", file: FILE, text: "`Schema.Struct`\n" }, MODULES).map((f) => f.subject), ["C3"]);
});

test("b-concepts-bound: ids are cited bare or by a link to the view's folder", () => {
  assert.deepEqual([...citedIds("[B1](../B1-levels-0-to-6/README.md), B6 (x), see [here](../B12-authority/README.md#s), C2.1")].sort(), ["B1", "B12", "B6", "C2.1"]);
  assert.deepEqual([...citedIds("B10s, xB6, B6.tla")].sort(), []);
  assert.deepEqual([...bindsOf("**Serves:** B9. **Binds:** B1 (levels), [the doc](../B7-o/README.md).\n")].sort(), ["B1", "B7"]);
  assert.deepEqual([...bindsOf("| Field | Value |\n|---|---|\n| Binds | B2, B3 |\n")].sort(), ["B2", "B3"]);
  assert.deepEqual([...bindsOf("```\n**Binds:** B4\n```\n")], []);
});

test("b-concepts-bound: D1's coverage table names B views in its first column", () => {
  const d1 = "## B to D coverage: gaps\n\nIntro.\n\n| B view | Concept |\n|---|---|\n| [B5](../B5-n/README.md) | B8 is not counted here |\n| C3 | x |\n\n## Next\n\n| B6 | y |\n";
  assert.deepEqual([...coverageOf(d1)].sort(), ["B5", "C3"]);
  assert.deepEqual([...coverageOf("## Other\n\n| B view |\n|---|\n| B5 |\n")], []);
});

test("b-concepts-bound: one finding per B view neither names", () => {
  const views = [
    { id: "B1", text: "" }, { id: "B5", text: "" }, { id: "B9", text: "" }, { id: "C3", text: "" },
    { id: "D2", text: "**Binds:** [B1](../B1-x/README.md)\n" },
    { id: "D1", text: "## B to D coverage\n\n| B view | Concept |\n|---|---|\n| B5 | x |\n" },
  ];
  const out = unboundFindings(views);
  assert.deepEqual(out.map((f) => [f.gate, f.subject]), [["b-concepts-bound", "B9"]]);
  assert.match(out[0]!.message, /no D view's Binds line cites it/);
  assert.equal(unboundFindings(views.map((v) => v.id === "D2" ? { ...v, text: "**Binds:** B1, B9\n" } : v)).length, 0);
});

test("the README scope leaves out vendored, built and dot folders", () => {
  assert.equal(isScopedReadme("packages/naive/src/platform/README.md"), true);
  assert.equal(isScopedReadme("README.md"), true);
  for (const p of ["tools/repos/effect/README.md", "company/site/node_modules/x/README.md", "dist/README.md", ".claude/skills/README.md", "docs/README.txt"]) assert.equal(isScopedReadme(p), false, p);
});

test("the repository: every finding has one of the three gates and names its subject", async () => {
  const findings = await runMain(textFindings());
  assert.ok(findings, "textFindings ran");
  const gates = new Set<string>(TEXT_GATES);
  for (const f of findings) {
    assert.ok(gates.has(f.gate), `${f.gate} is one of ${TEXT_GATES.join(", ")}`);
    assert.ok(f.subject && f.message, "a subject and a message");
  }
});
