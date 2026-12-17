// The importers are in the product zone (EE-354, EE-361): the acceptance test of build record zones-move-importers.
// It holds the move itself, not what the importers do: each importer and generator sits in this module, none is left
// in scripts/, and the module names its views and its zone, so the architecture graph does not read it as an orphan.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const root = new URL("../../..", import.meta.url).pathname;
const HERE = "packages/naive/importers";

/** Every file the move brings into this module, by name. */
export const MOVED: readonly string[] = [
  "generate-pcf-elements.ts",
  "generate-programs.ts",
  "import-naics.ts",
  "import-naics-test.ts",
  "import-onet.ts",
  "import-onet-test.ts",
  "import-pcf.ts",
  "import-pcf-test.ts",
  "import-scinet.ts",
  "import-scinet-test.ts",
  "import-spdx.ts",
  "import-spdx-test.ts",
  "pcf-roles.ts",
  "record-catalog.ts",
  "record-kinds.ts",
  "record-kinds-test.ts",
  "reference-methods.ts",
  "reference-methods-test.ts",
  "run-program.ts",
  "run-program-test.ts",
];

test("no importer or generator is left in scripts/", () => {
  const left = MOVED.filter((f) => existsSync(join(root, "scripts", f)));
  assert.deepEqual(left, [], `still in scripts/: ${left.join(", ")}`);
});

test("every importer and generator is in packages/naive/importers/", () => {
  const missing = MOVED.filter((f) => !existsSync(join(root, HERE, f)));
  assert.deepEqual(missing, [], `not in ${HERE}/: ${missing.join(", ")}`);
});

test("the module names its views and the product zone, beside a README", () => {
  assert.equal(existsSync(join(root, HERE, "README.md")), true, `${HERE}/README.md is missing`);
  const manifest: unknown = JSON.parse(readFileSync(join(root, HERE, "module.json"), "utf8"));
  assert.equal(typeof manifest === "object" && manifest !== null, true);
  const m = manifest as { zone?: unknown; realizes?: unknown };
  assert.equal(m.zone, "product");
  assert.equal(Array.isArray(m.realizes) && m.realizes.length > 0, true);
});
