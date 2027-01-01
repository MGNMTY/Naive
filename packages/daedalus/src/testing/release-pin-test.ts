// The pin names a release (EE-359): once the release workflow has tagged daedalus-v<version>, company/daedalus.json
// pins a version, so the health run runs a released kit, and never a version newer than the package.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Schema } from "effect";
import { MANIFEST_PIN, PIN, Pin, resolvePinFromObjects, tagOf } from "./release.ts";

const read = (path: string): unknown => JSON.parse(readFileSync(new URL(`../../../../${path}`, import.meta.url), "utf8"));
const parts = (v: string): number[] => v.split(".").map(Number);
const notNewer = (a: string, b: string): boolean => {
  const [x, y] = [parts(a), parts(b)];
  for (let i = 0; i < 3; i++) if ((x[i] ?? 0) !== (y[i] ?? 0)) return (x[i] ?? 0) < (y[i] ?? 0);
  return true;
};

test("the pin names a released version, no newer than the package", () => {
  const pin = Schema.decodeUnknownSync(Pin)(read(PIN));
  assert.notEqual(pin.version, null, `${PIN} pins no release, so the health run waits`);
  const pkg = read("packages/daedalus/package.json") as { version: string };
  assert.ok(pin.version !== null && notNewer(pin.version, pkg.version), `${tagOf(pin.version ?? "")} is newer than the package (${pkg.version})`);
});

test("the manifest's pin and its legacy alias name one version (EE-478)", () => {
  const manifest = read(MANIFEST_PIN) as { daedalusVersion?: unknown }, alias = read(PIN) as { version?: unknown };
  assert.equal(alias.version, manifest.daedalusVersion, `${PIN} and ${MANIFEST_PIN} name two versions, so a reader of either may run the wrong kit`);
});

test("the pin is 0.3.4 or later, the first kit whose canary gives each TLC run its own temporary folder and runs several cases at once (EE-371)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.4", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.5 or later, the first kit whose seeded cases find a file at the place it moved to (EE-371, EE-538)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.5", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.6 or later, the first kit whose seeded cases repeat no count of today's tree (EE-371)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.6", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.7 or later, the first kit whose draft check asks for running code and whose corpus refuses a design with no groundwork (EE-557)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.7", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.8 or later, the first kit whose corpus holds no case for the models that left with the kernel, so the canary runs from the release again (EE-565)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.8", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.9 or later, the first kit whose canary says what ended a case that could not run (EE-371)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.9", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.10 or later, the first kit whose requirement cycle case holds when an element's list changes (EE-371)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.10", version), `the pin is ${version ?? "none"}`);
});

test("the pin is 0.3.11 or later, the first kit that judges a change to the kit, and the list of rules changed on purpose is for that release (EE-797)", () => {
  const { version } = resolvePinFromObjects(read(MANIFEST_PIN), read(PIN));
  assert.ok(version !== null && notNewer("0.3.11", version), `the pin is ${version ?? "none"}`);
  assert.equal((read("packages/daedalus/src/testing/last-release.json") as { release: unknown }).release, version);
});

test("resolvePinFromObjects prefers daedalusVersion in daedalus.manifest.json over company/daedalus.json (EE-478)", () => {
  const resolved = resolvePinFromObjects({ daedalusVersion: "0.3.0" }, { version: "0.2.0" });
  assert.deepEqual(resolved, { source: MANIFEST_PIN, version: "0.3.0", tag: "daedalus-v0.3.0" });
});

test("resolvePinFromObjects falls back to company/daedalus.json when manifest omits daedalusVersion (EE-478)", () => {
  const resolved = resolvePinFromObjects({ owner: "MGNMTY" }, { version: "0.2.0" });
  assert.deepEqual(resolved, { source: PIN, version: "0.2.0", tag: "daedalus-v0.2.0" });
});

test("resolvePinFromObjects returns none when neither source pins a semver version", () => {
  const resolved = resolvePinFromObjects({ daedalusVersion: null }, { version: null });
  assert.deepEqual(resolved, { source: "none", version: null, tag: null });
});
