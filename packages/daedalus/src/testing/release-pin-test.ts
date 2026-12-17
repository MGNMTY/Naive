// The pin names a release (EE-359): once the release workflow has tagged daedalus-v<version>, company/daedalus.json
// pins a version, so the health run runs a released kit, and never a version newer than the package.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { Schema } from "effect";
import { PIN, Pin, tagOf } from "./release.ts";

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
