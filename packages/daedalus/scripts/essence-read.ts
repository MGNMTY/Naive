// Reads one build of a change from git, for the two commands that need it: essence-state.ts prints where it stands, and
// judge.ts writes what somebody judged of it.
import { Effect } from "effect";
import { CannotRun } from "../../effect-base/src/errors.ts";
import { BUILD_DIRS } from "../src/builds.ts";
import { evidenceOf } from "../src/essence/evidence.ts";
import { out, read, run } from "../src/essence/state.ts";
import { BuildRecord, FIVE_STEP, FiveStepEntry, specHash } from "./preflight.ts";

/**
 * One build's record at the head, its plan line, and what git shows of it. A change that carries one build is all that
 * build's; in one that carries more, only the commits that name a build count as its own. That is settled here, so both
 * commands see the same code and make the same digest of what is judged.
 */
export const buildOf = Effect.fn("essence.buildOf")(function* (root: string, change: { readonly base: string; readonly head: string }, id: string, uses: readonly { readonly from: string; readonly to: string }[]) {
  let found: { readonly path: string; readonly text: string } | undefined;
  for (const dir of BUILD_DIRS) {
    const shown = yield* run(root, "git", ["show", `${change.head}:${dir}/${id}.json`]);
    if (shown.status === 0) { found = { path: `${dir}/${id}.json`, text: shown.stdout }; break; }
  }
  if (found === undefined) return yield* new CannotRun({ message: `the record of ${id} is not at ${change.head}` });
  const record = yield* read(BuildRecord, found.path, found.text);
  const alone = (yield* out(root, "git", ["diff", "--name-only", "--diff-filter=d", `${change.base}...${change.head}`, "--", ...BUILD_DIRS])).split("\n").filter((f) => f.endsWith(".json")).length === 1;
  const planPath = `${FIVE_STEP}/${record.five_step}.json`;
  const planLine = (yield* run(root, "git", ["cat-file", "-e", `${change.base}:${planPath}`])).status === 0;
  const shown = yield* run(root, "git", ["show", `${change.head}:${planPath}`]);
  const plan = shown.status === 0 ? yield* read(FiveStepEntry, planPath, shown.stdout) : null;
  const about = plan?.about ?? null;
  return { path: found.path, record, planLine, planned: plan?.date ?? null, about, evidence: yield* evidenceOf(root, { ...change, alone }, record, record.spec === undefined ? null : specHash(record.spec), about, uses) };
});
