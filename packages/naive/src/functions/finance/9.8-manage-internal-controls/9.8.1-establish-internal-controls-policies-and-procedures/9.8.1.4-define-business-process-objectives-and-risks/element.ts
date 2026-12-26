import { E9_8_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { GoalTemplate, RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent } from "../../../../shared/owed.ts";
import { Control } from "../../../../../records/types/control.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11250, name: "Define business process objectives and risks"
// APQC PCF 8.0, element 11250, definition: "Outlining the objectives and risks associated with a process. Delineate process goals. Determine the risks attached to it. Determine what the process is meant to accomplish, potential issues, a timeline of potential risks, the scope and potential impact of risks, etc."
// Ours, printed from the slots below, name: "Define each goal for a business process"
// Ours, printed from the slots below, definition: "Define each goal for a business process, so that everyone working on a business process can tell what is meant to become true, and whether it has. What is true once it is met is stated by a request to set process objectives, risks and risk tolerances that activity 9.8.1.4 raises and the process record. The figure that shows it is stated by the process record. The date it is meant for is stated by nothing, because a process record has no date for reaching what it is for. Who answers for it is stated by the process record. The larger goal it serves is stated by the goal record. It is set, and changed, only by the decision rights record. Its other object is each risk to what a business process is meant to achieve, so that what could harm what a business process is meant to achieve is answered before it happens. What could happen is stated by a request to set process objectives, risks and risk tolerances that activity 9.8.1.4 raises and the risk record. What would cause it is stated by the risk record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. It starts when the intake of a new business is finished, the venture phase moves or decision rights change. It reads the process and risk records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to set process objectives, risks and risk tolerances."
export const e9_8_1_4: Element = {
  id: "9.8.1.4", level: 4, parent: E9_8_1,
  pcf_id: 11250,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(GoalTemplate, { of: Process, words: "a business process" }, {
    true_when: proposed([{ record: Request }, { record: Process }], TEMPLATE_DRAFT),
    measure: proposed([{ record: Metric }, { record: Process }], TEMPLATE_DRAFT),
    due: proposed({ none: "a process record has no date for reaching what it is for" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    serves: proposed({ record: Goal }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(RiskTemplate, { of: Risk, words: "what a business process is meant to achieve" }, {
      event: proposed([{ record: Request }, { record: Risk }], TEMPLATE_DRAFT),
      source: proposed({ record: Risk }, TEMPLATE_DRAFT),
      likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
      effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
      answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
      owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
      review: proposed({ record: Risk }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: Risk, place: "inside" },
    { record: Control, place: "inside" },
    { record: Metric, place: "inside" },
    { record: Request, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
