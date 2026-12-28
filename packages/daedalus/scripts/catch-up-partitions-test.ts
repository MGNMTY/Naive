// The catch-up gate reads the views of every partition of the master design, as the lost sentences gate does (EE-497).
import { test } from "node:test";
import assert from "node:assert/strict";
import { PARTITIONS } from "../src/manifest.ts";
import { topicOf } from "./catch-up.ts";

test("every partition's pages belong to a view for the catch-up gate, and a partition's index and models do not", () => {
  for (const p of PARTITIONS) {
    assert.deepEqual([...topicOf([`docs/master/${p}/timeline/README.md`], [])], [`${p}/timeline`]);
    assert.deepEqual([...topicOf([`docs/master/${p}/README.md`, `docs/master/${p}/models/build/README.md`], [])], []);
  }
});
