// A partition's view has one id, `<partition>/<folder>`, in every reader that takes a view: a build record's realizes, a
// module.json, the preflight, a context pack and the overlap list. Without it a kernel build could name no kernel view,
// so it named another view that a person had verified and passed.
import { test } from "node:test";
import assert from "node:assert/strict";
import { Effect, Layer } from "effect";
import { MemoryFs } from "../../kernel/src/ports/fs.ts";
import { ProcessFake } from "../../kernel/src/ports/process.ts";
import { decodeManifest, place, readRepository } from "../src/placement.ts";
import { topicOf } from "./catch-up.ts";
import { designOf } from "./context-pack.ts";
import { readiness, viewFolder, type BuildRecord } from "./preflight.ts";

const manifest = (view: string) => JSON.stringify({ realizes: [view], zone: "product" });

test("the preflight finds a partition's view in its own folder, and a partition not on the base has none", () => {
  assert.equal(viewFolder(["D11-build-readiness", "kernel"], "kernel/timeline"), "kernel/timeline");
  assert.equal(viewFolder(["D11-build-readiness"], "kernel/timeline"), undefined);
  assert.equal(viewFolder(["D11-build-readiness", "roadmap"], "roadmap/items"), undefined);
});

test("a kernel build waits until a person has verified the kernel view it realizes", () => {
  const build: BuildRecord = { id: "k", realizes: ["kernel/timeline"], five_step: "f", decisions: [] };
  const lines = [{ paths: "packages/kernel/**" }] as never;
  const main = (verified: boolean) => ({ views: new Map([["kernel/timeline", verified]]), fiveStep: new Map([["f", { lines } as never]]), decisions: new Map(), noSpec: new Set(["k"]) });
  assert.match(JSON.stringify(readiness(["packages/kernel/src/x.ts"], [build], main(false)).failing), /kernel\/timeline/);
  assert.equal(readiness(["packages/kernel/src/x.ts"], [build], main(true)).state, "ready");
});

test("a manifest names a partition's view, and no folder outside the partitions", () => {
  assert.equal(decodeManifest(manifest("kernel/timeline")).kind, "ok");
  assert.equal(decodeManifest(manifest("roadmap/items")).kind, "invalid");
  assert.equal(decodeManifest(manifest("kernel")).kind, "invalid");
});

test("a module that names a kernel view on main is placed, and one that names a view not there is an orphan", async () => {
  const files = {
    "docs/master/kernel/timeline/README.md": "# T", "docs/master/kernel/models/README.md": "# M",
    "packages/kernel/README.md": "# K", "packages/kernel/module.json": manifest("kernel/timeline"),
    "packages/other/README.md": "# O", "packages/other/module.json": manifest("kernel/models"),
  };
  const disk = Object.fromEntries(Object.entries(files).map(([p, t]) => [`/r/${p}`, t]));
  const layer = Layer.merge(MemoryFs(disk), ProcessFake(() => ({ status: 0, stdout: Object.keys(files).join("\n"), stderr: "" })));
  const repo = await Effect.runPromise(readRepository("/r").pipe(Effect.provide(layer)));
  assert.deepEqual([...repo.views], ["kernel/timeline"]);
  const states = Object.fromEntries(place(repo).map((p) => [p.path, p.state]));
  assert.notEqual(states["packages/kernel"], "orphan");
  assert.equal(states["packages/other"], "orphan");
});

test("a context pack finds a partition's view and the contracts beside it", () => {
  const { folders, contracts } = designOf(["kernel/timeline/README.md", "kernel/timeline/kinds/line.json", "kernel/models/README.md", "C2-1-strategy-apqc-1-0/README.md"]);
  assert.deepEqual([...folders], [["kernel/timeline", "docs/master/kernel/timeline"], ["C2.1", "docs/master/C2-1-strategy-apqc-1-0"]]);
  assert.equal(contracts.get("line"), "docs/master/kernel/timeline/kinds/line.json");
});

test("two changes to one kernel view overlap, and a change to the kernel's models is no view", () => {
  assert.deepEqual([...topicOf(["docs/master/kernel/timeline/README.md", "docs/master/kernel/models/kind/Kind.tla"], [])], ["kernel/timeline"]);
});
