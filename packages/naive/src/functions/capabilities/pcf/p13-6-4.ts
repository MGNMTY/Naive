// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { E5_3_3, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { E13_5_4, E13_6, E13_6_4, E13_6_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

// APQC PCF 8.0, element 21663, name: "Manage content infrastructure"
// APQC PCF 8.0, element 21663, definition: "Managing the systems, tools, and repositories that support content storage, access, administration, and control across the content lifecycle. Consider AI supported content services (e.g., auto classification, semantic enrichment, embeddings stores, and knowledge graph infrastructure)."
export const e13_6_4: Element = {
  id: "13.6.4", level: 3, parent: E13_6,
  pcf_id: 21663,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.87, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E13_6_5,"kind":"mechanism"},{"to":E13_5_4,"kind":"mechanism"},{"to":E5_3_3,"kind":"mechanism"},{"to":E5_4_2,"kind":"mechanism"}], PAIRWISE_ARROWS, 0.96),
};

// APQC PCF 8.0, element 21664, name: "Set up and maintain systems of record and storage locations"
// APQC PCF 8.0, element 21664, definition: "Establishing and maintaining content repositories and systems of record to support secure storage, organization, access, and lifecycle management."
export const e13_6_4_1: Element = {
  id: "13.6.4.1", level: 4, parent: E13_6_4,
  pcf_id: 21664,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 0.58), content: proposed("set", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support secure storage", DEFINITION_CUE, 0.98, ["grounded"]),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21665, name: "Implement and execute content administration responsibilities"
// APQC PCF 8.0, element 21665, definition: "Executing administrative activities required to manage content systems, permissions, structures, and configurations in accordance with defined standards and governance."
export const e13_6_4_2: Element = {
  id: "13.6.4.2", level: 4, parent: E13_6_4,
  pcf_id: 21665,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.44), content: proposed("implement", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21666, name: "Audit content compliance"
// APQC PCF 8.0, element 21666, definition: "Overseeing activities to verify that content complies with established standards, policies, and requirements across its lifecycle."
export const e13_6_4_3: Element = {
  id: "13.6.4.3", level: 4, parent: E13_6_4,
  pcf_id: 21666,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to verify that content complies with established standards , policies , and requirements across its lifecycle", DEFINITION_CUE, 0.96),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21667, name: "Plan content audits"
// APQC PCF 8.0, element 21667, definition: "Planning content audits by defining scope, criteria, timing, and responsibilities to assess compliance and effectiveness of content management practices."
export const e13_6_4_4: Element = {
  id: "13.6.4.4", level: 4, parent: E13_6_4,
  pcf_id: 21667,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.55), content: proposed("plan", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21668, name: "Perform content audits"
// APQC PCF 8.0, element 21668, definition: "Conducting reviews of content to evaluate compliance with defined standards, controls, and retention requirements. Includes auditing for semantic accuracy, metadata completeness, and AI-readiness. Consider leveraging all forms of new and evolving technology such as artificial intelligence (AI)."
export const e13_6_4_5: Element = {
  id: "13.6.4.5", level: 4, parent: E13_6_4,
  pcf_id: 21668,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("audit", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

// APQC PCF 8.0, element 21669, name: "Track content non-compliance resolution"
// APQC PCF 8.0, element 21669, definition: "Tracking identified content non-compliance issues and monitoring corrective actions to ensure timely resolution and adherence to content standards."
export const e13_6_4_6: Element = {
  id: "13.6.4.6", level: 4, parent: E13_6_4,
  pcf_id: 21669,
  name: hole("not written yet"),
  definition: hole("not written yet"),
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("track", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: hole("not derived yet"),
  output_types: proposed(["computed"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("ensure timely resolution", DEFINITION_CUE, 0.99, ["grounded"]),
  arrows: hole("not derived yet"),
};
