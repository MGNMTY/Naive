import { E7_1_2 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { HumanCapitalAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { InternalTerms } from "../../../../../records/types/internal-terms.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Role } from "../../../../../records/types/role.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 10447, name: "Develop and maintain job descriptions"
// APQC PCF 8.0, element 10447, definition: "Creating descriptions for job requisitions. Define the normal components of a job description, such as the overall position description with general areas of responsibility listed, essential functions of the job described with a couple of examples of each, required knowledge, skills, abilities, required education and experience, a description of the physical demands, and a description of the work environment."
// Ours, printed from the slots below, name: "Describe each role in the business"
// Ours, printed from the slots below, definition: "Describe each role in the business, so that every part of the business has one holder who knows it is theirs. What its holder answers for is stated by the role record. What its holder may decide is stated by the role record and the decision rights record. What its holder must be able to do is stated by the role record and the skill record. Who holds it is stated by the people record. Who oversees it is stated by the people record. Who stands in is stated by the team plan record. It starts when the team plan record is written. It reads the role and team plan records. It is held to the internal terms record. The human capital agent performs it. It writes the role record."
export const e7_1_2_16: Element = {
  id: "7.1.2.16", level: 4, parent: E7_1_2,
  pcf_id: 10447,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.97, ["stable"]), content: proposed("describe", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RoleTemplate, { of: Role, words: "the business" }, {
    does: proposed({ record: Role }, TEMPLATE_DRAFT),
    may: proposed([{ record: Role }, { record: DecisionRights }], TEMPLATE_DRAFT),
    needs: proposed([{ record: Role }, { record: Skill }], TEMPLATE_DRAFT),
    holder: proposed({ record: People }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Role, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Role, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InternalTerms, source: E7_1_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: HumanCapitalAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
