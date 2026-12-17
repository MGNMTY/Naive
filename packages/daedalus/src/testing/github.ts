// The health run's reads and writes on GitHub, through `gh api` (the CLI the workflow is given a token for), as
// Effect programs. Which issue to open, comment on or close is decided by issuePlan in health.ts; this only carries it.
import { Effect, Schema } from "effect";
import { CannotRun } from "../../../naive/src/core/effect/errors.ts";
import { runProcess } from "../../../naive/src/core/effect/process.ts";
import { checkOf, LABEL, type Action, type OpenIssue } from "./health.ts";

const gh = Effect.fnUntraced(function* (args: readonly string[], input?: string): Effect.fn.Return<string, CannotRun, "naive/NaiveProcess"> {
  const r = yield* runProcess({ feature: "daedalus-health", command: "gh", args: ["api", ...args], ...(input === undefined ? {} : { input }) })
    .pipe(Effect.mapError((e) => new CannotRun({ message: e.message })));
  if (r.status !== 0) return yield* new CannotRun({ message: `gh api ${args[0] ?? ""}: ${r.stderr.trim()}` });
  return r.stdout;
});

const Issues = Schema.Array(Schema.Struct({ number: Schema.Number, title: Schema.String, pull_request: Schema.optional(Schema.Unknown) }));

/** The open health issues of `repo` (owner/name). */
export const openIssues = Effect.fn("daedalus.openIssues")(function* (repo: string): Effect.fn.Return<readonly OpenIssue[], CannotRun, "naive/NaiveProcess"> {
  const text = yield* gh([`repos/${repo}/issues?state=open&labels=${LABEL}&per_page=100`]);
  const raw = yield* Effect.try({ try: (): unknown => JSON.parse(text), catch: () => new CannotRun({ message: "gh api returned no JSON" }) });
  const issues = yield* Schema.decodeUnknownEffect(Issues)(raw).pipe(Effect.mapError((e) => new CannotRun({ message: `issues do not decode: ${String(e)}` })));
  return issues.flatMap((i) => {
    const check = i.pull_request === undefined ? checkOf(i.title) : undefined;
    return check === undefined ? [] : [{ number: i.number, check }];
  });
});

/** Carries out each action on `repo`. */
export const carryOut = Effect.fn("daedalus.carryOut")(function* (repo: string, actions: readonly Action[]): Effect.fn.Return<void, CannotRun, "naive/NaiveProcess"> {
  for (const a of actions) {
    if (a.kind === "open") yield* gh([`repos/${repo}/issues`, "--input", "-"], JSON.stringify({ title: a.title, body: a.body, labels: [LABEL] }));
    else if (a.kind === "comment") yield* gh([`repos/${repo}/issues/${a.number}/comments`, "--input", "-"], JSON.stringify({ body: a.body }));
    else {
      yield* gh([`repos/${repo}/issues/${a.number}/comments`, "--input", "-"], JSON.stringify({ body: a.body }));
      yield* gh(["-X", "PATCH", `repos/${repo}/issues/${a.number}`, "--input", "-"], JSON.stringify({ state: "closed", state_reason: "completed" }));
    }
  }
});
