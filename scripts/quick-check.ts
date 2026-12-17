// The quick check's entry at the root, which the zones five-step entry keeps so that `node scripts/quick-check.ts`
// goes on working for every agent (2026-12-17-zones, EE-361). The tool itself is the build kit's
// (packages/daedalus/scripts/quick-check.ts); this file holds no logic and takes the same arguments.
import "../packages/daedalus/scripts/quick-check.ts";
