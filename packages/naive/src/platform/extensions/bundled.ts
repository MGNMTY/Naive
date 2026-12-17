// The extensions this Naive platform's build bundles (EE-353, decision 1): reviewed code compiled in, which a person
// then enables per box. None is bundled yet; the build-method extension (C2.8 section 10) is the first, and a sample
// lives in the tests only (extension-test.ts).

import type { Extension } from "./extension.ts";

/** Every bundled extension, in id order. */
export const BUNDLED: readonly Extension[] = [];
/** The last released version of each bundled extension, which rule E4 compares each one with. */
export const RELEASED: readonly Extension[] = [];
