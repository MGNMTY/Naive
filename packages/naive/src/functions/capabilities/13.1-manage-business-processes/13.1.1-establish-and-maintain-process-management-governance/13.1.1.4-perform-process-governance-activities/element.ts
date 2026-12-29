import { E13_1_1, E13_1_1_4 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { AssessmentTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, GovernanceApproachDecision, ProcessGovernanceReview, ProcessGovernanceReviewComputation } from "../../../../shared/owed.ts";
import { ElementRetirement } from "../../../../../records/types/element-retirement.record.ts";
import { KnowledgeArticle } from "../../../../../records/types/knowledge-article.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";

// APQC PCF 8.0, element 16383, name: "Perform process governance activities"
// APQC PCF 8.0, element 16383, definition: "Implementing and executing activities for governing business processes. Execute activities that encourage participation, accountability, transparency, responsiveness, equity and inclusiveness, etc. within the business processes."
// Ours, printed from the slots below, name: "Run the assessment of the ownership and review of every process"
// Ours, printed from the slots below, definition: "Run the assessment of the ownership and review of every process, so that whether the ownership and review of every process is good enough is known from evidence, and something is done about it. What is looked at is stated by the process record and the element retirement record. It is held against the governance approach decision. The evidence is stated by the process record. What was found is stated by process governance review, which activity 13.1.1.4 computes. Who judges is stated by nothing, because code lists the processes that fall short, and no person judges them. What is done about it is stated by nothing, because the design names no answer to a process with no owner or a late review. It starts when the process record is written. It reads the process and element retirement records. It is held to the decision rights, delegation and values records. The capabilities agent performs it. It writes the knowledge article, metric reading and request records. It computes process governance review."
export const e13_1_1_4: Element = {
  id: "13.1.1.4", level: 4, parent: E13_1_1,
  pcf_id: 16383,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("run", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssessmentTemplate, { of: Process, words: "the ownership and review of every process" }, {
    of: proposed([{ record: Process }, { record: ElementRetirement }], TEMPLATE_DRAFT),
    against: proposed({ decision: GovernanceApproachDecision }, TEMPLATE_DRAFT),
    evidence: proposed({ record: Process }, TEMPLATE_DRAFT),
    found: proposed({ computed: ProcessGovernanceReviewComputation, from: E13_1_1_4 }, TEMPLATE_DRAFT),
    by: proposed({ none: "code lists the processes that fall short, and no person judges them" }, TEMPLATE_DRAFT),
    next: proposed({ none: "the design names no answer to a process with no owner or a late review" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: [
    { record: ProcessGovernanceReview, type: "computed", place: "inside", by: ProcessGovernanceReviewComputation },
    { record: KnowledgeArticle, type: "stored", place: "inside" },
    { record: MetricReading, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ],
  output_types: ["computed", "stored"],
  inputs: proposed([
    { record: Process, place: "inside" },
    { record: ElementRetirement, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
