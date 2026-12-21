// The inherit model (EE-371) is in the canary corpus: every config of docs/master/daedalus/models/inherit has a case, the
// design config is expected to hold and each bug config to break, so the health run proves TLC still tells them apart.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Schema } from "effect";
import { Case } from "./case.ts";

const at = (path: string): URL => new URL(`../../../../${path}`, import.meta.url);
const MODEL = "docs/master/daedalus/models/inherit";

test("every inherit config has a corpus case: design passes, each bug config fails", () => {
  const cases = Schema.decodeUnknownSync(Schema.Array(Case))(JSON.parse(readFileSync(at("packages/daedalus/corpus/cases/model-inherit.json"), "utf8")));
  const cfgs = readdirSync(at(MODEL)).filter((f) => f.endsWith(".cfg")).sort();
  assert.deepEqual(cfgs, ["design.cfg", "grow.cfg", "latest.cfg", "nogate.cfg"]);
  for (const cfg of cfgs) {
    const c = cases.find((x) => x.source._tag === "model" && x.source.model === "inherit" && x.source.cfg === cfg);
    assert.ok(c !== undefined, `${MODEL}/${cfg} has no corpus case`);
    assert.equal(c.expect, cfg === "design.cfg" ? "pass" : "fail", `${cfg} expects the wrong verdict`);
  }
});
