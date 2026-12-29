import { E8_2_3, E8_2_3_2, E8_5_3_7 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { Governance } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ArchitectureConformanceComputation, ItAgent, PolicyExceptionRequest } from "../../../../shared/owed.ts";
import { ArchitecturePrinciple } from "../../../../../records/types/architecture-principle.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { ChangeRequest } from "../../../../../records/types/change-request.record.ts";

// APQC PCF 8.0, element 20671, name: "Establish and operate enterprise architecture governance"
// APQC PCF 8.0, element 20671, definition: "Establishing and operating a structure by which an enterprise defines appropriate strategies and ensures development alignment with those strategies. Create and establish the rules, regulations, policies, and standards that will govern the individual components of the IT architecture, as well as the architecture in its entirety."
// Ours, printed from the slots below, name: "Run the governance of departures from the rules for building systems"
// Ours, printed from the slots below, definition: "Run the governance of departures from the rules for building systems, so that decisions about departures from the rules for building systems are made by the right party, under known rules, and can be checked and changed. The decisions it governs are a policy exception request that activity 8.2.3.2 raises. Who holds each decision is stated by the decision rights record. Each decision is held to the architecture principle record. Whether the rules are kept is seen from architecture conformance, which activity 8.5.3.7 computes. A broken rule is answered by a policy exception request that activity 8.2.3.2 raises. The governance itself changes only by the decision rights record. It starts when the architecture principle record is written. It reads the architecture principle, configuration item, connection, decision rights and change request records. It is held to the decision rights record. The IT agent performs it. It writes the decision rights, request and decision record records. It raises a policy exception request."
export const e8_2_3_2: Element = {
  id: "8.2.3.2", level: 4, parent: E8_2_3,
  pcf_id: 20671,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(Governance, { of: ArchitecturePrinciple, words: "departures from the rules for building systems" }, {
    decisions: proposed({ request: PolicyExceptionRequest, raised_by: E8_2_3_2 }, TEMPLATE_DRAFT),
    rights: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    rules: proposed({ record: ArchitecturePrinciple }, TEMPLATE_DRAFT),
    watching: proposed({ computed: ArchitectureConformanceComputation, from: E8_5_3_7 }, TEMPLATE_DRAFT),
    remedy: proposed({ request: PolicyExceptionRequest, raised_by: E8_2_3_2 }, TEMPLATE_DRAFT),
    amendment: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: PolicyExceptionRequest, type: "stored", place: "inside" },
    { record: DecisionRights, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ArchitecturePrinciple, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: DecisionRights, place: "inside" },
    { record: ChangeRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
