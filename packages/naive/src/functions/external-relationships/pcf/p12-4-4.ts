// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e12_4_4: Element = {
  id: "12.4.4", level: 3, parent: "12.4",
  apqc: { pcf_id: 11047, name: "Ensure compliance", definition: "Ensuring the organization's compliance position. Validate compliance with different statutes, regulatory directions, and legal principles (using Establish compliance framework and policies [17468]). Coordinate with compliance and risk management personnel." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.51), content: proposed("comply", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"5.4.2","kind":"control"},{"to":"8.3.8","kind":"control"},{"to":"10.4.7","kind":"control"},{"to":"10.4.8","kind":"control"},{"to":"4.3.2","kind":"control"},{"to":"5.3.3","kind":"control"},{"to":"8.4.3","kind":"control"},{"to":"8.6.5","kind":"control"},{"to":"8.7.6","kind":"control"},{"to":"9.5.3","kind":"control"}], PAIRWISE_ARROWS, 0.95),
};

export const e12_4_4_1: Element = {
  id: "12.4.4.1", level: 4, parent: "12.4.4",
  apqc: { pcf_id: 11053, name: "Plan and initiate compliance program", definition: "Employing an internal system or process to identify and reduce the risk of breaching the Competition and Consumer Act 2010. Remedy any breach. Create a culture of compliance. Design compliance programs." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.86, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to identify and reduce the risk of breaching the Competition and Consumer Act 2010", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e12_4_4_2: Element = {
  id: "12.4.4.2", level: 4, parent: "12.4.4",
  apqc: { pcf_id: 11054, name: "Execute compliance program", definition: "Implementing the established compliance program in order to meet the government laws and regulations. Create a compliance team that scrutinizes the rules set out by government bodies such as the Securities and Exchange Commission." },
  verb: { generic: hole("not derived yet"), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("meet the government laws", DEFINITION_CUE, 0.97, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
