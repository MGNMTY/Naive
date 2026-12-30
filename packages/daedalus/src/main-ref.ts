// The branch a change is compared with when nobody names one. Naive's is origin/main. Another repository may call it
// something else, or have no remote yet, so the first of these it holds is taken.
import { Effect } from "effect";
import { runProcess } from "../../effect-base/src/process.ts";

/** The names tried, in order. `origin/HEAD` is the remote's own default branch, whatever its name. */
export const MAIN_REFS: readonly string[] = ["origin/main", "origin/HEAD", "main", "master"];

/** The first of MAIN_REFS that `root` holds, or origin/main when it holds none, so that git's own error names it. */
export const mainRef = Effect.fnUntraced(function* (root: string) {
  for (const ref of MAIN_REFS) {
    const r = yield* runProcess({ feature: "main-ref", command: "git", args: ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], cwd: root });
    if (r.status === 0) return ref;
  }
  return MAIN_REFS[0]!;
});
