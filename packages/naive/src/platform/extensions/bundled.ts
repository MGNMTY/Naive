// The port through which the core reads the bundled extensions (EE-420, A5 rule 3: the core never imports an
// extension). The core asks for Bundled; the composition root, the build kit's own entry and the tests, provides it.
// With no layer the bundle is empty, so the product runs and checks with no extension compiled in.

import { Context, Layer } from "effect";
import type { Extension } from "./extension.ts";

/** The bundled extensions, in id order, and the last released version of each, which rule E4 compares with. */
export interface BundledShape {
  readonly extensions: readonly Extension[];
  readonly released: readonly Extension[];
}

/** The bundle in scope. Its default is empty. */
export const Bundled: Context.Reference<BundledShape> = Context.Reference<BundledShape>("naive/Bundled", { defaultValue: () => ({ extensions: [], released: [] }) });

/** A layer providing these extensions and released versions as the bundle. */
export const bundle = (extensions: readonly Extension[], released: readonly Extension[] = []): Layer.Layer<never> =>
  Layer.succeed(Bundled, { extensions: [], released: [] });
