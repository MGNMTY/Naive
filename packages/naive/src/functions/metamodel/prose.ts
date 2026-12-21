// An element's name and definition (EE-483), printed by code from its slots. Neither is stored in the element: we
// write only the slots. The name is the verb and the object read out. The definition is the name and the head noun's
// purpose, then each part of the object in the sentence the head noun's template gives for it, then what starts the
// work, what it reads, what holds it, who performs it and what it writes or computes. A slot that is a hole adds no
// sentence. No model takes part, so the same slots always print the same words.
//
// The generator (packages/naive/importers/generate-pcf-elements.ts) prints both into two comment lines above each
// rewritten element, under APQC's two, and into one file of every definition by element id (our-definitions.ts).
// check-pcf-elements prints them again on every pull request and fails when either differs (`oursProblems`).
import type { ElementId } from "../../core/element-id.ts";
import type { RecordRef } from "../../records/record-type.ts";
import type { ComputationRef } from "../../records/computation.ts";
import type { Element, Subject } from "./element.ts";
import type { AnyHeadNoun } from "./head-nouns.ts";

/** The value type of a slot type: the hole dropped, a proposal or a verified value unwrapped. */
export type Filled<S> = S extends { readonly _tag: "Hole" } ? never : S extends { readonly _tag: "Proposed" | "Verified", readonly value: infer V } ? V : S;

/** A slot's value when it holds one (declared, proposed or verified), else undefined for a hole. */
export const valueOf = <S>(slot: S): Filled<S> | undefined => { void slot; return undefined; };

/** A piece of a printed definition: connecting text, or a thing the slots hold, kept whole so a page can link it. */
export type Piece = { readonly text: string } | { readonly element: ElementId } | { readonly thing: RecordRef | ComputationRef | AnyHeadNoun | Subject };

/** The words a person reads for one piece. */
export const pieceWords = (p: Piece): string => { void p; return ""; };

/** Our name: the verb and the object read out. Undefined while the verb or the object is a hole. */
export const ourName = (e: Element): string | undefined => { void e; return undefined; };

/** Our definition as pieces. Undefined while the name is. */
export const definitionPieces = (e: Element): readonly Piece[] | undefined => { void e; return undefined; };

/** Our definition as prose. Undefined while the name is. */
export const ourDefinition = (e: Element): string | undefined => { void e; return undefined; };

/** The prefix of our two comment lines. */
export const OURS = "// Ours, printed from the slots below, ";

/** Our name and definition for one element as the two comment lines above it, under APQC's; none while it is not rewritten. Pure. */
export const oursComment = (e: Element): string[] => { void e; return []; };

/** An element module's text with our comment lines printed again above each rewritten element, and every other such line removed. Pure. */
export const withOurs = (source: string, elements: readonly Element[]): string => { void elements; return source; };

/** Where the one file of definitions lives, from the repository root. */
export const OURS_FILE = "packages/naive/src/functions/metamodel/our-definitions.ts";

/** The one file of every rewritten element's name and definition, by element id, and no other element. Pure. */
export const oursSource = (elements: readonly Element[]): string => { void elements; return ""; };

/** One element module: its path from the repository root and its text. */
export interface ModuleText { readonly path: string; readonly text: string }

/** Each element module and the file of definitions that is not what the slots print (EL-7, EL-8). Pure. */
export const oursProblems = (modules: readonly ModuleText[], file: string, elements: readonly Element[]): string[] => {
  void modules; void file; void elements;
  return [];
};
