// Tests reading APQC's Definitions and Key Measures articles (packages/naive/src/engine/pcf-definitions.ts), the
// pcf-definitions generator and the page rendered from them (packages/naive/src/engine/pcf-page.ts).
//
//   node packages/naive/src/engine/pcf-definitions-test.ts

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { bodyLines, categoryOf, parseArticle, readBlock } from "./pcf-definitions.ts";
import { draft, format } from "./generators/pcf-definitions.ts";
import { attachedFrom, pcfPage } from "./pcf-page.ts";
import type { Pcf, PcfDefinitions } from "../records/types/records.d.ts";

const repo = new URL("../../../../", import.meta.url).pathname;
let failed = 0;
const t = (name: string, ok: boolean, detail: unknown = ""): void => { console.log(`${ok ? "ok  " : "FAIL"}  ${name}${ok ? "" : `  ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failed++; };

// A small article in the shape pdftotext -layout gives: a table of contents with leaders, the structure section, then
// the definitions with a heading that wraps, a page footer inside a sentence, and a KPI table whose row wraps.
const article = `          Key Definitions
          Category 1.0 Develop Vision and Strategy
          Table of Contents
             1.0 Develop Vision and Strategy (10002) ....................... 5
                 1.1.1 Assess the external environment (10017) ............ 5
          Structure of the Article
          Definitions

          1.0 Develop Vision and Strategy (10002)

          Establishing a direction and vision for an organization.

               1.1 Define the business concept and long-
               term vision (17040)
               Creating a conceptual framework of the organization's business activity. Scout the
               organization's medium to long-


K012574                                                 5                                     ©2026 APQC ALL RIGHTS RESERVED
               term capabilities.

               A second paragraph citing Assess the external environment [10017].
               Suggested KPIs
               Metric ID     KPI
               103683        Total cost of the phase 'generate new product/service ideas' per $1,000
                             revenue
               100025        Budget for marketing as a percentage of revenue

                    1.1.1 Assess the external environment (10017)
                    Assessing all forces.

          About APQC's Process Classification Framework (PCF)®
          Text that is not a definition.
`;
const els = [
  { id: "1.0", name: "Develop Vision and Strategy", pcf: 10002, level: 1 },
  { id: "1.1", name: "Define the business concept and long-term vision", pcf: 17040, level: 2 },
  { id: "1.1.1", name: "Assess the external environment", pcf: 10017, level: 3 },
] as const;

const lines = bodyLines(article);
t("the body leaves out the table of contents, page footers and what follows the definitions",
  !lines.some((l) => l.includes("....") || l.startsWith("K0125") || l.includes("not a definition")), lines);
const parsed = parseArticle(article, els);
const by = new Map(parsed.definitions.map((d) => [d.id, d]));
t("every element's heading is found, a wrapped one included", parsed.missing.length === 0 && parsed.definitions.length === 3, parsed);
t("a page break inside a sentence does not split its paragraph, and a hyphen at a line end joins the word",
  by.get("1.1")?.definition === "Creating a conceptual framework of the organization's business activity. Scout the organization's medium to long-term capabilities.\n\nA second paragraph citing Assess the external environment [10017].", by.get("1.1"));
t("a KPI table is read row by row, a wrapped row joined",
  JSON.stringify(by.get("1.1")?.kpis) === JSON.stringify([{ metric: "103683", kpi: "Total cost of the phase 'generate new product/service ideas' per $1,000 revenue" }, { metric: "100025", kpi: "Budget for marketing as a percentage of revenue" }]), by.get("1.1")?.kpis);
t("an element with no KPI table has none", by.get("1.1.1")?.kpis.length === 0 && by.get("1.1.1")?.definition === "Assessing all forces.");
t("a heading not in the text is reported missing", parseArticle(article, [...els, { id: "1.2", name: "Develop business strategy", pcf: 10015, level: 2 }]).missing.join() === "1.2");
t("an element out of order is not matched behind the one before it", parseArticle(article, [els[2], els[0]]).missing.join() === "1.0");
t("readBlock of nothing is an empty definition", readBlock([]).definition === "" && readBlock([]).kpis.length === 0);
t("an article's category is read from its heading, with or without the word Category",
  categoryOf(article) === "1" && categoryOf("  Key Definitions and Measures\n  9.0 Manage Financial Resources\n") === "9" && categoryOf("no heading") === null);

// The generator, against the committed pcf.json.
const pcf = JSON.parse(readFileSync(join(repo, "packages/naive/src/functions/pcf.json"), "utf8")) as Pcf;
const committed = readFileSync(join(repo, "packages/naive/src/functions/pcf-definitions.json"), "utf8");
const defs = JSON.parse(committed) as PcfDefinitions;
t("the committed file has one entry per element of pcf.json, in its order", defs.definitions.map((d) => d.id).join() === pcf.elements.map((e) => e.id).join());
t("the committed file keeps pcf.json's attribution", defs.attribution === pcf.attribution);
const again = draft({ definitions: [...defs.definitions].reverse() });
t("the generator puts entries in pcf.json's order and writes the committed bytes", again.ok && !!again.draft && format(again.draft) === committed, again.errors);
const missing = draft({ definitions: defs.definitions.slice(1) });
t("an element with no entry is refused", !missing.ok && missing.errors.some((e) => e.startsWith("1.0 ")), missing.errors);
const extra = draft({ definitions: [...defs.definitions, { id: "99.9", definition: "x", kpis: [] }] });
t("an id pcf.json lacks is refused", !extra.ok && extra.errors.some((e) => e.startsWith("99.9 ")), extra.errors);
const twice = draft({ definitions: [...defs.definitions, defs.definitions[0]] });
t("an id given twice is refused", !twice.ok && twice.errors.some((e) => e.includes("twice")), twice.errors);

// The page, from a small input.
const page = pcfPage({ version: "8.0", published: "2026-03", attribution: "APQC attribution.", elements: els, definitions: parsed.definitions,
  attached: attachedFrom({ elements: [], functions: [{ id: "strategy", category: "1.0" }], workflows: [], records: {},
    roles: [{ id: "management-analyst", name: "Management analyst", kind: "agent", pcf: [{ id: "1.1", raci: "responsible" }], reads: [], artifacts: [] }] as never }) });
t("the page has a section per element with an anchor that holds no dot", ["e-1-0", "e-1-1", "e-1-1-1"].every((a) => page.includes(`<section id="${a}"`)));
t("an element id a definition cites links to that element", page.includes(`<a class="ref" href="#e-1-1-1" title="1.1.1">[10017]</a>`));
t("KPIs render as a table with their metric ids", page.includes("<td>103683</td>") && page.includes("Suggested KPIs"));
t("what Naive attaches shows under the element: the function at its category and a role with its RACI part",
  page.includes("<code>strategy</code>") && page.includes("<code>management-analyst</code> <span class=\"raci\">responsible</span>"));
t("the page carries APQC's attribution", page.includes("APQC attribution."));
t("the same input renders the same bytes", page === pcfPage({ version: "8.0", published: "2026-03", attribution: "APQC attribution.", elements: els, definitions: parsed.definitions,
  attached: attachedFrom({ elements: [], functions: [{ id: "strategy", category: "1.0" }], workflows: [], records: {},
    roles: [{ id: "management-analyst", name: "Management analyst", kind: "agent", pcf: [{ id: "1.1", raci: "responsible" }], reads: [], artifacts: [] }] as never }) }));

console.log(failed ? `\n${failed} failed` : "\nall passed");
process.exit(failed ? 1 : 0);
