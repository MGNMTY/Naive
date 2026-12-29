import { E13_5_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, KmApproachesDecision, ResourceAvailabilityComputation } from "../../../../shared/owed.ts";
import { Budget } from "../../../../../records/types/budget.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";

// APQC PCF 8.0, element 20966, name: "Design resource model for KM approaches"
// APQC PCF 8.0, element 20966, definition: "Creating a model to describe resources and approaches to organization's knowledge management. Establish standards and guidelines to be followed."
// Ours, printed from the slots below, name: "Work out the resources for each new way of keeping knowledge"
// Ours, printed from the slots below, definition: "Work out the resources for each new way of keeping knowledge, so that the work of each new way of keeping knowledge is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by nothing, because the ask goes to Human Capital and no request carries it yet. What is there is stated by resource availability, which activity 5.1.2.3 computes. When it is needed is stated by the KM approaches decision. Where it comes from is stated by the team plan record. What it costs is stated by the budget record. What happens when there is not enough is stated by nothing, because nothing written says what is dropped when people or money run short. It starts when the KM approaches decision is taken. It reads the KM approaches record. It is held to the KM strategy record. The capabilities agent performs it. It writes the request record."
export const e13_5_3_2: Element = {
  id: "13.5.3.2", level: 4, parent: E13_5_3,
  pcf_id: 20966,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: TeamPlan, words: "each new way of keeping knowledge" }, {
    what: proposed({ none: "the ask goes to Human Capital and no request carries it yet" }, TEMPLATE_DRAFT),
    have: proposed({ computed: ResourceAvailabilityComputation }, TEMPLATE_DRAFT),
    when: proposed({ decision: KmApproachesDecision }, TEMPLATE_DRAFT),
    from: proposed({ record: TeamPlan }, TEMPLATE_DRAFT),
    cost: proposed({ record: Budget }, TEMPLATE_DRAFT),
    short: proposed({ none: "nothing written says what is dropped when people or money run short" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([{ record: KmApproachesDecision, place: "inside" }], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
