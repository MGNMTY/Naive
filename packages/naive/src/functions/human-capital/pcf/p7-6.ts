// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E7 } from "./handles.ts";
import { DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ChangeTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { OrgUnit } from "../../../records/types/org-unit.record.ts";
import { People } from "../../../records/types/people.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const PromotionOrDemotionDecision = owed("promotion-or-demotion", "decision", "a decision kind with no module yet", "promotion or demotion");
const SeparationDecision = owed("separation", "decision", "a decision kind with no module yet", "separation");

// APQC PCF 8.0, element 10413, name: "Redeploy and retire employees"
// APQC PCF 8.0, element 10413, definition: "Managing employee mobility and retirement. Manage the process of employee promotion and demotion. Administer separation, retirement, and leaves of absence. Outplace employees. Deploy personnel. Relocate employees in order to manage assignments. Suggested KPIs"
// Ours, printed from the slots below, name: "Make each change to a person's job, place or time with the business"
// Ours, printed from the slots below, definition: "Make each change to a person's job, place or time with the business, so that a person's job, place or time with the business is altered on purpose, and what depended on the old way still works. What is altered is stated by the people record. Why it is made is stated by the promotion or demotion decision and the separation decision. Whom and what it touches is stated by the people record and the org unit record. What could go wrong is stated by nothing, because no record says what could go wrong when a person moves or leaves. How it is undone is stated by nothing, because no record says how a move or a departure is undone. It is approved only by the decision rights record. That it took hold is shown by the people record. It starts when a performance review proposes a move, the team plan proposes a move, a person asks to leave, a leave starts, a separation is decided, a person decides a relocation or a person decides an assignment. It reads the performance review, team plan, compensation plan, employment contract, connection, money summary, obligation and budget records. It is held to the delegation and decision rights records. The human capital agent performs it. It writes the people record. It records the promotion or demotion and separation decisions. It raises a request to revoke access, a request to end sponsored workers, a final pay request and an employment obligation request."
export const e7_6: Element = {
  id: "7.6", level: 2, parent: E7,
  pcf_id: 10413,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ChangeTemplate, { of: People, words: "a person's job, place or time with the business" }, {
    from_to: proposed({ record: People }, TEMPLATE_DRAFT),
    reason: proposed([{ decision: PromotionOrDemotionDecision }, { decision: SeparationDecision }], TEMPLATE_DRAFT),
    touches: proposed([{ record: People }, { record: OrgUnit }], TEMPLATE_DRAFT),
    risk: proposed({ none: "no record says what could go wrong when a person moves or leaves" }, TEMPLATE_DRAFT),
    back: proposed({ none: "no record says how a move or a departure is undone" }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    done: proposed({ record: People }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("manage assignments", DEFINITION_CUE, 0.7, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
