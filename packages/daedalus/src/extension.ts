// Daedalus as an extension (EE-353, EE-359, A5 section 6): the build-method extension's definition, made once with
// Extension.make, bundled by packages/daedalus/scripts/check-extensions.ts through the core's Bundled port. A business that builds software switches it on;
// the core never imports anything here but this definition.

import { Extension, qualify } from "../../naive/src/platform/extensions/extension.ts";
import { EXTENSION, KINDS } from "./kinds.ts";
import { DAEDALUS_WORDS } from "./words.ts";

export const DAEDALUS: Extension = Extension.make({
  id: EXTENSION,
  version: "0.1.0",
  platform: ">=0.6.0",
  // APQC 8.5.2 to 8.5.4: lifecycle planning, architecture, creation and testing (C2.8 section 10).
  realizes: ["8.5.2", "8.5.3", "8.5.4"],
  words: DAEDALUS_WORDS.words,
  kinds: KINDS,
  recordTypes: [],
  checks: [qualify(EXTENSION, "placement")],
  programs: [qualify(EXTENSION, "plan"), qualify(EXTENSION, "scaffold")],
  connectors: [],
  variationPoints: [],
  migrations: [],
});
