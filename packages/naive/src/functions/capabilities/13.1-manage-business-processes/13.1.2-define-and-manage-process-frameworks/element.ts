import { BUSINESS } from "../../../../core/element-id.ts";
import { E13, E13_1 } from "../../handles.ts";
import { E6_2_2, E6_3_2 } from "../../../customer-service/handles.ts";
import { E9_2_1, E9_2_3, E9_6_1, E9_6_2 } from "../../../finance/handles.ts";
import { E8_7_6, E8_7_8 } from "../../../it/handles.ts";
import { E3_5_4, E3_5_7, E3_5_8 } from "../../../marketing-and-sales/handles.ts";
import { readsAndWritesExist, servesItsParent } from "../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../metamodel/element.ts";
import { ClassificationTemplate } from "../../../metamodel/head-nouns.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../../metamodel/sources.ts";
import { E5_4_2, E5_4_3 } from "../../../service-delivery/handles.ts";
import { AmendmentDecision, CapabilitiesAgent, MembershipTestControl, Need, ProcessFrameworkDocument, ShippedElementModulesControl } from "../../../shared/owed.ts";
import { E4_2_4, E4_3_2 } from "../../../supply-chain/handles.ts";
import { owed } from "../../../../records/record-type.ts";
import { DecisionRights } from "../../../../records/types/decision-rights.record.ts";
import { ElementRetirement } from "../../../../records/types/element-retirement.record.ts";
import { Pcf } from "../../../../records/types/pcf.record.ts";
import { Process } from "../../../../records/types/process.record.ts";
import { ProcessImprovement } from "../../../../records/types/process-improvement.record.ts";

const NeedReachedProposal = owed("need-reached-proposal", "trigger", "an event with no module yet", "a need reaches a proposal");
const ElementRetirementRequested = owed("element-retirement-requested", "trigger", "a request with no module yet", "a person asks to retire an element");
const FrameworkImprovementFound = owed("framework-improvement-found", "trigger", "an event with no module yet", "Improve processes finds an improvement that changes the framework");

// APQC PCF 8.0, element 16384, name: "Define and manage process frameworks"
// APQC PCF 8.0, element 16384, definition: "Determining and organizing the structural composition of business processes. Design, establish, and administer the framework. Identify any cross-functional processes that are mandatory for achieving business excellence."
// Ours, printed from the slots below, name: "Define the classification of work the business does"
// Ours, printed from the slots below, definition: "Define the classification of work the business does, so that two people put the same work the business does in the same group. The groups are stated by the pcf record and the process framework record. Which group is part of which is stated by the pcf record. What puts a thing in a group is stated by the pcf record. Who relies on it is stated by the process record. It is changed only by the amendment to the process framework decision and the element retirement record. It starts when a need reaches a proposal, a person asks to retire an element or Improve processes finds an improvement that changes the framework. It reads the need, process, element retirement and process improvement records. It is held to the shipped element modules, membership test and decision rights records. The capabilities agent performs it. It writes the element retirement and process records. It records the amendment to the process framework decision. It compiles process framework."
export const e13_1_2: Element = {
  id: "13.1.2", level: 3, parent: E13_1,
  pcf_id: 16384,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.66), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ClassificationTemplate, { of: ProcessFrameworkDocument, words: "work the business does" }, {
    groups: proposed([{ record: Pcf }, { record: ProcessFrameworkDocument }], TEMPLATE_DRAFT),
    order: proposed({ record: Pcf }, TEMPLATE_DRAFT),
    test: proposed({ record: Pcf }, TEMPLATE_DRAFT),
    used_by: proposed({ record: Process }, TEMPLATE_DRAFT),
    changed_by: proposed([{ decision: AmendmentDecision }, { record: ElementRetirement }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ProcessFrameworkDocument, type: "compiled", place: "inside" },
    { record: ElementRetirement, type: "stored", place: "inside" },
    { record: AmendmentDecision, type: "stored", place: "inside" },
    { record: Process, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Need, place: "inside" },
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
    { record: ProcessImprovement, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: ShippedElementModulesControl, source: E13 },
    { ref: MembershipTestControl, source: BUSINESS },
    { ref: DecisionRights, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: NeedReachedProposal },
    { kind: "request", ref: ElementRetirementRequested },
    { kind: "event", ref: FrameworkImprovementFound },
  ], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E3_5_7,"kind":"control"},{"to":E5_4_2,"kind":"control"},{"to":E3_5_4,"kind":"control"},{"to":E4_3_2,"kind":"control"},{"to":E5_4_3,"kind":"control"},{"to":E8_7_8,"kind":"control"},{"to":E9_6_1,"kind":"control"},{"to":E3_5_8,"kind":"control"},{"to":E4_2_4,"kind":"control"},{"to":E6_2_2,"kind":"control"},{"to":E6_3_2,"kind":"control"},{"to":E8_7_6,"kind":"control"},{"to":E9_2_1,"kind":"control"},{"to":E9_2_3,"kind":"control"},{"to":E9_6_2,"kind":"control"}], PAIRWISE_ARROWS, 0.96),
};
