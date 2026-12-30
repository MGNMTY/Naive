import { E13_5_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, KmStrategyDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Team } from "../../../../../records/types/team.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11102, name: "Define roles and accountability of core group versus operating units"
// APQC PCF 8.0, element 11102, definition: "Clearly determining the roles and responsibilities of all personnel involved in the management of the organization's corpus of knowledge. Flesh out the roles and responsibilities of the KM core group, as well as the operational staff involved in the upkeep of the knowledge management program."
// Ours, printed from the slots below, name: "Define each role in the core team and the working teams that keep knowledge"
// Ours, printed from the slots below, definition: "Define each role in the core team and the working teams that keep knowledge, so that every part of the core team and the working teams that keep knowledge has one holder who knows it is theirs. What its holder answers for is stated by the KM strategy decision. What its holder may decide is stated by the decision rights record. What its holder must be able to do is stated by nothing, because nothing written says what these people must be able to do. Who holds it is stated by the people record and the team record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no stand-in is named for these roles. It starts when the intake of a new business is finished or the KM assessment shows a gap. It reads the goal and knowledge article records. It is held to the decision rights record. The founder performs it. It writes the request record. It records the KM strategy decision."
export const e13_5_1_2: Element = {
  id: "13.5.1.2", level: 4, parent: E13_5_1,
  pcf_id: 11102,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.37), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: KnowledgeArticle, words: "the core team and the working teams that keep knowledge" }, {
    does: proposed({ decision: KmStrategyDecision }, TEMPLATE_DRAFT),
    may: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    needs: proposed({ none: "nothing written says what these people must be able to do" }, TEMPLATE_DRAFT),
    holder: proposed([{ record: People }, { record: Team }], TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no stand-in is named for these roles" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: KmStrategyDecision, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Goal, place: "inside" },
    { record: KnowledgeArticle, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E13_5_1 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
