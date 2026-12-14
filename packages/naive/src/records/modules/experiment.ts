// The experiment record type (experiment.schema.json): one line of a recipe's experiment log.
import { Schema } from "effect";
import { nonEmpty, nonNeg, pat, positiveInt, sha, time, when } from "./lib.ts";

/** The projected route pattern a recipe makes (eval-plan.schema.json's pattern). */
const routePattern = pat("^[a-z0-9][a-z0-9-]*(/([a-z0-9][a-z0-9-]*|\\[id\\]))*$").annotate({
  identifier: "pattern",
  description: "The projected route pattern the recipe makes, as its file path without .recipe.ts: competitors/[id]/signals, market/rounds",
});

const Agent = Schema.Struct({
  kind: Schema.Literals(["person", "agent", "unverified"]).annotate({ description: "unverified: a door with no sign-in said a person acted; the id is a claimed name" }),
  id: Schema.optionalKey(Schema.String.annotate({ description: "A person's name or handle, or an agent's role id from the team plan" })),
  account: Schema.optionalKey(Schema.String.annotate({ description: "The account a door with sign-in checked for this person" })),
  model: Schema.optionalKey(Schema.String.annotate({ description: "An AI agent's model" })),
  session: Schema.optionalKey(Schema.String.annotate({ description: "A link or id for the session that acted" })),
  harness: Schema.optionalKey(Schema.String.annotate({ description: "The agent harness, such as Claude Code or Cursor, as it named itself" })),
  via: Schema.Literals(["cli", "mcp", "api", "router", "console"]).annotate({ description: "The interface the write came through" }),
}).annotate({ description: "Who acted, shaped as a provenance line's agent (provenance-entry.schema.json)" })
  .check(when({ has: ["account"] }, { eq: { kind: "person" } }, "An account is a person's"))
  .annotate({ identifier: "agent" });

const Span = Schema.Struct({
  trace_id: Schema.String,
  span_id: Schema.String,
  session: Schema.optionalKey(Schema.String.annotate({ description: "The trace file's session, when it differs from the trace id" })),
}).annotate({
  identifier: "span",
  description: "The trace span the write was made inside (traces/<session>.jsonl), so what changed points to the agent step that changed it",
});

// A holdout line is a person's. The rule reaches into a nested field, which `when` cannot say, so it is a filter of its
// own: the check and the fragment it exports are written side by side.
const holdoutIsPersons = Schema.makeFilter(
  (o: { readonly kind: string; readonly actor: { readonly kind: string } }) =>
    o.kind !== "holdout" || o.actor.kind === "person" ? true : { path: ["actor", "kind"], issue: "a holdout line is a person's" },
  {
    expected: "a holdout line is a person's",
    toJsonSchema: () => ({ allOf: [{ description: "A holdout line is a person's", if: { properties: { kind: { const: "holdout" } } }, then: { properties: { actor: { properties: { kind: { const: "person" } } } } } }] }),
  },
);

export const Experiment = Schema.Struct({
  kind: Schema.Literals(["experiment", "holdout"]).annotate({ description: "experiment: one write of the recipe, scored. holdout: one holdout check, run when a person accepts the tip" }),
  id: nonEmpty,
  at: time,
  pattern: routePattern,
  plan: sha.annotateKey({ description: "The sha of the eval plan in force" }),
  candidate: sha.annotateKey({ description: "sha256 of the candidate recipe's source, which the blob store keeps under that hash (packages/naive/src/core/blobs.ts). On a holdout line, the tip that was checked" }),
  base: Schema.optionalKey(Schema.NullOr(sha).annotate({ description: "The tip the candidate was edited from, or null for a recipe's first write. A write whose base is not the tip is refused before it is scored and logs no line" })),
  verdict: Schema.optionalKey(Schema.Literals(["keep", "discard", "fail"]).annotate({ description: "keep: beats the tip on dev by the margin, or is strictly smaller and no worse; it becomes the tip as a held draft. discard: refused with this verdict. fail: lint, a throw, a timeout or invalid output on training or dev; not counted against the budget" })),
  kept_as: Schema.optionalKey(Schema.Literals(["better", "smaller"]).annotate({ description: "On a keep: better (gain above the margin) or smaller (a strictly smaller source that is no worse)" })),
  dev: Schema.optionalKey(Schema.Struct({
    score: nonNeg.annotate({ description: "The candidate's settled loss on dev; lower is better" }),
    stderr: nonNeg.annotate({ description: "The standard error of the paired difference, from the block bootstrap seeded by the plan's sha" }),
    tip_score: Schema.NullOr(nonNeg).annotate({ description: "The tip's settled loss on the same rows, or null for a recipe's first write" }),
    margin: nonNeg.annotate({ description: "The gain a keep needed: the larger of min_gain and twice stderr" }),
    rows: positiveInt.annotate({ description: "The (record, as-of point) rows scored" }),
  }).annotate({ description: "The one aggregate dev gives per experiment, scored against the tip on paired rows" })),
  training: Schema.optionalKey(Schema.Struct({ score: nonNeg, rows: positiveInt }).annotate({ description: "The training run's settled loss. Its per-row losses are shown by naive recipes check, never logged here" })),
  result: Schema.optionalKey(Schema.Literals(["pass", "fail"]).annotate({ description: "On a holdout line, the one bit the check answers" })),
  over_holdout: Schema.optionalKey(Schema.Boolean.annotate({ description: "On a holdout line, true when the person accepted over a failed check (mentura accept recipes/<pattern> --over-holdout)" })),
  reason: Schema.optionalKey(nonEmpty.annotate({ description: "Why, in words. Required on a fail: which lint rule, throw, timeout or output check" })),
  actor: Agent.annotateKey({ description: "Who wrote the candidate (a person or an agent), or on a holdout line the person who accepted" }),
  span: Schema.optionalKey(Span).annotateKey({ description: "The judgment span of the evaluation in the venture's traces (EE-121), which the draft's provenance line names too" }),
  provenance: Schema.optionalKey(pat("^[0-9a-f]{64}$").annotate({ description: "On a keep, the hash of the held draft's provenance line" })),
  seq: Schema.optionalKey(positiveInt.annotate({ description: "This line's place on the venture's one timeline (EE-300). Absent on a line written before the counter." })),
  timeline_key: Schema.optionalKey(nonEmpty.annotate({ description: "The idempotency key of the append that wrote this line." })),
  prev: pat("^([0-9a-f]{64}|genesis)$").annotate({ identifier: "prev", description: "The previous line's hash, or genesis for the first line" }),
  hash: pat("^[0-9a-f]{64}$").annotate({ identifier: "hash", description: "sha256 of prev followed by this line without its hash field, as JSON with sorted keys" }),
}).annotate({
  title: "Experiment",
  description: "One line of a recipe's experiment log, <pattern>.experiments.jsonl beside the recipe. An experiment line is one write of the recipe, scored inside the write: keep (it becomes the tip as a held draft), discard (refused with this verdict) or fail (lint, a throw, a timeout or invalid output; logged and not counted against the budget). A holdout line is one holdout check a person's accept ran: one pass or fail bit. The log is append-only and hash-chained like provenance, written by the evaluator only, so an agent cannot supply a score. The dev evaluations and holdout checks spent under a plan are counted from it. Nothing writes it yet: scoring and the router hook are build plan items 5 and 6.",
}).check(
  when({ eq: { kind: "experiment" } }, { require: ["base", "verdict"], forbid: ["result", "over_holdout"] }, "An experiment line has a base and a verdict, and no holdout result"),
  when({ eq: { kind: "holdout" } }, { require: ["result", "over_holdout"], forbid: ["verdict", "dev", "training"] }, "A holdout line has a result, and no verdict or score"),
  holdoutIsPersons,
  when({ has: ["verdict"], in: { verdict: ["keep", "discard"] } }, { require: ["dev"] }, "A scored verdict carries its dev score"),
  when({ has: ["verdict"], eq: { verdict: "fail" } }, { require: ["reason"], forbid: ["dev"] }, "A fail says why and carries no dev score"),
);
export type Experiment = typeof Experiment.Type;
