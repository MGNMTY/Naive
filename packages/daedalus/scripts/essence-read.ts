// Reads one build of a change from git, for the two commands that need it: essence-state.ts prints where it stands, and
// judge.ts writes what somebody judged of it.
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { BUILD_DIRS } from "../src/builds.ts";
import { evidenceOf } from "../src/essence/evidence.ts";
import { read, run } from "../src/essence/state.ts";
import { BuildRecord, FIVE_STEP, FiveStepEntry, specHash } from "./preflight.ts";

/** One build's record at the head, its plan line, and what git shows of it. */
export const buildOf = Effect.fn("essence.buildOf")(function* (root: string, change: { readonly base: string; readonly head: string; readonly alone: boolean }, id: string, uses: readonly { readonly from: string; readonly to: string }[]) {
  let found: { readonly path: string; readonly text: string } | undefined;
  for (const dir of BUILD_DIRS) {
    const shown = yield* run(root, "git", ["show", `${change.head}:${dir}/${id}.json`]);
    if (shown.status === 0) { found = { path: `${dir}/${id}.json`, text: shown.stdout }; break; }
  }
  if (found === undefined) return yield* new CannotRun({ message: `the record of ${id} is not at ${change.head}` });
  const record = yield* read(BuildRecord, found.path, found.text);
  const planPath = `${FIVE_STEP}/${record.five_step}.json`;
  const planLine = (yield* run(root, "git", ["cat-file", "-e", `${change.base}:${planPath}`])).status === 0;
  const shown = yield* run(root, "git", ["show", `${change.head}:${planPath}`]);
  const plan = shown.status === 0 ? yield* read(FiveStepEntry, planPath, shown.stdout) : null;
  const about = plan?.about ?? null;
  return { path: found.path, record, planLine, planned: plan?.date ?? null, about, evidence: yield* evidenceOf(root, change, record, record.spec === undefined ? null : specHash(record.spec), about, uses) };
});
