// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e12_4_2: Element = {
  id: "12.4.2", level: 3, parent: "12.4",
  apqc: { pcf_id: 11045, name: "Manage corporate governance policies", definition: "Administering the system of rules, practices, and processes through which a company is directed and controlled. Balance stakeholder interests including shareholders, management, customers, suppliers, financiers, government, and the community. Outline a strategy for achieving organizational goals, from action plans and internal controls to performance measurement and corporate disclosure." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"3.5.2","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"5.4.2","kind":"control"},{"to":"8.3.3","kind":"control"},{"to":"8.3.5","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"9.6.2","kind":"control"},{"to":"9.7.2","kind":"control"},{"to":"9.7.4","kind":"control"},{"to":"10.1.4","kind":"control"},{"to":"13.2.2","kind":"control"},{"to":"2.3.3","kind":"control"},{"to":"3.2.2","kind":"control"},{"to":"4.2.1","kind":"control"},{"to":"4.2.3","kind":"control"}], PAIRWISE_ARROWS, 0.98),
};
