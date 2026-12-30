import { E8_2_6, E8_2_6_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { MetricTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItPortfolioValue, ItPortfolioValueComputation, ItSpend, ItValueCriteriaDecision } from "../../../../shared/owed.ts";
import { Metric } from "../../../../../records/types/metric.record.ts";
import { Project } from "../../../../../records/types/project.record.ts";
import { Ranking } from "../../../../../records/types/ranking.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";

// APQC PCF 8.0, element 20695, name: "Quantify value of IT service and project portfolio investments"
// APQC PCF 8.0, element 20695, definition: "Evaluate the value of the investments, projects, and activities of IT function by assigning it a quantifiable value with a profitable return to business operations."
// Ours, printed from the slots below, name: "Work out each metric of the return on each IT service and project"
// Ours, printed from the slots below, definition: "Work out each metric of the return on each IT service and project, so that how the return on each IT service and project is doing is seen in a figure that means the same thing each time and asks someone to act. The question it answers is stated by the metric record. What is measured is stated by the project record. It is worked out by the metric record. The latest reading is it portfolio value, which activity 8.2.6.2 computes. Later readings are compared with nothing, because no reading is marked as the one later readings are compared with. The target, and the bands around it, are stated by the IT value criteria decision and the project record. Who answers for it is stated by the project record. It starts when a period ends or a project closes. It reads the project, service and it spend records. The IT agent performs it. It writes the ranking record. It computes it portfolio value."
export const e8_2_6_2: Element = {
  id: "8.2.6.2", level: 4, parent: E8_2_6,
  pcf_id: 20695,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("work out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(MetricTemplate, { of: Project, words: "the return on each IT service and project" }, {
    question: proposed({ record: Metric }, TEMPLATE_DRAFT),
    measured: proposed({ record: Project }, TEMPLATE_DRAFT),
    calculation: proposed({ record: Metric }, TEMPLATE_DRAFT),
    latest: proposed({ computed: ItPortfolioValueComputation, from: E8_2_6_2 }, TEMPLATE_DRAFT),
    baseline: proposed({ none: "no reading is marked as the one later readings are compared with" }, TEMPLATE_DRAFT),
    target: proposed([{ decision: ItValueCriteriaDecision }, { record: Project }], TEMPLATE_DRAFT),
    owner: proposed({ record: Project }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItPortfolioValue, type: "computed", place: "inside", by: ItPortfolioValueComputation },
    { record: Ranking, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["computed", "stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Project, place: "inside" },
    { record: Service, place: "inside" },
    { record: ItSpend, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
