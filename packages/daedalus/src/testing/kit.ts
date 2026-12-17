// Which Daedalus check runs from the released kit, and which from the branch under test (EE-371,
// docs/master/models/inherit). Skeleton: the types and signatures, with no bodies yet.

/** A Daedalus check that judges the repository under test. */
export type KitCheck = "placement" | "deletions" | "canary";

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

/** The three checks of a pull request, by id. */
export const CHECKS: Readonly<Record<KitCheck, KitRule>> = {
  placement: {
    script: "packages/daedalus/src/placement.ts",
    argv: [],
    since: "0.2.0",
    why: "a kit before 0.2.0 has no src/root.ts, so it reads every folder the root list keeps outside the graph as an orphan that placement.json does not name",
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
    since: "0.2.0",
    why: "the coverage rule reads the corpus beside the kit against the tree under test, so a kit before 0.2.0 reads each model added since it as a gap",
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

/** True when `version` is `floor` or later. Both are `<major>.<minor>.<patch>`; anything else is older. Pure. */
export function atLeast(_version: string, _floor: string): boolean {
  return false;
}

/** One check's run: from the kit checkout at `kit` when the pin names a release that may judge this repository, from the branch otherwise. Pure. */
export function kitRun(check: KitCheck, _kit: string | null, _version: string | null, _root: string): KitRun {
  return { check, from: "branch", why: "", argv: [] };
}

/** True when the branch's own canary runs beside the release's: the change touches the kit and the release judges the tree. Pure. */
export function branchCanaryRuns(_canary: KitRun, _changesKit: boolean): boolean {
  return false;
}
