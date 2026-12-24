// The shape of a hand-written rule a program runs (B15, EE-340): Effect code that settles a task by rule (a body) or
// says whether an activity is needed at all (a test). It reads records and writes none. A rule lives in the folder of
// the element it serves, and that element's program imports it. The rules of the functions not merged yet are in
// packages/naive/src/engine/element-code/, and their programs find one with `codeStep`.

import type { Effect } from "effect";
import { Refused, type NaiveError } from "../../core/effect/errors.ts";

/** What a rule is given: the business, the program (`<function>/<process>`, as the run log names it), its run, the step, and the id of the record the run is for when it is for one. */
export type StepContext = { readonly dir: string; readonly workflow: string; readonly run: string; readonly step: string; readonly subject?: string };
/** A body's answer: the rule held, with what it found, or it did not, with why. */
export type CodeResult = { readonly ok: boolean; readonly why: string };
export type CodeBody = (ctx: StepContext) => Effect.Effect<CodeResult, NaiveError, "kernel/Files">;
/** Whether an activity is needed, with the facts it read. */
export type Test = (ctx: StepContext) => Effect.Effect<{ readonly holds: boolean; readonly why: string }, NaiveError, "kernel/Files">;

/** One hand-written rule: the element it serves, the old workflow step it came from, and what runs. */
export type CodeStep =
  | { readonly element: string | null; readonly from: string; readonly step: string; readonly kind: "body"; readonly run: CodeBody }
  | { readonly element: string | null; readonly from: string; readonly step: string; readonly kind: "test"; readonly run: Test };

/** A rule's key: the workflow and the step it came from, and its kind, since one step may hold a body and a test. */
export const keyOf = (c: Pick<CodeStep, "from" | "step" | "kind">): string => `${c.from}#${c.step}#${c.kind}`;

/**
 * The rule a list holds for the workflow and step it came from, of the given kind when the step holds both.
 * A program module calls this as it loads, so a name that matches nothing is a defect of the module and fails its load.
 */
export const codeStep = (list: readonly CodeStep[], from: string, step: string, kind?: CodeStep["kind"]): CodeStep => {
  const found = list.filter((c) => c.from === from && c.step === step && (kind === undefined || c.kind === kind));
  if (found.length !== 1) throw new Refused({ rule: "program-definition", message: `${from}#${step}${kind ? ` (${kind})` : ""} names ${found.length} code steps, and a program attaches exactly one` });
  return found[0] as CodeStep;
};
