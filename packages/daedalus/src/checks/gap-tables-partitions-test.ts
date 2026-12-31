// The gap table rule reads the views of the partitions too (EE-341, EE-361), so Daedalus answers the twelve questions
// it asks of every other view.
//   node packages/daedalus/src/checks/gap-tables-partitions-test.ts
import { test } from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { MemoryFs, NodeFs } from "../../../effect-base/src/fs.ts";
import { checkGapTable, gapErrors } from "./check-gap-table.ts";
import { CoreLive } from "../../../effect-base/src/run.ts";
import { viewFolders } from "./gap-tables.ts";

const repository = fileURLToPath(new URL("../../../../", import.meta.url));
const tree = {
  "/r/docs/master/B9-x/README.md": "# a view\n",
  "/r/docs/master/notes/README.md": "# not a view\n",
  "/r/docs/master/daedalus/a-view/README.md": "# a view\n",
  "/r/docs/master/daedalus/builds/README.md": "# not a view\n",
  "/r/docs/master/daedalus/loose/page.md": "# a folder with no README\n",
  "/r/docs/master/kernel/a-view/README.md": "# a view\n",
};

test("the views of a partition are read under the partition's name, and its folders that are not views are not", async () => {
  const folders = await Effect.runPromise(viewFolders("/r").pipe(Effect.provide(MemoryFs(tree))));
  assert.deepEqual(folders, [
    { folder: "B9-x", id: "B9" },
    { folder: "daedalus/a-view", id: "daedalus/a-view" },
    { folder: "kernel/a-view", id: "kernel/a-view" },
  ]);
});

test("a tree with no partition is read as before", async () => {
  const folders = await Effect.runPromise(viewFolders("/r").pipe(Effect.provide(MemoryFs({ "/r/docs/master/B9-x/README.md": "# a view\n" }))));
  assert.deepEqual(folders, [{ folder: "B9-x", id: "B9" }]);
});

test("every view of Daedalus and of the kernel in this repository is among the views the rule reads", async () => {
  const ids = new Set((await Effect.runPromise(viewFolders(repository).pipe(Effect.provide(NodeFs)))).map((v) => v.id));
  for (const id of ["daedalus/architecture-standard", "daedalus/interfaces", "daedalus/standards-coverage", "kernel/vocabulary"]) assert.ok(ids.has(id), id);
});

test("a view of a partition with no table is refused by its name", () => {
  const errors = gapErrors(["view:daedalus/a-view"], [], [], { missing: [] }, new Set());
  assert.equal(errors.length, 1); assert.match(errors[0]!, /view:daedalus\/a-view/);
});

test("each of them has its table or is covered, and none is on the list of those that owe one", async () => {
  const r = await Effect.runPromise(checkGapTable.pipe(Effect.provide(CoreLive)));
  assert.deepEqual(r.errors, []);
  const ofPartition = (s: string) => /^(view|page):(daedalus|kernel)\//.test(s);
  assert.ok(r.subjects.filter(ofPartition).length > 0 && r.pages.some((p) => ofPartition(p.subject)));
  assert.deepEqual([...r.listed.missing, ...r.pagesListed.missing].filter(ofPartition), []);
});
