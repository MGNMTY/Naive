import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ConsensusForecastAndMethodDecision, DemandForecastRequest, SupplyChainAgent } from "../../../../shared/owed.ts";
import { E4_1_2, E4_1_2_2 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { Permission } from "../../../../../records/types/permission.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10236, name: "Collaborate demand with customers"
// APQC PCF 8.0, element 10236, definition: "Working closely with the organization's customers to understand their drives and behavior, with the objective of estimating future demand. Reach out to customers through various means to understand their behavior patterns, usage elasticity, and degree of variability--and ultimately determine demand for each offering."
// Ours, printed from the slots below, name: "Gather the information about what customers say they expect to buy"
// Ours, printed from the slots below, definition: "Gather the information about what customers say they expect to buy, so that anyone who may see it can rely on what is on record about what customers say they expect to buy. What it says is stated by a demand forecast request that activity 4.1.2.2 raises. Where it comes from is stated by the relationship record and the opportunity record. What it is used for is stated by the consensus forecast and method decision. That it is right is shown by the sales order record. Who may see and change it is stated by the permission record. How long it is kept is stated by nothing, because no rule for keeping or deleting it is written yet. It starts when a period ends, a sales order lands outside the forecast band or a person switches on planning and aligning supply chain resources. It reads the relationship, opportunity and sales order records. It is held to the function switch and decision rights records. The supply chain agent performs it. It raises a demand forecast request."
export const e4_1_2_2: Element = {
  id: "4.1.2.2", level: 4, parent: E4_1_2,
  pcf_id: 10236,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.33), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Relationship, words: "what customers say they expect to buy" }, {
    holds: proposed({ request: DemandForecastRequest, raised_by: E4_1_2_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Relationship }, { record: Opportunity }], TEMPLATE_DRAFT),
    used_for: proposed({ decision: ConsensusForecastAndMethodDecision }, TEMPLATE_DRAFT),
    correct: proposed({ record: SalesOrder }, TEMPLATE_DRAFT),
    access: proposed({ record: Permission }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "no rule for keeping or deleting it is written yet" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DemandForecastRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Relationship, place: "inside" },
    { record: Opportunity, place: "inside" },
    { record: SalesOrder, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: SupplyChainAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
