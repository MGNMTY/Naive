// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, hole, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E1_3_5, E1_4, E1_4_1, E1_4_2 } from "./handles.ts";
import { E13_2_1, E13_6_3, E13_6_6 } from "../../capabilities/pcf/handles.ts";
import { E9_1_4 } from "../../finance/pcf/handles.ts";
import { E8_7_3, E8_7_6 } from "../../it/pcf/handles.ts";
import { E3_5_8 } from "../../marketing-and-sales/pcf/handles.ts";
import { E2_1_1, E2_1_4, E2_3_3 } from "../../products/pcf/handles.ts";
import { E5_3_2, E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { Governance } from "../../metamodel/head-nouns.ts";
import { BusinessModel } from "../../../records/types/business-model.record.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../records/types/delegation.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const BusinessModelGovernanceDecision = owed("business-model-governance", "decision", "a decision kind with no module yet", "business model governance");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const BusinessModelFirstAdopted = owed("business-model-first-adopted", "trigger", "an event with no module yet", "a business model is first adopted");
const DecisionRightsChanged = owed("decision-rights-changed", "trigger", "an event with no module yet", "decision rights change");

// APQC PCF 8.0, element 20955, name: "Establish business model governance"
// APQC PCF 8.0, element 20955, definition: "Creating and implementing a strategy, responsibilities and control mechanisms for managing business models that are timely, efficient and cost-effective."
// Ours, printed from the slots below, name: "Set up the governance of the business model"
// Ours, printed from the slots below, definition: "Set up the governance of the business model, so that decisions about the business model are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the business model governance decision. Who holds each decision is stated by the decision rights record and the delegation record. Each decision is held to the business model governance decision. Whether the rules are kept is seen from nothing, because nothing yet looks for a change made outside the rules. A broken rule is answered by nothing, because no record says what follows a change made outside the rules. The governance itself changes only by the decision rights record and the business model governance decision. It starts when a business model is first adopted or decision rights change. It is held to the decision rights and delegation records. The founder performs it. It records the business model governance decision."
export const e1_4_3: Element = {
  id: "1.4.3", level: 3, parent: E1_4,
  pcf_id: 20955,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.8, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: BusinessModel, words: "the business model" }, {
    decisions: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    rights: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    rules: proposed({ decision: BusinessModelGovernanceDecision }, TEMPLATE_DRAFT),
    watching: proposed({ none: "nothing yet looks for a change made outside the rules" }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "no record says what follows a change made outside the rules" }, TEMPLATE_DRAFT),
    amendment: proposed([{ record: DecisionRights }, { decision: BusinessModelGovernanceDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: BusinessModelGovernanceDecision, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: hole("the design table's Inputs cell for this process is empty"),
  controls: proposed([
    { ref: DecisionRights, source: BUSINESS },
    { ref: Delegation, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: BusinessModelFirstAdopted },
    { kind: "event", ref: DecisionRightsChanged },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E1_4_1,"kind":"control"},{"to":E1_4_2,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E2_1_1,"kind":"control"},{"to":E2_1_4,"kind":"control"},{"to":E2_3_3,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E5_3_2,"kind":"control"},{"to":E8_7_3,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_1_4,"kind":"control"},{"to":E13_2_1,"kind":"control"},{"to":E13_6_3,"kind":"control"},{"to":E13_6_6,"kind":"control"},{"to":E1_3_5,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
