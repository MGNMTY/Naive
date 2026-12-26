// A partition's view has one id, `<partition>/<folder>`, in every reader that takes a view: a build record's realizes, a
// module.json, the preflight, a context pack and the overlap list. Without it a kernel build could name no kernel view,
// so it named another view that a person had verified and passed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../../effect-base/src/fs.ts";
import { ProcessFake } from "../../effect-base/src/process.ts";
import { decodeManifest, place, readRepository } from "../src/placement.ts";
import { topicOf } from "./catch-up.ts";
import { designOf } from "./context-pack.ts";
import { readiness, viewFolder, type BuildRecord } from "./preflight.ts";

const manifest = (view: string) => JSON.stringify({ realizes: [view], zone: "product" });

test("the preflight finds a partition's view in its own folder, and a partition not on the base has none", () => {
  assert.equal(viewFolder(["D11-build-readiness", "kernel"], "kernel/the-machine"), "kernel/the-machine");
  assert.equal(viewFolder(["D11-build-readiness"], "kernel/the-machine"), undefined);
  assert.equal(viewFolder(["D11-build-readiness", "roadmap"], "roadmap/items"), undefined);
});

test("a kernel build waits until a person has verified the kernel view it realizes", () => {
  const build: BuildRecord = { id: "k", realizes: ["kernel/the-machine"], five_step: "f", decisions: [] };
  const lines = [{ paths: "packages/statechart/**" }] as never;
  const main = (verified: boolean) => ({ views: new Map([["kernel/the-machine", verified]]), fiveStep: new Map([["f", { lines } as never]]), decisions: new Map(), noSpec: new Set(["k"]) });
  assert.match(JSON.stringify(readiness(["packages/statechart/src/x.ts"], [build], main(false)).failing), /kernel\/the-machine/);
  assert.equal(readiness(["packages/statechart/src/x.ts"], [build], main(true)).state, "ready");
});

test("a manifest names a partition's view, and no folder outside the partitions", () => {
  assert.equal(decodeManifest(manifest("kernel/the-machine")).kind, "ok");
  assert.equal(decodeManifest(manifest("roadmap/items")).kind, "invalid");
  assert.equal(decodeManifest(manifest("kernel")).kind, "invalid");
});

test("a module that names a kernel view on main is placed, and one that names a view not there is an orphan", async () => {
  const files = {
    "docs/master/kernel/the-machine/README.md": "# T", "docs/master/kernel/models/README.md": "# M",
    "packages/statechart/README.md": "# K", "packages/statechart/module.json": manifest("kernel/the-machine"),
    "packages/other/README.md": "# O", "packages/other/module.json": manifest("kernel/models"),
  };
  const disk = Object.fromEntries(Object.entries(files).map(([p, t]) => [`/r/${p}`, t]));
  const layer = Layer.merge(MemoryFs(disk), ProcessFake(() => ({ status: 0, stdout: Object.keys(files).join("\n"), stderr: "" })));
  const repo = await Effect.runPromise(readRepository("/r").pipe(Effect.provide(layer)));
  assert.deepEqual([...repo.views], ["kernel/the-machine"]);
  const states = Object.fromEntries(place(repo).map((p) => [p.path, p.state]));
  assert.notEqual(states["packages/statechart"], "orphan");
  assert.equal(states["packages/other"], "orphan");
});

test("a context pack finds a partition's view and the contracts beside it", () => {
  const { folders, contracts } = designOf(["kernel/the-machine/README.md", "kernel/the-machine/kinds/line.json", "kernel/models/README.md", "C2-1-strategy-apqc-1-0/README.md"]);
  assert.deepEqual([...folders], [["kernel/the-machine", "docs/master/kernel/the-machine"], ["C2.1", "docs/master/C2-1-strategy-apqc-1-0"]]);
  assert.equal(contracts.get("line"), "docs/master/kernel/the-machine/kinds/line.json");
});

test("two changes to one kernel view overlap, and a change to the kernel's models is no view", () => {
  assert.deepEqual([...topicOf(["docs/master/kernel/the-machine/README.md", "docs/master/kernel/models/kind/Kind.tla"], [])], ["kernel/the-machine"]);
});
