import { E7_5_2, E7_5_2_1, E7_5_2_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BenefitReconciliationComputation, HumanCapitalAgent, PayBenefitsRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { BenefitEnrollment } from "../../../../../records/types/benefit-enrollment.record.ts";
import { CompensationPlan } from "../../../../../records/types/compensation-plan.record.ts";

// APQC PCF 8.0, element 10504, name: "Deliver employee benefits program"
// APQC PCF 8.0, element 10504, definition: "Implementing the programs that specify employee benefits, other than salary provided, such as those concerning medical care, death, and disability."
// Ours, printed from the slots below, name: "Deliver the program for employee benefits such as health and disability cover"
// Ours, printed from the slots below, definition: "Deliver the program for employee benefits such as health and disability cover, so that the separate work on employee benefits such as health and disability cover adds up to one lasting benefit. The benefit it serves is stated by the compensation plan record. The work it holds together is stated by the connection record and a request to pay benefits that activity 7.5.2.1 raises. Who takes part is stated by the benefit enrollment record. The rules it runs by are stated by the compensation plan record. The money it may use is stated by the compensation plan record. Whether the benefit comes is seen from benefit reconciliation, which activity 7.5.2.4 computes. It is changed or ended only by the decision rights record. It starts when a person joins, a person has a life event or the benefits enrollment window opens. It reads the compensation plan, benefit enrollment and connection records. It is held to the decision rights record. The human capital agent performs it. It raises a request to pay benefits."
export const e7_5_2_1: Element = {
  id: "7.5.2.1", level: 4, parent: E7_5_2,
  pcf_id: 10504,
  verb: { generic: proposed("manage", TEMPLATE_DRAFT), content: proposed("deliver", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: CompensationPlan, words: "employee benefits such as health and disability cover" }, {
    benefit: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    work: proposed([{ record: Connection }, { request: PayBenefitsRequest, raised_by: E7_5_2_1 }], TEMPLATE_DRAFT),
    members: proposed({ record: BenefitEnrollment }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    progress: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: PayBenefitsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: BenefitEnrollment, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E7_5_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
