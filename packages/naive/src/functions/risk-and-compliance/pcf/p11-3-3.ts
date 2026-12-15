// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e11_3_3: Element = {
  id: "11.3.3", level: 3, parent: "11.3",
  apqc: { pcf_id: 11203, name: "Identify/dedicate resources", definition: "Identifying and dedicating the resources for managing remediation efforts. Discern the resources needed for remediation efforts. Dispense with resources in a sound and well-reasoned manner." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.54), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"8.5.5","kind":"mechanism"},{"to":"6.4.1","kind":"mechanism"},{"to":"9.7.6","kind":"mechanism"},{"to":"13.3.3","kind":"mechanism"},{"to":"13.4.3","kind":"mechanism"},{"to":"9.11.9","kind":"mechanism"},{"to":"8.3.3","kind":"mechanism"},{"to":"10.4.11","kind":"mechanism"},{"to":"13.8.4","kind":"mechanism"},{"to":"13.8.11","kind":"mechanism"},{"to":"13.9.3","kind":"mechanism"},{"to":"1.3.5","kind":"mechanism"},{"to":"5.4.2","kind":"mechanism"},{"to":"8.3.4","kind":"mechanism"},{"to":"8.3.7","kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};
