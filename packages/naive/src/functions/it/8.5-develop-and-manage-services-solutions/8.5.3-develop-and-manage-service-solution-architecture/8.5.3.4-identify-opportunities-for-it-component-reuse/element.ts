import { E8_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, SolutionArchitectureDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Requirement } from "../../../../../records/types/requirement.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";

// APQC PCF 8.0, element 20803, name: "Identify opportunities for IT component reuse"
// APQC PCF 8.0, element 20803, definition: "Identification of opportunities for reusing IT components so that they can be cost-effective and efficient."
// Ours, printed from the slots below, name: "Find each idea for reusing software the business already has"
// Ours, printed from the slots below, definition: "Find each idea for reusing software the business already has, so that a good idea for reusing software the business already has is not lost, and a weak one is dropped early. The thing itself is stated by the configuration item record and the connection record. Who had it is stated by nothing, because no record says who first saw that a part could be used again. The need it would meet is stated by the requirement record. What it could be worth is stated by nothing, because nothing works out what using a part again would save. The cheapest way to find out is stated by nothing, because no record holds a small trial of using a part again. Whether it is taken up, kept or dropped is stated by the solution architecture decision. It starts when the configuration item record is written, the connection record is written or the requirement record is written. It reads the configuration item, connection, requirement and decision record records. It is held to the decision rights record. The IT agent performs it. It writes the request record. It records the solution architecture decision."
export const e8_5_3_4: Element = {
  id: "8.5.3.4", level: 4, parent: E8_5_3,
  pcf_id: 20803,
  verb: { generic: proposed("separate", JEV_GENERIC_VERB, 0.55), content: proposed("find", TEMPLATE_DRAFT) },
  object: proposed(objectOf(IdeaTemplate, { of: ConfigurationItem, words: "reusing software the business already has" }, {
    what: proposed([{ record: ConfigurationItem }, { record: Connection }], TEMPLATE_DRAFT),
    from: proposed({ none: "no record says who first saw that a part could be used again" }, TEMPLATE_DRAFT),
    need: proposed({ record: Requirement }, TEMPLATE_DRAFT),
    worth: proposed({ none: "nothing works out what using a part again would save" }, TEMPLATE_DRAFT),
    test: proposed({ none: "no record holds a small trial of using a part again" }, TEMPLATE_DRAFT),
    fate: proposed({ decision: SolutionArchitectureDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: SolutionArchitectureDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ConfigurationItem, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Requirement, place: "inside" },
    { record: DecisionRecord, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
