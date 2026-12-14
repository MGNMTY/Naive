// Writes APQC's element definitions and suggested KPIs into packages/naive/src/functions/pcf-definitions.json.
//
//   node scripts/import-pcf-definitions.ts <articles dir> [--root <dir>]
//
// <articles dir> holds the text of APQC's 13 Definitions and Key Measures articles for one PCF version, one .txt file
// per category, each made with `pdftotext -layout <article>.pdf`. The articles are APQC's and are not kept in the
// repository. Each file names its category near the top ("Category 1.0 Develop Vision and Strategy"), and
// parseArticle (packages/naive/src/engine/pcf-definitions.ts) reads it against that category's elements in pcf.json.
// The script refuses a folder that does not hold all 13 categories once each and any element whose heading it cannot
// find; packages/naive/src/engine/generators/pcf-definitions.ts puts the entries in pcf.json's order and checks them
// against the schema, so a rerun on the same articles writes the same bytes. --root writes into another copy of the
// repository. After a change, run node packages/naive/src/engine/pcf-page.ts to render docs/reference/PCF.html again.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../packages/naive/src/core/effect/errors.ts";
import type { NaiveError } from "../packages/naive/src/core/effect/errors.ts";
import { readJson, VentureFs } from "../packages/naive/src/core/effect/fs.ts";
import { out } from "../packages/naive/src/core/effect/print.ts";
import { runMain } from "../packages/naive/src/core/effect/run.ts";
import { draft, FILE, format } from "../packages/naive/src/engine/generators/pcf-definitions.ts";
import type { PcfElement } from "../packages/naive/src/engine/generators/pcf.ts";
import { FILE as PCF_FILE } from "../packages/naive/src/engine/generators/pcf.ts";
import { categoryOf, parseArticle } from "../packages/naive/src/engine/pcf-definitions.ts";
import type { PcfDefinition } from "../packages/naive/src/engine/pcf-definitions.ts";

const importDefinitions = Effect.fn("importDefinitions")(function* (dir: string, root: string): Effect.fn.Return<void, NaiveError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const pcf = yield* readJson(join(root, PCF_FILE));
  const elements = (typeof pcf === "object" && pcf !== null && Array.isArray((pcf as { elements?: unknown }).elements) ? (pcf as { elements: PcfElement[] }).elements : []);
  const categories = elements.filter((e) => e.level === 1).map((e) => e.id.split(".")[0]);
  const seen = new Map<string, string>();
  const definitions: PcfDefinition[] = [];
  const problems: string[] = [];
  for (const name of (yield* fs.list(dir)).filter((n) => n.endsWith(".txt")).sort()) {
    const text = yield* fs.readText(join(dir, name));
    const category = categoryOf(text);
    if (!category || !categories.includes(category)) { problems.push(`${name}: names no category of ${PCF_FILE}`); continue; }
    if (seen.has(category)) { problems.push(`${name}: category ${category}.0 is also ${seen.get(category)}`); continue; }
    seen.set(category, name);
    const parsed = parseArticle(text, elements.filter((e) => e.id.split(".")[0] === category));
    for (const id of parsed.missing) problems.push(`${name}: no heading for ${id}`);
    definitions.push(...parsed.definitions);
  }
  for (const c of categories) if (!seen.has(c)) problems.push(`no article for category ${c}.0`);
  if (problems.length) return yield* new CannotRun({ message: problems.join("\n") });
  const d = draft({ definitions: definitions.map((x) => ({ id: x.id, definition: x.definition, kpis: [...x.kpis] })) }, { root });
  if (!d.ok || !("draft" in d) || !d.draft) return yield* new CannotRun({ message: d.errors.join("\n") });
  yield* fs.writeText(join(root, FILE), format(d.draft));
  yield* out(`wrote ${FILE}: ${d.draft.definitions.length} definitions, ${d.draft.definitions.reduce((n, x) => n + x.kpis.length, 0)} KPIs`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const at = args.indexOf("--root");
  const root = at >= 0 && args[at + 1] ? args[at + 1] : fileURLToPath(new URL("..", import.meta.url));
  const dir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--root");
  void runMain(dir ? importDefinitions(dir, root) : Effect.fail(new CannotRun({ message: "usage: node scripts/import-pcf-definitions.ts <articles dir> [--root <dir>]" })));
}
