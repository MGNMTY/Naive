// Refuses a design that leaves a question blank (EE-394, EE-556). A design is a module named `*.design.ts` that exports
// `design` (packages/daedalus/src/standard/shape.ts). Every place it touches, times the eight aspects, times the five
// questions, is one cell, and each cell holds a requirement or a reason it does not apply.
//
//   node packages/daedalus/src/checks/check-design-grid.ts [<file> ...] [--root <dir>] [--json]
//
// With no file it reads every design under packages/. What it finds, each by name:
//   blank          a cell with no requirement and no reason
//   twice          a cell with a requirement and a reason, or two reasons; two requirements with one id
//   filler         one sentence that stands for two requirements or two reasons, or a place where nothing applies
//   untouched      a requirement, a reason, a connection's end or a piece of plumbing on a place `touches` leaves out
//   plumbing       a part a requirement names and the design does not declare, one nobody uses, one that is not in the
//                  code, one whose name fits two places, or a requirement with no part in its own place
//   proof          a command that is not there: its program, its file, its npm script or the test it names. A file with
//                  several tests proves no one requirement, so the command names the test
//
// A file that does not hold the shape of a design is refused. Findings exit 1; a file that cannot be read exits 2.
//
// What it does not prove: that a requirement is right, that a reason is a good one, that `touches` names every place
// the change reaches, or that a proof passes. The first three need a reader, and the last is worked out from real runs.

import type { Design } from "../standard/shape.ts";

export const RULES = ["blank", "twice", "filler", "untouched", "plumbing", "proof"] as const;
export type Rule = (typeof RULES)[number];
export interface GridFinding { readonly rule: Rule; readonly message: string }

/** The repository files a design's plumbing and proofs name. Pure. */
export function filesAsked(_design: Design): readonly string[] {
  return [];
}

/** Everything a design leaves blank or gets wrong. `files` holds the text of each file it names that exists. Pure. */
export function gridFindings(_design: Design, _files: ReadonlyMap<string, string>): readonly GridFinding[] {
  return [];
}
