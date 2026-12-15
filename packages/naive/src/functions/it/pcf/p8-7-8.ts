// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e8_7_8: Element = {
  id: "8.7.8", level: 3, parent: "8.7",
  apqc: { pcf_id: 20921, name: "Operate IT user support", definition: "Managing systematic user support functionality and capability through defined procedures. Determine, record, and monitor user requests. Execute issue/request resolution. Utilize escalation path when needed. Resolve issue/request." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("operate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: proposed([{"ref":"defined procedures","source":"APQC definition"}], DEFINITION_CUE, 0.77, ["grounded"]),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"13.7.3","kind":"input"},{"to":"5.2.1","kind":"input"},{"to":"8.1.7","kind":"input"},{"to":"8.2.5","kind":"input"},{"to":"13.5.3","kind":"input"},{"to":"6.5.1","kind":"input"},{"to":"13.8.4","kind":"input"}], PAIRWISE_ARROWS, 0.95),
};

export const e8_7_8_1: Element = {
  id: "8.7.8.1", level: 4, parent: "8.7.8",
  apqc: { pcf_id: 20922, name: "Triage IT issues/requests", definition: "Evaluate and assign IT issues/requests accordingly to allow for the correct routing of IT issues to the relevant support teams." },
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.47), content: proposed("triage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("to allow for the correct routing of IT issues to the relevant support teams", DEFINITION_CUE, 1, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e8_7_8_2: Element = {
  id: "8.7.8.2", level: 4, parent: "8.7.8",
  apqc: { pcf_id: 20923, name: "Provide IT resolution capabilities", definition: "Providing the necessary skills and competencies required to efficiently provide IT resolution through the support structure." },
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.32), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_8_3: Element = {
  id: "8.7.8.3", level: 4, parent: "8.7.8",
  apqc: { pcf_id: 20925, name: "Manage IT user requests", definition: "Creating an effective plan and structure to address and resolve requests of IT users. Determine, record, and monitor user requests. Obtain information about the effectiveness and performance of the user request handling process from the IT users through various means." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_8_4: Element = {
  id: "8.7.8.4", level: 4, parent: "8.7.8",
  apqc: { pcf_id: 20926, name: "Escalate IT requests", definition: "Follow processes and procedures to escalate IT requests to required levels for resolution or effective decision making when necessary." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("request", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_8_5: Element = {
  id: "8.7.8.5", level: 4, parent: "8.7.8",
  apqc: { pcf_id: 20927, name: "Resolve IT issues/requests", definition: "Creating a structure to resolve issues/requests of IT services using different mechanisms." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.84, ["stable"]), content: proposed("resolve", NAME_PARSE, null, ["grounded"]) },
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

export const e8_7_8_6: Element = {
  id: "8.7.8.6", level: 4, parent: "8.7.8",
  apqc: { pcf_id: 20928, name: "Execute IT continuity and recovery action", definition: "Successfully implement preventive measures to manage IT risk of exposure to internal and external threats. Integrating the disciplines of Emergency Response, Crisis Management, Disaster Recovery (technology continuity) and Business Continuity for IT." },
  verb: { generic: hole("not derived yet"), content: proposed("execute", NAME_PARSE, null, ["grounded"]) },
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
