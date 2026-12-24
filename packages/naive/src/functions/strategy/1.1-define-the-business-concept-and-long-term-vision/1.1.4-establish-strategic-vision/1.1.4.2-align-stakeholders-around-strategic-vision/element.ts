import { BUSINESS } from "../../../../../core/element-id.ts";
import { type Element, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { StakeholderTemplate } from "../../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../../metamodel/sources.ts";
import { AlignmentMap, StakeholderList } from "../../../../shared/owed.ts";
import { fromParent } from "../../from-parent.ts";
import { E1_1_4, E1_1_4_2 } from "../../../handles.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Vision } from "../../../../../records/types/vision.record.ts";

const TheBusiness = { of: BUSINESS, words: "the business" };
const Relationship = owed("relationship", "record-type", "the relationships view (C3) keeps one for each party in each role; its schema is not built");
const StakeholderAnalysis = owed("stakeholder-analysis", "record-type", "no record type says for the whole business what a party stands to gain or lose, how much it can do and what the business owes it; the project stakeholder register says all three for one project");
const StakeholderAlignment = owed("stakeholder-alignment", "computation", "worked out from the evidence of each relationship against the stakeholder profile (C3, decided 2026-12-15); its computation module is not built");

// APQC PCF 8.0, element 10035, name: "Align stakeholders around strategic vision"
// APQC PCF 8.0, element 10035, definition: "Orienting those entities, associated with the organization that have a direct bearing on its operations and output, in a way that advances its strategic vision. Map all stakeholders in strategic configurations, within the architectural layout of the marketplace, and position the organization relative to them. (This exercise is undertaken by senior strategy personnel, drawing upon the process Define a business concept and long-term vision [17040].)"
// Ours, printed from the slots below, name: "Align each stakeholder of the business"
// Ours, printed from the slots below, definition: "Align each stakeholder of the business, so that those who can affect the business, or are affected by it, are known and answered in time. The person or organization is stated by the party record. The role it holds is stated by the relationship record and the stakeholder profile record that activity 1.1.4.2 writes. What it stands to gain or lose is stated by the stakeholder analysis record. How much it can do is stated by the stakeholder analysis record. How far it agrees today is stakeholder alignment, which venture 0 computes. What the business owes it is stated by the stakeholder analysis record. It reads the vision, people and stakeholder list records. It writes the stakeholder profile record. It compiles alignment map."
export const e1_1_4_2: Element = {
  id: "1.1.4.2", level: 4, parent: E1_1_4,
  pcf_id: 10035,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.66), content: proposed("align", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StakeholderTemplate, TheBusiness, {
    party: { record: Party },
    role_held: [{ record: Relationship }, { record: fromParent.StakeholderProfile, writer: E1_1_4_2 }],
    interest: { record: StakeholderAnalysis },
    influence: { record: StakeholderAnalysis },
    position: { computed: StakeholderAlignment, from: BUSINESS },
    owed: { record: StakeholderAnalysis },
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: fromParent.StakeholderProfile, type: "stored", place: "inside" },
    { record: AlignmentMap, type: "compiled", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored", "compiled"], VIEW_DRAFT),
  inputs: proposed([
    { record: Vision, place: "inside" },
    { record: People, place: "inside" },
    { record: StakeholderList, place: "inside" },
  ], VIEW_DRAFT),
  controls: hole("the view names the controls of the process, not of its activities"),
  mechanism: hole("an activity performs nothing; each task of its program names who performs it (B15)"),
  trigger: hole("the view names what starts the process, not what opens each activity"),
  conditions: hole("not derived yet"),
  purpose: proposed("to know those who can affect the business, or are affected by it, and to answer them in time", TEMPLATE_DRAFT),
  arrows: hole("not derived yet"),
};
