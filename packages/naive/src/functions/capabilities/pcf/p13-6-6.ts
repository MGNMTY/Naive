// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e13_6_6: Element = {
  id: "13.6.6", level: 3, parent: "13.6",
  apqc: { pcf_id: 21679, name: "Deliver approved content", definition: "Delivering approved content to intended audiences through appropriate channels, repositories, or platforms in accordance with defined standards and controls." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"appropriate channels"}, DEFINITION_CUE, 0.84, ["grounded"]),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.6.7","kind":"input"},{"to":"5.4.3","kind":"input"},{"to":"7.8.3","kind":"input"},{"to":"12.5.5","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e13_6_6_1: Element = {
  id: "13.6.6.1", level: 4, parent: "13.6.6",
  apqc: { pcf_id: 21680, name: "Assess and approve content", definition: "Reviewing content to confirm accuracy, quality, compliance, and readiness prior to approval for distribution or use." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_6_6_2: Element = {
  id: "13.6.6.2", level: 4, parent: "13.6.6",
  apqc: { pcf_id: 21681, name: "Publish approved content", definition: "Publishing approved content to designated locations or channels to make it available to intended users." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.45), content: proposed("publish", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["compiled"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to make it available to intended users", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e13_6_6_3: Element = {
  id: "13.6.6.3", level: 4, parent: "13.6.6",
  apqc: { pcf_id: 21682, name: "Store approved content", definition: "Storing approved content in designated repositories to support controlled access, retrieval, and lifecycle management." },
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("store", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support controlled access", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
