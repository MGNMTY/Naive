// The last released kit judges a change to the kit (EE-797, docs/master/daedalus/models/last-release/LastRelease.tla): a rule
// loosened by mistake is refused by the rule as it was released, and one changed on purpose lands with its decision named.
//   node packages/daedalus/src/testing/last-release-test.ts
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { Effect, Layer } from "effect";
import { NodeFs } from "../../../effect-base/src/fs.ts";
import { NodeProcessLive } from "../../../effect-base/src/process.ts";
import pkg from "../../package.json" with { type: "json" };
import { RULES } from "../rules/registry.ts";
import type { Rule } from "../rules/schema.ts";
import { judged, lastReleaseSays, LEFT_OUT, LIST, verdictOf, type Accepted, type Said } from "./last-release.ts";

const ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const refused: Said = { rule: "daedalus:a", ok: false, says: "a.ts  too loose" }, passed: Said = { rule: "daedalus:b", ok: true, says: "" };
const list = (rules: Accepted["rules"], release = "1.0.0"): Accepted => ({ about: "", release, rules });
const line = { rule: "daedalus:a", decision: "EE-1", why: "it asks less now" };
const inForce = (d: string) => d === "EE-1";

test("a rule the last release refuses stops the change, whatever the changed rule says", () => {
  assert.deepEqual(verdictOf([refused, passed], list([]), "1.0.0", inForce), ["daedalus:a: the last release (1.0.0) refuses this change:\na.ts  too loose"]);
  assert.deepEqual(verdictOf([passed], list([]), "1.0.0", inForce), []);
});

test("a rule changed on purpose lands when its refusal is named with a decision in force", () => {
  assert.deepEqual(verdictOf([refused, passed], list([line]), "1.0.0", inForce), []);
  assert.match(verdictOf([refused], list([{ ...line, decision: "EE-2" }]), "1.0.0", inForce).join(), /rests on EE-2, which is not a decision in force/);
});

test("a line that is no longer needed, or was written for another release, is refused, so the list empties", () => {
  assert.match(verdictOf([{ ...refused, ok: true }], list([line]), "1.0.0", inForce).join(), /does not refuse daedalus:a: take its line out/);
  assert.match(verdictOf([passed], list([line]), "1.0.0", inForce).join(), /does not refuse daedalus:a/, "a rule that did not run is not refused");
  assert.match(verdictOf([refused], list([line], "0.9.0"), "1.0.0", inForce).join(), /for release 0\.9\.0 and the pin is 1\.0\.0/);
});

test("the release runs every rule about a repository that has a check, and says why it leaves one out", () => {
  const ids = judged(RULES).map((r) => r.id);
  for (const id of ["daedalus:preflight", "daedalus:only-shrinks", "daedalus:docs-claims", "daedalus:placement"]) assert.ok(ids.includes(id), id);
  for (const r of RULES) if (r.retired === undefined && (r.subject === "tree" || r.subject === "binding") && r.run._tag === "command" && r.run.argv.length > 0 && !ids.includes(r.id)) assert.ok(LEFT_OUT[r.id], `${r.id} is left out without a reason`);
  assert.ok(!ids.some((id) => RULES.find((r) => r.id === id)!.subject === "product"));
});

/** A checkout with one commit that is main too, and the files given on top of it. */
const checkout = (t: TestContext, files: Record<string, string>): string => {
  const dir = mkdtempSync(join(tmpdir(), "last-release-test-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...a: string[]) => { const r = spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.test", "-c", "commit.gpgsign=false", ...a], { cwd: dir, encoding: "utf8" }); assert.equal(r.status, 0, r.stderr); };
  git("init", "-q", "--initial-branch=main"); git("commit", "-q", "--allow-empty", "-m", "c"); git("update-ref", "refs/remotes/origin/main", "HEAD");
  for (const [path, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); }
  return dir;
};
const says = (root: string, rules?: readonly Rule[]) => Effect.runPromise(lastReleaseSays(root, rules).pipe(Effect.provide(Layer.merge(NodeFs, NodeProcessLive))));
const placement = RULES.filter((r) => r.id === "daedalus:not-built");
const LOOSENED = "packages/daedalus/src/checks/check-not-built.ts";

test("the released rule runs from the release and reads the checkout, so a check the change loosened judges nothing", async (t) => {
  // The change's own check passes everything. The release's reads the same checkout and finds its ledger gone.
  const root = checkout(t, { [LOOSENED]: "process.exit(0);\n", "docs/master/A/README.md": "It is `not built`.\n" });
  assert.equal(spawnSync(process.execPath, [LOOSENED], { cwd: root }).status, 0, "the changed check passes itself");
  const { findings, ran, release } = await says(root, placement);
  assert.deepEqual([ran, release], [1, pkg.version]);
  assert.match(findings.join("\n"), /^daedalus:not-built: the last release/);
});

test("the list and its decision are read from the checkout, and a list that can't be read stops the run", async (t) => {
  const named = { [LIST]: JSON.stringify({ about: "x", release: pkg.version, rules: [{ rule: "daedalus:not-built", decision: "EE-1", why: "x" }] }) };
  assert.deepEqual((await says(checkout(t, { ...named, "docs/decisions/EE-1.json": JSON.stringify({ status: "in-force" }) }), placement)).findings, []);
  assert.match((await says(checkout(t, { ...named, "docs/decisions/EE-1.json": JSON.stringify({ status: "superseded" }) }), placement)).findings.join(), /not a decision in force/);
  assert.match((await says(checkout(t, named), placement)).findings.join(), /not a decision in force/);
  await assert.rejects(says(checkout(t, { [LIST]: "{}" }), placement), /last-release\.json cannot be read/);
});

test("a rule that can't run is a refusal and never a pass", async (t) => {
  const broken = placement.map((r) => ({ ...r, run: { _tag: "command" as const, argv: ["node", "packages/daedalus/src/checks/no-such-file.ts"] } }));
  assert.match((await says(checkout(t, {}), broken)).findings.join(), /daedalus:not-built: the last release/);
});

test("the command runs every rule on the checkout, and fails when one refuses it", (t) => {
  const root = checkout(t, {});
  const r = spawnSync(process.execPath, [join(ROOT, "packages/daedalus/src/testing/cli.ts"), "verdict", "--root", root], { cwd: root, encoding: "utf8" });
  assert.equal(r.status, 1, r.stdout + r.stderr);
  assert.match(r.stdout, new RegExp(`FAIL {2}the kit at ${pkg.version.replaceAll(".", "\\.")} ran ${judged(RULES).length} rules on `));
});
