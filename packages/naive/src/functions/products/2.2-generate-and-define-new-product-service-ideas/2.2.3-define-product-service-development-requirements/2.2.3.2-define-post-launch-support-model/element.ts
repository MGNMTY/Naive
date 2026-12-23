import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_3, E2_2_3_2 } from "../../../handles.ts";
import { ProductsAgent, SupportModelRequest, TermEngineControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { ProductCapability } from "../../../../../records/types/product-capability.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 16815, name: "Define post launch support model"
// APQC PCF 8.0, element 16815, definition: "Defining SLAs (Service Level Agreement) and service level KPIs (Key Performance Indicator)."
// Ours, printed from the slots below, name: "Define each requirement of the support customers get after a launch"
// Ours, printed from the slots below, definition: "Define each requirement of the support customers get after a launch, so that whoever makes the support customers get after a launch, and whoever checks it, mean the same thing by done. What must hold is stated by the requirement record and a support model request that activity 2.2.3.2 raises. Where it comes from is stated by the support case record and the support policy record. What must meet it is stated by the support policy record and the service level record. By when it must hold is stated by the requirement record. That it holds is shown by the service level record. It is changed or dropped only by the decision rights record. It starts when a capability is proposed with a score above the line, an obligation changes or the support policy changes. It reads the requirement, product capability, support policy and support case records. It is held to the term engine (EE-095) for classification terms record. The products agent performs it. It writes the requirement record. It raises a support model request."
export const e2_2_3_2: Element = {
  id: "2.2.3.2", level: 4, parent: E2_2_3,
  pcf_id: 16815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: SupportPolicy, words: "the support customers get after a launch" }, {
    must_hold: proposed([{ record: Requirement }, { request: SupportModelRequest, raised_by: E2_2_3_2 }], TEMPLATE_DRAFT),
    asked_by: proposed([{ record: SupportCase }, { record: SupportPolicy }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: SupportPolicy }, { record: ServiceLevel }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Requirement, type: "stored", place: "inside" },
    { record: SupportModelRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: ProductCapability, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: SupportCase, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: TermEngineControl, source: E2_2_3 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
