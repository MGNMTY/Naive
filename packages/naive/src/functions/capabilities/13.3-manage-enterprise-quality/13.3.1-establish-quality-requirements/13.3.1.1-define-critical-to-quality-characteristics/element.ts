import { E13_3_1, E13_3_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, QualityPlan } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { QualityCharacteristic } from "../../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 17473, name: "Define critical-to-quality characteristics"
// APQC PCF 8.0, element 17473, definition: "Outlining characteristics crucial for managing enterprise quality. Translate broad customer needs into specific, actionable, measurable performance requirements. Define the key measurable characteristics of key products and processes."
// Ours, printed from the slots below, name: "Define each requirement of the features customers care about most"
// Ours, printed from the slots below, definition: "Define each requirement of the features customers care about most, so that whoever makes the features customers care about most, and whoever checks it, mean the same thing by done. What must hold is stated by the quality plan record. Where it comes from is stated by the requirement record, the support case record and the obligation record. What must meet it is stated by the product record and the process record. By when it must hold is stated by the requirement record. That it holds is shown by the quality plan record. It is changed or dropped only by the decision rights record and a request request that activity 13.3.1.1 raises. It starts when a process is published, a requirement is accepted in Products or support cases on one product cross a line. It reads the requirement, product, support case, obligation and process records. It is held to the values record. The capabilities agent performs it. It writes the quality characteristic, metric and request records."
export const e13_3_1_1: Element = {
  id: "13.3.1.1", level: 4, parent: E13_3_1,
  pcf_id: 17473,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.9, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RequirementTemplate, { of: QualityPlan, words: "the features customers care about most" }, {
    must_hold: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    asked_by: proposed([{ record: Requirement }, { record: SupportCase }, { record: Obligation }], TEMPLATE_DRAFT),
    met_by: proposed([{ record: Product }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    check: proposed({ record: QualityPlan }, TEMPLATE_DRAFT),
    changed_by: proposed([{ record: DecisionRights }, { request: Request, raised_by: E13_3_1_1 }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: QualityCharacteristic, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Requirement, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: Obligation, place: "inside" },
    { record: Process, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: Values, source: E13_3_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
