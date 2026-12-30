import { E8_3_1, E8_3_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, RiskEntryRequest } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20710, name: "Establish risk ownership"
// APQC PCF 8.0, element 20710, definition: "Establish an individual or a group who is ultimately accountable for ensuring that IT risks are managed appropriately."
// Ours, printed from the slots below, name: "Make the decision about who answers for each IT risk"
// Ours, printed from the slots below, definition: "Make the decision about who answers for each IT risk, so that the choice about who answers for each IT risk is made once, by the one who may make it, for reasons that can be read later. The question is stated by the risk record. What could be chosen is stated by the people record. The options are judged by nothing, because no rule says what makes a person the right owner for an IT risk. What is known about each option is stated by the risk record and the configuration item record. Who may decide is stated by the decision rights record. What follows from it is stated by a risk entry request that activity 8.3.1.4 raises. It starts when the intake of a new business is finished, an obligation is added or a connection is added. It reads the risk, configuration item and people records. It is held to the decision rights and delegation records. The IT agent performs it. It writes the request record. It raises a risk entry request."
export const e8_3_1_4: Element = {
  id: "8.3.1.4", level: 4, parent: E8_3_1,
  pcf_id: 20710,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.78, ["stable"]), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: Risk, words: "who answers for each IT risk" }, {
    question: proposed({ record: Risk }, TEMPLATE_DRAFT),
    options: proposed({ record: People }, TEMPLATE_DRAFT),
    criteria: proposed({ none: "no rule says what makes a person the right owner for an IT risk" }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Risk }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    decider: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    consequences: proposed({ request: RiskEntryRequest, raised_by: E8_3_1_4 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: RiskEntryRequest, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
