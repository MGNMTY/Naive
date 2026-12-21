// An element's id as code names it (EE-483): a branded string, so one element points at another only through a
// handle a generated module exports (packages/naive/src/functions/<function>/pcf/handles.ts), and a plain string in
// that place does not compile. A handle is still the id at run time, so every reader that compares ids works unchanged.
import { Schema } from "effect";

export const ElementId = Schema.String.pipe(Schema.brand("ElementId"));
export type ElementId = typeof ElementId.Type;

/** Makes a handle. Only the generated handle modules and tests call it. */
export const elementId = (id: string): ElementId => id as ElementId;

/** The business, level 0, the parent of every function. */
export const BUSINESS = elementId("0");
