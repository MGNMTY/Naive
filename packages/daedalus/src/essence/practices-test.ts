// pstack's playbooks as practices of Essence, and what the command says when the installed pstack differs (EE-800).
//   node packages/daedalus/src/essence/practices-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { Files, memoryFs } from "../../../effect-base/src/fs.ts";
import { ACTIVITIES } from "./activities.ts";
import { METHOD, PRACTICES, type Practice } from "./practices.ts";
import { driftOf, installedUnder } from "./practices-read.ts";

const BIN = fileURLToPath(new URL("../ports/bin.ts", import.meta.url));
const AT = "/h/.claude/plugins/cache/cursor-plugins/pstack";
/** A playbook as pstack writes one, broken over two lines. */
const written = (p: Practice): string => `### ${p.name}\n\n1. Do it.\n\n${p.result.map((r) => `**Reply:** ${r.replace(" ", "\n")} More.`).join("\n")}\n`;
const same = (): Record<string, string> => Object.fromEntries(PRACTICES.map((p) => [`${AT}/0.1.0/${p.resource}`, written(p)]));
const drift = (held: Readonly<Record<string, string>>): Promise<string[]> => Effect.runPromise(driftOf(`${AT}/0.1.0`).pipe(Effect.provideService(Files, memoryFs(held))));
const practice = (name: string): Practice => { const p = PRACTICES.find((x) => x.name === name); assert.ok(p !== undefined, name); return p; };

test("each practice has a name and a playbook of its own, says what it is for, when it starts and what keeps it consistent", () => {
  assert.equal(new Set(PRACTICES.map((p) => p.name)).size, PRACTICES.length); assert.equal(new Set(PRACTICES.map((p) => p.resource)).size, PRACTICES.length);
  for (const p of PRACTICES) { assert.ok(p.entry.length > 0, p.name); for (const text of [p.objective, p.consistencyRules, ...p.entry, ...p.result, ...p.measures]) assert.ok(text.trim() !== "", p.name); }
  assert.deepEqual(METHOD.practices, PRACTICES); assert.equal(METHOD.baseKernel.alphas.length, 7);
});

test("a way of doing an activity that names a playbook of pstack names one of the practices", () => {
  const named = ACTIVITIES.flatMap((a) => a.approach).flatMap((a) => /^pstack's (.+) playbook$/.exec(a.name)?.[1] ?? []);
  assert.ok(named.length > 0);
  for (const name of named) practice(name);
});

test("a pstack that says the same differs in nothing, however its lines are broken", async () => { assert.deepEqual(await drift(same()), []); });

test("a playbook that is new, gone, says something else, or now says what it hands back is named", async () => {
  const held = same(), at = (name: string): string => `${AT}/0.1.0/${practice(name).resource}`;
  held[`${AT}/0.1.0/skills/poteto-mode/playbooks/brand-new.md`] = "### Brand new"; delete held[at("Eval")];
  held[at("Feature")] = "**Reply:** a poem."; held[at("Babysit")] = "**Reply:** how it stands.";
  const lines = await drift(held);
  assert.equal(lines.length, 4, lines.join("\n"));
  for (const says of [/no practice describes: brand-new\.md/, /^Eval: its playbook is gone/, /^Feature: its playbook does not say "what you built/, /^Babysit: its playbook now says/]) assert.ok(lines.some((l) => says.test(l)), String(says));
});

test("a folder that holds no pstack is said to hold none, not one that lost every playbook", async () => { assert.deepEqual(await drift({ "/h/a.md": "a" }), [`${AT}/0.1.0 holds no pstack: it has no skills/poteto-mode/playbooks`]); });

test("the newest installed pstack is taken by its number, and a machine without one has none", async () => {
  const under = (held: Readonly<Record<string, string>>): Promise<string | null> => Effect.runPromise(installedUnder("/h/").pipe(Effect.provideService(Files, memoryFs(held))));
  assert.equal(await under({ [`${AT}/0.9.0/a.md`]: "a", [`${AT}/0.15.1/a.md`]: "a", [`${AT}/notes/a.md`]: "a" }), `${AT}/0.15.1`);
  assert.equal(await under({ "/h/a.md": "a" }), null);
});

test("the command prints every practice with its fields, and says so when there is no pstack to compare", (t: TestContext) => {
  const home = mkdtempSync(join(tmpdir(), "practices-test-")); t.after(() => rmSync(home, { recursive: true, force: true }));
  const r = spawnSync(process.execPath, [BIN, "practices", "--all"], { encoding: "utf8", env: { ...process.env, HOME: home } });
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /No pstack is installed here, so nothing was compared/);
  for (const p of PRACTICES) for (const text of [`${p.name}: ${p.objective}`, ...p.entry, ...p.result, ...p.measures, p.consistencyRules, p.resource]) assert.ok(r.stdout.includes(text), text);
});
