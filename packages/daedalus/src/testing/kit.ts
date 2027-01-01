// Which Daedalus check runs from the released kit, and which from the branch under test (EE-371,
// docs/master/daedalus/models/inherit). A check that judges this repository's tree comes from the release
// company/daedalus.json pins: a check run from the branch is a rule on main the moment it merges, so a release that
// adds a rule main already breaks turns every open pull request red with no change of its own. That is the model's
// latest.cfg, which breaks CIGreen in one step. A new rule enters through the upgrade pull request, which moves the
// pin and admits its failures to a shrink-only list in that same change.
//
// This module is pure: it turns a check, the pin and the kit checkout into node's arguments and says where the check
// came from. Nothing here reads a file or can fail, so it is a plain function and not an Effect (tools/repos/effect/LLMS.md).
// test.ts runs each answer as a step; .github/workflows/test.yml checks the pinned tag out into a worktree and names
// it in DAEDALUS_KIT. With no checkout, with no release pinned, or with a pin older than the release that first
// judged a repository by today's rules, the check runs from the branch and the run says why. The release's verdict on a
// change to the kit (EE-797) is left out then, because the branch would judge itself.
//
// A check reads this repository's own shrink-only lists through `--root`, never the kit's: placement.json, root.json
// and deletions.json are lists about this tree, so the released kit judges this tree against this tree's lists.

/** A Daedalus check that judges the repository under test. */
export type KitCheck = "placement" | "deletions" | "canary" | "verdict";

/** One check: where its script sits in a kit checkout, and the oldest release that may judge a repository with it. */
export interface KitRule {
  /** The script, from the root of the checkout the kit lives in. */
  readonly script: string;
  /** The arguments before `--root`. */
  readonly argv: readonly string[];
  /** The first release whose kit judges a repository by today's rules. */
  readonly since: string;
  /** Why a release before `since` cannot judge it. */
  readonly why: string;
}

/** The checks of a pull request, by id. */
export const CHECKS: Readonly<Record<KitCheck, KitRule>> = {
  placement: {
    script: "packages/daedalus/src/placement.ts",
    argv: [],
    since: "0.3.3",
    why: "a manifest that names a partition's view (kernel/<view>, #1583) does not decode in a kit before 0.3.3, so it reads packages/kernel as an orphan",
  },
  deletions: {
    script: "packages/daedalus/src/deletions.ts",
    argv: [],
    since: "0.2.0",
    why: "src/deletions.ts came after 0.1.0, so a kit before 0.2.0 holds no deletions check",
  },
  canary: {
    script: "packages/daedalus/src/testing/cli.ts",
    argv: ["canary"],
    since: "0.3.8",
    why: "a kit before 0.3.8 holds cases for the eleven models that left with the kernel (EE-539), so it reports each one as missed (allowed once, EE-565)",
  },
  verdict: {
    script: "packages/daedalus/src/testing/cli.ts",
    argv: ["verdict"],
    since: "0.3.11",
    why: "a kit before 0.3.11 can't be sent to judge another checkout (EE-797)",
  },
};

/** Where one check runs from, why, and node's arguments for it. */
export interface KitRun {
  readonly check: KitCheck;
  readonly from: "release" | "branch";
  /** Why it runs from the branch, or "" when it runs from the release. */
  readonly why: string;
  readonly argv: string[];
}

/** The three parts of `<major>.<minor>.<patch>`, or null when the text is not one. Pure. */
const parts = (v: string): number[] | null => {
  const out = v.split(".").map(Number);
  return out.length === 3 && out.every((n) => Number.isInteger(n) && n >= 0) ? out : null;
};

/** True when `version` is `floor` or later. Both are `<major>.<minor>.<patch>`; anything else is older. Pure. */
export function atLeast(version: string, floor: string): boolean {
  const [a, b] = [parts(version), parts(floor)];
  if (a === null || b === null) return false;
  for (let i = 0; i < 3; i++) if (a[i] !== b[i]) return (a[i] ?? 0) > (b[i] ?? 0);
  return true;
}

/**
 * One check's run: from the kit checkout at `kit` when the pin names a release that may judge this repository, from the branch otherwise. `verdictRuns` leaves the verdict out then.
 * The merge queue (`event`) gets no verdict: it squashes a pull request, so the skeleton commits that the release's preflight looks for are gone there. The release judged the same change on its pull request. Pure.
 */
export function kitRun(check: KitCheck, kit: string | null, version: string | null, root: string, event?: string): KitRun {
  const rule = CHECKS[check], instead = check === "verdict" ? "no release judges this change" : `${check} runs from the branch under test`;
  const why =
    kit === null ? `no kit checkout: DAEDALUS_KIT names none, so ${instead}`
    : version === null ? `company/daedalus.json pins no release yet, so ${instead}`
    : !atLeast(version, rule.since) ? `the pin is ${version} and ${check} needs ${rule.since}: ${rule.why}`
    : check === "verdict" && event === "merge_group" ? "the merge queue squashes a pull request, and the release judged it before"
    : "";
  const base = why === "" ? `${kit!.replace(/\/+$/, "")}/` : "";
  return { check, from: why === "" ? "release" : "branch", why, argv: [`${base}${rule.script}`, ...rule.argv, "--root", root] };
}

/** What a run says of one check: where it runs from and why. The verdict has no stand-in on the branch, so without a release that can judge it is left out. Pure. */
export function kitTold(r: KitRun, kit: string | null): string {
  if (r.from === "release") return `daedalus ${r.check}: from the release kit at ${kit}`;
  return `daedalus ${r.check}: ${r.check === "verdict" ? "left out" : "from the branch"} (${r.why})`;
}

/** True when the branch's own canary runs beside the release's: the change touches the kit and the release judges the tree. Pure. */
export function branchCanaryRuns(canary: KitRun, changesKit: boolean): boolean {
  return changesKit && canary.from === "release";
}

/** The step in which the last release judges a change to the kit with its own rules (EE-797). */
export const VERDICT_STEP = "the last released build kit runs its rules about a repository on this change to the kit, so none of them that a change loosened judges that change alone (EE-797, LastRelease.tla)";

/** True when the last release judges the change: it touches the kit, and the pinned release can. Run from the branch it would be the change judging itself, so it is left out then. Pure. */
export function verdictRuns(verdict: KitRun, changesKit: boolean): boolean {
  return changesKit && verdict.from === "release";
}
