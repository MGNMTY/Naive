// The idea graph (EE-060), worked out from the idea map when it is read and kept nowhere (EE-639). The map is loose; the
// graph is its first structured form, a Merkle DAG: an idea builds on the ideas that must be worked out before it, and
// its hash covers its text and the hashes of those ideas, so a change upstream changes every hash downstream, as in git.
// It holds no decisions.
//
//   ideasIn(map.mdx)              the ideas and their tags back out of the map
//   graphOf(map.mdx, about)       the graph: hashes, depth, signal, lanes and what to develop next
//   ideaGraphOf(dir)              the graph of the map a business keeps now, or null when it keeps none
//
// Which idea builds on which follows from Naive's convention of which records build on which (ORDER), so an edge always
// runs from an earlier record to a later one and no cycle can form. The map states no relation of its own; one it stated
// would be the term engine's to check (typed-link, packages/naive/src/terms/relations.ts).
//
//   node packages/naive/src/functions/strategy/1.2-develop-business-strategy/idea-graph-test.ts
import { createHash } from "node:crypto";
import { Effect } from "effect";
import { type IoError, type NotFound, ParseError } from "../../../core/effect/errors.ts";
import { readJson, VentureFs } from "../../../core/effect/fs.ts";
import { ventureFile } from "../../../core/venture-paths.ts";
import type { IdeaGraph, Venture } from "../../../records/types/records.d.ts";
import { basePriors } from "../../../engine/need-now.ts";

/** An idea as the map holds it: the founder's words, unchanged, and the tags beside them. */
export type MapIdea = { readonly id: string; readonly text: string; readonly section?: string; readonly pillar?: string | null; readonly departments?: readonly string[]; readonly records?: readonly string[]; readonly exists?: boolean };
type Node = IdeaGraph["nodes"][number];
type Edge = IdeaGraph["edges"][number];
type Phase = IdeaGraph["phase"];
/** What the graph needs to know about the business: its id, its phase, and where the map sits. */
export type About = { readonly venture: string; readonly phase: Phase; readonly source: string };

/** Where a business keeps its idea map: the place the route names first, then the older one. */
export const MAPS: readonly string[] = ["ideas/map.mdx", "purpose/ideas/map.mdx"];
/** The records in the order one builds on another. */
const ORDER: readonly string[] = ["telos", "validation-problem", "icp", "venture-core", "validation-solution", "product", "validation-pricing", "validation-go-to-market", "brand", "validation-team", "alignment"];
/** What a phase needs of the two records need-now.json does not name. */
const EXTRA_NEED: Readonly<Record<string, Readonly<Record<string, number | undefined>> | undefined>> = {
  "venture-core": { discovery: 0.8, validation: 0.9, beachhead: 0.9, scale: 0.9, platform: 0.9 },
  brand: { discovery: 0.2, validation: 0.4, beachhead: 0.7, scale: 0.8, platform: 0.8 },
};
const WEIGHTS = { need: 0.35, unblocks: 0.25, concrete: 0.25, emphasis: 0.15 };
type Parts = Record<keyof typeof WEIGHTS, number>;

const sha = (s: string): string => createHash("sha256").update(s).digest("hex").slice(0, 16);
const two = (n: number): number => Math.round(n * 100) / 100;
/** A function of an idea's id, worked out once for each: a layered graph has more paths than anyone could walk. */
const once = <A>(work: (_id: string) => A): ((_id: string) => A) => { const held = new Map<string, A>(); return (id) => { const had = held.get(id); if (had !== undefined) return had; const v = work(id); held.set(id, v); return v; }; };
const ENTITY: Readonly<Record<string, string>> = { "&#123;": "{", "&#125;": "}", "&lt;": "<", "&gt;": ">" };

/** The ideas and their tags back out of an idea map. Throws a SyntaxError on a tag that is not JSON. */
export const ideasIn = (mdx: string): MapIdea[] => [...mdx.matchAll(/<Idea ([^>]*)>\n([\s\S]*?)\n<\/Idea>/g)].map(([, props, text]) => ({
  ...Object.fromEntries([...props.matchAll(/(\w+)=(?:("(?:[^"\\]|\\.)*")|\{([^}]*)\})/g)].map(([, k, s, j]) => [k, JSON.parse(s ?? j)])),
  text: text.replace(/&#123;|&#125;|&lt;|&gt;/g, (c) => ENTITY[c]),
}) as MapIdea);

/** The dependencies by convention: b builds on a when a feeds an earlier record and they share a department. An edge that
 *  a longer path already says is left out. */
function edgesOf(ideas: readonly MapIdea[]): Edge[] {
  const rank = (i: MapIdea): number => Math.min(...(i.records ?? []).map((r) => ORDER.indexOf(r)).filter((x) => x >= 0), 99);
  const all = ideas.flatMap((a) => ideas.filter((b) => rank(a) < rank(b) && (a.departments ?? []).some((d) => (b.departments ?? []).includes(d))).map((b): Edge => ({ from: a.id, to: b.id, p: 0.8, by: "convention", relation: "builds-on" })));
  const out = new Map(ideas.map((i) => [i.id, all.filter((e) => e.from === i.id).map((e) => e.to)]));
  const below = once((x): ReadonlySet<string> => new Set((out.get(x) ?? []).flatMap((c) => [c, ...below(c)])));
  return all.filter((e) => !(out.get(e.from) ?? []).some((m) => m !== e.to && below(m).has(e.to)));
}

/** The graph an idea map gives. Pure, but for the table of what each phase needs. */
export function graphOf(mdx: string, { venture, phase, source }: About): IdeaGraph {
  const ideas = ideasIn(mdx);
  const edges = edgesOf(ideas);
  const byId = new Map(ideas.map((i) => [i.id, i]));
  const parents = once((x) => edges.filter((e) => e.to === x).map((e) => e.from));
  const children = once((x) => edges.filter((e) => e.from === x).map((e) => e.to));
  const depth = once((x): number => Math.max(-1, ...parents(x).map(depth)) + 1);
  const hash = once((x): string => sha(JSON.stringify({ text: byId.get(x)?.text, parents: parents(x).map(hash).sort() })));
  const below = once((x): ReadonlySet<string> => new Set(children(x).flatMap((c) => [c, ...below(c)])));

  // Signal (version 0.x, unevaluated): what this phase needs of the records an idea feeds, how much builds on it, how
  // concrete it is, and how much of the map shares its department.
  const priors = basePriors();
  const need = (r: string): number => (priors[r]?.base ?? EXTRA_NEED[r])?.[phase] ?? 0;
  const inDepartment = (d: string): number => ideas.filter((i) => i.departments?.includes(d)).length;
  const mostBelow = Math.max(1, ...ideas.map((i) => below(i.id).size));
  const mostShared = Math.max(1, ...ideas.flatMap((i) => (i.departments ?? []).map(inDepartment)));
  const nodes = ideas.map((i): Node => {
    const parts: Parts = {
      need: Math.max(0, ...(i.records ?? []).map(need)),
      unblocks: below(i.id).size / mostBelow,
      concrete: i.exists ? 1 : 0.5,
      emphasis: Math.max(0, ...(i.departments ?? []).map((d) => inDepartment(d) / mostShared)),
    };
    const signal = (Object.keys(WEIGHTS) as (keyof Parts)[]).reduce((s, k) => s + WEIGHTS[k] * parts[k], 0);
    return { id: i.id, hash: hash(i.id), text: i.text, ...(i.section ? { section: i.section } : {}), pillar: i.pillar ?? null, departments: [...(i.departments ?? [])], records: [...(i.records ?? [])], exists: !!i.exists,
      depth: depth(i.id), builds_on: parents(i.id), signal: two(signal), parts: Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, two(v)])), lane: "" };
  });
  const lanes = lanesOf(nodes, (x) => [...parents(x), ...children(x)]);
  const laneOf = new Map(lanes.flatMap((l) => l.ideas.map((x) => [x, l.id] as const)));
  const ranked = nodes.map((n) => ({ ...n, lane: laneOf.get(n.id) ?? "" })).sort((a, b) => b.signal - a.signal);
  return {
    version: "0.1.0", venture, phase, source: `${source}@${sha(mdx)}`,
    root: sha(ideas.filter((i) => !children(i.id).length).map((i) => hash(i.id)).sort().join("")), judged_by: "convention", weights: { ...WEIGHTS },
    nodes: ranked, edges, dropped: [], lanes, next: ranked.filter((n) => n.depth === 0).slice(0, 3).map((n) => n.id),
  };
}

/** The connected parts of the graph, strongest first. The ideas of one lane build on each other and move in order; a lane
 *  moves on its own beside the others. */
function lanesOf(nodes: readonly Node[], beside: (_id: string) => readonly string[]): NonNullable<IdeaGraph["lanes"]> {
  const at = new Map(nodes.map((n) => [n.id, n]));
  const seen = new Set<string>();
  const walk = (x: string): Node[] => {
    if (seen.has(x)) return [];
    seen.add(x);
    return [...[at.get(x)].filter((n) => n !== undefined), ...beside(x).flatMap(walk)];
  };
  const top = (l: readonly Node[]): number => Math.max(...l.map((n) => n.signal));
  const parts = nodes.map((n) => walk(n.id)).filter((l) => l.length)
    .map((l) => l.sort((a, b) => a.depth - b.depth || b.signal - a.signal || a.id.localeCompare(b.id))).sort((a, b) => top(b) - top(a) || b.length - a.length);
  return parts.map((l, k) => {
    const first = l.map((n) => n.departments?.[0]).filter((d) => d !== undefined);
    const count = (d: string): number => first.filter((x) => x === d).length;
    return { id: `lane-${k + 1}`, mode: l.length > 1 ? "sync" as const : "async" as const, ideas: l.map((n) => n.id), department: [...new Set(first)].sort((a, b) => count(b) - count(a))[0] ?? null, signal: top(l),
      why: l.length > 1 ? `${l.length} ideas that build on each other: they move in order` : "stands alone: it can move on its own, beside the other lanes" };
  });
}

/** The graph a map gives, or a failure that names the map a tag in it cannot be read from. */
export const graphFrom = (mdx: string, about: About): Effect.Effect<IdeaGraph, ParseError> => Effect.try({ try: () => graphOf(mdx, about), catch: (cause) => new ParseError({ path: about.source, cause }) });

/** The graph of the idea map a business keeps now, or null when it keeps none. */
export const ideaGraphOf = Effect.fn("ideaGraphOf")(function* (dir: string): Effect.fn.Return<IdeaGraph | null, IoError | NotFound | ParseError, "kernel/Files"> {
  const fs = yield* VentureFs;
  for (const source of MAPS) {
    if (!(yield* fs.exists(ventureFile(dir, source)))) continue;
    const about = yield* readJson(ventureFile(dir, "venture.json"));
    return yield* graphFrom(yield* fs.readText(ventureFile(dir, source)), { ...businessIn(about), source });
  }
  return null;
});

/** The id and the phase of a business, from its venture.json. A business with no phase is in the first. */
export const businessIn = (venture: unknown): { venture: string; phase: Phase } => {
  const v = (venture ?? {}) as Partial<Venture>;
  return { venture: v.id ?? "", phase: v.phase ?? "discovery" };
};
