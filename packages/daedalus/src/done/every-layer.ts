// Says whether a design of the whole platform leaves a layer out. The design check asks its questions of the places a design
// names, so it cannot see a layer nobody named, or one that no connection reaches. This holds the design to the shape's own
// list of layers (../standard/shape.ts), which only a decision changes.
//
//   node packages/daedalus/src/done/every-layer.ts <file>.design.ts
//
// Exits 1 and names each layer that is left out or joined to nothing, and 2 when the file cannot be read.
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { Effect } from "effect";
import { CannotRun } from "../../../kernel/src/ports/errors.ts";
import { runMain } from "../../../kernel/src/ports/run.ts";
import { LAYERS, readDesign, type Design } from "../standard/shape.ts";

/** What a design of the whole platform leaves out, one line for each. Pure. */
export function leftOut(_design: Design): readonly string[] {
  throw new Error("not written yet");
}
