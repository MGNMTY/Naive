// The composition root of the bundle (EE-420): the build kit registers Daedalus with the core's Bundled port and runs
// the extension install check (rules E1 to E4) over it. The core never imports the kit; the kit imports the core.
//
//   node packages/daedalus/scripts/check-extensions.ts

import type { Layer } from "effect";
import { bundle } from "../../naive/src/platform/extensions/bundled.ts";

/** The bundle this Naive platform's build compiles in: Daedalus, with no released version yet. */
export const daedalusBundle: Layer.Layer<never> = bundle([]);
