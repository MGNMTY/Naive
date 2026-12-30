// The branch a change is compared with when nobody names one, asked of git.
import { Effect } from "effect";
import { runProcess } from "./process.ts";

/** The branch a change is compared with when nobody names one: the first of these a repository holds. Naive's is origin/main; another may call it something else, or have no remote yet. `origin/HEAD` is the remote's own default branch, whatever its name. */
export const MAIN_REFS: readonly string[] = ["origin/main", "origin/HEAD", "main", "master"];

/** The first of MAIN_REFS that `root` holds, or origin/main when it holds none, so that git's own error names it. */
export const mainRef = Effect.fnUntraced(function* (root: string) {
  for (const ref of MAIN_REFS) {
    const r = yield* runProcess({ feature: "main-ref", command: "git", args: ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], cwd: root });
    if (r.status === 0) return ref;
  }
  return MAIN_REFS[0]!;
});
