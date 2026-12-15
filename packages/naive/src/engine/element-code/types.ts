// The shape every hand-written code step takes once it leaves the old workflow modules (plan row D2). A code step is
// Effect code that settles a step by rule: a body decides a step whose engine is code, and a test decides whether a
// step to consider is needed at all. Each entry names the APQC element whose work it does, so the element program
// generator (plan row B4) can attach it to a task or step under that element.

import type { CodeBody, Test } from "../workflow-module.ts";

/** One hand-written code step, keyed by the element it serves and the step that called it before the move. */
export type CodeStep =
  | { readonly element: string | null; readonly from: string; readonly step: string; readonly kind: "body"; readonly run: CodeBody }
  | { readonly element: string | null; readonly from: string; readonly step: string; readonly kind: "test"; readonly run: Test };
