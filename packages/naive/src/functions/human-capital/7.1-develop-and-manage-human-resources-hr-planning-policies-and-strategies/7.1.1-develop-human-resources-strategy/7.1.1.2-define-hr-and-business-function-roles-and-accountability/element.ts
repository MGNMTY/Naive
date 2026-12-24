import { E7_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10419, name: "Define HR and business function roles and accountability"
// APQC PCF 8.0, element 10419, definition: "Outlining the charge and duty of the HR function by defining its responsibility areas, as well as ensuring its accountability. Establish the HR function by laying out the roles and responsibilities for this function and the rules and regulations guiding HR. Define the goals and objectives of the HR, as well as a mission and vision for this function. Create a mechanism involving a set of policies, code of conduct, and institutional procedure to ensure HR accountability."
// Ours, printed from the slots below, name: "Define each role in managing people, in the HR team and in every other team"
// Ours, printed from the slots below, definition: "Define each role in managing people, in the HR team and in every other team, so that every part of managing people, in the HR team and in every other team has one holder who knows it is theirs. What its holder answers for is stated by the team plan record. What its holder may decide is stated by the team plan record and the decision rights record. What its holder must be able to do is stated by the skill record. Who holds it is stated by the people record. Who oversees it is stated by the team plan record. Who stands in is stated by the team plan record. It starts when the intake of a new business is finished, a goal changes or Strategy asks for a team plan. It reads the team plan and people records. It is held to the decision rights and delegation records. The human capital agent performs it. It writes the team plan record."
export const e7_1_1_2: Element = {
  id: "7.1.1.2", level: 4, parent: E7_1_1,
  pcf_id: 10419,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: TeamPlan, words: "managing people, in the HR team and in every other team" }, {
    does: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    may: proposed([{ record: TeamPlan }, { record: DecisionRights }], TEMPLATE_DRAFT),
    needs: proposed({ record: Skill }, TEMPLATE_DRAFT),
    holder: proposed({ record: People }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cover: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TeamPlan, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TeamPlan, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E7_1_1 },
    { ref: Delegation, source: E7_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("ensure HR accountability", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
