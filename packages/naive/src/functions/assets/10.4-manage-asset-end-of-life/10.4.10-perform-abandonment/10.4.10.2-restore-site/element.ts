import { E10_4_10 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProjectTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AssetsAgent, LeasesRestorationAndHandoverTermsControl } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Lease } from "../../../../../records/types/lease.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { SiteClosure } from "../../../../../records/types/site-closure.record.ts";
import { WorkOrder } from "../../../../../records/types/work-order.record.ts";

// APQC PCF 8.0, element 13132, name: "Restore site"
// APQC PCF 8.0, element 13132, definition: "Performing remediation or restoration activities."
// Ours, printed from the slots below, name: "Carry out the project for putting a site back as the lease or the law requires"
// Ours, printed from the slots below, definition: "Carry out the project for putting a site back as the lease or the law requires, so that putting a site back as the lease or the law requires is finished once, on time, for what was agreed. What it makes is stated by the lease record and the obligation record. What is in it and out of it is stated by the work order record. When it starts and ends is stated by the work order record and the lease record. The money and hours it may use are stated by the work order record. Who works on it is stated by the work order record. What could stop it is stated by the risk record. The result is accepted only by the decision rights record. It starts when the founder decides to leave a site. It reads the lease and obligation records. It is held to the lease's restoration and handover terms and decision rights records. The assets agent performs it. It writes the work order and site closure records."
export const e10_4_10_2: Element = {
  id: "10.4.10.2", level: 4, parent: E10_4_10,
  pcf_id: 13132,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("carry out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProjectTemplate, { of: WorkOrder, words: "putting a site back as the lease or the law requires" }, {
    result: proposed([{ record: Lease }, { record: Obligation }], TEMPLATE_DRAFT),
    scope: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    dates: proposed([{ record: WorkOrder }, { record: Lease }], TEMPLATE_DRAFT),
    cost: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    people: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    risks: proposed({ record: Risk }, TEMPLATE_DRAFT),
    accepted_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: WorkOrder, type: "stored", place: "inside" },
    { record: SiteClosure, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Lease, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: LeasesRestorationAndHandoverTermsControl, source: E10_4_10 },
    { ref: DecisionRights, source: E10_4_10 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
