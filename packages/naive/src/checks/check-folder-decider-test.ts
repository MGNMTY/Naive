// The decider rule of check-folder.ts: in a business folder at rest, a decision that claims decided names the person who
// decided it (B6 section 5, B18 section 3). Each case is a whole folder put through the checker.
//
//   node packages/naive/src/checks/check-folder-decider-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { checkFolder, folderProblems, type Finding } from "./check-folder.ts";
import { runPromise } from "../core/effect/run.ts";

const file = "decisions/pick-price.decision.json";
const conventions = { version: "1", business: "relay" };
const found = (over: Record<string, unknown>): Finding[] =>
  folderProblems({ files: [{ path: file, content: { id: "pick-price", question: "What monthly price?", status: "decided", answer: "$20", ...over } }], conventions, acts: null });
const approved = { drafted_by: { kind: "agent", id: "strategy-agent" }, approved_at: "2026-12-01T00:00:00Z", phase: "discovery" };
const refused = (findings: readonly Finding[]) => assert.deepEqual(findings.map((f) => [f.file, f.rule]), [[file, "decider"]], JSON.stringify(findings));

test("a decided decision that names no person fails, and the finding names its file", () => {
  refused(found({}));
  refused(found({ decided_by: null }));
  refused(found({ provenance: approved }));
  refused(found({ provenance: { ...approved, approved_by: "  " } }));
});
test("a decided decision that names an agent fails: an agent never decides", () => {
  refused(found({ provenance: { ...approved, approved_by: "strategy-agent" } }));
  refused(found({ provenance: { ...approved, approved_by: "agent" } }));
});
test("a decided decision that names a person passes with the signer unverified", () => {
  assert.deepEqual(found({ provenance: { ...approved, approved_by: "Ada", signer: "unverified" } }), []);
  assert.deepEqual(found({ decided_by: "Ada" }), []);
});
test("a decision nobody has decided needs no person", () => {
  assert.deepEqual(found({ status: "open", answer: null }), []);
  assert.deepEqual(found({ status: "deferred", answer: null }), []);
});
test("on a copy of the relay example: taking the person out of one decided decision fails that file alone", async () => {
  const root = mkdtempSync(join(tmpdir(), "folder-decider-"));
  try {
    const dir = join(root, "relay");
    cpSync("packages/naive/src/records/examples/software/ventures/relay", dir, { recursive: true });
    mkdirSync(join(dir, ".naive"), { recursive: true });
    writeFileSync(join(dir, ".naive/conventions.json"), JSON.stringify(conventions));
    assert.deepEqual(await runPromise(checkFolder(dir)), []);
    const one = join(dir, "decisions/release-channel.decision.json");
    const { provenance, ...rest } = JSON.parse(readFileSync(one, "utf8"));
    writeFileSync(one, JSON.stringify({ ...rest, provenance: { drafted_by: provenance.drafted_by } }));
    assert.deepEqual((await runPromise(checkFolder(dir))).map((f) => [f.file, f.rule]), [["decisions/release-channel.decision.json", "decider"]]);
  } finally { rmSync(root, { recursive: true, force: true }); }
});
