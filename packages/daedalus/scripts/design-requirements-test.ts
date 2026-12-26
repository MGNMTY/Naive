// The requirements of a design written as code (design-requirements.ts): what each proof counts for, and the whole loop on
// a real repository where a proof calls a service, loads a stand-in of one, or brings nothing back.
import { test } from "node:test";
import assert from "node:assert/strict";
import { join } from "node:path";
import { Effect } from "effect";
import { runPromise } from "../../kernel/src/ports/run.ts";
import { Files } from "../../kernel/src/ports/fs.ts";
import { runProcess } from "../../kernel/src/ports/process.ts";
import { ASPECTS, readReceipt, type Design, type Place, type Proof } from "../src/standard/shape.ts";
import { designedIn } from "./design-requirements.ts";
import { readRequirements } from "./requirement-state.ts";

const CODE = "packages/a/invite.ts", TEST = "packages/a/invite-test.ts", RECEIPT = "packages/a/invite.receipt.json";
const RUN = ["node", TEST] as const;
/** A design with one requirement, `sent`, about the function `invite`. */
const design = (proof: Proof, place: Place = "outside-tools"): Design => ({
  id: "invite", notApplicable: [],
  groundwork: { done: [["node", TEST]], touches: [{ place: "outside-tools" }], decidedBefore: [], usedAs: [] },
  aspectTests: Object.fromEntries(ASPECTS.map((a) => [a, { missing: "no test yet" }])) as Design["aspectTests"],
  plumbing: { invite: { layer: "outside-tools", kind: "function", file: CODE, name: "invite" } },
  outside: [{ service: "gmail", needs: "two test accounts", from: "the owner" }],
  requirements: [{ id: "sent", place, aspect: "effects", question: "works", says: "The mail is sent.", plumbing: ["invite"], proof }],
});
const INVITE = "export const invite = (): string => \"sent\";\n";
const first = (d: Design, text = INVITE) => designedIn("packages/a/invite.design.ts", d, new Map([[CODE, text]]))[0]!;

test("a requirement is what the design says, and the design's own test of each aspect is one too", () => {
  const all = designedIn("f", design({ run: RUN }, "records"), new Map([[CODE, INVITE]]));
  assert.equal(all.length, 1 + ASPECTS.length);
  assert.deepEqual(all[0], { id: "invite/sent", view: "design invite", from: "f", says: "The mail is sent.", files: [CODE], absent: [], proof: { run: [RUN] } });
  assert.ok(all.some((c) => c.id === "invite/test-of-authority"));
});

test("plumbing that the code does not define is not built, and so is a proof that says so", () => {
  assert.deepEqual(first(design({ run: RUN }), "// invite is planned\n").absent, [`the function invite in ${CODE}`]);
  assert.deepEqual(first(design({ missing: "Not built. Nobody sends it." })).absent, ["it yet: Nobody sends it."]);
  assert.deepEqual(first(design({ missing: "Nobody wrote the test." })).absent, []);
});

test("a proof counts only for what it ran against", () => {
  assert.deepEqual(first(design({ run: RUN, waitsFor: "gmail" })).proof, { waitsFor: "gmail, which needs two test accounts, from the owner" });
  assert.deepEqual(first(design({ run: RUN, standsInFor: "gmail" })).proof, { run: [RUN], standsInFor: "gmail" });
  assert.ok("missing" in first(design({ run: RUN })).proof, "it is about an outside service and does not say what it ran against");
});

/** A small repository holding the design, its code and its proof, removed when the test ends. */
const withRepo = <A, E>(d: Design, proof: string, use: (root: string, write: (path: string, text: string) => Effect.Effect<void, unknown, "kernel/Files">) => Effect.Effect<A, E, "kernel/Files" | "kernel/Process">) =>
  runPromise(Effect.gen(function* () {
    const fs = yield* Files;
    const root = yield* fs.makeTempDirectory("designs-");
    const write = (path: string, text: string) => fs.writeText(join(root, path), text);
    return yield* Effect.gen(function* () {
      yield* write(CODE, INVITE);
      yield* write(TEST, proof);
      yield* write("packages/a/gmail-for-tests.ts", "export const gmail = 1;\n");
      yield* write("packages/a/invite.design.ts", `export const design = ${JSON.stringify(d)};\n`);
      for (const args of [["init", "-q"], ["add", "-A"], ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-q", "-m", "one"]]) yield* runProcess({ feature: "test", command: "git", args, cwd: root });
      return yield* use(root, write);
    }).pipe(Effect.ensuring(Effect.ignore(fs.remove(root))));
  }));
const sent = (root: string, run: boolean) => readRequirements(root, { run, only: "invite/sent" }).pipe(Effect.map((r) => r.requirements[0]!));
const reaches: Proof = { run: RUN, reaches: "gmail", receipt: RECEIPT };
const PASSES = `import { invite } from "./invite.ts";\nif (invite() !== "sent") throw new Error("not sent");\n`;
const GIVES = `import { appendFileSync } from "node:fs";\nappendFileSync(process.env.DAEDALUS_RECEIPT_FILE, JSON.stringify({ service: "gmail", id: "18c2f0a9b3d4e5f6" }) + "\\n");\n`;

test("a run that says it reached a real service proves nothing until that service gave something back", () => withRepo(design(reaches), PASSES, (root) => Effect.gen(function* () {
  const r = yield* sent(root, true);
  assert.equal(r.state, "built", r.why);
  assert.match(r.why, /the real gmail gave nothing back/);
  assert.equal(yield* (yield* Files).exists(join(root, RECEIPT)), false);
})));

test("a receipt somebody typed changes nothing", () => withRepo(design(reaches), PASSES, (root, write) => Effect.gen(function* () {
  yield* write(RECEIPT, JSON.stringify({ service: "gmail", run: RUN, at: "2026-12-25T00:00:00.000Z", ids: ["18c2f0a9b3d4e5f6"] }));
  assert.equal((yield* sent(root, true)).state, "built");
})));

test("a real run passes, and its receipt is written from the run", () => withRepo(design(reaches), GIVES + PASSES, (root, write) => Effect.gen(function* () {
  const r = yield* sent(root, true);
  assert.equal(r.state, "passing", r.why);
  const receipt = yield* readReceipt(JSON.parse(yield* (yield* Files).readText(join(root, RECEIPT))));
  assert.deepEqual([receipt.service, receipt.run, receipt.ids], ["gmail", RUN, ["18c2f0a9b3d4e5f6"]]);
  assert.equal((yield* sent(root, false)).state, "passing", "writing the receipt does not make the run stale");
  yield* write(CODE, INVITE.replace("\"sent\"", "\"lost\""));
  assert.equal((yield* sent(root, false)).state, "stale");
  assert.equal((yield* sent(root, true)).state, "failing");
})));

test("a run that loaded a stand-in is never real, whatever its proof says", () => withRepo(design(reaches), `import "./gmail-for-tests.ts";\n${GIVES}${PASSES}`, (root) => Effect.gen(function* () {
  const r = yield* sent(root, true);
  assert.equal(r.state, "stand-in", r.why);
  assert.match(r.why, /packages\/a\/gmail-for-tests\.ts/);
  assert.equal(yield* (yield* Files).exists(join(root, RECEIPT)), false, "no receipt is written for a stand-in");
})));

test("a state typed into a design is refused", () => withRepo(design(reaches), PASSES, (root, write) => Effect.gen(function* () {
  const typed = design(reaches);
  yield* write("packages/a/invite.design.ts", `export const design = ${JSON.stringify({ ...typed, requirements: [{ ...typed.requirements[0], state: "passing" }] })};\n`);
  const e = yield* Effect.flip(readRequirements(root, { run: false }));
  assert.equal(e._tag, "Refused");
  assert.match(e.message, /invite\.design\.ts.*state/s);
})));
