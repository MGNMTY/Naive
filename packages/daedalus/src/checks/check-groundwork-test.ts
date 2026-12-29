// Breaks each thing a design's groundwork owes, once, and replays the change that kept contact details in the database
// against the decisions on main: it is refused by EE-412, which nobody had named.
//   node --test packages/daedalus/src/checks/check-groundwork-test.ts
import { after, test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Schema } from "effect";
import { runPromise } from "../../../effect-base/src/run.ts";
import { ASPECTS, Design } from "../standard/shape.ts";
import { ASKS } from "../standard/aspects.ts";
import { beforeOf, checkDesign, decisions, designsIn, importsOf, layerOf, lookBack } from "./check-groundwork.ts";
import { nearest, wordsOf } from "../groundwork/decisions-before.ts";
import { lacks, statementsIn, type World } from "../groundwork/groundwork.ts";
import type { Played, Recording } from "../groundwork/use.ts";

const FILE = "packages/naive/src/records/kept.ts", CHECK = ["node", "packages/kept-test.ts"] as const;
const DESIGN: Design = {
  id: "keep-it",
  groundwork: {
    done: [CHECK], touches: [{ place: "records" }, { place: "harness" }, { place: "harness -> records", passes: ["the answer, as JSON"] }],
    decidedBefore: [{ decision: "EE-001", holds: true, because: "it says the same" }],
    usedAs: [{ who: "a test founder", command: ["node", "run-use.ts"], recording: "r.json" }],
  },
  aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, { run: CHECK }])) as unknown as Design["aspectTests"],
  plumbing: { kept: { layer: "records", kind: "type", file: FILE, name: "Kept" } },
  outside: [], requirements: [], notApplicable: [],
};
const step = (s: Played["step"], ...at: string[]): Played => ({ step: s, says: s, at, did: "", exit: 0, saw: "", missing: [] });
const RECORDING: Recording = { use: "u", who: "a test founder", wants: "w", commit: "c", changed: false, at: "2026-12-25", steps: [step("Type", "harness"), step("Row", "records")] };
const WORLD: World = {
  before: { commit: "c", at: "2026-12-25", words: "w", done: [{ command: CHECK, exit: 1, said: "not ok 1" }], decisions: [{ id: "EE-001", decision: "Everything is kept. Always." }] },
  words: "w", files: new Set([FILE, CHECK[1]]), neighbours: [], recordings: new Map([["r.json", { recording: RECORDING, steps: ["Type", "Row"] }]]),
  decisions: new Map([["EE-001", { inForce: true, supersedes: [] }]]),
};
const said = (d: Partial<Design>, w: Partial<World> = {}): string[] => lacks({ ...DESIGN, ...d }, { ...WORLD, ...w }).map((f) => `${f.rule}: ${f.message}`);
const ground = (g: Partial<Design["groundwork"]>): Partial<Design> => ({ groundwork: { ...DESIGN.groundwork, ...g } });
const before = (b: Partial<NonNullable<World["before"]>>): Partial<World> => ({ before: { ...WORLD.before!, ...b } });
const played = (r: Partial<Recording>): Partial<World> => ({ recordings: new Map([["r.json", { recording: { ...RECORDING, ...r }, steps: null }]]) });

test("a design with all its groundwork is let through", () => { assert.deepEqual(said({}), []); });

test("a design with no running code is refused", () => {
  assert.match(said({ plumbing: {} })[0]!, /^no running code: it names no part of the code/);
  assert.match(said({}, { files: new Set([CHECK[1]]) })[0]!, /kept\.ts is not in the repository/);
  assert.match(said({ aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, { missing: "later" }])) as unknown as Design["aspectTests"] })[0]!, /no proof in it is a command that can run today/);
  assert.match(said({ aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, { run: CHECK, waitsFor: "neon" }])) as unknown as Design["aspectTests"] })[0]!, /no proof in it is a command that can run today/);
});
test("the finish line was run before the design, and it failed for the right reason", () => {
  assert.match(said({}, { before: null })[0]!, /^finish line: nobody has looked back yet/);
  assert.match(said({}, before({ done: [] }))[0]!, /was never run before the design/);
  assert.match(said({}, before({ done: [{ command: CHECK, exit: 0, said: "ok" }] }))[0]!, /already passed before the design/);
  for (const d of [{ exit: 127, said: "" }, { exit: null, said: "" }, { exit: 1, said: "Error [ERR_MODULE_NOT_FOUND]: x" }]) assert.match(said({}, before({ done: [{ command: CHECK, ...d }] }))[0]!, /could not run/);
});
test("a layer its code lives in, or reaches through an import, has to be among those it touches", () => {
  assert.deepEqual(said({ plumbing: { ...DESIGN.plumbing, sent: { layer: "outside-tools", kind: "function", file: FILE, name: "send" } } }), ["layers: sent lives in outside-tools, which it does not say it touches"]);
  const by = { file: "packages/naive/src/interfaces/page/view.ts", of: FILE, layer: "screens" as const };
  assert.match(said({}, { neighbours: [by, by] }).join("\n"), /^layers: it reaches screens: packages\/naive\/src\/interfaces\/page\/view\.ts and .* are joined by an import[^\n]*$/);
});
test("every earlier decision found for it is answered, and one it breaks is replaced and not ignored", () => {
  assert.deepEqual(said(ground({ decidedBefore: [] })), ["earlier decision: EE-001 is not answered: \"Everything is kept.\" Say whether it still holds."]);
  const broken = ground({ decidedBefore: [{ decision: "EE-001", holds: false, because: "he changed his mind" }] });
  assert.match(said(broken)[0]!, /EE-001 no longer holds here, and no decision in force replaces it/);
  const replacing = (inForce: boolean): Partial<World> => ({ decisions: new Map([["EE-001", { inForce: false, supersedes: [] }], ["EE-002", { inForce, supersedes: ["EE-001"] }]]) });
  assert.deepEqual(said(broken, replacing(true)), []);
  assert.equal(said(broken, replacing(false)).length, 1, "a decision that is only proposed replaces nothing");
  assert.match(said({}, { words: "other" })[0]!, /its words changed/);
  assert.match(said(ground({ decidedBefore: [...DESIGN.groundwork.decidedBefore, { decision: "EE-999", holds: true, because: "x" }] }))[0]!, /EE-999 is not a decision/);
});
test("somebody used it as the person it is for, by hand in each layer", () => {
  assert.match(said(ground({ usedAs: [] }))[0]!, /^used as a person: nobody has used it/);
  assert.match(said({}, { recordings: new Map([["r.json", null]]) })[0]!, /r\.json is not a recording/);
  assert.match(said({}, played({ who: "an engineer" }))[0]!, /played as "an engineer", not as "a test founder"/);
  assert.deepEqual(said({}, played({ steps: [step("Type", "harness", "records")] })), ["used as a person: the run reaches records, and nobody read the row in Postgres"]);
  assert.deepEqual(said({}, played({ steps: [step("Type", "harness")] })), ["used as a person: no step of the run reaches records"]);
  assert.match(said({}, { recordings: new Map([["r.json", { recording: RECORDING, steps: ["another"] }]]) })[0]!, /older than its use/);
});
test("the words of a design are its own: what it says about a decision does not find that decision", () => {
  assert.doesNotMatch(statementsIn(DESIGN).join("\n"), /EE-001|it says the same/);
  assert.deepEqual(wordsOf("contact_detail, contactDetails: EE-412 contacted"), ["contact", "detail", "contact", "detail", "contact"]);
  assert.deepEqual(nearest(["keep an email"], [{ id: "a", decision: "A chart has colours." }, { id: "b", decision: "No email is kept." }]).map((d) => d.id), ["b"]);
});
test("a decision one requirement breaks is not drowned by a hundred others", () => {
  const kept = { id: "kept", decision: "Contact details never enter a box." };
  // Each other decision shares one word with each of eight statements: a little with all of them, and much with none.
  const word = (i: number, j: number): string => `q${String.fromCharCode(97 + i)}${String.fromCharCode(97 + j)}zook`;
  const others = Array.from({ length: 20 }, (_, i) => ({ id: `o${i}`, decision: Array.from({ length: 8 }, (_x, j) => word(i, j)).join(" ") }));
  const says = ["The contact details of a guest are kept.", ...Array.from({ length: 8 }, (_, j) => Array.from({ length: 20 }, (_x, i) => word(i, j)).join(" "))];
  assert.equal(nearest(says, [...others, kept])[0]!.id, "kept");
  assert.ok(!nearest([says.join(" ")], [...others, kept]).some((d) => d.id === "kept"), "scored on all its words at once, it is lost");
});
test("reading: imports resolve from the file, the longest path names the layer, and a view links its design", () => {
  assert.deepEqual(importsOf("a/b/c.ts", "import { x } from \"../d.ts\"; import y from \"effect\"; await import(\"./e.ts\")"), ["a/d.ts", "a/b/e.ts"]);
  assert.equal(layerOf("p/page/sign-in.ts", { "p/page/": "screens", "p/page/sign-in.ts": "identity" }), "identity");
  assert.equal(layerOf("q/x.ts", { "p/": "screens" }), null);
  assert.deepEqual(designsIn("docs/master/B9", "[the code](../../../packages/x/y.design.ts)"), ["packages/x/y.design.ts"]);
});
test("each aspect has a question, a principle and a test of its own", () => {
  for (const k of ["question", "principle", "test"] as const) assert.equal(new Set(ASPECTS.map((a) => ASKS[a][k])).size, 8);
});

const temp = mkdtempSync(join(tmpdir(), "groundwork-"));
after(() => { rmSync(temp, { recursive: true, force: true }); });

test("replay: contact details kept in the database, with EE-412 not named, is refused by EE-412", async () => {
  // The request of 2026-12-25 21:03Z in its own words, as a design. It names the decisions the look back finds, except EE-412.
  const file = join(temp, "contact-details.design.ts"), recording = join(temp, "r.recording.json");
  const store = "packages/naive/src/store/records.ts";
  const replay = (decidedBefore: Design["groundwork"]["decidedBefore"]): Design => ({
    ...DESIGN, id: "contact-details",
    groundwork: { done: [["node", "-e", "process.exit(1)"]], touches: [{ place: "records" }], decidedBefore, usedAs: [{ who: "a test founder", command: ["node", "run-use.ts"], recording }] },
    aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, { run: ["node", "packages/daedalus/src/checks/check-groundwork-test.ts"] }])) as unknown as Design["aspectTests"],
    plumbing: { detail: { layer: "records", kind: "table", file: store, name: "contact_detail" } },
    requirements: [{ id: "R1", place: "records", aspect: "structure", question: "works", says: "The names, emails and phones of the people a founder contacts are kept in our database, in the table contact_detail.", plumbing: ["detail"], proof: { missing: "not built" } }],
  });
  const write = (d: Design): void => { writeFileSync(file, `export const design = ${JSON.stringify(Schema.encodeSync(Design)(d))};\n`); };
  writeFileSync(recording, JSON.stringify({ ...RECORDING, steps: [step("Row", "records")] }));
  write(replay([]));
  // The decisions in force today, with EE-412 as it stood that day, because the change it stopped will replace it.
  const then = { id: "EE-412", decision: "Contact details never enter a box. A record type's schema has no field for an email address, a phone number or a postal address, and no field with format email; a record type that points at a party, a person or a contact closes its schema (additionalProperties false), so such a field cannot ride along. The box keeps only an HMAC of a normalized handle, to recognize an address without being able to produce one. A check reads every record schema and holds today's exceptions in a baseline that may only shrink." };
  const inForce = (await runPromise(decisions())).filter((d) => d.status === "in-force" && d.id !== then.id);
  const found = (await runPromise(lookBack(file, [...inForce, then]))).decisions.map((x) => x.id);
  assert.ok(found.includes("EE-412"), `the look back finds EE-412 by itself: ${found.join(", ")}`);
  assert.equal(JSON.parse(readFileSync(beforeOf(file), "utf8")).done[0].exit, 1);
  // A module is loaded once, so the answered design is a second file with the same look back.
  const answered = join(temp, "answered.design.ts");
  writeFileSync(answered, `export const design = ${JSON.stringify(Schema.encodeSync(Design)(replay(found.filter((x) => x !== "EE-412").map((decision) => ({ decision, holds: true, because: "TEST" })))))};\n`);
  writeFileSync(beforeOf(answered), readFileSync(beforeOf(file)));
  const refused = (await runPromise(checkDesign(answered))).filter((f) => f.rule !== "layers");
  assert.deepEqual(refused.map((f) => f.message), ["EE-412 is not answered: \"Contact details never enter a box.\" Say whether it still holds."]);
});

test("a recorded use that the roadmap would not read is refused: one kept away from its design, or not named .recording.json (EE-589)", async () => {
  const design = (recording: string): string => `export const design = ${JSON.stringify(Schema.encodeSync(Design)({ ...DESIGN, groundwork: { ...DESIGN.groundwork, usedAs: [{ who: "a test founder", command: ["node", "run-use.ts"], recording }] } }))};\n`;
  for (const [name, recording, refused] of [["beside", join(temp, "r.recording.json"), 0], ["away", join(temp, "elsewhere", "r.recording.json"), 1], ["named", join(temp, "r.json"), 1]] as const) {
    const file = join(temp, `${name}.design.ts`);
    writeFileSync(file, design(recording));
    assert.equal((await runPromise(checkDesign(file))).filter((f) => f.message.includes("beside its design")).length, refused, name);
  }
});
