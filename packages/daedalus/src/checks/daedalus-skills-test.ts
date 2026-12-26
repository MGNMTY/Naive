// Holds Daedalus's plugin to EE-527: listed and enabled beside pstack, every link of a skill resolves, the way in
// names every instruction, and the startup instructions name the way in.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join, normalize } from "node:path";
import { Effect, Schema } from "effect";
import { readJson, Files } from "../../../kernel/src/ports/fs.ts";
import { runPromise } from "../../../kernel/src/ports/run.ts";
import { askedOf } from "../standard/aspects.ts";
import { root } from "./check-design-docs-baseline.ts";

const KIT = "packages/daedalus";
const read = (path: string): Promise<string> => runPromise(Effect.flatMap(Files, (fs) => fs.readText(join(root, path))));
const list = (path: string): Promise<string[]> => runPromise(Effect.flatMap(Files, (fs) => fs.listEntries(join(root, path))).pipe(Effect.map((es) => es.map((e) => e.name))));
const has = (path: string): Promise<boolean> => runPromise(Effect.flatMap(Files, (fs) => fs.exists(join(root, path))));
const json = <A>(schema: Schema.Codec<A, unknown>, path: string): Promise<A> => runPromise(readJson(join(root, path)).pipe(Effect.flatMap(Schema.decodeUnknownEffect(schema)), Effect.orDie));

const front = (text: string, field: string): string | undefined => new RegExp(`^${field}: (.+)$`, "m").exec(text.split("\n---")[0]!)?.[1];

test("the marketplace lists the plugin at the kit's folder, and the project enables it beside pstack", async () => {
  const market = await json(Schema.Struct({ name: Schema.String, plugins: Schema.Array(Schema.Struct({ name: Schema.String, source: Schema.String })) }), ".claude-plugin/marketplace.json");
  assert.equal(market.plugins.find((p) => p.name === "daedalus")?.source, `./${KIT}`);
  const Named = Schema.Struct({ name: Schema.String, version: Schema.String });
  assert.deepEqual(await json(Named, `${KIT}/.claude-plugin/plugin.json`), await json(Named, `${KIT}/package.json`), "the plugin has the kit's name and version");
  const settings = await json(Schema.Struct({ enabledPlugins: Schema.Record(Schema.String, Schema.Boolean) }), ".claude/settings.json");
  assert.deepEqual([settings.enabledPlugins["pstack@cursor-plugins"], settings.enabledPlugins[`daedalus@${market.name}`]], [true, true]);
});
test("each skill is named by its folder, says when to use it, names the pstack principle it extends, and links only files that exist", async () => {
  const skills = await list(`${KIT}/skills`);
  assert.ok(skills.includes("daedalus") && skills.includes("check-design"));
  for (const name of skills) {
    const dir = `${KIT}/skills/${name}`, text = await read(`${dir}/SKILL.md`);
    assert.equal(front(text, "name"), name);
    assert.ok((front(text, "description") ?? "").length > 40, name);
    assert.match(text, /^Extends pstack's `principle-[a-z-]+`\.$/m, name);
    for (const m of text.matchAll(/\]\((\.[^)#]+)/g)) assert.ok(await has(normalize(join(dir, m[1]!))), `${name} links ${m[1]}`);
  }
});
test("the way in names every other skill Daedalus holds, and no second copy of one sits beside them", async () => {
  const text = await read(`${KIT}/skills/daedalus/SKILL.md`);
  for (const name of await list(`${KIT}/skills`)) if (name !== "daedalus") assert.ok(text.includes(`](../${name}/SKILL.md)`), name);
  assert.equal(await has(`${KIT}/work-instructions`), false);
});
test("check-design holds the eight aspect questions, principles and tests as the data has them", async () => {
  assert.ok((await read(`${KIT}/skills/check-design/SKILL.md`)).includes(askedOf()), "print askedOf() from src/standard/aspects.ts into the skill");
});
test("the way in starts from the person's use and the code, and the page comes last", async () => {
  const text = await read(`${KIT}/skills/daedalus/SKILL.md`);
  const at = ["run-use.ts", "architect", ".design.ts", "--before", "Write the page last"].map((w) => text.indexOf(w));
  assert.deepEqual(at, at.toSorted((a, b) => a - b));
  assert.ok(!at.includes(-1));
  assert.doesNotMatch(text, /1\. Find the view that owns/);
});
test("the startup instructions name Daedalus beside pstack", async () => {
  for (const file of ["AGENTS.md", "CLAUDE.md"]) assert.match(await read(file), /packages\/daedalus\/skills\/daedalus\/SKILL\.md/, file);
});
