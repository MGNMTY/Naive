import { E8_4_1, E8_4_3_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataCapability, DataLifecycleConformanceComputation, DataObjectivesAndGovernanceDecision, Founder } from "../../../../shared/owed.ts";
import { CorrectiveAction } from "../../../../../records/types/corrective-action.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { People } from "../../../../../records/types/people.record.ts";

// APQC PCF 8.0, element 20768, name: "Establish data, information, and analytic governance"
// APQC PCF 8.0, element 20768, definition: "Creating a set of guidelines that ensure effective and efficient use of IT. Define data, information, and analytic governance to reach the organization's goal."
// Ours, printed from the slots below, name: "Set up the governance of what data the business holds and who may move it"
// Ours, printed from the slots below, definition: "Set up the governance of what data the business holds and who may move it, so that decisions about what data the business holds and who may move it are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the data objectives and governance decision. Who holds each decision is stated by the decision rights record. Each decision is held to the policy record. Whether the rules are kept is seen from data lifecycle conformance, which activity 8.4.3.2 computes. A broken rule is answered by the corrective action record. The governance itself changes only by the decision rights record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the knowledge sources, data capability, decision rights, venture data model and people records. It is held to the decision rights record. The founder performs it. It writes the decision rights record. It records the data objectives and governance decision."
export const e8_4_1_2: Element = {
  id: "8.4.1.2", level: 4, parent: E8_4_1,
  pcf_id: 20768,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: DataObjectivesAndGovernanceDecision, words: "what data the business holds and who may move it" }, {
    decisions: proposed({ decision: DataObjectivesAndGovernanceDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    watching: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    remedy: proposed({ record: CorrectiveAction }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataObjectivesAndGovernanceDecision, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: DataCapability, place: "inside" },
    { record: DecisionRights, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E8_4_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
