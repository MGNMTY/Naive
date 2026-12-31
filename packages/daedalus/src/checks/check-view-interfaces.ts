// Checks the uses edges between master design views, declared in each view's interface.json, against their links.
// It reads the views' required faces and the README links between views that no `uses` edge declares yet. It is the view-interface check (EE-379, docs/master/daedalus/interfaces/README.md part 5), built as a
// walking skeleton (EE-407): rules 1, 3, 4 and 5 now; pins compared with member hashes (rule 2), the off-graph rule
// list (rule 6) and realization of every black-box entry (rule 7) are not built.
//
//   node packages/daedalus/src/checks/check-view-interfaces.ts [--json] [--fix] [--edges]
//
// What a view declares, in docs/master/<view>/interface.json (the one source of a view's required face):
//   { "view": "B6",
//     "uses": [ { "member": "B8:request.kind", "pin": "32cd1e25c7ee", "why": "..." }, { "member": "B9#R1", "why": "..." } ],
//     "off_graph": [ { "view": "B15", "rule": "the run budget", "why": "..." } ],
//     "requests": [ { "id": "R1", "raised_by": "B6", "asks": "...", "status": "approved", "answered_by": "cmsg_..." } ] }
// A member is `<view>:<kind>[.<part>...]`, a kind with a contract in that view's kinds/ folder, or `<view>#<id>`, a
// request filed in that view's interface.json. `pin` is optional until member hashes are built.
//
// The rules:
//   1. every `uses` names a view that exists and a member it publishes: a kind contract there, or a request filed there
//      whose status is requested or approved (rule 4: a rejected or withdrawn request cannot be used);
//   3. a request that left `requested` names `answered_by`, a person's message id;
//   5. a link in view X's README to view Y needs a `uses` from X to Y or a request X raised in Y. Links into a binding
//      view (the D group) are binding pointers and exempt. view-links.json, beside this file, lists per view the views
//      it linked to with no edge when the check was built; it may only shrink, and --fix only lowers it.
//
// --edges prints every declared edge, `{ from, to, member }`, for the graph that ranks what to build next.
//
// What it does not prove: that a use is needed, or that the member says what the user relies on. A person reads that
// when the view lands.

import { join } from "node:path";
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../effect-base/src/errors.ts";
import { readJson, Files, writeJson } from "../../../effect-base/src/fs.ts";
import { describe, handOver, runMain } from "../../../effect-base/src/run.ts";
import { startedAs } from "../../../effect-base/src/started.ts";
import { MASTER, readViews, root, viewId, type View } from "./check-design-docs-baseline.ts";
import { NOT_VIEWS } from "../manifest.ts";
import { readKeyedLists, writeKeyedLists } from "../baseline-shards.ts";
import { listAt } from "../where.ts";

/** The shrink-only list of undeclared links, one shard per view under this directory (baseline-shards.ts). */
export const LIST = listAt("packages/daedalus/src/checks/view-links");

const Use = Schema.Struct({ member: Schema.String, pin: Schema.optional(Schema.String), why: Schema.String });
const OffGraph = Schema.Struct({ view: Schema.String, rule: Schema.String, why: Schema.String });
export const REQUEST_STATUS = ["requested", "approved", "rejected", "withdrawn"] as const;
const Request = Schema.Struct({
  id: Schema.String,
  raised_by: Schema.String,
  asks: Schema.String,
  status: Schema.Literals(REQUEST_STATUS),
  answered_by: Schema.optional(Schema.String),
});
/** One view's interface.json. */
export const ViewInterface = Schema.Struct({
  view: Schema.String,
  uses: Schema.optional(Schema.Array(Use)),
  off_graph: Schema.optional(Schema.Array(OffGraph)),
  requests: Schema.optional(Schema.Array(Request)),
  purpose: Schema.optional(Schema.Unknown),
});
export type ViewInterface = typeof ViewInterface.Type;

/** A view as this check reads it: its README, the kinds it has contracts for, and its interface.json if any. */
export interface Face { readonly view: View; readonly kinds: ReadonlySet<string>; readonly iface: ViewInterface | null }
/** A declared edge of the architecture graph: view `from` uses `member` of view `to`. */
export interface Edge { readonly from: string; readonly to: string; readonly member: string }
/** view-links.json: per view id, the views its README links to with no edge, when the list was written. */
export interface Listed { readonly says?: string; readonly unlinked: Readonly<Record<string, readonly string[]>> }

const MEMBER = /^([A-D]\d+(?:\.\d+)?|daedalus\/[a-z][a-z0-9-]*)(?::([a-z][\w-]*)((?:\.[\w-]+)*)|#([\w-]+))$/;
const PERSON = /^cmsg_[0-9A-Za-z]+$/;
const PIN = /^[0-9a-f]{12}$/;

/** The view a member points into, or null when the member is not `<view>:<kind>...` or `<view>#<id>`. Pure. */
export function targetOf(member: string): string | null {
  return MEMBER.exec(member)?.[1] ?? null;
}

/** Every declared edge: each `uses`, and each request a view raised in another. Pure. */
export function edgesOf(faces: readonly Face[]): Edge[] {
  const out: Edge[] = [];
  for (const f of faces) {
    for (const u of f.iface?.uses ?? []) {
      const to = targetOf(u.member);
      if (to) out.push({ from: f.view.id, to, member: u.member });
    }
    for (const r of f.iface?.requests ?? []) if (r.raised_by !== f.view.id) out.push({ from: r.raised_by, to: f.view.id, member: `${f.view.id}#${r.id}` });
  }
  return out;
}

/** The findings of rules 1, 3 and 4, and a misnamed or malformed file. Each fails at once; none is listed. Pure. */
export function ruleFindings(faces: readonly Face[]): string[] {
  const byId = new Map(faces.map((f) => [f.view.id, f]));
  const out: string[] = [];
  for (const f of faces) {
    const file = `${MASTER}/${f.view.folder}/interface.json`;
    if (!f.iface) continue;
    if (f.iface.view !== f.view.id) out.push(`${file}: "view" is ${f.iface.view}, but the file is in ${f.view.id}'s folder`);
    for (const u of f.iface.uses ?? []) {
      const m = MEMBER.exec(u.member);
      if (!m) { out.push(`${file}: uses "${u.member}": a member is <view>:<kind>[.<part>] or <view>#<request id> (rule 1)`); continue; }
      const target = byId.get(m[1]!);
      if (!target) { out.push(`${file}: uses "${u.member}": no view ${m[1]} in ${MASTER} (rule 1)`); continue; }
      if (m[1] === f.view.id) out.push(`${file}: uses "${u.member}": a view does not use itself (rule 1)`);
      if (u.pin !== undefined && !PIN.test(u.pin)) out.push(`${file}: uses "${u.member}": a pin is the 12 hex characters of the member's hash`);
      if (m[2] !== undefined) {
        if (!target.kinds.has(m[2])) out.push(`${file}: uses "${u.member}": ${m[1]} publishes no kind ${m[2]} (no ${MASTER}/${target.view.folder}/kinds/${m[2]}.json); file a request there instead (rule 1)`);
        continue;
      }
      const r = (target.iface?.requests ?? []).find((x) => x.id === m[4]);
      if (!r) out.push(`${file}: uses "${u.member}": ${m[1]} holds no request ${m[4]} (rule 1)`);
      else if (r.status === "rejected" || r.status === "withdrawn") out.push(`${file}: uses "${u.member}": the request is ${r.status}, so nothing can use it; drop or redirect the use (rule 4)`);
    }
    for (const r of f.iface.requests ?? []) {
      if (!byId.has(r.raised_by)) out.push(`${file}: request ${r.id}: raised_by ${r.raised_by} is not a view`);
      if (r.status !== "requested" && !(r.answered_by && PERSON.test(r.answered_by))) out.push(`${file}: request ${r.id} is ${r.status} with no answered_by, a person's message id (rule 3)`);
    }
    for (const o of f.iface.off_graph ?? []) if (!byId.has(o.view)) out.push(`${file}: off_graph "${o.rule}": no view ${o.view}`);
  }
  return out;
}

const LINK = /\]\((?:\.\.\/)+(?:docs\/master\/)?([A-D]\d[\w-]*)\//g;
const DAEDALUS_LINK = /\]\((?:\.\.\/)+(?:docs\/master\/daedalus\/)?([a-z][a-z0-9-]*)\//g;

/** Per view, the other non-binding views its README links to. Pure. */
export function linksOf(faces: readonly Face[]): Map<string, Set<string>> {
  const daedalusIds = new Set(faces.filter((f) => f.view.id.startsWith("daedalus/")).map((f) => f.view.id));
  const out = new Map<string, Set<string>>();
  for (const f of faces) {
    const isDaedalus = f.view.id.startsWith("daedalus/");
    // Daedalus views without interface.json yet are still validated by rules 1, 3 and 4; once a Daedalus view
    // declares an interface.json, rule 5 also enforces that its links to other Daedalus views carry a uses edge.
    if (isDaedalus && !f.iface) continue;
    if (isDaedalus) {
      for (const m of f.view.text.matchAll(DAEDALUS_LINK)) {
        const to = `daedalus/${m[1]!}`;
        if (!daedalusIds.has(to) || to === f.view.id) continue;
        if (!out.has(f.view.id)) out.set(f.view.id, new Set());
        out.get(f.view.id)!.add(to);
      }
      continue;
    }
    for (const m of f.view.text.matchAll(LINK)) {
      const to = viewId(m[1]!);
      if (!to || to === f.view.id || to.startsWith("D")) continue;
      if (!out.has(f.view.id)) out.set(f.view.id, new Set());
      out.get(f.view.id)!.add(to);
    }
  }
  return out;
}

/** Per view, the linked views with no declared edge, sorted. Pure. */
export function unlinkedOf(faces: readonly Face[]): Record<string, string[]> {
  const edges = new Set(edgesOf(faces).map((e) => `${e.from} ${e.to}`));
  const out: Record<string, string[]> = {};
  for (const [from, tos] of [...linksOf(faces)].sort(([a], [b]) => a.localeCompare(b))) {
    const missing = [...tos].filter((to) => !edges.has(`${from} ${to}`)).sort();
    if (missing.length) out[from] = missing;
  }
  return out;
}

/** Rule 5 against the list: links with no edge it does not name, and listed links that now have one. Pure. */
export function compareLinks(unlinked: Readonly<Record<string, readonly string[]>>, listed: Listed): string[] {
  const out: string[] = [];
  for (const [from, tos] of Object.entries(unlinked)) for (const to of tos) {
    if (!(listed.unlinked[from] ?? []).includes(to)) out.push(`${from} -> ${to}: ${from}'s README links to ${to} with no uses edge or request in interface.json, and ${LIST} does not list it (rule 5)`);
  }
  for (const [from, tos] of Object.entries(listed.unlinked)) for (const to of tos) {
    if (!(unlinked[from] ?? []).includes(to)) out.push(`${from} -> ${to}: listed in ${LIST} but now declared or no longer linked; lower the list (it only shrinks, --fix does it)`);
  }
  return out;
}

/** The list with every pair that is no longer unlinked removed; never a pair added. Pure. */
export function lowerList(unlinked: Readonly<Record<string, readonly string[]>>, listed: Listed): Listed {
  const out: Record<string, string[]> = {};
  for (const from of Object.keys(listed.unlinked).sort()) {
    const kept = (listed.unlinked[from] ?? []).filter((to) => (unlinked[from] ?? []).includes(to));
    if (kept.length) out[from] = kept;
  }
  return { ...listed, unlinked: out };
}

const cannot = (what: string) => (e: Parameters<typeof describe>[0]) => new CannotRun({ message: `${what}: ${describe(e)}`, cause: e });

/** The Daedalus partition's views, docs/master/daedalus/<folder>/README.md, skipping record and model folders. */
export const readDaedalusViews = Effect.fn("readDaedalusViews")(function* () {
  const fs = yield* Files;
  const base = join(root, MASTER, "daedalus");
  if (!(yield* fs.exists(base))) return [] as View[];
  const entries = yield* fs.listEntries(base).pipe(Effect.mapError(cannot(`${MASTER}/daedalus`)));
  const out: View[] = [];
  for (const e of entries) {
    if (!e.isDirectory || NOT_VIEWS.has(e.name)) continue;
    const folder = `daedalus/${e.name}`;
    const file = `${MASTER}/${folder}/README.md`;
    const path = join(root, file);
    if (!(yield* fs.exists(path))) continue;
    const text = yield* fs.readText(path).pipe(Effect.mapError(cannot(file)));
    out.push({ id: folder, folder, file, text });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
});

/** Every view's face as the repository holds it now. */
export const readFaces = Effect.fn("readFaces")(function* () {
  const fs = yield* Files;
  const faces: Face[] = [];
  for (const view of [...(yield* readViews()), ...(yield* readDaedalusViews())]) {
    const dir = join(root, MASTER, view.folder);
    const kinds = new Set((yield* fs.list(join(dir, "kinds")).pipe(Effect.mapError(cannot(`${view.folder}/kinds`)))).filter((n) => n.endsWith(".json")).map((n) => n.slice(0, -5)));
    const path = join(dir, "interface.json");
    const file = `${MASTER}/${view.folder}/interface.json`;
    let iface: ViewInterface | null = null;
    if (yield* fs.exists(path)) {
      const raw = yield* readJson(path).pipe(Effect.mapError(cannot(file)));
      iface = yield* Schema.decodeUnknownEffect(ViewInterface)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `${file}: ${String(e)}`, cause: e })));
    }
    faces.push({ view, kinds, iface });
  }
  return faces;
});

/** The check: rule findings, rule 5 against the list, and the declared edges. */
export const checkViewInterfaces = Effect.fn("checkViewInterfaces")(function* () {
  const faces = yield* readFaces();
  const listed: Listed = { unlinked: yield* readKeyedLists(root, LIST, "unlinked", "view") };
  const unlinked = unlinkedOf(faces);
  return { views: faces.length, edges: edgesOf(faces), unlinked, listed, errors: [...ruleFindings(faces), ...compareLinks(unlinked, listed)] };
});

if (import.meta.url === startedAs()) {
  await runMain(Effect.gen(function* () {
    const r = yield* checkViewInterfaces();
    if (process.argv.includes("--fix")) {
      yield* writeKeyedLists(root, LIST, "unlinked", "view", lowerList(r.unlinked, r.listed).unlinked);
      console.log(`view interfaces: --fix lowered ${LIST} to what was found; it never adds a link`);
      return;
    }
    if (process.argv.includes("--edges")) { console.log(JSON.stringify(r.edges, null, 2)); return; }
    const pairs = Object.values(r.unlinked).reduce((n, tos) => n + tos.length, 0);
    if (handOver(r.errors, `${r.views} views, ${r.edges.length} declared edges, ${pairs} linked pairs with no edge listed in ${LIST}`)) return;
    if (process.argv.includes("--json")) console.log(JSON.stringify({ views: r.views, edges: r.edges.length, unlinked: pairs, errors: r.errors }, null, 2));
    else {
      console.log(`view interfaces: ${r.views} views, ${r.edges.length} declared edges, ${pairs} linked pairs with no edge; ${r.errors.length ? "findings below" : `all listed in ${LIST}`}`);
      for (const e of r.errors) console.log(`  ${e}`);
    }
    process.exitCode = r.errors.length ? 1 : 0;
  }));
}
