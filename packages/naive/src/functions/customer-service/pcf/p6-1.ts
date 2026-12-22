// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E6, E6_5_1_2, E6_5_2_2 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { StrategyTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const ComplaintSatisfactionComputation = owed("complaint-satisfaction", "computation", "a computation with no module yet");
const HandlingSatisfactionComputation = owed("handling-satisfaction", "computation", "a computation with no module yet");
const CustomerExperienceStrategy = owed("customer-experience-strategy", "record-type", "the function views name it; its schema is not built");
const StakeholderProfile = owed("stakeholder-profile", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10378, name: "Develop customer service strategy"
// APQC PCF 8.0, element 10378, definition: "Defining a plan that removes customer obstacles by gathering operational insight and competitive insight, as well as improving soft skills and forward resolution for employees. Develop customer segmentation. Define rules and regulations for customer service. Establish service levels for customers. Suggested KPI"
// Ours, printed from the slots below, name: "Develop the strategy for customer service"
// Ours, printed from the slots below, definition: "Develop the strategy for customer service, so that the separate choices about customer service pull the same way. The goal it serves is stated by the customer experience strategy record. What stands in the way is stated by the support case record. The approach chosen is stated by the support policy record. What it chooses not to do is stated by nothing, because the support policy says what support does and not what it turns down. Why it should work is stated by the stakeholder profile record and the support case record. Whether it works is seen from handling satisfaction, which activity 6.5.1.2 computes and complaint satisfaction, which activity 6.5.2.2 computes. It is settled, and changed, only by the decision rights record. It starts when the intake of a new business is finished, the customer experience strategy changes, the customer service requirements are accepted, the brand changes, a connection changes, a support channel's volume crosses the forecast, the customer service experience is accepted, an obligation changes, a decision from evaluating warranty performance asks for a change, a segment is added, the support channels change, a period's results miss the service level targets, the support policy is first accepted or a function changes what it needs from support. It reads the customer experience strategy, marketing brand, stakeholder profile, obligation, warranty performance, segment, support case, connection and product records. It is held to the venture phase, business-wide channel policy, consent, publication policy, international complaints handling standard and decision rights records. The customer service agent performs it. It writes the support policy record. It raises a request to agree integration."
export const e6_1: Element = {
  id: "6.1", level: 2, parent: E6,
  pcf_id: 10378,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(StrategyTemplate, { of: SupportPolicy, words: "customer service" }, {
    end: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
    obstacle: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    approach: proposed({ record: SupportPolicy }, TEMPLATE_DRAFT),
    gives_up: proposed({ none: "the support policy says what support does and not what it turns down" }, TEMPLATE_DRAFT),
    grounds: proposed([{ record: StakeholderProfile }, { record: SupportCase }], TEMPLATE_DRAFT),
    progress: proposed([{ computed: HandlingSatisfactionComputation, from: E6_5_1_2 }, { computed: ComplaintSatisfactionComputation, from: E6_5_2_2 }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: derived(outputsOfItsProcesses),
  output_types: proposed(["stored"], VERB_CLASS, null),
  inputs: derived(inputsFromOutside),
  controls: derived(controlsOfItsProcesses),
  mechanism: derived(roleOfItsProcesses),
  trigger: derived(startsOfItsProcesses),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
