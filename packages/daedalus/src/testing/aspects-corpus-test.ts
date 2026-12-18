// The two models of Aspects and the registry (EE-394 to EE-397) are in the canary corpus: every config of
// docs/master/daedalus/models/vendor-fact and docs/master/daedalus/models/recommendation has a case, each design config is expected to
// hold and each bug config to break, so the health run proves TLC still tells them apart.
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { Schema } from "effect";
import { Case } from "./case.ts";

const at = (path: string): URL => new URL(`../../../../${path}`, import.meta.url);

for (const [model, expected] of [
  ["vendor-fact", ["design.cfg", "storedflag.cfg"]],
  ["recommendation", ["agent.cfg", "design.cfg", "nowhy.cfg", "stale.cfg"]],
] as const) {
  test(`every ${model} config has a corpus case: design passes, each bug config fails`, () => {
    const cases = Schema.decodeUnknownSync(Schema.Array(Case))(JSON.parse(readFileSync(at(`packages/daedalus/corpus/cases/model-${model}.json`), "utf8")));
    // Each case names the folder its model sits in, so this test reads the model where the corpus runs it (EE-361).
    const folders = new Set(cases.flatMap((c) => (c.source._tag === "model" && c.args?.[0] !== undefined ? [c.args[0]] : [])));
    assert.equal(folders.size, 1, `every ${model} case runs one folder, not ${[...folders].join(", ")}`);
    const folder = [...folders][0]!;
    const cfgs = readdirSync(at(folder)).filter((f) => f.endsWith(".cfg")).sort();
    assert.deepEqual(cfgs, [...expected]);
    for (const cfg of cfgs) {
      const c = cases.find((x) => x.source._tag === "model" && x.source.model === model && x.source.cfg === cfg);
      assert.ok(c !== undefined, `${folder}/${cfg} has no corpus case`);
      assert.equal(c.expect, cfg === "design.cfg" ? "pass" : "fail", `${cfg} expects the wrong verdict`);
    }
  });
}
