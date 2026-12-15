// Written by scripts/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition stay verbatim. APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, VERB_CLASS, DEFINITION_CUE, PAIRWISE_ARROWS } from "../../metamodel/sources.ts";

export const e7_6_2: Element = {
  id: "7.6.2", level: 3, parent: "7.6",
  apqc: { pcf_id: 10513, name: "Manage separation", definition: "Managing the process of employee separation, including leaves of absence, resignations, discharges, and layoffs. Inform the employee of the termination. Complete paperwork for continuation of benefits. Enter employment status change into system." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("separate", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: proposed([{"to":"7.7.3","kind":"input"},{"to":"7.7.4","kind":"input"},{"to":"7.7.7","kind":"input"},{"to":"7.7.8","kind":"input"},{"to":"7.5.2","kind":"input"},{"to":"8.3.8","kind":"input"}], PAIRWISE_ARROWS, 0.97),
};

export const e7_6_2_1: Element = {
  id: "7.6.2.1", level: 4, parent: "7.6.2",
  apqc: { pcf_id: 10514, name: "Manage retirement", definition: "Managing and administering instances where a person stops employment completely." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.64), content: proposed("retire", NAME_PARSE, null, ["grounded"]) },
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

export const e7_6_2_2: Element = {
  id: "7.6.2.2", level: 4, parent: "7.6.2",
  apqc: { pcf_id: 10515, name: "Manage leave of absence", definition: "Managing the period of time that an employee must be away from their primary job, while maintaining the status of employee (i.e., paid and unpaid leave of absence but not vacations, holidays, hiatuses, sabbaticals, and work-from-home programs)." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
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

export const e7_6_2_3: Element = {
  id: "7.6.2.3", level: 4, parent: "7.6.2",
  apqc: { pcf_id: 21710, name: "Manage offboarding", definition: "Coordinating activities related to employee departures, including transitions, knowledge transfer, and administrative actions, to support orderly and compliant workforce exits." },
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: hole("not derived yet"),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: proposed("support orderly", DEFINITION_CUE, 0.96, ["grounded"]),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};

export const e7_6_2_4: Element = {
  id: "7.6.2.4", level: 4, parent: "7.6.2",
  apqc: { pcf_id: 10516, name: "Develop and implement employee outplacement", definition: "Helping former employees transition to new jobs or to re-orient themselves in the job market. Deliver help through one-on-one sessions or in a group format. Provide guidance in career evaluation, resume writing, interview preparation, developing networks, and job searching." },
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  outputs: hole("not derived yet"),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: hole("not derived yet"),
  controls: hole("not derived yet"),
  mechanism: proposed({"role":"one - on - one sessions"}, DEFINITION_CUE, 0.98),
  trigger: hole("not derived yet"),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  needs: hole("not derived yet"),
  arrows: hole("not derived yet"),
};
