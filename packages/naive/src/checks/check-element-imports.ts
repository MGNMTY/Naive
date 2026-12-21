// What an element module may import (EE-483). An element names a thing by importing it, so the import lines of an
// element module are its references, and this check holds them to four rules:
//
//   1. a handle of an element in its own function: always;
//   2. a handle of an element in another function: only in a level 1 module, because only level 1 crosses functions;
//   3. the full module of another element: only its own parent's module, for what the parent hands down;
//   4. a record type module, the metamodel, the element id module and the record type helpers: always; its function's level 1 contract module:
//      only in the level 1 module. Anything else is refused.
//
// Rule 2 starts with the arrows a model proposed in 2026-12, which cross functions below level 1. They are counted
// per function in packages/naive/src/checks/element-imports.json, a baseline that only shrinks. Rules 3 and 4 have no list.
//
//   node packages/naive/src/checks/check-element-imports.ts         check
//   node packages/naive/src/checks/check-element-imports.ts --lower > packages/naive/src/checks/element-imports.json
//                                                                   print the baseline lowered to today's counts, never raised

export const FUNCTIONS = "packages/naive/src/functions";
export const BASELINE = "packages/naive/src/checks/element-imports.json";

export type Baseline = { says: string, cross_function: Record<string, number> };
export type Source = { readonly fn: string, readonly file: string, readonly text: string };
export type Finding = { readonly rule: "cross-function" | "full-import" | "not-allowed", readonly fn: string, readonly file: string, readonly detail: string };

/** The element a module is named for: p5-1-1.ts holds 5.1.1 and what is below it; p5-0.ts holds the function. */
export const elementOf = (_file: string): string => "";
/** Its level: 5.0 is 1, 5.1 is 2, 5.1.1 is 3. */
export const levelOf = (_id: string): number => 0;
/** Its parent's module in the same folder, or null for the function itself. */
export const parentFile = (_id: string): string | null => null;

/** Every import of every element module that breaks a rule. Pure. */
export const importFindings = (_sources: readonly Source[]): Finding[] => [];

/** Cross-function names below level 1, per function. */
export const crossCounts = (_findings: readonly Finding[]): Record<string, number> => ({});

/** The problems: every full import and refused import, and a function whose cross-function count is past the baseline. Pure. */
export const importProblems = (_findings: readonly Finding[], _baseline: Baseline): string[] => [];
