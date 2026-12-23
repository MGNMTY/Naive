// A program as the element graph reads it (B4): the process's tasks as steps attached to their activity, the record types
// they write, the inputs it reads and its first trigger. Pure.

import type { GraphWorkflow } from "../element-graph.ts";
import { resolve as resolveRoute } from "../../records/routes/routes.ts";
import { functionOf } from "./run.ts";
import type { Names } from "./facts.ts";
import type { Program, Task } from "./program.ts";

type Step = GraphWorkflow["steps"][number];

const engineOf = (t: Task): Step["engine"] =>
  t.kind === "generate" ? "generate" : t.kind === "judge" || t.kind === "label" ? "judge" : t.kind === "person" ? "person" : "code";

/** The route pattern of a record type: `<type>/[id]` for a collection, which a run writes one id under, else the type. */
export const patternOf = (type: string): string => {
  const files = (() => { try { return resolveRoute(type).r?.files ?? []; } catch { return []; } })();
  return files.some((f) => f.includes("/*")) ? `${type}/[id]` : type;
};

const writesOf = (t: Task): string[] =>
  t.kind === "generate" || t.kind === "label" || t.kind === "compute" || t.kind === "person" ? [patternOf(t.writes)] : [];

const triggerOf = (p: Program, placeOf: Names["placeOf"]): GraphWorkflow["trigger"] => {
  const t = p.triggers?.[0];
  if (!t || t.kind === "request") return { kind: "request" };
  if (t.kind === "schedule") return { kind: "schedule" };
  return { kind: "event", route: placeOf(t.type) };
};

/**
 * The graph's view of one program: `<function>/<process id>`, its tasks as steps, a hole as a step that writes nothing.
 * `placeOf` names a record-state trigger's record type by the place its records are read from, as the facts do.
 */
export const graphWorkflowOf = (p: Program, placeOf: Names["placeOf"]): GraphWorkflow => ({
  id: p.id,
  function: functionOf(p),
  title: p.title ?? p.id,
  trigger: triggerOf(p, placeOf),
  reads: [...new Set((p.inputs ?? []).map((i) => patternOf(i.type)))].toSorted(),
  // An activity with no task yet still attaches its element, through one step that writes nothing.
  steps: Object.entries(p.activities).flatMap(([activity, a]) => Object.keys(a.tasks).length === 0
    ? [{ id: `${activity}.N0`, do: "not written: the activity has no task yet", engine: "code" as const, activity }]
    : Object.entries(a.tasks).map(([id, t]): Step => ({
    id,
    do: t.kind === "hole" ? `not written: ${t.reason}` : t.title,
    engine: engineOf(t),
    activity,
    ...(writesOf(t).length ? { writes: writesOf(t) } : {}),
  }))),
});
