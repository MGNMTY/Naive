#!/usr/bin/env node
// Prerequisites (EE-217): what must exist before a program may run, and the lock that holds when it does not. A
// program says what it needs in `requires` (engine/program/program.ts, B15 section 9), read from
// packages/naive/src/functions/programs-facts.json by its key, `<function>/<process>`. Three kinds, and nothing else:
//
//   records    a route whose record is live in the venture. A draft the gate holds is not live: a person accepts it.
//              A route may end in `#<status>`, such as strategy/pre-registration#judged: then at least one record there
//              has that status, and none stands one step before it. With a `+` after the status, one record that reached
//              it is enough, whatever else is still a draft (strategy/pre-registration#registered+). Only a pre-registration's statuses are read so far.
//   meetings   a program a meeting walked, closed with its goal reached, or one that ran to its own end: a program
//              puts its questions to a person itself, and its exit checks hold before its run is done, so a founder who
//              answered them holds no second meeting about the same thing. A run somebody only wrote down
//              (`naive due record`) is not one. The meeting record is EE-200. A meeting
//              written before the programs names an old workflow key, and is read under the program it became.
//   decisions  a decision a person has decided.
//
// It fails closed. An entry this cannot resolve, for any reason, counts as missing, so a program whose ground is
// unknown does not run. Naive ships no order between processes: a process starts as soon as the records its activities
// read are there (EE-604). The pre-registration that comes before the rest of the strategy (EE-220) holds the moment a
// strategy document goes live, not the process that drafts it (EE-700, live-after.ts). A venture loosens or tightens an entry under `prerequisites` in naive.config.json, which the schema holds to
// `set_by` a person, so only a person ever opens a lock. What the maker start turns off, scaffold/defaults.json
// `prerequisites_off`, is empty.
//
// Who the lock holds: `naive due` and `naive loop` mark a blocked program blocked and never start it, `naive agent
// run --workflow` refuses it, and the router refuses a write to a route only blocked programs write, for an agent and
// for a person alike (packages/naive/src/router/gate-hooks.ts). The routes a program writes are its tasks' and those it
// carries from the workflow it replaced (`writes`). A person may pass an explicit override, which the provenance line
// keeps; an agent never may. A program has no step-level ground: an activity a caller names stands on its program's.
//
//   node packages/naive/src/engine/prerequisites.ts <venture dir> [--json]     every program, in hierarchical order
//   naive blocked [--json]
//
// judge, overrideProblem and requireProblems are pure. Reading the venture is an Effect through VentureFs (EE-125).

import { readProgramFacts } from "./program/read-facts.ts";
import { readType } from "./program/records.ts";
import { citedUrls } from "./program/sources.ts";
import { Effect } from "effect";
import { readFileSync } from "node:fs";
import { basename, join, relative, sep } from "node:path";
import { readJson, VentureFs } from "../core/effect/fs.ts";
import type { VentureFsShape } from "../core/effect/fs.ts";
import { CannotRun } from "../core/effect/errors.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { runMain, runSync } from "../core/effect/run.ts";
import { ventureFile } from "../core/venture-paths.ts";
import { PHASES, resolve } from "../records/routes/routes.ts";
import { loadPhase } from "../phases/phases.ts";
import { decisionFile } from "./decisions.ts";
import { draftFile } from "./gate-drafts.ts";
import { programFacts } from "./agents/function-spec.ts";
import { programKeyOf } from "./program/facts.ts";
import { readConfig } from "./naive-config.ts";
import { functionsOf } from "./research-programs.ts";
import { liveWaitOf, PRE_REGISTRATION } from "./live-after.ts";
import type { LiveWait } from "./live-after.ts";
import { NEXT as PRE_REGISTRATION_NEXT } from "./pre-registration.ts";
import { notJudged, toolLocksOf, workerRefusal } from "./tool-lock.ts";
import type { ToolLock } from "./tool-lock.ts";

/** The three kinds of ground a workflow may stand on. */
export type RequireKind = "record" | "meeting" | "decision";
/** `requires` on a workflow or one of its steps. */
export type RequireList = { records?: readonly string[]; meetings?: readonly string[]; decisions?: readonly string[] };
/** One entry, as the workflow named it. */
export type Requirement = { readonly kind: RequireKind; readonly ref: string };
/** Why an entry does not hold: missing (it is not there yet) or unresolved (nothing here can say, so it fails closed). */
export type MissingState = "missing" | "unresolved";
/** One entry that blocks, with the sentence a person reads. */
export type Missing = { readonly kind: RequireKind; readonly ref: string; readonly why: string; readonly state: MissingState };
/** The verdict on one workflow or step: met, or the entries that block it, in the order they were named. */
export type Prerequisites = { readonly met: boolean; readonly missing: readonly Missing[] };

/** What a meeting record says, of the little this reads (meeting.schema.json, EE-200). */
export type MeetingFact = { readonly id?: string; readonly workflow?: string | null; readonly status?: string; readonly outcome?: { readonly reached?: string } | null };
/** What a decision record says, of the little this reads. */
export type DecisionFact = { readonly id: string; readonly status: string };
/**
 * What the venture says about the entries asked about, gathered once and judged purely.
 * `live` holds the record refs whose record is live, `known` the ones the route table serves, `workflows` the
 * `<function>/<workflow>` ids the function modules have, and `unresolved` the kinds nothing here can answer for,
 * each with why, so every entry of that kind fails closed.
 */
export type Facts = {
  readonly live: ReadonlySet<string>;
  /** The draft that waits for a person, by record ref, for a record that is not live but was written. */
  readonly held?: ReadonlyMap<string, string>;
  readonly known: ReadonlySet<string>;
  readonly workflows: ReadonlySet<string>;
  readonly meetings: readonly MeetingFact[];
  /** The programs the durable engine ran to their end here, so every exit check held and every question was answered. */
  readonly ran: ReadonlySet<string>;
  readonly decisions: readonly DecisionFact[];
  readonly unresolved: ReadonlyMap<RequireKind, string>;
};

/** A person's explicit override of the lock on one write. */
export type Override = { readonly by?: string; readonly why?: string };
/** The override as the provenance line keeps it. */
export type OverrideRecord = { rule: string; by: string; why: string; missing: string[] };

const MET: Prerequisites = { met: true, missing: [] };
/** A record entry's route and the status it waits for, or no status when the record only has to be live. `past` says one record at that status or after it is enough. Pure. */
export const recordRef = (ref: string): { route: string; status: string | null; past: boolean } => {
  const at = ref.indexOf("#");
  return at < 0 ? { route: ref, status: null, past: false } : { route: ref.slice(0, at), status: ref.slice(at + 1).replace(/\+$/, ""), past: ref.endsWith("+") };
};
/** The statuses each record type's writes move through, for the types an entry may ask a status of. */
const STATUS_NEXT: Readonly<Record<string, Readonly<Record<string, readonly string[]>>>> = { "pre-registration": PRE_REGISTRATION_NEXT };
/**
 * Whether one record reached a status or went past it, for an entry that ends in `+`, such as
 * strategy/pre-registration#registered+. A status a record can take without ever reaching this one, as a withdrawn draft
 * does, is not past it, and another record that is still behind changes nothing. Pure.
 */
export const reachedAt = (next: Readonly<Record<string, readonly string[]>>, status: string, held: readonly (string | null)[]): boolean => {
  const past = new Set([status]);
  for (const s of past) for (const n of next[s] ?? []) past.add(n);
  for (const [s, to] of Object.entries(next)) if (!past.has(s)) for (const n of to) if (n !== status) past.delete(n);
  return held.some((s) => s !== null && past.has(s));
};
/** Whether the records at a route are settled at a status: one has it, and none can still move straight to it. Pure. */
export const settledAt = (next: Readonly<Record<string, readonly string[]>>, status: string, held: readonly (string | null)[]): boolean =>
  held.includes(status) && !held.some((s) => s === null || (s !== status && (next[s] ?? []).includes(status)));
const list = (v: readonly string[] | undefined): readonly string[] => v ?? [];

/** The entries of a `requires`, in kind order: records, then meetings, then decisions. */
export const requirementsIn = (r: RequireList | undefined): Requirement[] => !r ? [] : [
  ...list(r.records).map((ref): Requirement => ({ kind: "record", ref })),
  ...list(r.meetings).map((ref): Requirement => ({ kind: "meeting", ref })),
  ...list(r.decisions).map((ref): Requirement => ({ kind: "decision", ref })),
];

/** The same entry named twice, by the workflow and by a step, is one entry. */
export const dedupe = (reqs: readonly Requirement[]): Requirement[] => {
  const seen = new Set<string>();
  return reqs.filter((r) => { const k = `${r.kind} ${r.ref}`; if (seen.has(k)) return false; seen.add(k); return true; });
};

/**
 * The verdict on a set of entries, from facts the caller gathered. Pure. `off` holds the entries a person loosened
 * (`<kind> <ref>` or the bare ref), which do not block. Every other entry must be provably met, or it blocks: this is
 * the fail-closed rule, and it is the whole point of the lock.
 */
export function judge(reqs: readonly Requirement[], facts: Facts, off: ReadonlySet<string> = new Set()): Prerequisites {
  const missing: Missing[] = [];
  for (const { kind, ref } of dedupe(reqs)) {
    if (off.has(ref) || off.has(`${kind} ${ref}`)) continue;
    const unresolved = facts.unresolved.get(kind);
    const block = (why: string, state: MissingState = "missing") => missing.push({ kind, ref, why, state });
    if (kind === "record") {
      if (!facts.known.has(ref)) block(`${ref} is no record route in this install, so nothing can say whether it exists`, "unresolved");
      else if (!facts.live.has(ref) && facts.held?.has(ref)) block(`${ref} is written and waits for a person: read ${facts.held.get(ref)}, then accept it or say no`);
      else if (!facts.live.has(ref) && recordRef(ref).past) block(`no ${recordRef(ref).route.split("/").at(-1)} is ${recordRef(ref).status} yet, and a draft does not count: naive prereg show lists what there is, and naive prereg register <id> --by <you> registers one`);
      else if (!facts.live.has(ref) && recordRef(ref).status) block(`every record at ${recordRef(ref).route} that was started must be ${recordRef(ref).status}, and at least one: finish the open one`);
      else if (!facts.live.has(ref)) block(`no record is live at ${ref}: write it, and a person accepts it if the gate holds the draft`);
      continue;
    }
    if (kind === "meeting") {
      if (unresolved) block(unresolved, "unresolved");
      else if (!facts.workflows.has(ref)) block(`${ref} is no program, so no meeting can walk it`, "unresolved");
      else {
        const held = facts.meetings.filter((m) => m.workflow === ref);
        const closed = held.filter((m) => m.status === "closed");
        if (facts.ran.has(ref) || closed.some((m) => m.outcome?.reached === "yes")) continue;
        block(closed.length ? `the meeting that walked ${ref} closed without reaching its goal (${closed.map((m) => m.outcome?.reached ?? "no outcome").join(", ")}): hold it again and close it with its goal reached`
          : held.length ? `the meeting that walked ${ref} is ${held.map((m) => m.status ?? "unknown").join(", ")}, not closed: work its agenda and close it with its goal reached`
          : `${ref} has not been worked through: run it with naive process ${ref.split("/")[1]} and answer its questions, or hold a meeting on it and close it with its goal reached`);
      }
      continue;
    }
    if (unresolved) { block(unresolved, "unresolved"); continue; }
    const d = facts.decisions.find((x) => x.id === ref);
    if (d?.status === "decided") continue;
    block(d ? `decision ${ref} is ${d.status}: only a person decides it` : `the venture has no decision ${ref}: raise it, and a person decides it`);
  }
  return missing.length ? { met: false, missing } : MET;
}

/** Why this override does not count, or null. Only a person overrides, and they say who they are and why. Pure. */
export function overrideProblem({ actor, acting = false, override }: { actor: string; acting?: boolean; override?: Override | null }): string | null {
  if (!override) return "no override was named";
  if (actor !== "person" || acting) return `an agent never overrides a prerequisite: ${acting ? "this call is made while an agent is acting" : "this call is an agent's"}`;
  if (!override.by?.trim()) return "an override names the person making it (--by <person>)";
  if (!override.why?.trim()) return "an override says why, for the provenance line (--why <text>)";
  return null;
}

// ---------------------------------------------------------------------------------------------------------------
// The shipped chain, read from the programs. The repository is the same for every venture, so it is memoized.

/**
 * One program, or one workflow file as check-functions.ts reads it, of what this reads: its ground, the routes it
 * writes (`writes`, a program's), and a workflow file's steps with their own ground and writes.
 */
export type Flow = { id: string; function: string; title?: string; requires?: RequireList; writes?: readonly string[]; activities?: readonly string[]; steps?: readonly { id?: string; requires?: RequireList; writes?: readonly string[] }[] };
let flows: Map<string, Flow> | undefined;

/** Every program, by `<function>/<process>`, from programs-facts.json. Read once per process. */
export function allFlows(): Map<string, Flow> {
  flows ??= new Map(programFacts().programs.map((p) => [p.key, { id: p.process, function: p.function, title: p.title, requires: p.requires, writes: p.writes, activities: p.activities.map((a) => a.id) }]));
  return flows;
}

/** Every route a program or a workflow file writes. Pure. */
const flowWrites = (w: Flow): readonly string[] => [...(w.writes ?? []), ...(w.steps ?? []).flatMap((s) => s.writes ?? [])];

/** A `<kind> <ref>` or a bare ref, with an old workflow key read as the program it became. Pure. */
const asProgram = (entry: string): string => {
  const at = entry.indexOf(" ");
  return at < 0 ? programKeyOf(programFacts(), entry) : `${entry.slice(0, at)} ${programKeyOf(programFacts(), entry.slice(at + 1))}`;
};
/** A `requires` with each meeting read as the program it became. Pure. */
const meetingsAsPrograms = <R extends RequireList>(r: R | undefined): R | undefined => r?.meetings ? { ...r, meetings: r.meetings.map(asProgram) } : r;

/** A collection route and its item route are one place: `strategy/goals/[id]` is a write to `strategy/goals`. */
export const routeKey = (route: string): string => route.replace(/\/(\[[^\]]+\]|\*)$/, "");

/**
 * The programs that write a route, by `<function>/<process>`. The route may be concrete (product/kettle) or a table
 * route (product/[id]); both are matched at the collection, so one place has one set of writers. Pure.
 */
export function writersOf(route: string, table?: string): string[] {
  const keys = new Set([routeKey(recordRef(route).route), ...(table ? [routeKey(table)] : [])]);
  const out: string[] = [];
  for (const [id, w] of allFlows()) if (flowWrites(w).some((x) => keys.has(routeKey(x)))) out.push(id);
  return out;
}

/**
 * The routes every function may write, whatever its ground: decisions and handoffs. A blocked workflow still raises
 * the decision and opens the handoff that unblock it, so the lock never shuts the door it is opened through.
 */
export const ALWAYS_OPEN = ["decisions", "decisions/*", "operations/handoff"];
const alwaysOpen = (route: string, table?: string): boolean =>
  [route, table ?? route].some((x) => ALWAYS_OPEN.some((o) => routeKey(x) === routeKey(o) || x.startsWith(`${routeKey(o)}/`)));

// ---------------------------------------------------------------------------------------------------------------
// The venture: its own loosening and tightening, the facts, and the verdicts.

/** `prerequisites` in naive.config.json. The schema requires `set_by`, so a venture loosens nothing without a person. */
export type PrerequisiteConfig = { set_by?: { person?: string; at?: string }; workflows?: Record<string, RequireList & { off?: readonly string[] }> };

/**
 * The venture's `prerequisites`, or undefined. A block with no person in `set_by` is ignored: only a person loosens a
 * lock. A naive.config.json that cannot be read loosens nothing either, as a venture.json that cannot be read does
 * (isMakerStart below): the shipped chain stands, and the gate still refuses or holds the write, naming the config.
 */
export const prerequisiteConfig = (dir: string): Effect.Effect<PrerequisiteConfig | undefined> => Effect.orElseSucceed(Effect.try(() => {
  const p = (readConfig(dir) as { prerequisites?: PrerequisiteConfig }).prerequisites;
  return p?.set_by?.person?.trim() ? p : undefined;
}), () => undefined);

/** The entries the maker start turns off, per `<function>/<workflow>`, as `<kind> <ref>` (scaffold/defaults.json). */
export type StartOff = Readonly<Record<string, readonly string[]>>;
/** The functions the maker start lists, and the entries it turns off (EE-270). Framework data, read once. */
export type MakerStart = { readonly departments: readonly string[]; readonly off: StartOff };
let maker: MakerStart | undefined;
/** The maker start as scaffold/defaults.json defines it. */
export function makerStart(): MakerStart {
  if (maker) return maker;
  const d = JSON.parse(readFileSync(new URL("./scaffold/defaults.json", import.meta.url), "utf8")) as { departments?: string[]; prerequisites_off?: Record<string, string[]> };
  maker = { departments: d.departments ?? [], off: d.prerequisites_off ?? {} };
  return maker;
}

/**
 * Whether a venture is the maker start: its venture.json names no type. A venture whose venture.json cannot be read
 * is not, so nothing is loosened for it: the lock fails closed.
 */
export const isMakerStart = (dir: string): Effect.Effect<boolean> => Effect.orElseSucceed(Effect.try(() => {
  const v = JSON.parse(readFileSync(ventureFile(dir, "venture.json"), "utf8")) as { type?: unknown };
  return v.type === undefined || v.type === null || v.type === "";
}), () => false);

/**
 * What is wrong with the maker start's `prerequisites_off`. Pure, over the programs: a program that is not one of a
 * function the maker start lists (so no later function is ever loosened), a program no module has, and an entry that
 * is not one of the program's own shipped entries, which would look like it opened a lock and open nothing.
 */
export function startOffProblems(start: MakerStart, workflows: ReadonlyMap<string, Flow>): { workflow: string; error: string }[] {
  const out: { workflow: string; error: string }[] = [];
  for (const [id, entries] of Object.entries(start.off)) {
    if (!start.departments.includes(id.split("/")[0])) { out.push({ workflow: id, error: `the maker start turns off prerequisites of ${id}, whose function it does not list (${start.departments.join(", ")}); only the maker start's own functions are loosened` }); continue; }
    const w = workflows.get(id);
    if (!w) { out.push({ workflow: id, error: `the maker start turns off prerequisites of ${id}, which no function module has` }); continue; }
    const has = new Set(requirementsIn(w.requires).map((r) => `${r.kind} ${r.ref}`));
    for (const e of entries) if (!has.has(e)) out.push({ workflow: id, error: `the maker start turns off ${e}, which is not one of ${id}'s requires (${[...has].join(", ") || "it has none"})` });
  }
  return out;
}

/**
 * What one program requires: the shipped chain plus what the venture added. `workflow` may be an old workflow key,
 * read as the program it became. A step a caller names stands on its program's ground: under a program key it must be
 * one of the program's activities, and under an old key it is a step of the old workflow, which the programs do not
 * name, so it is taken as it is. `off` holds what the
 * venture's person turned off and, in the maker start, what the framework turns off, each read under program keys.
 */
export const requirementsOf = Effect.fn("requirementsOf")(function* (dir: string, workflow: string, step?: string): Effect.fn.Return<{ reqs: Requirement[]; off: Set<string> }, NaiveError> {
  const key = asProgram(workflow);
  const w = allFlows().get(key);
  if (step !== undefined && key === workflow && !(w?.activities ?? []).includes(step)) return yield* new CannotRun({ message: `${workflow} has no activity ${step}` });
  const cfg = yield* prerequisiteConfig(dir);
  // The venture's own entries, under the program key or an old workflow key that became it.
  const own = Object.entries(cfg?.workflows ?? {}).filter(([id]) => asProgram(id) === key).map(([, e]) => e);
  const start = (yield* isMakerStart(dir)) ? Object.entries(makerStart().off).filter(([id]) => asProgram(id) === key).flatMap(([, e]) => e) : [];
  return {
    reqs: dedupe([...requirementsIn(w?.requires), ...own.flatMap((e) => requirementsIn(meetingsAsPrograms(e)))]),
    off: new Set([...own.flatMap((e) => e.off ?? []), ...start].map(asProgram)),
  };
});

/** Whether a record is live at a route: a file the route names is there. A held draft lives in _drafts/, so it is not. */
const liveAt = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, ref: string): Effect.fn.Return<boolean> {
  const { r, params } = resolve(ref);
  if (!r || r.kind !== "record") return false;
  const patterns = r.collection === "item" && params.id !== undefined ? r.files.map((f) => f.replace(/\*\*\/\*|\*/, String(params.id))) : r.files;
  // ventureFile maps the logical path to where this venture's layout keeps it; a `*` is one name along the way.
  for (const p of patterns) if (yield* anyFile(fs, dir, relative(dir, ventureFile(dir, p)).split(sep))) return true;
  return false;
});

/** The draft that waits at a route, as the gate names it (engine/gate-drafts.ts), or null. A second variant or a sidecar is never the first. */
const heldAt = (ref: string, drafts: readonly string[]): string | null => {
  const { r, params } = resolve(ref);
  if (!r || r.kind !== "record") return null;
  const names = r.files.map((f) => new RegExp(`^${basename(draftFile(r.collection === "item" && params.id !== undefined ? f.replace(/\*\*\/\*|\*/, String(params.id)) : f)).split("*").map((x) => x.replace(/[.+^${}()|[\]\\]/g, "\\$&")).join("(?:(?!__).)*")}$`));
  const found = drafts.find((d) => names.some((n) => n.test(d)));
  return found === undefined ? null : `_drafts/${found}`;
};

/** The status of every record in a route's folders. A record that cannot be read is null, so it settles nothing. */
const statusesAt = Effect.fnUntraced(function* (fs: VentureFsShape, dir: string, files: readonly string[]) {
  const out: (string | null)[] = [];
  for (const folder of new Set(files.map((f) => f.slice(0, f.lastIndexOf("/"))))) {
    const at = ventureFile(dir, folder);
    for (const name of (yield* Effect.orElseSucceed(fs.list(at), () => [])).filter((n) => n.endsWith(".json"))) {
      const rec = (yield* Effect.orElseSucceed(readJson(join(at, name)), () => null)) as { status?: string } | null;
      out.push(rec?.status ?? null);
    }
  }
  return out;
});

/** Whether any file under `at` matches the rest of a pattern's segments, where `*` stands for one name. */
const anyFile = Effect.fnUntraced(function* (fs: VentureFsShape, at: string, segs: readonly string[]): Effect.fn.Return<boolean> {
  const [head, ...rest] = segs;
  if (head === undefined) return false;
  const names = head.includes("*")
    ? (yield* Effect.orElseSucceed(fs.list(at), () => [])).filter((n) => new RegExp(`^${head.split("*").map((x) => x.replace(/[.+^${}()|[\]\\]/g, "\\$&")).join("[^/]*")}$`).test(n))
    : [head];
  for (const n of names) {
    const next = join(at, n);
    if (!rest.length) { if (yield* fs.exists(next)) return true; continue; }
    if (yield* anyFile(fs, next, rest)) return true;
  }
  return false;
});

/** The route the meeting record lives at (EE-200), when this install has it. */
export const MEETING_ROUTE = "operations/meeting/[id]";
/** The run log (`RUNS` in engine/due.ts, which imports this file), and the little this reads of one line. */
const RUN_LOG = ".naive/workflow-runs.jsonl";
type RanFact = { readonly workflow?: string; readonly outcome?: string; readonly program?: { readonly version: string } };
/** Stands for a file that could not be read. A record's own content is never this, so the two never mix up. */
const UNREADABLE: unique symbol = Symbol("unreadable");

/** The facts the venture can offer about the entries asked about. Anything it cannot answer is recorded as unresolved, so it fails closed. */
export const gatherFacts = Effect.fn("gatherFacts")(function* (dir: string, reqs: readonly Requirement[]): Effect.fn.Return<Facts, NaiveError, "kernel/Files"> {
  const fs = yield* VentureFs;
  const live = new Set<string>(), known = new Set<string>(), held = new Map<string, string>();
  const drafts = reqs.some((r) => r.kind === "record") ? yield* Effect.orElseSucceed(fs.list(ventureFile(dir, "_drafts")), () => []) : [];
  const unresolved = new Map<RequireKind, string>();
  for (const ref of new Set(reqs.filter((r) => r.kind === "record").map((r) => r.ref))) {
    const { route, status, past } = recordRef(ref);
    const r = resolve(route).r;
    if (!r || r.kind !== "record") continue;
    if (status === null) {
      known.add(ref);
      if (yield* liveAt(fs, dir, route)) live.add(ref);
      else { const draft = heldAt(ref, drafts); if (draft !== null) held.set(ref, draft); }
      continue;
    }
    const next = STATUS_NEXT[r.record];
    if (next?.[status] === undefined) continue;
    known.add(ref);
    if ((past ? reachedAt : settledAt)(next, status, yield* statusesAt(fs, dir, r.files))) live.add(ref);
    else if (past) { const draft = heldAt(route, drafts); if (draft !== null) held.set(ref, draft); }
  }
  const meetings: MeetingFact[] = [];
  if (reqs.some((r) => r.kind === "meeting")) {
    const route = resolve(MEETING_ROUTE.replace("[id]", "x")).r;
    const folder = route?.kind === "record" ? route.files.find((f) => f.includes("*"))?.split("/").slice(0, -1).join("/") : undefined;
    if (!folder) unresolved.set("meeting", `this install has no ${MEETING_ROUTE} route, so no meeting can be read: a meeting is a record since EE-200`);
    else {
      const at = ventureFile(dir, folder);
      for (const f of (yield* Effect.orElseSucceed(fs.list(at), () => [])).filter((x) => x.endsWith(".json"))) {
        const m = yield* Effect.orElseSucceed(readJson(join(at, f)), () => UNREADABLE);
        if (m === UNREADABLE) { unresolved.set("meeting", `${folder}/${f} cannot be read, so what has been met cannot be told`); break; }
        // A meeting written before the programs names an old workflow key: it walked the program it became.
        const fact = m as MeetingFact;
        meetings.push(typeof fact.workflow === "string" ? { ...fact, workflow: asProgram(fact.workflow) } : fact);
      }
    }
  }
  const ran = new Set<string>();
  if (reqs.some((r) => r.kind === "meeting") && (yield* fs.exists(ventureFile(dir, RUN_LOG)))) {
    for (const line of (yield* fs.readText(ventureFile(dir, RUN_LOG))).split("\n").filter((l) => l.trim())) {
      // A line that cannot be read opens nothing. Only the durable engine's runner sets `program` (engine/due.ts).
      const run = yield* Effect.orElseSucceed(Effect.try((): RanFact => JSON.parse(line)), (): RanFact => ({}));
      if (run.outcome === "done" && run.program !== undefined && run.workflow !== undefined) ran.add(asProgram(run.workflow));
    }
  }
  const decisions: DecisionFact[] = [];
  for (const id of new Set(reqs.filter((r) => r.kind === "decision").map((r) => r.ref))) {
    // The venture's decision files are read as every other command reads them, by id (engine/decisions.ts).
    const found = yield* Effect.orElseSucceed(Effect.try(() => decisionFile(dir, id) ?? null), () => UNREADABLE);
    if (found === UNREADABLE) { unresolved.set("decision", "the venture's decisions cannot be read, so what has been decided cannot be told"); break; }
    if (typeof found !== "string") continue;
    const d = yield* Effect.orElseSucceed(readJson(ventureFile(dir, found)), () => UNREADABLE);
    if (d === UNREADABLE) { unresolved.set("decision", `${found} cannot be read, so what has been decided cannot be told`); break; }
    const rec = d as { id?: string; status?: string };
    decisions.push({ id: rec.id ?? id, status: rec.status ?? "open" });
  }
  return { live, held, known, workflows: new Set(allFlows().keys()), meetings, ran, decisions, unresolved };
});

/** Whether a program may run in this venture. Fails closed on anything it cannot resolve. */
export const prerequisitesOfEffect = Effect.fnUntraced(function* (dir: string, workflow: string, step?: string): Effect.fn.Return<Prerequisites, NaiveError, "kernel/Files"> {
  const { reqs, off } = yield* requirementsOf(dir, workflow, step);
  if (!reqs.length) return MET;
  return judge(reqs, yield* gatherFacts(dir, reqs), off);
});

/**
 * Whether a workflow, or one of its steps, may run in this venture: { met, missing }. This is the one answer every
 * caller asks for, the router and another runner alike. It is pure over the files: no model, and nothing is written.
 */
export const prerequisitesOf = (dir: string, workflow: string, step?: string): Prerequisites => runSync(prerequisitesOfEffect(dir, workflow, step));

/** Every program of the functions the venture lists, with its verdict. The facts are gathered once for all of them. */
export const blockedForEffect = Effect.fn("blockedForEffect")(function* (dir: string): Effect.fn.Return<Map<string, Prerequisites>, NaiveError, "kernel/Files"> {
  const mine = [...allFlows().keys()].filter((id) => functionsOf(dir).includes(id.split("/")[0]));
  const each = new Map<string, { reqs: Requirement[]; off: Set<string> }>();
  for (const id of mine) each.set(id, yield* requirementsOf(dir, id));
  const facts = yield* gatherFacts(dir, [...each.values()].flatMap((x) => x.reqs));
  return new Map(mine.map((id) => {
    const { reqs, off } = each.get(id) ?? { reqs: [], off: new Set<string>() };
    return [id, reqs.length ? judge(reqs, facts, off) : MET];
  }));
});

/**
 * Whether a worker may be started on a program: it fails with why not when a prerequisite is missing (EE-217) or when a
 * tool the program's role requires is out of reach (EE-487). What starts a worker by hand or by a runner asks it.
 */
export const mayStartWorkerEffect = Effect.fn("mayStartWorkerEffect")(function* (dir: string, workflow: string): Effect.fn.Return<void, NaiveError, "kernel/Files"> {
  const p = yield* prerequisitesOfEffect(dir, workflow);
  if (!p.met) return yield* new CannotRun({ message: `${workflow} is blocked, so it was not run: ${p.missing.map((m) => m.why).join("; ")}. Run naive blocked to see what unblocks it first.` });
  const held = workerRefusal(workflow, (yield* toolLocksOf(dir, [workflow])).get(workflow));
  if (held) return yield* new CannotRun({ message: `${held}.` });
});
/** The same question for code that is not Effect yet. */
export const mayStartWorker = (dir: string, workflow: string): void => runSync(mayStartWorkerEffect(dir, workflow));

/** The lock on one write: the blocked workflows that are the only writers of this route, and what they are missing. */
export type BlockedWrite = { readonly rule: "prerequisites"; readonly source: "function workflows"; readonly workflows: readonly string[]; readonly missing: readonly Missing[]; readonly why: string };

/** The venture's programs that write a route, or none for a route no lock holds. */
const heldWriters = (dir: string, route: string, table?: string): string[] => {
  if (alwaysOpen(route, table)) return [];
  const mine = functionsOf(dir);
  return writersOf(route, table).filter((id) => mine.includes(id.split("/")[0]));
};

/**
 * Whether a write to a route is locked: null when some workflow that writes it may run, or when no workflow writes it
 * at all, and the lock when every workflow that writes it is blocked. Decisions and handoffs are never locked.
 */
export const blockedWriteEffect = Effect.fn("blockedWriteEffect")(function* (dir: string, { route, table }: { route: string; table?: string }): Effect.fn.Return<BlockedWrite | null, NaiveError, "kernel/Files"> {
  const writers = heldWriters(dir, route, table);
  if (!writers.length) return null;
  const verdicts = new Map<string, Prerequisites>();
  for (const id of writers) {
    const v = yield* prerequisitesOfEffect(dir, id);
    if (v.met) return null;
    verdicts.set(id, v);
  }
  const seen = new Set<string>();
  const missing = [...verdicts.values()].flatMap((v) => v.missing).filter((m) => { const k = `${m.kind} ${m.ref}`; if (seen.has(k)) return false; seen.add(k); return true; });
  return {
    rule: "prerequisites", source: "function workflows", workflows: writers, missing,
    why: `${route} is written by ${writers.join(", ")}, and ${writers.length === 1 ? "it is" : "every one is"} blocked: ${missing.map((m) => m.why).join("; ")}`,
  };
});

/** Whether a write to a route is locked (blockedWriteEffect), as a plain value. */
export const blockedWrite = (dir: string, args: { route: string; table?: string }): BlockedWrite | null => runSync(blockedWriteEffect(dir, args));

/** The tool lock on one write by a worker: the programs that write this route, and why none may run (EE-487). */
export type ToolLockedWrite = { readonly rule: "tool-lock"; readonly source: "role tools"; readonly workflows: readonly string[]; readonly why: string };

/**
 * Whether a worker's write to a route is held by the tool lock: null when some program that writes it has its ground and
 * its tools, or when the prerequisites lock already holds every one. Decisions and handoffs are never locked, so the
 * request to connect a tool always gets through. A person's write is never asked.
 */
export const toolLockedWriteEffect = Effect.fn("toolLockedWriteEffect")(function* (dir: string, { route, table }: { route: string; table?: string }): Effect.fn.Return<ToolLockedWrite | null, NaiveError, "kernel/Files"> {
  const locks = yield* toolLocksOf(dir, heldWriters(dir, route, table));
  if (![...locks.values()].some((l) => l.state === "locked")) return null;
  // A program the prerequisites lock holds may not run either, so it does not open the route.
  const held: string[] = [], whys: string[] = [];
  for (const [id, lock] of locks) {
    if (!(yield* prerequisitesOfEffect(dir, id)).met) continue;
    const why = workerRefusal(id, lock);
    if (why === null) return null;
    held.push(id);
    whys.push(why);
  }
  return held.length ? { rule: "tool-lock", source: "role tools", workflows: held, why: `${route} is written by ${held.join(", ")}: ${whys.join("; ")}` } : null;
});

// ---------------------------------------------------------------------------------------------------------------
// naive blocked: the venture's workflows in hierarchical order, phase, then function, then workflow.

/** One row of `naive blocked`. */
export type BlockedRow = {
  readonly phase: string | null;
  readonly function: string;
  readonly workflow: string;
  readonly title: string;
  readonly met: boolean;
  readonly missing: readonly Missing[];
  /** What unblocks it first, or null. */
  readonly first: Missing | null;
  /** The places it waits on once it has started and that hold no record yet (EE-544). They lock nothing. */
  readonly lacks: readonly string[];
  /** Whether its role reaches the tools it requires (EE-487), a lock of its own that binds workers only. */
  readonly tools?: ToolLock;
};

/** The venture's workflows in hierarchical order: the phase that first lists one as active, then its function, then the module's order. */
export const blockedList = Effect.fn("blockedList")(function* (dir: string): Effect.fn.Return<BlockedRow[], NaiveError, "kernel/Files"> {
  const verdicts = yield* blockedForEffect(dir);
  const tools = yield* toolLocksOf(dir, [...verdicts.keys()]);
  const phase = new Map<string, string>();
  for (const p of PHASES) for (const w of (yield* loadPhase(p.id)).workflows) if (!phase.has(asProgram(w))) phase.set(asProgram(w), p.id);
  const order: string[] = PHASES.map((p) => p.id);
  const fns = functionsOf(dir);
  // What a process waits on once it has started is no lock, so it holds back no start. It is listed, because nothing
  // comes of the process until somebody gives it (EE-544, RL-8).
  const needs = new Map((yield* readProgramFacts()).programs.map((p) => [p.key, p.needs ?? []] as const)), lacks = new Map<string, readonly string[]>();
  for (const at of new Set([...verdicts.keys()].flatMap((k) => needs.get(k) ?? []))) {
    if ((yield* readType(dir, at)).length) continue;
    for (const k of verdicts.keys()) if (needs.get(k)?.includes(at)) lacks.set(k, [...lacks.get(k) ?? [], at]);
  }
  const rows = [...verdicts].map(([workflow, v]): BlockedRow => ({
    phase: phase.get(workflow) ?? null, function: workflow.split("/")[0], workflow, title: allFlows().get(workflow)?.title ?? workflow,
    met: v.met, missing: v.missing, first: v.missing[0] ?? null, lacks: (lacks.get(workflow) ?? []).filter((at) => !v.missing.some((m) => m.ref === at)), tools: tools.get(workflow) ?? notJudged(workflow),
  }));
  return rows.sort((a, b) => (a.phase === null ? order.length : order.indexOf(a.phase)) - (b.phase === null ? order.length : order.indexOf(b.phase))
    || fns.indexOf(a.function) - fns.indexOf(b.function) || a.workflow.localeCompare(b.workflow));
});

// ---------------------------------------------------------------------------------------------------------------
// The check the function modules are held to (packages/naive/src/checks/check-functions.ts calls this).

export { PRE_REGISTRATION };

/**
 * What is wrong with the `requires` of a set of workflows. Pure, over the modules alone: every record entry is a
 * record route, every meeting entry is a workflow some module has, no shipped workflow names a decision (a venture's
 * decision ids are its own, so only its naive.config.json may name one), no workflow waits for a
 * pre-registration as a whole, because only going live does (EE-700, EE-714), and no cycle: a workflow never waits, through the records
 * written and the meetings held, on a workflow that waits on it. A step that stands on a record its own workflow writes
 * waits on nobody for it, so it is no edge, however many other workflows write that record too; a workflow-level entry
 * is not exempt, because the lock holds the whole run before any step of it could write. A workflow that requires a
 * record cannot be what puts the first one there, so nobody waits on it for that record while another writer can.
 */
export function requireProblems(workflows: ReadonlyMap<string, Flow>, { recordRoute, hasWorkflow }: { recordRoute: (ref: string) => boolean; hasWorkflow: (id: string) => boolean }): { workflow: string; error: string }[] {
  const out: { workflow: string; error: string }[] = [];
  const edges = new Map<string, Set<string>>();
  /** Whether a workflow only adds to records of a type, because its lock holds until one of them is there. */
  const adds = (w: Flow | undefined, ref: string): boolean => list(w?.requires?.records).some((x) => routeKey(x) === routeKey(ref));
  const writers = (ref: string): string[] => [...workflows].filter(([, w]) => flowWrites(w).some((x) => routeKey(x) === routeKey(ref))).map(([id]) => id);
  /** The writers a record's first copy can come from: those that do not require it, or all of them when each one does. */
  const firsts = (ref: string): string[] => { const all = writers(ref), first = all.filter((id) => !adds(workflows.get(id), ref)); return first.length ? first : all; };
  for (const [id, w] of workflows) {
    const where: [string, RequireList | undefined][] = [["requires", w.requires], ...(w.steps ?? []).map((s): [string, RequireList | undefined] => [`step ${s.id}`, s.requires])];
    const to = new Set<string>();
    for (const [at, req] of where) {
      for (const ref of list(req?.records)) {
        if (!recordRoute(ref)) out.push({ workflow: id, error: `${at} names record ${ref}, which is no record route` });
        // A step that stands on a record its own workflow writes waits on nobody for it, so it is no edge: two
        // workflows that each write the same record and each have a step standing on it (the strategy intake and
        // run-experiment, both pre-registrations) would otherwise read as a cycle and lock each other for good. A
        // workflow-level entry is not exempt: the lock holds the whole run, so no step of it can go first.
        else if (at === "requires" || !writers(ref).includes(id)) for (const from of firsts(ref)) { if (from !== id) to.add(from); }
      }
      for (const ref of list(req?.meetings)) {
        if (!hasWorkflow(ref)) out.push({ workflow: id, error: `${at} names meeting ${ref}, which is no function workflow` });
        else if (ref !== id) to.add(ref);
      }
      for (const ref of list(req?.decisions)) out.push({ workflow: id, error: `${at} names decision ${ref}; a shipped workflow cannot know a venture's decision ids, so only naive.config.json prerequisites names one` });
    }
    if (recordRoute(PRE_REGISTRATION) && list(w.requires?.records).some((ref) => routeKey(recordRef(ref).route) === PRE_REGISTRATION))
      out.push({ workflow: id, error: `requires names the record ${PRE_REGISTRATION}: a process starts without a test plan, and only making a strategy document live waits for one (EE-700, packages/naive/src/engine/live-after.ts)` });
    edges.set(id, to);
  }
  // A cycle would lock every workflow in it for good, since neither could ever go first.
  const state = new Map<string, number>();
  const walk = (id: string, path: string[]): void => {
    if (state.get(id) === 2) return;
    if (state.get(id) === 1) { out.push({ workflow: id, error: `requires is a cycle: ${[...path.slice(path.indexOf(id)), id].join(" waits on ")}` }); return; }
    state.set(id, 1);
    for (const next of edges.get(id) ?? []) walk(next, [...path, id]);
    state.set(id, 2);
  };
  for (const id of workflows.keys()) walk(id, []);
  return out;
}

/**
 * What is wrong with a venture's `prerequisites` (packages/naive/src/checks/check-config.ts): a workflow it does not
 * have, an entry that does not resolve, and an `off` that names no entry of that workflow, which would look like it
 * opened a lock and open nothing. Pure, over the modules and the names the venture gave.
 */
export function prerequisiteProblems(cfg: PrerequisiteConfig | undefined, mine: readonly string[]): string[] {
  if (!cfg) return [];
  const out: string[] = [];
  for (const [id, own] of Object.entries(cfg.workflows ?? {})) {
    if (!mine.includes(id)) { out.push(`prerequisites: workflows names ${id}, which is not a program of a function this venture lists`); continue; }
    for (const ref of list(own.records)) if (resolve(ref).r?.kind !== "record") out.push(`prerequisites: ${id} records ${ref}, which is no record route`);
    for (const ref of list(own.meetings)) if (!allFlows().has(asProgram(ref))) out.push(`prerequisites: ${id} meetings ${ref}, which is no program`);
    const has = new Set(requirementsIn(allFlows().get(asProgram(id))?.requires).concat(requirementsIn(meetingsAsPrograms(own))).flatMap((r) => [r.ref, `${r.kind} ${r.ref}`]));
    // A person took the test plan off a process of Strategy: that still holds for what the process writes (live-after.ts).
    if (asProgram(id).startsWith("strategy/")) for (const e of [PRE_REGISTRATION, `record ${PRE_REGISTRATION}`]) has.add(e);
    for (const ref of list(own.off)) if (!has.has(asProgram(ref))) out.push(`prerequisites: ${id} turns off ${ref}, which is not one of its entries (${[...has].filter((x) => !x.includes(" ")).join(", ") || "it has none"})`);
  }
  return out;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const dir = args.find((a) => !a.startsWith("--"));
  const program: Effect.Effect<void, NaiveError, "kernel/Files"> = Effect.gen(function* () {
    if (!dir) return yield* new CannotRun({ message: "usage: node packages/naive/src/engine/prerequisites.ts <venture dir> [--json]" });
    const rows = yield* blockedList(dir);
    if (args.includes("--json")) { console.log(JSON.stringify({ blocked: rows.filter((r) => !r.met || r.lacks.length > 0).length, workflows: rows }, null, 2)); return; }
    if (!rows.length) { console.log("The venture lists no functions in venture.json departments, so none is listed here. A process you start by hand still says what it waits on."); return; }
    const stuck = (r: BlockedRow): boolean => !r.met || r.lacks.length > 0;
    const why = (r: BlockedRow): string => [...(r.first ? [`${r.first.ref}: ${r.first.why}`] : []), ...(r.lacks.length ? [`nobody has written ${r.lacks.join(", ")} yet, and naive process ${r.workflow.split("/")[1]} asks for ${r.lacks.length === 1 ? "it" : "them"}`] : [])].join(". ") || "nothing is missing";
    for (const r of rows) console.log(`${(stuck(r) ? "blocked" : "met").padEnd(8)} ${(r.phase ?? "-").padEnd(11)} ${r.workflow.padEnd(44)} ${why(r)}`);
    const blocked = rows.filter(stuck).length;
    // The tool lock (EE-487), a lock of its own beside the prerequisites: what holds a worker, and what is not judged.
    const judged = rows.filter((r) => r.tools?.state !== "not-judged");
    for (const { workflow, tools } of judged) if (tools?.state === "locked" || tools?.state === "degraded") console.log(`${tools.state.padEnd(8)} ${"tools".padEnd(11)} ${workflow.padEnd(44)} ${tools.why}`);
    console.log(`\n${blocked} of ${rows.length} workflow${rows.length === 1 ? "" : "s"} blocked. A person opens a lock under prerequisites in naive.config.json, or passes --override --by <person> --why <text> on one write.`);
    console.log(`${judged.filter((r) => r.tools?.state === "locked").length} locked for workers by a tool the role requires. ${rows.length - judged.length} not judged, because the element's mechanism names no role yet.`);
  });
  await runMain(program);
}

/**
 * Why a record handed over by an agent is not taken, or null (WS-3, EE-547): it goes where a process puts what Naive's own web
 * search found, and it cites a page nobody here looked for. A harness that searched by itself hands over such links. A name
 * with no link passes, and so does an address the record holds already. It is said in one line that names what to ask instead.
 */
export const foreignLinksEffect = Effect.fn("foreignLinksEffect")(function* (dir: string, { table = "", file, input }: { readonly table?: string | undefined; readonly file: string; readonly input: unknown }): Effect.fn.Return<string | null, NaiveError, "kernel/Files"> {
  const place = table.replace(/\/\[id\]$/, ""), facts = yield* readProgramFacts();
  const filledBy = facts.programs.find((p) => p.searches?.includes(place)), cited = filledBy ? citedUrls(input) : [];
  if (!filledBy || !cited.length) return null;
  const fs = yield* VentureFs, at = ventureFile(dir, file);
  const held = (yield* fs.exists(at)) ? citedUrls(yield* readJson(at)) : [];
  return cited.every((u) => held.includes(u)) ? null : `Naive only uses its own search. Ask it to search instead. mentura_process with process ${filledBy.process} does.`;
});

/** A wait that is not over: what is waited for, what is missing, and the sentence a person reads. */
export type NotLiveYet = { readonly wait: LiveWait; readonly missing: readonly Missing[]; readonly why: string };

/**
 * Whether a record of this type may go live in this business now: null when it may. It waits only where Strategy is
 * switched on, and not where a person of the business took the wait off a process that writes it, under `prerequisites`
 * in naive.config.json (EE-217). It fails closed, as the prerequisites do.
 */
export const notLiveYet = Effect.fn("notLiveYet")(function* (dir: string, { record, body, route, table }: { readonly record: string; readonly body: unknown; readonly route: string; readonly table?: string | undefined }): Effect.fn.Return<NotLiveYet | null, NaiveError, "kernel/Files"> {
  const wait = liveWaitOf(record);
  if (!wait || !functionsOf(dir).includes("strategy")) return null;
  if (wait.open_at !== undefined && [undefined, null, wait.open_at].includes((body as { status?: string | null } | null)?.status)) return null;
  const writers = writersOf(route, table);
  // A settings file may still name an old workflow key, read as the program it became.
  const own = Object.entries((yield* prerequisiteConfig(dir))?.workflows ?? {}).filter(([id]) => writers.includes(programKeyOf(programFacts(), id)));
  const off = new Set(own.flatMap(([, e]) => e.off ?? []));
  const needs: readonly Requirement[] = [{ kind: "record", ref: wait.after }];
  const { met, missing } = judge(needs, yield* gatherFacts(dir, needs), off);
  if (met) return null;
  return { wait, missing, why: `${route} may be drafted at any time, but it goes live only once there is a test plan, and the test plan is missing: ${missing.map((m) => m.why).join("; ")} (${wait.decision})` };
});
