import { E13_10_1_1 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { Governance } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CapabilitiesAgent, LongTermStrategy, SustainabilityPolicyDecision } from "../../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { Decision } from "../../../../../../records/types/decision.record.ts";
import { Metric } from "../../../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../../../records/types/obligation.record.ts";

// APQC PCF 8.0, element 21592, name: "Define sustainability governance requirements"
// APQC PCF 8.0, element 21592, definition: "Defining governance requirements for sustainability. Include structure, roles, alignment to organization models, processes and standards to be applied."
// Ours, printed from the slots below, name: "Define the governance of sustainability"
// Ours, printed from the slots below, definition: "Define the governance of sustainability, so that decisions about sustainability are made by the right party, under known rules, and can be checked and changed. The decisions it governs are the sustainability policy decision. Who holds each decision is stated by the decision rights record. Each decision is held to the long term strategy record and the obligation record. Whether the rules are kept is seen from the metric record. A broken rule is answered by nothing, because nothing written says what follows when a sustainability rule is broken. The governance itself changes only by the decision rights record. It starts when Strategy's sustainability strategy is accepted or a disclosure duty arises. It reads the long term strategy and obligation records. It is held to the publication policy record. The capabilities agent performs it. It records the sustainability policy decision."
export const e13_10_1_1_2: Element = {
  id: "13.10.1.1.2", level: 5, parent: E13_10_1_1,
  pcf_id: 21592,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(Governance, { of: Decision, words: "sustainability" }, {
    decisions: proposed({ decision: SustainabilityPolicyDecision }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed([{ record: LongTermStrategy }, { record: Obligation }], TEMPLATE_DRAFT),
    watching: proposed({ record: Metric }, TEMPLATE_DRAFT),
    remedy: proposed({ none: "nothing written says what follows when a sustainability rule is broken" }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SustainabilityPolicyDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: LongTermStrategy, place: "inside" },
    { record: Obligation, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
