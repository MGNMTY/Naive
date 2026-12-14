// One navigable page of APQC's Process Classification Framework, as Naive holds it.
//
//   node packages/naive/src/engine/pcf-page.ts [--out <file>]   write the page (docs/reference/PCF.html by default)
//   node packages/naive/src/engine/pcf-page.ts --check          exit 1 when the committed page is stale, writing nothing
//
// The page is generated, never written by hand: every element of PCF 8.0 from pcf.json, its definition and suggested
// KPIs from pcf-definitions.json, and what Naive attaches to it on the shipped element graph (the function, the
// workflows that perform it, the roles linked to it with their RACI part, the skills, tools, measures and decision
// classes). The navigation is the PCF tree in a sidebar, a search over ids, names and definitions, and a link for every
// element id a definition cites. `pcfPage` is pure; reading the files and the graph is the Effect at the bottom.

import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../core/effect/errors.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import { out } from "../core/effect/print.ts";
import { runMain } from "../core/effect/run.ts";
import type { PcfElement } from "./generators/pcf.ts";
import type { GraphInput, GraphLink } from "./element-graph.ts";
import { shippedInput } from "./element-graph.ts";
import type { Kpi, PcfDefinition } from "./pcf-definitions.ts";

export const PAGE = "docs/reference/PCF.html";
const PCF_FILE = "packages/naive/src/functions/pcf.json";
const DEFINITIONS_FILE = "packages/naive/src/functions/pcf-definitions.json";

/** What Naive attaches to one element. */
export interface Attached {
  readonly function?: string;
  readonly workflows: readonly string[];
  readonly roles: readonly { readonly role: string, readonly raci: string }[];
  readonly skills: readonly string[];
  readonly tools: readonly string[];
  readonly measures: readonly string[];
  readonly classes: readonly string[];
}

export interface PageInput {
  readonly version: string;
  readonly published: string;
  readonly attribution: string;
  readonly elements: readonly PcfElement[];
  readonly definitions: readonly PcfDefinition[];
  readonly attached: ReadonlyMap<string, Attached>;
}

const LEVEL = ["", "Category", "Process group", "Process", "Activity", "Task"];

const html = (s: string): string => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const anchor = (id: string): string => `e-${id.replace(/\./g, "-")}`;

/** What the shipped graph attaches to each element, read from the graph's input. Only links named at the element itself
 *  count: a category is not credited with every skill used somewhere under it. Pure. */
export function attachedFrom(input: GraphInput): Map<string, Attached> {
  const out = new Map<string, { function?: string, workflows: Set<string>, roles: Map<string, string>, skills: Set<string>, tools: Set<string>, measures: Set<string>, classes: Set<string> }>();
  const at = (id: string) => {
    let cur = out.get(id);
    if (!cur) { cur = { workflows: new Set(), roles: new Map(), skills: new Set(), tools: new Set(), measures: new Set(), classes: new Set() }; out.set(id, cur); }
    return cur;
  };
  const categoryOf = new Map(input.functions.map((f) => [f.id, f.category]));
  for (const f of input.functions) at(f.category).function = f.id;
  for (const w of input.workflows) {
    const process = (w as { readonly process?: unknown }).process;
    if (typeof process === "string") at(process).workflows.add(`${w.function}/${w.id}`);
    for (const s of w.steps) if (s.activity) at(s.activity).workflows.add(`${w.function}/${w.id}`);
    if (typeof process !== "string" && !w.steps.some((s) => s.activity)) {
      const category = categoryOf.get(w.function);
      if (category) at(category).workflows.add(`${w.function}/${w.id}`);
    }
  }
  for (const r of input.roles ?? []) for (const p of r.pcf) at(p.id).roles.set(r.id, p.raci);
  // A function's category collects every link made anywhere in it; only the links its own record names are kept there.
  const direct = (links: readonly GraphLink[] | undefined, key: "skills" | "tools" | "measures" | "classes") => {
    for (const l of links ?? []) for (const e of l.elements) if (!/^\d+\.0$/.test(e) || key === "measures" || key === "classes") at(e)[key].add(l.id);
  };
  direct(input.skills, "skills");
  direct(input.tools, "tools");
  direct(input.measures, "measures");
  direct(input.decisionClasses, "classes");
  const sorted = (s: Iterable<string>) => [...s].sort();
  return new Map([...out.entries()].map(([id, a]) => [id, {
    function: a.function,
    workflows: sorted(a.workflows),
    roles: [...a.roles.entries()].sort(([x], [y]) => (x < y ? -1 : 1)).map(([role, raci]) => ({ role, raci })),
    skills: sorted(a.skills), tools: sorted(a.tools), measures: sorted(a.measures), classes: sorted(a.classes),
  }]));
}

/** A definition as HTML: paragraphs, with each element id it cites in brackets linked to that element. */
const prose = (text: string, byPcf: ReadonlyMap<number, string>): string =>
  text.split("\n\n").map((p) => `<p>${html(p).replace(/\[(\d{5})\]/g, (m, n: string) => {
    const id = byPcf.get(Number(n));
    return id ? `<a class="ref" href="#${anchor(id)}" title="${id}">${m}</a>` : m;
  })}</p>`).join("");

const kpiTable = (kpis: readonly Kpi[]): string => kpis.length === 0 ? "" :
  `<table class="kpi"><caption>Suggested KPIs</caption><thead><tr><th>Metric ID</th><th>KPI</th></tr></thead><tbody>${
    kpis.map((k) => `<tr><td>${html(k.metric)}</td><td>${html(k.kpi)}</td></tr>`).join("")}</tbody></table>`;

const chips = (label: string, items: readonly string[]): string => items.length === 0 ? "" :
  `<div class="row"><span class="k">${label}</span>${items.map((i) => `<code>${html(i)}</code>`).join(" ")}</div>`;

const naiveBox = (a: Attached | undefined): string => {
  if (!a) return "";
  const body = [
    a.function ? `<div class="row"><span class="k">Function</span><code>${html(a.function)}</code></div>` : "",
    chips("Workflows", a.workflows),
    a.roles.length ? `<div class="row"><span class="k">Roles</span>${a.roles.map((r) => `<code>${html(r.role)}</code> <span class="raci">${html(r.raci)}</span>`).join(" ")}</div>` : "",
    chips("Skills", a.skills), chips("Tools", a.tools), chips("Measures", a.measures), chips("Decision classes", a.classes),
  ].join("");
  return body ? `<div class="naive"><div class="nh">In Naive</div>${body}</div>` : "";
};

/** The page. Pure: the same input gives the same bytes. */
export function pcfPage(input: PageInput): string {
  const defs = new Map(input.definitions.map((d) => [d.id, d]));
  const byPcf = new Map<number, string>();
  for (const e of input.elements) if (!byPcf.has(e.pcf)) byPcf.set(e.pcf, e.id);
  const parentOf = (id: string): string | null => { const p = id.split("."); return p.length === 2 ? (p[1] === "0" ? null : `${p[0]}.0`) : p.slice(0, -1).join("."); };
  const children = new Map<string, PcfElement[]>();
  for (const e of input.elements) { const p = parentOf(e.id); if (p) children.set(p, [...(children.get(p) ?? []), e]); }
  const categories = input.elements.filter((e) => e.level === 1);

  const nav = (e: PcfElement): string => {
    const kids = (children.get(e.id) ?? []).filter((k) => k.level <= 3);
    const link = `<a href="#${anchor(e.id)}"><span class="hid">${html(e.id)}</span> ${html(e.name)}</a>`;
    return kids.length ? `<details${e.level === 1 ? "" : ""}><summary>${link}</summary>${kids.map(nav).join("")}</details>` : `<div class="leaf">${link}</div>`;
  };

  const section = (e: PcfElement): string => {
    const d = defs.get(e.id);
    const crumbs: string[] = [];
    for (let p = parentOf(e.id); p; p = parentOf(p)) crumbs.unshift(p);
    const names = new Map(input.elements.map((x) => [x.id, x.name]));
    const trail = crumbs.length ? `<div class="crumbs">${crumbs.map((c) => `<a href="#${anchor(c)}">${html(c)} ${html(names.get(c) ?? "")}</a>`).join(" › ")}</div>` : "";
    const h = Math.min(e.level + 1, 6);
    const head = `<h${h}><span class="hid">${html(e.id)}</span> ${html(e.name)} <span class="pid">${e.pcf}</span><span class="lvl">${LEVEL[e.level]}</span><a class="self" href="#${anchor(e.id)}">#</a></h${h}>`;
    const kids = children.get(e.id) ?? [];
    return `<section id="${anchor(e.id)}" class="l${e.level}">${trail}${head}${d ? prose(d.definition, byPcf) : ""}${d ? kpiTable(d.kpis) : ""}${naiveBox(input.attached.get(e.id))}${kids.map(section).join("")}</section>`;
  };

  const index = input.elements.map((e) => [e.id, e.name, defs.get(e.id)?.definition ?? ""]);
  const totals = { elements: input.elements.length, defined: input.definitions.filter((d) => d.definition).length, kpis: input.definitions.reduce((n, d) => n + d.kpis.length, 0) };

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>APQC Process Classification Framework ${html(input.version)}: definitions, KPIs and Naive</title>
<meta name="claude:search" content="A single navigable reference to APQC's Process Classification Framework: every category, process group, process, activity and task with its definition and suggested KPIs, and what Naive attaches to each element. Browse the tree in the sidebar or search by id, name or definition.">
<style>
:root{color-scheme:light dark;--paper:light-dark(#ffffff,#0e0f0f);--ink:light-dark(#111111,#f2f2f0);--soft:light-dark(#3b3b3b,#c9c9c4);--muted:light-dark(#767676,#8f8f8a);--rule:light-dark(#e6e6e6,#2a2b2b);--accent:light-dark(#0b6b45,#7fe0b0);--chip:light-dark(#e6f8ee,#13241c)}
:root[data-theme=light]{color-scheme:light}:root[data-theme=dark]{color-scheme:dark}
*{box-sizing:border-box}html{scroll-padding-top:4.5rem}
body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}
header{position:sticky;top:0;z-index:2;display:flex;gap:1rem;align-items:center;padding:.6rem 1rem;background:var(--paper);border-bottom:1px solid var(--rule)}
header h1{font-size:1rem;font-weight:700;line-height:1.2;margin:0;white-space:nowrap}
#q{flex:1;max-width:34rem;padding:.45rem .7rem;border:1px solid var(--rule);border-radius:6px;background:var(--paper);color:var(--ink);font:inherit}
.wrap{display:grid;grid-template-columns:22rem 1fr}
nav{position:sticky;top:3.2rem;height:calc(100vh - 3.2rem);overflow:auto;padding:.75rem .5rem 3rem 1rem;border-right:1px solid var(--rule);font-size:13px}
nav details>details,nav details>.leaf{margin-left:.9rem}
nav summary{cursor:pointer;list-style-position:outside}
nav a{color:var(--ink);text-decoration:none}nav a:hover{color:var(--accent)}
nav .leaf{padding-left:1rem}
main{padding:1rem 2.5rem 6rem;max-width:62rem}
section{margin:0}section.l1{border-top:2px solid var(--ink);padding-top:1rem;margin-top:2.5rem}
section.l2{margin-top:2rem}section.l3{margin-top:1.4rem}section.l4,section.l5{margin:1rem 0 0 1.2rem;padding-left:.9rem;border-left:2px solid var(--rule)}
h2,h3,h4,h5,h6{font-weight:600;line-height:1.3;margin:.3rem 0}
h2{font-size:1.7rem}h3{font-size:1.3rem}h4{font-size:1.1rem}h5,h6{font-size:1rem}
.hid{font-family:ui-monospace,Menlo,monospace;color:var(--accent);font-weight:500}
.pid,.lvl{font:12px ui-monospace,Menlo,monospace;color:var(--muted);margin-left:.5rem;font-weight:400}
.lvl{text-transform:uppercase;letter-spacing:.04em}
.self{margin-left:.4rem;color:var(--muted);text-decoration:none;opacity:0}h2:hover .self,h3:hover .self,h4:hover .self,h5:hover .self,h6:hover .self{opacity:1}
.crumbs{font-size:12px;color:var(--muted)}.crumbs a{color:var(--muted)}
p{margin:.35rem 0 .5rem;color:var(--soft)}
a.ref{color:var(--accent)}
table.kpi{border-collapse:collapse;margin:.5rem 0 .8rem;font-size:13px;width:100%}
table.kpi caption{text-align:left;font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);padding-bottom:.2rem}
table.kpi th,table.kpi td{border:1px solid var(--rule);padding:.25rem .5rem;text-align:left;vertical-align:top}
table.kpi td:first-child{font-family:ui-monospace,Menlo,monospace;white-space:nowrap;width:7rem}
.naive{margin:.4rem 0 .6rem;padding:.45rem .7rem;background:var(--chip);border-radius:6px;font-size:12.5px}
.naive .nh{font-weight:600;text-transform:uppercase;letter-spacing:.04em;color:var(--muted);font-size:11px}
.naive .row{margin:.15rem 0}.naive .k{display:inline-block;min-width:8.5rem;color:var(--muted)}
.naive code{font-size:12px;background:var(--paper);border:1px solid var(--rule);border-radius:4px;padding:0 .3rem}
.raci{color:var(--muted);font-size:11px}
#results{display:none}#results.on{display:block}#results a{display:block;padding:.35rem 0;border-bottom:1px solid var(--rule);color:var(--ink);text-decoration:none}
#results a:hover{color:var(--accent)}#results small{display:block;color:var(--muted)}
body.searching #doc{display:none}
footer{margin-top:4rem;padding-top:1rem;border-top:1px solid var(--rule);font-size:12px;color:var(--muted)}
@media (max-width:820px){.wrap{grid-template-columns:1fr}nav{display:none}main{padding:1rem}}
</style>
</head>
<body>
<header><h1>APQC PCF ${html(input.version)}</h1><input id="q" type="search" placeholder="Search ${totals.elements} elements by id, name or definition" autocomplete="off"></header>
<div class="wrap">
<nav>${categories.map(nav).join("")}</nav>
<main>
<div id="results"></div>
<div id="doc">
<p>APQC's Process Classification Framework, version ${html(input.version)} (published ${html(input.published)}), cross-industry: ${totals.elements} elements in five levels, ${totals.defined} definitions and ${totals.kpis} suggested KPIs, verbatim from APQC's Definitions and Key Measures articles. Under each element, <b>In Naive</b> lists what Naive's shipped element graph attaches to it. Generated by <code>packages/naive/src/engine/pcf-page.ts</code>; do not edit by hand.</p>
${categories.map(section).join("")}
<footer>${html(input.attribution)}</footer>
</div>
</main>
</div>
<script>
const INDEX=${JSON.stringify(index).replace(/</g, "\\u003c")};
const q=document.getElementById("q"),res=document.getElementById("results");
const esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
function run(){const t=q.value.trim().toLowerCase();if(!t){document.body.classList.remove("searching");res.classList.remove("on");return}
const words=t.split(/\\s+/);const hits=[];for(const [id,name,def] of INDEX){const hay=(id+" "+name+" "+def).toLowerCase();if(words.every(w=>hay.includes(w))){const inName=words.every(w=>(id+" "+name).toLowerCase().includes(w));hits.push([inName?0:1,id,name,def])}}
hits.sort((a,b)=>a[0]-b[0]);
res.innerHTML="<p>"+hits.length+" of "+INDEX.length+" elements</p>"+hits.slice(0,300).map(([,id,name,def])=>'<a href="#e-'+id.split(".").join("-")+'"><b class="hid">'+esc(id)+"</b> "+esc(name)+"<small>"+esc(def.slice(0,180))+(def.length>180?"…":"")+"</small></a>").join("");
document.body.classList.add("searching");res.classList.add("on")}
q.addEventListener("input",run);
res.addEventListener("click",e=>{if(e.target.closest("a")){q.value="";run()}});
document.addEventListener("keydown",e=>{if(e.key==="/"&&document.activeElement!==q){e.preventDefault();q.focus()}if(e.key==="Escape"){q.value="";run()}});
function openTo(){const id=location.hash.slice(3);if(!id)return;const parts=id.split("-");for(let i=1;i<=parts.length;i++){const p=i===1?parts[0]+"-0":parts.slice(0,i).join("-");const a=document.querySelector('nav a[href="#e-'+p+'"]');const d=a&&a.closest("details");if(d)d.open=true}}
window.addEventListener("hashchange",openTo);openTo();
</script>
</body>
</html>
`;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Reads pcf.json, pcf-definitions.json and the shipped graph's input, and renders the page. */
export const buildPcfPage = Effect.fn("buildPcfPage")(function* (root: string): Effect.fn.Return<string, NaiveError, "naive/VentureFs"> {
  const pcf = yield* readJson(join(root, PCF_FILE));
  const defs = yield* readJson(join(root, DEFINITIONS_FILE));
  if (!isObject(pcf) || !Array.isArray(pcf.elements) || !isObject(defs) || !Array.isArray(defs.definitions)) {
    return yield* new CannotRun({ message: `${PCF_FILE} or ${DEFINITIONS_FILE} is not the shape its schema gives it` });
  }
  return pcfPage({
    version: String(pcf.version), published: String(pcf.published), attribution: String(pcf.attribution),
    elements: pcf.elements as PcfElement[], definitions: defs.definitions as PcfDefinition[],
    attached: attachedFrom(yield* shippedInput()),
  });
});

const main = Effect.fn("pcfPageMain")(function* (args: readonly string[]): Effect.fn.Return<void, NaiveError, "naive/VentureFs"> {
  const fs = yield* VentureFs;
  const root = fileURLToPath(new URL("../../../../", import.meta.url));
  const at = args.indexOf("--out");
  const target = at >= 0 && args[at + 1] ? args[at + 1] : join(root, PAGE);
  const page = yield* buildPcfPage(root);
  if (args.includes("--check")) {
    const current = (yield* fs.exists(target)) ? yield* fs.readText(target) : "";
    if (current !== page) return yield* new CannotRun({ message: `${PAGE} is stale: run node packages/naive/src/engine/pcf-page.ts` });
    yield* out(`${PAGE} is current`);
    return;
  }
  yield* fs.writeText(target, page);
  yield* out(`wrote ${target}: ${page.length} bytes`);
});

if (import.meta.url === `file://${process.argv[1]}`) {
  void runMain(main(process.argv.slice(2))).then(() => undefined);
}
