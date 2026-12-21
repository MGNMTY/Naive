// Tests the one registry of shrink-only baselines and the meta-check over it (gaps-first item 17).
import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { BASELINES, baselineFindings, growthExemption, isSignedBaselineReset, isShrinkWork, listSize, looksLikeBaseline, pinRaised, sameBesides, SHRINK_ONLY, type Baseline } from "./preflight-baselines.ts";

const reg: Baseline[] = [{ file: "a.json", check: "check-a.ts", owner: "F-master", routing: "checkable", fixes: [] }];

test("every registered baseline names a check, an owner and checkable routing, once", () => {
  assert.equal(SHRINK_ONLY.size, BASELINES.length);
  for (const b of BASELINES) {
    assert.match(b.check, /\.(ts|mjs)$/);
    assert.equal(b.routing, "checkable");
    assert.ok(b.owner.length > 0);
  }
});
test("a JSON object whose says, about or note says it may only shrink is baseline-shaped; five-step passes are not", () => {
  assert.equal(looksLikeBaseline("x/list.json", { says: "It may only shrink.", items: [] }), true);
  assert.equal(looksLikeBaseline("x/list.json", { about: "a shrink-only list" }), true);
  assert.equal(looksLikeBaseline("x/data.json", { about: "the stack register" }), false);
  assert.equal(looksLikeBaseline("docs/master/five-step/2026-12-17-x.json", { about: "lists may only shrink" }), false);
  assert.equal(looksLikeBaseline("x/list.json", ["may only shrink"]), false);
});
test("an unregistered baseline fails", () => {
  const f = baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 3 }, { path: "b.json", baseline: true, base: null, head: 2 }]);
  assert.equal(f.length, 1);
  assert.match(f[0], /b\.json: says it may only shrink but is not in the registry/);
});
test("a registered baseline that grew fails; one that shrank, held or is new passes", () => {
  assert.match(baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 4 }]).join(), /grew from 3 to 4/);
  assert.deepEqual(baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 2 }]), []);
  assert.deepEqual(baselineFindings(reg, [{ path: "a.json", baseline: true, base: 3, head: 3 }]), []);
  assert.deepEqual(baselineFindings(reg, [{ path: "a.json", baseline: true, base: null, head: 9 }]), []);
});
test("a registered baseline missing at the head fails", () => {
  assert.match(baselineFindings(reg, []).join(), /registered but not found/);
});
test("size counts list entries and numbers, not says or about", () => {
  assert.equal(listSize({ says: "x", missing: { A1: ["gap"], B1: ["a", "b"] } }), 3);
  assert.equal(listSize({ about: "x", files: { "a.ts": { throws: 2 } } }), 2);
});
test("a field-limited fix target changes nothing outside its fields", () => {
  assert.equal(sameBesides({ id: "x", used_by: { views: ["a"] } }, { id: "x", used_by: { views: ["a", "b"] } }, ["used_by.views"]), true);
  assert.equal(sameBesides({ id: "x", used_by: { views: ["a"] } }, { id: "y", used_by: { views: ["a", "b"] } }, ["used_by.views"]), false);
});
test("shrink work: a lowered baseline plus its declared fix targets inside their fields needs no build record", () => {
  const registry: Baseline[] = [{ file: "c.json", check: "c.ts", owner: "F-master", routing: "checkable", fixes: [{ paths: "std/*.json", fields: ["used_by.views"] }] }];
  const docs = (f: string) => f.endsWith(".md");
  const glob = (g: string) => new RegExp(`^${g.replace(/\./g, "\\.").replace(/\*/g, "[^/]*")}$`);
  const changed = ["docs/v/README.md", "c.json", "std/a.json"];
  assert.equal(isShrinkWork(changed, new Set(["c.json"]), registry, new Set(["std/a.json"]), docs, glob), true);
  assert.equal(isShrinkWork(changed, new Set(["c.json"]), registry, new Set(), docs, glob), false, "a fix target changed outside its fields");
  assert.equal(isShrinkWork([...changed, "src/x.ts"], new Set(["c.json"]), registry, new Set(["std/a.json"]), docs, glob), false, "code beside it");
  assert.equal(isShrinkWork(["std/a.json"], new Set(), registry, new Set(["std/a.json"]), docs, glob), false, "nothing lowered");
});

const grew = [{ path: "a.json", baseline: true, base: 3, head: 4 }];

test("a pin moves up only to a higher semver; a null or absent pin counts as below any release", () => {
  assert.equal(pinRaised("0.1.0", "0.2.0"), true);
  assert.equal(pinRaised("0.2.0", "0.2.1"), true);
  assert.equal(pinRaised("0.9.0", "1.0.0"), true);
  assert.equal(pinRaised("0.2.0", "0.2.0"), false);
  assert.equal(pinRaised("0.2.0", "0.1.0"), false, "a downgrade is not an upgrade");
  assert.equal(pinRaised("0.2.0", null), false);
  assert.equal(pinRaised(null, "0.1.0"), true);
  assert.equal(pinRaised(undefined, "0.1.0"), true);
  assert.equal(pinRaised("latest", "0.3.0"), false, "an unreadable base pin is not a bump");
});

test("only an in-force, person-signed baseline-reset decision exempts growth", () => {
  const signed = { id: "EE-900", status: "in-force", decision: "Baseline reset: the placement list is re-seeded.", why: "Agreed by Torian in message cmsg_01ABC." };
  assert.equal(isSignedBaselineReset({ path: "docs/decisions/EE-900.json", value: signed }), true);
  assert.equal(isSignedBaselineReset({ path: "docs/decisions/EE-900.json", value: { ...signed, why: "no signature" } }), false, "unsigned");
  assert.equal(isSignedBaselineReset({ path: "docs/decisions/EE-900.json", value: { ...signed, status: "proposed" } }), false, "not in force");
  assert.equal(isSignedBaselineReset({ path: "docs/decisions/EE-900.json", value: { ...signed, decision: "Something else." } }), false, "not a reset");
  assert.equal(isSignedBaselineReset({ path: "docs/other/EE-900.json", value: signed }), false, "outside docs/decisions");
  assert.equal(growthExemption(false, []), null);
  assert.equal(growthExemption(false, [{ path: "docs/decisions/EE-900.json", value: { ...signed, why: "no signature" } }]), null);
  assert.notEqual(growthExemption(true, []), null);
});

test("growth findings stay on a normal change and drop only under an exemption", () => {
  assert.match(baselineFindings(reg, grew).join(), /grew from 3 to 4/);
  assert.match(baselineFindings(reg, grew, growthExemption(false, [])).join(), /grew from 3 to 4/);
  assert.deepEqual(baselineFindings(reg, grew, growthExemption(true, [])), []);
  assert.match(baselineFindings(reg, [], growthExemption(true, [])).join(), /registered but not found/, "an exemption never hides a missing baseline");
});

const SCRIPT = fileURLToPath(new URL("./preflight-baselines.ts", import.meta.url));

/** A temporary repository whose base pins 0.1.0 and holds a 1-entry placement baseline; `edit` changes the head. */
function runChange(edit: (_dir: string, _write: (_p: string, _v: unknown) => void) => void): { status: number; out: string } {
  const dir = mkdtempSync(join(tmpdir(), "baselines-"));
  const write = (p: string, v: unknown) => { mkdirSync(dirname(join(dir, p)), { recursive: true }); writeFileSync(join(dir, p), JSON.stringify(v, null, 2)); };
  const git = (...a: string[]) => execFileSync("git", a, { cwd: dir, stdio: "pipe" }).toString();
  try {
    git("init", "-q");
    git("config", "user.email", "t@example.com");
    git("config", "user.name", "t");
    write("company/daedalus.json", { version: "0.1.0" });
    for (const x of BASELINES) write(x.file.endsWith("/") ? x.file + "a.json" : x.file, { says: "may only shrink", entries: ["a.ts"] });
    git("add", "-A");
    git("commit", "-qm", "base");
    const base = git("rev-parse", "HEAD").trim();
    edit(dir, write);
    git("add", "-A");
    git("commit", "-qm", "head");
    try {
      return { status: 0, out: execFileSync(process.execPath, [SCRIPT, "--root", dir, "--base", base], { cwd: dir, stdio: "pipe" }).toString() };
    } catch (e) {
      const err = e as { status: number; stdout: Buffer; stderr: Buffer };
      return { status: err.status, out: `${err.stdout}${err.stderr}` };
    }
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const growPlacement = (_dir: string, write: (_p: string, _v: unknown) => void) => write("packages/daedalus/src/placement.json", { says: "may only shrink", entries: ["a.ts", "b.ts"] });

test("a normal pull request that grows a baseline fails", () => {
  const r = runChange(growPlacement);
  assert.equal(r.status, 1, r.out);
  assert.match(r.out, /placement\.json: grew from 1 to 2/);
});

test("a normal pull request that grows a baseline and only edits the pin sideways or down still fails", () => {
  const r = runChange((dir, write) => { growPlacement(dir, write); write("company/daedalus.json", { version: "0.0.9" }); });
  assert.equal(r.status, 1, r.out);
});

test("an upgrade pull request that bumps company/daedalus.json and admits new violations passes", () => {
  const r = runChange((dir, write) => { growPlacement(dir, write); write("company/daedalus.json", { version: "0.2.0" }); });
  assert.equal(r.status, 0, r.out);
});

test("an upgrade pull request that bumps daedalus.manifest.json daedalusVersion and admits new violations passes", () => {
  const r = runChange((dir, write) => { growPlacement(dir, write); write("daedalus.manifest.json", { daedalusVersion: "0.2.0" }); });
  assert.equal(r.status, 0, r.out);
});

test("a pull request that adds a person-signed baseline-reset decision and grows a baseline passes; an unsigned one fails", () => {
  const ok = runChange((dir, write) => {
    growPlacement(dir, write);
    write("docs/decisions/EE-900.json", { id: "EE-900", status: "in-force", decision: "Baseline reset of the placement list.", why: "Agreed by Torian in message cmsg_01ABC." });
  });
  assert.equal(ok.status, 0, ok.out);
  const unsigned = runChange((dir, write) => {
    growPlacement(dir, write);
    write("docs/decisions/EE-901.json", { id: "EE-901", status: "in-force", decision: "Baseline reset of the placement list.", why: "No person signed this." });
  });
  assert.equal(unsigned.status, 1, unsigned.out);
});
