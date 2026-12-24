import { E8_7_5_10, E8_7_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision, SupportDemandComputation } from "../../../../shared/owed.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20923, name: "Provide IT resolution capabilities"
// APQC PCF 8.0, element 20923, definition: "Providing the necessary skills and competencies required to efficiently provide IT resolution through the support structure."
// Ours, printed from the slots below, name: "Provide the capability for solving the IT problems people bring"
// Ours, printed from the slots below, definition: "Provide the capability for solving the IT problems people bring, so that the business can do what solving the IT problems people bring asks of it when it is needed. What it lets the business do is stated by the support policy record. How well it can do it today is stated by support demand, which activity 8.7.5.10 computes. How well it needs to is stated by the support policy record. It rests on the IT support model decision, the team plan record and the knowledge article record. What the shortfall costs is stated by nothing, because no record puts a cost on an IT problem left unsolved. Who answers for it is stated by the team plan record. It starts when a person asks for help, an agent asks for help or a connection fails. It reads the support policy record. The IT agent performs it. It writes the service request record."
export const e8_7_8_2: Element = {
  id: "8.7.8.2", level: 4, parent: E8_7_8,
  pcf_id: 20923,
  verb: { generic: proposed("modify", JEV_GENERIC_VERB, 0.32), content: proposed("provide", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: ServiceRequest, words: "solving the IT problems people bring" }, {
    does: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    level: proposed({ computed: SupportDemandComputation, from: E8_7_5_10 }, TEMPLATE_DRAFT),
    needed: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    rests_on: proposed([{ decision: ItSupportModelDecision }, { record: TeamPlan }, { record: KnowledgeArticle }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record puts a cost on an IT problem left unsolved" }, TEMPLATE_DRAFT),
    owner: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: ServiceRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([{ record: SupportPolicy, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
