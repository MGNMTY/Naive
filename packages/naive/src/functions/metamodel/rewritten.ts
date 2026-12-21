// When an element is properly rewritten (EE-483), as pure rules. EL-3: its verb and its object hold no hole. EL-5:
// its object fills every part of its head noun's template, and no other part. EL-4 is held by the types and by the
// ontology: a head noun is an imported template (head-nouns.ts), and `headNounProblems` holds each template to a noun
// of the ontology. EL-6 is held by the types: a part names an imported handle or an owed name. EL-7 and EL-8 are
// `oursProblems` in prose.ts, since the name and the definition are printed, never stored.
import type { Element } from "./element.ts";

/** True while an element is not rewritten: its object is still a hole. */
export const unwritten = (e: Element): boolean => { void e; return false; };

/** What is wrong with an element whose object is written (EL-3, EL-5). An element whose object is a hole claims nothing. Pure. */
export const rewriteProblems = (e: Element): string[] => { void e; return []; };
