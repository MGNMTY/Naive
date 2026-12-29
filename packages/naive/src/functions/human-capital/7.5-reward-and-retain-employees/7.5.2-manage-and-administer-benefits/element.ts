import { BUSINESS } from "../../../../core/element-id.ts";
import { E13_7_3, E13_8_6 } from "../../../capabilities/handles.ts";
import { E7_5, E7_5_2_1, E7_5_2_4, E7_7_1 } from "../../handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { BenefitReconciliation, BenefitReconciliationComputation, HumanCapitalAgent, PayBenefitsRequest, PersonJoined } from "../../../shared/owed.ts";
import { owed } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { MoneySummary } from "../../../../records/types/money-summary.record.ts";
import { People } from "../../../../records/types/people.record.ts";
import { BenefitClaim } from "../../../../records/types/benefit-claim.record.ts";
import { BenefitEnrollment } from "../../../../records/types/benefit-enrollment.record.ts";
import { CompensationPlan } from "../../../../records/types/compensation-plan.record.ts";

const LifeEventHappened = owed("life-event-happened", "trigger", "an event with no module yet", "a person has a life event");
const EnrollmentWindowOpened = owed("enrollment-window-opened", "trigger", "a schedule with no module yet", "the benefits enrollment window opens");

// APQC PCF 8.0, element 10495, name: "Manage and administer benefits"
// APQC PCF 8.0, element 10495, definition: "Managing and ensuring benefits enrollment by the employees. Process any benefit claims made by the employees. Balance the estimated amount and entitled amount of benefits."
// Ours, printed from the slots below, name: "Manage the process for giving employees their benefits"
// Ours, printed from the slots below, definition: "Manage the process for giving employees their benefits, so that giving employees their benefits comes out the same way each time, whoever does the work. What starts it is stated by the people record. What it takes in is stated by the compensation plan record and the people record. The steps are stated by nothing, because the steps for giving employees their benefits are not written down yet. The rules it is held to are stated by the compensation plan record. What comes out is stated by the benefit enrollment record and a request to pay benefits that activity 7.5.2.1 raises. Whether it goes right is seen from benefit reconciliation, which activity 7.5.2.4 computes. Who answers for it is stated by nothing, because no record says who answers for giving employees their benefits. It starts when a person joins, a person has a life event or the benefits enrollment window opens. It reads the compensation plan, people, connection and money summary records. It is held to the decision rights record. The human capital agent performs it. It writes the benefit enrollment and benefit claim records. It raises a request to pay benefits. It computes benefit reconciliation."
export const e7_5_2: Element = {
  id: "7.5.2", level: 3, parent: E7_5,
  pcf_id: 10495,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.93, ["stable"]), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: BenefitEnrollment, words: "giving employees their benefits" }, {
    start: proposed({ record: People }, TEMPLATE_DRAFT),
    uses: proposed([{ record: CompensationPlan }, { record: People }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for giving employees their benefits are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: CompensationPlan }, TEMPLATE_DRAFT),
    result: proposed([{ record: BenefitEnrollment }, { request: PayBenefitsRequest, raised_by: E7_5_2_1 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: BenefitReconciliationComputation, from: E7_5_2_4 }, TEMPLATE_DRAFT),
    owner: proposed({ none: "no record says who answers for giving employees their benefits" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: BenefitEnrollment, type: "stored", place: "inside" },
    { record: BenefitReconciliation, type: "computed", place: "inside", by: BenefitReconciliationComputation },
    { record: PayBenefitsRequest, type: "stored", place: "inside" },
    { record: BenefitClaim, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored","computed"], VIEW_DRAFT),
  inputs: proposed([
    { record: CompensationPlan, place: "inside" },
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: MoneySummary, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([{ ref: DecisionRights, source: BUSINESS }], VIEW_DRAFT),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: PersonJoined },
    { kind: "event", ref: LifeEventHappened },
    { kind: "schedule", ref: EnrollmentWindowOpened },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_7_3,"kind":"input"},{"to":E7_7_1,"kind":"input"},{"to":E13_8_6,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
