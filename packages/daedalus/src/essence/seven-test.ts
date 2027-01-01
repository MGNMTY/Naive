// The seven main things of Essence's kernel, as a repository answers their checklists (EE-798).
//   node packages/daedalus/src/essence/seven-test.ts
import { test, type TestContext } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { delimiter, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { Files, memoryFs, nodeFs } from "../../../effect-base/src/fs.ts";
import { KERNEL } from "./the-kernel.ts";
import { ANSWERS, sevenAt, sevenTold } from "./seven-read.ts";
import { inTheWay, SPOKEN, type Answers } from "./seven.ts";

const ROOT = fileURLToPath(new URL("../../../..", import.meta.url)), SCRIPTS = join(ROOT, "packages/daedalus/scripts");
type Answer = Answers["answers"][number];

const itemsOf = (thing: string, state: string): readonly string[] => KERNEL.find((t) => t.name === thing)?.states.find((s) => s.name === state)?.checkListItem ?? [];
/** One answer to each item of a state, all of them resting on `says` in PAGE.md. */
const answered = (thing: string, state: string, says: string): Answer[] => itemsOf(thing, state).map((item) => ({ thing, state, item, because: "It says so.", shown: [{ in: "PAGE.md", says }] }));
/** The same answers, with a person's message where only a person can say the item. */
const spoken = (answers: readonly Answer[]): Answer[] => answers.map((a) => (SPOKEN.has(a.item) ? { ...a, said: [{ by: "TEST person", message: "cmsg_TEST" }] } : a));
const file = (answers: readonly Answer[]): string => JSON.stringify({ about: "TEST", system: "A test system", work: "a test", answers });
/** What the reader makes of a repository that holds these files. */
const told = (held: Readonly<Record<string, string>>): Promise<string[]> =>
  Effect.runPromise(sevenTold("/r").pipe(Effect.catch((e) => Effect.succeed([`refused: ${e.message}`])), Effect.provideService(Files, memoryFs(Object.fromEntries(Object.entries(held).map(([p, text]) => [`/r/${p}`, text]))))));
const lineOf = (lines: readonly string[], thing: string): string | undefined => lines.find((l) => l.startsWith(`${thing}: `) || l.startsWith(`${thing} (`));

test("a thing is in the last state whose every item is answered, and goes back when a sentence an answer rests on is gone", async () => {
  const answers = spoken([...answered("Opportunity", "Identified", "We build a kit."), ...answered("Opportunity", "Solution Needed", "It needs software.")]);
  const before = await told({ [ANSWERS]: file(answers), "PAGE.md": "We build\na kit. It needs software." });
  assert.equal(lineOf(before, "Opportunity"), "Opportunity: Solution Needed, next Value Established");
  const after = await told({ [ANSWERS]: file(answers), "PAGE.md": "We build a kit." });
  assert.equal(lineOf(after, "Opportunity"), "Opportunity: Identified, next Solution Needed");
  assert.match(after.join("\n"), /PAGE\.md does not say "It needs software\." any more/);
  assert.equal(lineOf(await told({ [ANSWERS]: file(answers) }), "Opportunity"), "Opportunity: (no state), next Identified");
});

test("an item with no answer, with one that shows nothing, or with one that says what is missing counts as not there", async () => {
  const [first, ...rest] = spoken(answered("Opportunity", "Identified", "We build a kit."));
  assert.ok(first !== undefined);
  const page = { "PAGE.md": "We build a kit." }, { shown: _, ...bare } = first;
  for (const [answers, why] of [[rest, /nobody has answered it/], [[bare, ...rest], /the answer shows nothing/], [[{ ...first, lacks: "no page says who" }, ...rest], /no page says who/]] as const) {
    const lines = await told({ [ANSWERS]: file(answers), ...page });
    assert.equal(lineOf(lines, "Opportunity"), "Opportunity: (no state), next Identified"); assert.match(lines.join("\n"), why);
  }
});

test("what a stakeholder agrees to needs the message in which they said it, and a page is not enough", async () => {
  const answers = answered("Requirements", "Conceived", "Everyone agrees."), page = { "PAGE.md": "Everyone agrees." };
  const without = await told({ [ANSWERS]: file(answers), ...page });
  assert.equal(lineOf(without, "Requirements"), "Requirements: (no state), next Conceived"); assert.match(without.join("\n"), /only a person can say this/);
  assert.equal(lineOf(await told({ [ANSWERS]: file(spoken(answers)), ...page }), "Requirements"), "Requirements: Conceived, next Bounded");
});

test("every item only a person can say is one of the standard's own", () => {
  const real = new Set(KERNEL.flatMap((t) => t.states.flatMap((s) => s.checkListItem)));
  assert.deepEqual([...SPOKEN].filter((item) => !real.has(item)), []);
  const theirs = [...real].filter((item) => /stakeholder/i.test(item) && /\b(agree[ds]?|agreement|accept(s|ed|able)?|satisfied|confirm|happy|want|wishes)\b/i.test(item) && !SPOKEN.has(item));
  assert.deepEqual(theirs.sort(), ["The stakeholders that will accept the results are known.", "The team members agree that their input is valued by the stakeholder representatives and treated with respect."], "who accepts is a fact, and the team's own agreement is no stakeholder's");
});

test("an answer to an item the standard does not have, or a second answer to one, is refused", async () => {
  const [first] = answered("Opportunity", "Identified", "We build a kit.");
  assert.ok(first !== undefined);
  assert.match((await told({ [ANSWERS]: file([{ ...first, item: "We feel good about it." }]) })).join("\n"), /^refused: .*the standard has no item Opportunity::Identified: We feel good about it\./);
  assert.match((await told({ [ANSWERS]: file([first, first]) })).join("\n"), /^refused: .*is answered twice/);
});

test("a repository that has not answered is told nothing", async () => { assert.deepEqual(await told({}), []); });

test("Daedalus's own answers can be read, and what stands in the way of a state is named", async () => {
  const seen = await Effect.runPromise(sevenAt(ROOT).pipe(Effect.provideService(Files, nodeFs)));
  assert.ok(seen !== null); assert.equal(seen.answers.system, "Daedalus");
  assert.match(inTheWay("Team", "Adjourned", seen.facts) ?? "", /nobody has answered it/);
  assert.equal(inTheWay("Morale", "High", seen.facts), "there is no main thing Morale");
});

test("the health run's telling says where the whole system stands, also when GitHub does not answer, and the command prints every item", (t: TestContext) => {
  const bin = mkdtempSync(join(tmpdir(), "seven-test-")); t.after(() => rmSync(bin, { recursive: true, force: true }));
  writeFileSync(join(bin, "gh"), "#!/bin/sh\necho 'no answer' >&2\nexit 1\n"); chmodSync(join(bin, "gh"), 0o755);
  const env: NodeJS.ProcessEnv = { ...process.env, PATH: `${bin}${delimiter}${process.env["PATH"] ?? ""}` }; delete env["GITHUB_STEP_SUMMARY"];
  const r = spawnSync(process.execPath, [join(SCRIPTS, "essence-told.ts"), "--repo", "o/n", "--root", ROOT], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /Where the whole system stands\nDaedalus\nStakeholders: /);
  const all = spawnSync(process.execPath, [join(ROOT, "packages/daedalus/src/ports/bin.ts"), "system", "--root", ROOT, "--items"], { encoding: "utf8", env });
  assert.equal(all.status, 0, all.stderr);
  for (const thing of KERNEL) for (const state of thing.states) for (const item of state.checkListItem) assert.ok(all.stdout.includes(item), item);
});
