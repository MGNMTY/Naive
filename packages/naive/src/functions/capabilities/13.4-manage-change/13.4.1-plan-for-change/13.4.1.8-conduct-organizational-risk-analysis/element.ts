import { E13_4_1, E13_4_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, ChangePlan } from "../../../../shared/owed.ts";
import { OrganizationalChange } from "../../../../../records/types/organizational-change.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11146, name: "Conduct organizational risk analysis"
// APQC PCF 8.0, element 11146, definition: "Looking beyond the immediate consequences of the threat to a critical asset and placing it in the context of what is important to the organization. Identify the impact of threats to critical assets. Create risk evaluation criteria. Evaluate the impact of threats to critical assets. Incorporate probability into the risk analysis."
// Ours, printed from the slots below, name: "Assess each risk to the business while a change is made"
// Ours, printed from the slots below, definition: "Assess each risk to the business while a change is made, so that what could harm the business while a change is made is answered before it happens. What could happen is stated by a request request that activity 13.4.1.8 raises and the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the organizational change record is written or the process record is written. It reads the organizational change, change plan, process and risk records. It is held to the decision rights record. The capabilities agent performs it. It writes the request record."
export const e13_4_1_8: Element = {
  id: "13.4.1.8", level: 4, parent: E13_4_1,
  pcf_id: 11146,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.77, ["stable"]), content: proposed("assess", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "the business while a change is made" }, {
    event: proposed([{ request: Request, raised_by: E13_4_1_8 }, { record: Risk }], TEMPLATE_DRAFT),
    source: proposed({ record: Risk }, TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: OrganizationalChange, place: "inside" },
    { record: ChangePlan, place: "inside" },
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
