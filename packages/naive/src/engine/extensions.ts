// The extensions this Naive platform's build bundles (EE-353, decision 1): reviewed code compiled in, which a person
// then enables per box. A bundled extension imports the platform's extension SDK, and the platform imports only core,
// records and store, so this list sits here in the engine, above both. The first is Daedalus, the build-method
// extension (EE-359, packages/daedalus); a sample lives in the tests only (platform/extensions/extension-test.ts).

import { DAEDALUS } from "../../../daedalus/src/extension.ts";
import type { Extension } from "../platform/extensions/extension.ts";

/** Every bundled extension, in id order. */
export const BUNDLED: readonly Extension[] = [DAEDALUS];
/** The last released version of each bundled extension, which rule E4 compares each one with. None is released yet. */
export const RELEASED: readonly Extension[] = [];
