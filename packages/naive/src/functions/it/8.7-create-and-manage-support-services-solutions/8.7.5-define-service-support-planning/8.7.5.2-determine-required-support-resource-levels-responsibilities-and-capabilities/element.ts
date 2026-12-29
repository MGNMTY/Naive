import { E8_7_5, E8_7_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, hole, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate, RoleTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../../../metamodel/sources.ts";
import { HrCostComputation, ItAgent, SupportDemand, SupportDemandComputation } from "../../../../shared/owed.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Skill } from "../../../../../records/types/skill.record.ts";
import { SupportPolicy } from "../../../../../records/types/support-policy.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";

// APQC PCF 8.0, element 20897, name: "Determine required support resource levels, responsibilities, and capabilities"
// APQC PCF 8.0, element 20897, definition: "Determining levels of required support resources along with their responsibilities, and capabilities to resolve IT issues. Evaluate and ensure that support resources are fulfilling their responsibilities n a timely manner."
// Ours, printed from the slots below, name: "Determine each role in IT support"
// Ours, printed from the slots below, definition: "Determine each role in IT support, so that every part of IT support has one holder who knows it is theirs. What its holder answers for is stated by the team plan record. What its holder may decide is stated by the team plan record. What its holder must be able to do is stated by the team plan record and the skill record. Who holds it is stated by the team plan record. Who oversees it is stated by the people record. Who stands in is stated by nothing, because no record names a stand-in for a support role. Its other object is the resources for staffing IT support, so that the work of staffing IT support is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by support demand, which activity 8.7.5.1 computes. What is there is stated by the team plan record. When it is needed is stated by the team plan record. Where it comes from is stated by the team plan record. What it costs is stated by hr cost, which activity 7.1.1.5 computes. What happens when there is not enough is stated by nothing, because no record says what happens when support has too few people. It starts when the support demand record is written. It reads the support demand, support policy, team plan, service and service request records. The IT agent performs it. It writes the request record."
export const e8_7_5_2: Element = {
  id: "8.7.5.2", level: 4, parent: E8_7_5,
  pcf_id: 20897,
  verb: { generic: proposed("decide", TEMPLATE_DRAFT), content: proposed("determine", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RoleTemplate, { of: TeamPlan, words: "IT support" }, {
    does: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    may: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    needs: proposed([{ record: TeamPlan }, { record: Skill }], TEMPLATE_DRAFT),
    holder: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    reports_to: proposed({ record: People }, TEMPLATE_DRAFT),
    cover: proposed({ none: "no record names a stand-in for a support role" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ResourceTemplate, { of: TeamPlan, words: "staffing IT support" }, {
      what: proposed({ computed: SupportDemandComputation, from: E8_7_5_1 }, TEMPLATE_DRAFT),
      have: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      when: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      from: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
      cost: proposed({ computed: HrCostComputation }, TEMPLATE_DRAFT),
      short: proposed({ none: "no record says what happens when support has too few people" }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: proposed([
    { record: SupportDemand, place: "inside" },
    { record: SupportPolicy, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: Service, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
