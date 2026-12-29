import { E7_6_2, E7_6_2_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AccessReviewComputation, EndSponsoredWorkersRequest, HumanCapitalAgent, RevokeAccessRequestRequest, SeparationDecision } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Departure } from "../../../../../records/types/departure.record.ts";

// APQC PCF 8.0, element 21710, name: "Manage offboarding"
// APQC PCF 8.0, element 21710, definition: "Coordinating activities related to employee departures, including transitions, knowledge transfer, and administrative actions, to support orderly and compliant workforce exits."
// Ours, printed from the slots below, name: "Run the process for closing out a person who leaves"
// Ours, printed from the slots below, definition: "Run the process for closing out a person who leaves, so that closing out a person who leaves comes out the same way each time, whoever does the work. What starts it is stated by the separation decision. What it takes in is stated by the people record and the connection record. The steps are stated by nothing, because the steps for handing over work and closing access are not written down yet. The rules it is held to are stated by the decision rights record. What comes out is stated by the people record, a request to revoke access that activity 7.6.2.3 raises and a request to end sponsored workers that activity 7.6.2.3 raises. Whether it goes right is seen from access review, which process 8.3.8 computes. Who answers for it is stated by the delegation record. It starts when a person asks to leave, a leave starts or a separation is decided. It reads the people, connection and separation records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the people and departure records. It raises a request to revoke access and a request to end sponsored workers."
export const e7_6_2_3: Element = {
  id: "7.6.2.3", level: 4, parent: E7_6_2,
  pcf_id: 21710,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ProcessTemplate, { of: People, words: "closing out a person who leaves" }, {
    start: proposed({ decision: SeparationDecision }, TEMPLATE_DRAFT),
    uses: proposed([{ record: People }, { record: Connection }], TEMPLATE_DRAFT),
    steps: proposed({ none: "the steps for handing over work and closing access are not written down yet" }, TEMPLATE_DRAFT),
    rules: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    result: proposed([{ record: People }, { request: RevokeAccessRequestRequest, raised_by: E7_6_2_3 }, { request: EndSponsoredWorkersRequest, raised_by: E7_6_2_3 }], TEMPLATE_DRAFT),
    watched: proposed({ computed: AccessReviewComputation }, TEMPLATE_DRAFT),
    owner: proposed({ record: Delegation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: People, type: "stored", place: "inside" },
    { record: RevokeAccessRequestRequest, type: "stored", place: "inside" },
    { record: EndSponsoredWorkersRequest, type: "stored", place: "inside" },
    { record: Departure, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: People, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SeparationDecision, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_6_2 },
    { ref: Delegation, source: E7_6_2 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("support orderly", DEFINITION_CUE, 0.96, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
