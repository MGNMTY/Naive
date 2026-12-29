import { E8_3_1, E8_3_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, RiskEntryRequest } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Incident } from "../../../../../records/types/incident.record.ts";

// APQC PCF 8.0, element 20713, name: "Identify and evaluate IT risk"
// APQC PCF 8.0, element 20713, definition: "Developing a timely and continuous process to identify and evaluate activities that might hinder IT operations or an IT project's goals."
// Ours, printed from the slots below, name: "Find each risk to IT operations and IT projects"
// Ours, printed from the slots below, definition: "Find each risk to IT operations and IT projects, so that what could harm IT operations and IT projects is answered before it happens. What could happen is stated by a risk entry request that activity 8.3.1.8 raises. What would cause it is stated by a risk entry request that activity 8.3.1.8 raises. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, connection, configuration item and incident records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the request record. It raises a risk entry request."
export const e8_3_1_8: Element = {
  id: "8.3.1.8", level: 4, parent: E8_3_1,
  pcf_id: 20713,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.64), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "IT operations and IT projects" }, {
    event: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_8 }, TEMPLATE_DRAFT),
    source: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_8 }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: Incident, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
