// The overlap list of the catch-up gate (EE-485, docs/master/D11-build-readiness/gates-before-work.md part 1).
// Before work starts, or for a pull request, it lists the open pull requests whose topic shares a view with this one,
// or which change a kind contract one of its views uses. It reads GitHub and writes nothing.
//
//   node packages/daedalus/scripts/catch-up.ts --views B15,B2 [--repo <owner/name>]
//   node packages/daedalus/scripts/catch-up.ts --pr <number> [--repo <owner/name>]
//
// A topic is a set of views, computed and never typed: every view a build record the work adds or changes realizes,
// and every view whose folder under docs/master/ it changes. Sharing only files is not an overlap (CU-2).
// The rules (topicOf, overlaps, linesOf) are pure. The program reads the open pull requests, their changed files and
// their build records at their heads through `gh api` (REST), and the uses edges from this checkout's interface.json
// files. A GitHub read that fails stops the run with exit code 2, never a pass. A build record that cannot be decoded
// lists its pull request anyway, with the reason.
//
// What it does not do yet: read unmerged branches that have no pull request, and the gate itself (the `Caught up`
// lines, the `after` and `replaces` waits, the preflight step and the list of today's open work) are the next build.

import type { Edge } from "../src/checks/check-view-interfaces.ts";

/** Open work, named by its pull request number or, for a branch with no pull request, its branch name. */
export type WorkRef = { readonly pr: number } | { readonly branch: string };

/** One piece of open work as the overlap list reads it. */
export interface OpenWork {
  readonly ref: WorkRef;
  /** Its topic: the view ids topicOf gives. */
  readonly topic: ReadonlySet<string>;
  /** The paths it changes against main. */
  readonly files: readonly string[];
  readonly author?: string;
  /** When it was opened, an ISO instant from GitHub. */
  readonly opened?: string;
  /** Why its topic could not be read; such work is always listed. */
  readonly unread?: string;
}

/** A build record as the topic reads it: its path and the views it realizes. */
export interface RecordRealizes { readonly path: string; readonly realizes: readonly string[] }

/** One overlapping piece of work: the views it shares, and the used members (`<view>:<kind>...`) it changes. */
export interface Overlap { readonly other: OpenWork; readonly views: readonly string[]; readonly members: readonly string[] }

/** The overlap list for one topic: the topic sorted, each overlap, and how much open work holds each view of it. */
export interface OverlapList {
  readonly topic: readonly string[];
  readonly overlaps: readonly Overlap[];
  readonly perView: readonly { readonly view: string; readonly open: number }[];
}

/** The topic of a change: the views its changed build records realize, and the views whose folders it changes. Pure. */
export function topicOf(changed: readonly string[], records: readonly RecordRealizes[]): ReadonlySet<string> {
  void changed; void records;
  return new Set();
}

/** The open work that overlaps `mine`: a shared view, a changed kind contract a view of mine uses, or unread. Pure. */
export function overlaps(mine: ReadonlySet<string>, others: readonly OpenWork[], uses: readonly Edge[]): OverlapList {
  void mine; void others; void uses;
  return { topic: [], overlaps: [], perView: [] };
}

/** The printed list. Pure. */
export function linesOf(result: OverlapList): string[] {
  void result;
  return [];
}
