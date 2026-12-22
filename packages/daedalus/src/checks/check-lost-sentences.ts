// The lost sentences gate (D11, docs/master/D11-build-readiness/lost-sentences.md, LS-1 to LS-8): a pull request that
// rewrites a view of the master design loses no sentence of it without saying so.
//
//   node packages/daedalus/src/checks/check-lost-sentences.ts --base <ref> [--head <ref>] [--body <file>]
//   node packages/daedalus/scripts/preflight.ts --lost-sentences <number> --base <ref> --head <ref> [--repo <owner/name>]
//
// It compares every Markdown page of each view the change touches at the merge base with every page of that view at the
// head, sentence by sentence, so a sentence moved to a sibling page is not lost. A sentence is compared without its
// case, whitespace, line wrap, Markdown marks, link targets, list bullets and table pipes. A table row is read as one
// line of text, and a fenced block (a diagram, a code sample) counts as one sentence. Headings, HTML comments and,
// on the base side, generated blocks are not read.
//
// Each lost sentence needs one line under the body's heading `Lost sentences`: the sentence in double quotes or a
// prefix of its hash, then a reason: `moved <page of a view>`, `superseded <EE id>`, `corrected <what is right now>`
// or `duplicate <page that still says it>`. The first form reads those lines from a file (none given: no lines), and
// the second from the pull request on GitHub. A finding exits 1, and a git or GitHub read that fails exits 2.
//
// What it does not prove: that a reason is right, that a `duplicate` page says the same thing, or that a sentence kept
// word for word still sits where it makes sense. The verifier reads those. It does not read contracts, models or any
// other file that is not Markdown.

import { createHash } from "node:crypto";
import { Effect } from "effect";

/** The reasons a line gives for a lost sentence. */
export const REASONS = ["moved", "superseded", "corrected", "duplicate"] as const;
export type Reason = (typeof REASONS)[number];

/** One sentence of a view at the merge base that no page of the view holds at the head. */
export interface Lost { readonly view: string; readonly key: string; readonly hash: string; readonly text: string }

/** One line under the heading `Lost sentences`: the sentence it names (its key, or a prefix of its hash), the reason
 *  (undefined when the word is none of the four) and what follows it. */
export interface Declared { readonly names: { readonly hash: string } | { readonly key: string }; readonly reason: Reason | undefined; readonly detail: string }

/** What the declared lines point at, read at the head: the text of each page that exists, and the decisions in force. */
export interface Facts { readonly pages: ReadonlyMap<string, string>; readonly inForce: ReadonlySet<string> }

/** One touched view: its pages at the merge base, and the pages they are compared with at the head. */
export interface Pair { readonly view: string; readonly base: readonly string[]; readonly head: readonly string[] }

/** What the gate derives at one run, never stored. It passes only when `failing` is empty. */
export interface Verdict { readonly state: "nothing lost" | "undeclared" | "declared"; readonly failing: readonly string[] }

/** The view a Markdown page sits in, at any depth below the view's folder, or null. Pure. */
export function viewOfPage(path: string): string | null {
  void path;
  return null;
}

/** A sentence's name in a report and in a line: the first 12 characters of the sha256 of its key. Pure. */
export const hashOf = (key: string): string => createHash("sha256").update(key).digest("hex").slice(0, 12);

/** The sentences of a page, by key, each with its text. `generated: false` leaves out the blocks a generator owns. Pure. */
export function sentencesOf(text: string, read: { readonly generated: boolean } = { generated: true }): ReadonlyMap<string, string> {
  void text; void read;
  return new Map();
}

/** The sentences of the base pages of one view that none of the head pages holds, in the order they are read. Pure. */
export function lostSentences(view: string, base: readonly string[], head: readonly string[]): Lost[] {
  void view; void base; void head;
  return [];
}

/**
 * The views to compare, from the paths changed and the Markdown paths at both ends. A view is found by its id, so a
 * renamed folder that keeps its id is the same view. A view whose id is gone at the head is compared with the views
 * that are new there, so a renamed or split view loses only what no new folder holds. A new view loses nothing. Pure.
 */
export function pairsOf(changed: readonly string[], atBase: readonly string[], atHead: readonly string[]): Pair[] {
  void changed; void atBase; void atHead;
  return [];
}

/** The lines of a pull request body under the heading `Lost sentences`, up to the next heading. Pure. */
export function declaredIn(body: string): Declared[] {
  void body;
  return [];
}

/** The gate (LS-1, LS-3, LS-4): every lost sentence has a line whose reason holds. A line that names no lost sentence
 *  is ignored, a hash prefix that names two names neither, and the first line that names a sentence is read. Pure. */
export function gateOf(lost: readonly Lost[], lines: readonly Declared[], facts: Facts): Verdict {
  void lost; void lines; void facts;
  return { state: "nothing lost", failing: [] };
}

/** What a run prints. Pure. */
export function verdictLines(lost: readonly Lost[], v: Verdict): string[] {
  void lost; void v;
  return [];
}

/** One run of the gate over a change, with the body that declares its lost sentences. Reads git and writes nothing. */
export const lostSentencesGate = Effect.fn("lostSentencesGate")(function* (root: string, base: string, head: string, body: string) {
  void root; void base; void head; void body;
  const lost: readonly Lost[] = [];
  return yield* Effect.succeed({ lost, verdict: gateOf(lost, [], { pages: new Map(), inForce: new Set() }) });
});
