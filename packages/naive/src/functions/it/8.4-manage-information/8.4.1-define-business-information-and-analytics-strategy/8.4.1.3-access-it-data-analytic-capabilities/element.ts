import { E8_4_1, E8_4_1_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataCapability, DataCapabilityComputation, ItAgent } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20769, name: "Access IT data/analytic capabilities"
// APQC PCF 8.0, element 20769, definition: "Determining the request for data accessibility and analysis. Review the details based on internal data security policies and permit data access only if internal policies and data access parameters are met."
// Ours, printed from the slots below, name: "Measure the capability for answering questions from data"
// Ours, printed from the slots below, definition: "Measure the capability for answering questions from data, so that the business can do what answering questions from data asks of it when it is needed. What it lets the business do is stated by data capability, which activity 8.4.1.3 computes. How well it can do it today is stated by data capability, which activity 8.4.1.3 computes. How well it needs to is stated by the requirement record and the goal record. It rests on the knowledge sources record and the connection record. What the shortfall costs is stated by nothing, because no record says what a question left without data costs the business. Who answers for it is stated by the knowledge sources record. It starts when the intake of a new business is finished or a goal needs data the business does not hold. It reads the knowledge sources, connection, service request, venture data model and policy records. It is held to the decision rights record. The IT agent performs it. It writes the decision record, service request and request records. It computes data capability."
export const e8_4_1_3: Element = {
  id: "8.4.1.3", level: 4, parent: E8_4_1,
  pcf_id: 20769,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CapabilityTemplate, { of: KnowledgeSources, words: "answering questions from data" }, {
    does: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    level: proposed({ computed: DataCapabilityComputation, from: E8_4_1_3 }, TEMPLATE_DRAFT),
    needed: proposed([{ record: Requirement }, { record: Goal }], TEMPLATE_DRAFT),
    rests_on: proposed([{ record: KnowledgeSources }, { record: Connection }], TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what a question left without data costs the business" }, TEMPLATE_DRAFT),
    owner: proposed({ record: KnowledgeSources }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: DataCapability, type: "computed", place: "inside", by: DataCapabilityComputation },
    { record: DecisionRecord, type: "stored", place: "inside" },
    { record: ServiceRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: KnowledgeSources, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ServiceRequest, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: Policy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
