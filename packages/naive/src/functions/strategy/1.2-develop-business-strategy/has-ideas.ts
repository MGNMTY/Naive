import { Effect } from "effect";
import { ideaGraphOf } from "../../../engine/idea-graph.ts";
import type { StepContext } from "../../../engine/program/code.ts";

/**
 * The venture has an idea graph with ideas in it, worked out from its idea map now (EE-639). Whether an idea has been
 * routed is worked out by `purpose/ideas/routes` and is held in no record, so the test only settles the step for a
 * venture whose map is missing or empty; a venture with ideas is left to the agent, which reads the routes.
 */
export const hasIdeas = Effect.fn("hasIdeas")(function* (ctx: StepContext) {
  const graph = yield* ideaGraphOf(ctx.dir);
  const nodes = graph?.nodes ?? [];
  if (nodes.length) return { holds: true, why: `the idea graph holds ${nodes.length} ideas, and which of them are routed is read with naive purpose/ideas/routes` };
  return { holds: false, why: graph ? "the idea graph holds no ideas" : "the venture has no idea graph" };
});
