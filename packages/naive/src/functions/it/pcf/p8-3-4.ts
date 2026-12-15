// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS } from "../../metamodel/sources.ts";

export const e8_3_4: Element = {
  id: "8.3.4", level: 3, parent: "8.3",
  apqc: { pcf_id: 20731, name: "Plan and manage IT continuity", definition: "Planning and managing the organization’s ability to recover from exposure to internal and external threats, with a focus on IT and cybersecurity. Ensure that continuity plans address cyber-specific scenarios, including ransomware attacks and other evolving threats, while maintaining uninterrupted operations of critical IT and OT services." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_4_1: Element = {
  id: "8.3.4.1", level: 4, parent: "8.3.4",
  apqc: { pcf_id: 20732, name: "Evaluate IT continuity", definition: "Evaluating IT business needs and IT's ability to recover from internal or external threat exposure." },
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("evaluate", NAME_PARSE, null, ["grounded"]) },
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

export const e8_3_4_2: Element = {
  id: "8.3.4.2", level: 4, parent: "8.3.4",
  apqc: { pcf_id: 20733, name: "Identify IT continuity gaps", definition: "Identifying the limitations of the IT organization's ability to remediate disruptions in IT services." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.69), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_3_4_3: Element = {
  id: "8.3.4.3", level: 4, parent: "8.3.4",
  apqc: { pcf_id: 20734, name: "Manage IT business continuity", definition: "Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT." },
  verb: { generic: proposed("combine", JEV_GENERIC_VERB, 0.64), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
