#!/usr/bin/env node
// Skipped work is never lost (EE-213).
// Work gets passed over all the time and the record of it
// lived nowhere, so this is the ledger of what was left behind, walked in the order APQC's framework gives:
// the function's category, then its process groups, then the activity, then the program and the activity's place in it.
//
// Two kinds of item, both read from the run log (<venture>/.naive/workflow-runs.jsonl) and the programs
// (packages/naive/src/functions/programs-facts.json, B15 section 9):
//
//   program   a person skipped a whole occurrence (a run with outcome skipped), with how many times and when last.
//   activity  the latest finished run of the program that reported its activities left the activity out: a run
//             recorded with --steps names the activities it met, and one with a package of results counts every
//             result that is not skipped. Every activity is required: an activity holds no `consider`, and its
//             `when` tests are code the run itself reads.
//
// A run that reports nothing says nothing about its activities, never that every activity was met, so it puts nothing
// here. A run recorded under an old workflow key before the programs is read under its program for its skipped
// occurrences, but the steps it reported are the old workflow's, not the program's activities, so they put nothing
// here either. A package is not checked against the provenance log again here: run proof checks a workflow's steps,
// and a program has none (checking an activity's results is not built).
//
// Each item says what it blocks downstream when the element graph can tell (downstream in element-graph.ts): the
// elements its activity feeds and the record types each feed runs on. An activity no program reaches has no feeds.
//
//   node packages/naive/src/engine/skipped.ts <venture dir> [--function <id>] [--at <iso>] [--json]
//   node packages/naive/src/engine/skipped.ts <venture dir> handback <item> [--to <role>]
//   naive skipped [handback <item> [--to <role>]]
//
// handback hands one item to the owning function agent for a recommendation: it files one open decision through the
// ordinary decision door (propose in decisions.ts), with assigned_to naming the role asked and the options do-now,
// defer and drop. The agent recommends; a person decides. A rerun leaves a decision already filed as it is.
//
// skipped() and withBlocks() are pure. Reading and writing files is an Effect through VentureFs (EE-125).

import { Effect } from "effect";
import { CannotRun, Refused } from "../core/effect/errors.ts";
import type { NaiveError } from "../core/effect/errors.ts";
import { runMain } from "../core/effect/run.ts";
import { agentRoles } from "./agents/brief.ts";
import { functionAgent } from "./agents/function-spec.ts";
import { readCatalog } from "./activity-proposals.ts";
import { decisionFile, propose } from "./decisions.ts";
import type { DoorResult } from "./decisions.ts";
import { programsOf, readRuns } from "./due.ts";
import type { WorkflowRun } from "./due.ts";
import { buildGraph, downstream, shippedInput } from "./element-graph.ts";
import type { ElementGraph } from "./element-graph.ts";
import { programFacts } from "./agents/function-spec.ts";
import type { ProgramFact } from "./program/facts.ts";
import { nowIso } from "../platform/clock.ts";

/** The part of a program the ledger reads. */
export type SkippedProgram = Pick<ProgramFact, "key" | "function" | "title" | "activities" | "subject">;
/** What an item blocks: one element its activity feeds, and the record types the feed runs on. */
export interface Blocked { readonly element: string, readonly name: string, readonly records: readonly string[] }

export interface SkippedItem {
  /**
   * `<function>/<process>` for an occurrence, `<function>/<process>#<activity>` for an activity, with `@<subject>`
   * after the program when its runs name what they were about, so one experiment's work left behind is not another's.
   */
  readonly id: string,
  readonly kind: "program" | "activity",
  readonly function: string,
  /** The program's key, `<function>/<process>`. */
  readonly workflow: string,
  /** What the runs behind this item were about (the run line's `for`), or null. */
  readonly subject: string | null,
  /** The activity's id, for an activity. */
  readonly step: string | null,
  /** The program's title, or the activity's. */
  readonly title: string,
  /** An activity is required; an occurrence a person skipped is not. */
  readonly required: boolean,
  /** One sentence a person can read. */
  readonly why: string,
  /** The activity, for an activity item. */
  readonly activity: string | null,
  /** The activity's APQC process group, or null when the item sits at its function. */
  readonly process_group: string | null,
  /** The element the item is attached to: its activity, else the function's APQC category. */
  readonly element: string,
  /** How many times it was skipped or left out. */
  readonly count: number,
  /** When it was last skipped or left out. */
  readonly last: string,
  /** What it blocks downstream, when the element graph can tell. */
  readonly blocks: readonly Blocked[],
}

/** What the pure function needs from Naive's data: each function's APQC category, and each catalog activity's process group. */
export interface Hierarchy {
  readonly category: Readonly<Record<string, string>>,
  readonly group: Readonly<Record<string, string>>,
}

const day = (at: string): string => at.slice(0, 10);
/** The process group an activity sits under: an APQC hierarchy id's first two segments, else the catalog's. */
export const groupOf = (activity: string | null, h: Hierarchy): string | null =>
  activity === null ? null : /^\d/.test(activity) ? activity.split(".").slice(0, 2).join(".") : h.group[activity] ?? null;

/** Hierarchy ids in numeric order (1.2 before 1.10), then other ids by name. */
const byElement = (a: string, b: string): number => {
  const na = /^\d/.test(a), nb = /^\d/.test(b);
  if (na !== nb) return na ? -1 : 1;
  if (!na) return a < b ? -1 : a > b ? 1 : 0;
  const pa = a.split(".").map(Number), pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) if ((pa[i] ?? -1) !== (pb[i] ?? -1)) return (pa[i] ?? -1) - (pb[i] ?? -1);
  return 0;
};
/** null first, then by element id: an item with no activity sits at its function, before its process groups. */
const byNullable = (a: string | null, b: string | null): number => (a === b ? 0 : a === null ? -1 : b === null ? 1 : byElement(a, b));

/** Whether a run reports its activities: the ids it met (--steps), or a package of results (EE-227). */
const reports = (r: WorkflowRun): boolean => r.outcome === "done" && (r.steps !== undefined || r.results !== undefined);
/** The latest run at or before `now` that finished and reported its activities, or null. */
const reporting = (mine: readonly WorkflowRun[]): WorkflowRun | null =>
  mine.filter(reports).reduce<WorkflowRun | null>((m, r) => (m === null || r.at > m.at ? r : m), null);

/** The activities a run counts as met: the ids it names, or every result that is not skipped. Pure. */
export const metActivities = (r: WorkflowRun): ReadonlySet<string> =>
  new Set(r.results ? r.results.filter((x) => x.status !== "skipped").map((x) => x.step) : r.steps ?? []);

/**
 * Every piece of work left behind at `now`, in hierarchical order. A run line may name an old workflow key: it counts
 * for the program it became (`renamed`) as a skipped occurrence, and never for activities. Pure: the same runs and
 * programs in any order give the same list.
 */
export function skipped(programs: readonly SkippedProgram[], runs: readonly WorkflowRun[], now: string, h: Hierarchy, renamed: Readonly<Record<string, string>> = {}): SkippedItem[] {
  const out: SkippedItem[] = [];
  const order = new Map<string, number>();
  for (const p of programs) {
    const key = p.key;
    const category = h.category[p.function] ?? "";
    // A run closed because its subject had ended left nothing to do, and nobody skipped it.
    const all = runs.filter((r) => (renamed[r.workflow] ?? r.workflow) === key && r.at <= now && !r.subject_ended);
    // Runs that say what they were about (`for`) are read per subject: one experiment's run neither hides what
    // another left behind nor stands for it. A run with no subject groups on its own.
    for (const subject of [...new Set(all.map((r) => r.for ?? null))]) {
      const mine = all.filter((r) => (r.for ?? null) === subject);
      const of = subject ? ` for ${subject}` : "";
      const at = subject ? `${key}@${subject}` : key;
      const common = { function: p.function, workflow: key, subject, blocks: [] as readonly Blocked[] };

      const skips = mine.filter((r) => r.outcome === "skipped");
      if (skips.length) {
        const last = skips.reduce((m, r) => (r.at > m ? r.at : m), skips[0].at);
        const since = mine.some((r) => r.outcome === "done" && r.at > last);
        out.push({
          ...common, id: at, kind: "program", step: null, title: p.title, required: false,
          why: `A person skipped this occurrence${of} on ${day(last)}${skips.length > 1 ? `, and ${skips.length} occurrences in all` : ""}. ${since ? "It has run since." : "Nothing has run it since."}`,
          activity: null, process_group: null, element: category, count: skips.length, last,
        });
        order.set(at, out.length);
      }

      // Only a line under the program's own key reports its activities; an old workflow's steps are not them.
      const own = mine.filter((r) => r.workflow === key);
      const run = reporting(own);
      if (!run) continue;
      const met = metActivities(run);
      for (const [i, a] of p.activities.entries()) {
        // In a program with a subject the intake owes the activities that create it, and a subject's run the others. One the
        // intake only begins (`part`) is the subject's run to finish.
        if (met.has(a.id) || (p.subject !== undefined && (a.intake === true) !== (subject === null))) continue;
        const id = `${at}#${a.id}`;
        const count = own.filter((r) => reports(r) && !metActivities(r).has(a.id)).length;
        out.push({
          ...common, id, kind: "activity", step: a.id, title: a.title, required: true,
          why: `The run${of} that finished on ${day(run.at)} did not meet this activity.`,
          activity: a.id, process_group: groupOf(a.id, h), element: a.id, count, last: run.at,
        });
        order.set(id, i + 1);
      }
    }
  }
  return out.sort((a, b) =>
    byElement(h.category[a.function] ?? "", h.category[b.function] ?? "")
    || byNullable(a.process_group, b.process_group)
    || byNullable(a.activity, b.activity)
    || (a.workflow < b.workflow ? -1 : a.workflow > b.workflow ? 1 : 0)
    || (order.get(a.id) ?? 0) - (order.get(b.id) ?? 0));
}

/** Each item with what its element feeds, from the element graph. Pure. */
export function withBlocks(items: readonly SkippedItem[], g: ElementGraph): SkippedItem[] {
  return items.map((i) => ({ ...i, blocks: downstream(g, i.element).map((n): Blocked => ({ element: n.element.id, name: n.element.name, records: [...new Set(n.evidence.flatMap((f) => (f.record ? [f.record] : [])))].sort() })) }));
}

/** Each function's APQC category and each catalog activity's process group, from the shipped data. */
export const hierarchyOf = Effect.fnUntraced(function* (functions: readonly string[]): Effect.fn.Return<Hierarchy, NaiveError, "kernel/Files"> {
  const category: Record<string, string> = {};
  for (const f of functions) category[f] = functionAgent(f).charter.apqc.split(" ")[0] ?? "";
  const group: Record<string, string> = {};
  for (const a of (yield* readCatalog()).activities) group[a.id] = a.process_group;
  return { category, group };
});

/** Everything left behind in a venture at `now`, with what each item blocks. */
export const skippedFor = Effect.fn("skippedFor")(function* (dir: string, now: string, only?: string): Effect.fn.Return<SkippedItem[], NaiveError, "kernel/Files"> {
  const programs = yield* programsOf(dir, only);
  const items = skipped(programs, yield* readRuns(dir), now, yield* hierarchyOf([...new Set(programs.map((p) => p.function))]), programFacts().renamed);
  return items.length ? withBlocks(items, buildGraph(yield* shippedInput())) : items;
});

export const HANDBACK_AGENT = "skipped-ledger";
/** The decision id that asks what to do with one item. */
export const handbackId = (item: Pick<SkippedItem, "id">): string => `skipped-${item.id.replace(/[/#@.]/g, "-")}`;

/**
 * Hands one item to a role for its recommendation, as one open decision. Refused for a role no agent brief exists
 * for. A decision already filed is left as it is, so a rerun asks nothing twice.
 */
export function handback(dir: string, item: SkippedItem, to?: string): DoorResult<{ decision: string; assigned_to: string; kept?: true }> {
  const role = to?.trim() || `${item.function}-agent`;
  if (!agentRoles().includes(role)) return { ok: false, error: `${role} is not a role to hand work to: one of ${agentRoles().join(", ")}` };
  const id = handbackId(item);
  const existing = decisionFile(dir, id);
  if (existing) return { ok: true, result: { decision: id, assigned_to: role, kept: true } };
  const blocks = item.blocks.length ? ` It blocks ${item.blocks.map((b) => `${b.element} ${b.name}`).join("; ")}.` : " The element graph knows of nothing downstream of it.";
  const r = propose(dir, {
    id,
    question: `What should happen to the skipped ${item.kind === "activity" ? `activity ${item.step} of ${item.workflow}` : `occurrence of ${item.workflow}`}${item.subject ? ` for ${item.subject}` : ""}?`,
    assigned_to: role,
    options: ["do-now", "defer", "drop"],
    note: `${item.title} ${item.why}${blocks} ${role} recommends one option and says why: do-now, defer with the date it will be done, or drop with the reason. A person decides.`,
  }, { agentId: HANDBACK_AGENT, via: "cli" });
  return r.ok ? { ok: true, result: { decision: id, assigned_to: role } } : { ok: false, error: r.error };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const flag = (name: string): string | undefined => { const i = args.indexOf(name); return i < 0 ? undefined : args[i + 1]; };
  const valued = ["--at", "--function", "--to"];
  const [dir, cmd, target] = args.filter((a, i) => !a.startsWith("--") && !valued.includes(args[i - 1]));
  const at = flag("--at") ?? nowIso();
  const json = args.includes("--json");
  const usage = "usage: node packages/naive/src/engine/skipped.ts <venture dir> [--function <id>] [--at <iso>] [--json]\n       node packages/naive/src/engine/skipped.ts <venture dir> handback <item> [--to <role>]";
  const program: Effect.Effect<void, NaiveError, "kernel/Files"> = Effect.gen(function* () {
    if (!dir || Number.isNaN(Date.parse(at)) || (cmd !== undefined && cmd !== "handback") || (cmd === "handback" && !target)) return yield* new CannotRun({ message: usage });
    const now = new Date(at).toISOString();
    const found = yield* skippedFor(dir, now, flag("--function"));
    if (cmd === "handback") {
      const item = found.find((i) => i.id === target);
      if (!item) return yield* new Refused({ rule: "known-item", message: `${target} is not on the skipped ledger`, hint: `one of: ${found.map((i) => i.id).join(", ") || "none"}` });
      const r = handback(dir, item, flag("--to"));
      if (!r.ok) return yield* new CannotRun({ message: r.error });
      console.log(json ? JSON.stringify(r.result) : r.result.kept
        ? `${r.result.decision} already asks ${r.result.assigned_to} about ${item.id}, so nothing was filed.`
        : `filed ${r.result.decision}: ${r.result.assigned_to} recommends do-now, defer or drop for ${item.id}, and a person decides.`);
      return;
    }
    if (json) { console.log(JSON.stringify({ at: now, skipped: found }, null, 2)); return; }
    if (!found.length) { console.log("Nothing has been skipped: no occurrence was skipped and no run reported an activity it left out."); return; }
    for (const i of found) {
      console.log(`${i.required ? "required" : "skipped "}  ${i.element.padEnd(9)} ${i.id}  ${i.title}`);
      console.log(`          ${i.why}`);
      // The ids only, because an element can feed a dozen others; --json carries each one's name and record types.
      if (i.blocks.length) console.log(`          blocks ${i.blocks.map((b) => b.element).join(", ")}`);
    }
    console.log(`\n${found.length} item${found.length === 1 ? "" : "s"} in hierarchical order. naive skipped handback <item> asks the owning function agent to recommend do-now, defer or drop; a person decides.`);
  });
  await runMain(program);
}
