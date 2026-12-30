import { E13_1_1 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { DecisionTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, GovernanceApproachDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Delegation } from "../../../../../records/types/delegation.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { Values } from "../../../../../records/types/values.record.ts";

// APQC PCF 8.0, element 16380, name: "Define and manage governance approach"
// APQC PCF 8.0, element 16380, definition: "Outlining and managing the methodology for administering business process management (BPM). Define the method for setting standards and priorities for BPM efforts. Identify BPM governance leaders. Define BPM project participants' roles."
// Ours, printed from the slots below, name: "Make the decision about who sets the priorities and the rules for processes"
// Ours, printed from the slots below, definition: "Make the decision about who sets the priorities and the rules for processes, so that the choice about who sets the priorities and the rules for processes is made once, by the one who may make it, for reasons that can be read later. The question is stated by the governance approach decision. What could be chosen is stated by the governance approach decision. The options are judged by the values record. What is known about each option is stated by the process record, the people record and the team plan record. Who may decide is stated by the decision rights record and the delegation record. What follows from it is stated by the governance approach decision. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process, people and team plan records. It is held to the decision rights, delegation and values records. The founder performs it. It writes the metric and request records. It records the governance approach decision."
export const e13_1_1_1: Element = {
  id: "13.1.1.1", level: 4, parent: E13_1_1,
  pcf_id: 16380,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.52), content: proposed("make", TEMPLATE_DRAFT) },
  object: proposed(objectOf(DecisionTemplate, { of: GovernanceApproachDecision, words: "who sets the priorities and the rules for processes" }, {
    question: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    options: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    criteria: proposed({ record: Values }, TEMPLATE_DRAFT),
    evidence: proposed([{ record: Process }, { record: People }, { record: TeamPlan }], TEMPLATE_DRAFT),
    decider: proposed([{ record: DecisionRights }, { record: Delegation }], TEMPLATE_DRAFT),
    consequences: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: GovernanceApproachDecision, type: "stored", place: "inside" },
    { record: Metric, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["stored"],
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: People, place: "inside" },
    { record: TeamPlan, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([
    { ref: DecisionRights, source: E13_1_1 },
    { ref: Delegation, source: E13_1_1 },
    { ref: Values, source: E13_1_1 },
  ], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
