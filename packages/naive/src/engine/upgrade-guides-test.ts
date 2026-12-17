// The version guides sit in the product zone (EE-354, EE-361, roadmap step 8, build zones-move-upgrades):
// packages/naive/upgrades/ holds one guide per framework version, the upgrade registry names them by that path, and
// naive upgrade reads them from there (U-6). docs/upgrades/ is gone.
//
//   node packages/naive/src/engine/upgrade-guides-test.ts

import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { guide, registry, repo } from "./upgrades.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = "") => {
  console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`);
  if (!ok) failed++;
};

const OLD = "docs/upgrades";
const GUIDES = "packages/naive/upgrades";
const reg = registry();
const named = reg.versions.map((v) => v.guide).filter((g): g is string => Boolean(g));
const here = existsSync(join(repo, GUIDES)) ? readdirSync(join(repo, GUIDES)).filter((f) => f.endsWith(".md")).sort() : [];

expect(`the guides no longer sit in ${OLD}/`, !existsSync(join(repo, OLD)), `${OLD}/ is still in the repository`);
expect(`${GUIDES}/ holds a guide for every version the registry names`, named.length > 0 && here.length === named.length, `${here.length} files for ${named.length} versions`);
expect(`every guide the registry names is under ${GUIDES}/ and exists`, named.length > 0 && named.every((g) => g.startsWith(`${GUIDES}/`) && existsSync(join(repo, g))), named.filter((g) => !g.startsWith(`${GUIDES}/`) || !existsSync(join(repo, g))).join(", "));
expect("naive upgrade reads each version's guide from there (U-6)", reg.versions.filter((v) => v.guide).every((v) => { const got = guide(v.version); return got !== null && got.path === v.guide && got.text.length > 0; }), reg.versions.filter((v) => v.guide && guide(v.version) === null).map((v) => v.version).join(", "));

if (failed) { console.log(`\n${failed} failing`); process.exit(1); }
console.log("\nall passing");
