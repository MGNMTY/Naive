import { E8_2_6, E8_2_6_3 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CommunicationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItPortfolioValue, ItPortfolioValueComputation, PortfolioAdjustmentDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Artifact } from "../../../../../records/types/artifact.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";

// APQC PCF 8.0, element 20696, name: "Communicate business technology value contribution"
// APQC PCF 8.0, element 20696, definition: "Conveying the value addition through adopting technology targeting towards integrated profitable business operations."
// Ours, printed from the slots below, name: "Send the communication about the value technology brings the business"
// Ours, printed from the slots below, definition: "Send the communication about the value technology brings the business, so that the people the value technology brings the business matters to know what they need to know, in time to use it. Whom it is for is stated by the people record. What it says is stated by it portfolio value, which activity 8.2.6.3 computes. In whose name it is sent is stated by nothing, because no record says in whose name the message goes out. Where and when it reaches them is stated by nothing, because no record says where or when the message is sent. What it changed is seen from the portfolio adjustment decision. It goes out only once approved by the decision rights record. It starts when a period ends or a project closes. It reads the it portfolio value, goal, project and metric reading records. The IT agent performs it. It writes the artifact record. It computes it portfolio value."
export const e8_2_6_3: Element = {
  id: "8.2.6.3", level: 4, parent: E8_2_6,
  pcf_id: 20696,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.44), content: proposed("send", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: Project, words: "the value technology brings the business" }, {
    audience: proposed({ record: People }, TEMPLATE_DRAFT),
    message: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_3 }, TEMPLATE_DRAFT),
    sender: proposed({ none: "no record says in whose name the message goes out" }, TEMPLATE_DRAFT),
    channel: proposed({ none: "no record says where or when the message is sent" }, TEMPLATE_DRAFT),
    effect: proposed({ decision: PortfolioAdjustmentDecision }, TEMPLATE_DRAFT),
    approved_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation },
    { record: Artifact, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: ItPortfolioValue, place: "inside" },
    { record: Goal, place: "inside" },
    { record: Project, place: "inside" },
    { record: MetricReading, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("adopting technology targeting towards integrated profitable business operations", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
