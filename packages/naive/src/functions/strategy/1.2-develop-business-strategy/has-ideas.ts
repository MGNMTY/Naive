import { Effect } from "effect";
import { VentureFs } from "../../../core/effect/fs.ts";
import { ventureFile } from "../../../core/venture-paths.ts";
import type { StepContext } from "../../../engine/program/code.ts";
import { readRecord } from "../../../engine/workflow-facts.ts";
import type { IdeaGraph } from "../../../records/types/records.d.ts";

/** The venture's idea graph, from either place the route serves it, or null when it has none. */
export const ideaGraphOf = Effect.fnUntraced(function* (dir: string) {
  const fs = yield* VentureFs;
  for (const path of ["ideas/graph.json", "purpose/ideas/graph.json"]) {
    if (yield* fs.exists(ventureFile(dir, path))) return yield* readRecord<IdeaGraph>(dir, path);
  }
  return null;
});

/**
 * The venture has an idea graph with ideas in it. Whether an idea has been routed is worked out by
 * `purpose/ideas/routes` and is held in no record, so the test only settles the step for a venture whose graph is
 * missing or empty; a venture with ideas is left to the agent, which reads the routes.
 */
export const hasIdeas = Effect.fn("hasIdeas")(function* (ctx: StepContext) {
  const graph = yield* ideaGraphOf(ctx.dir);
  const nodes = graph?.nodes ?? [];
  if (nodes.length) return { holds: true, why: `the idea graph holds ${nodes.length} ideas, and which of them are routed is read with naive purpose/ideas/routes` };
  return { holds: false, why: graph ? "the idea graph holds no ideas" : "the venture has no idea graph" };
});
