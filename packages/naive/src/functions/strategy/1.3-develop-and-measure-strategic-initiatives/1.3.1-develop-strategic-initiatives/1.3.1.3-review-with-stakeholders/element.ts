import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FeedbackTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { Founder, StakeholderProfile } from "../../../../shared/owed.ts";
import { E1_3_1 } from "../../../handles.ts";
import { Goal } from "../../../../../records/types/goal.record.ts";
import { StrategicInitiative } from "../../../../../records/types/strategic-initiative.record.ts";

// APQC PCF 8.0, element 19977, name: "Review with stakeholders"
// APQC PCF 8.0, element 19977, definition: "Developing a process for stakeholder dialog that is integrated into the assessment of business strategies. Report on the evaluation of the business objectives, strategies, subject, or past events."
// Ours, printed from the slots below, name: "Gather the feedback on the proposed strategic projects"
// Ours, printed from the slots below, definition: "Gather the feedback on the proposed strategic projects, so that what people think of the proposed strategic projects changes what the business does next. Who gave it is stated by the stakeholder profile record. What it is about is stated by the strategic initiative record. What they said is stated by the strategic initiative record. What it adds up to is stated by the strategic initiative record. What was done with it is stated by nothing, because no record says whether the people asked were told what was done with their words. It starts when the objectives are accepted or the customer experience roadmap changes. It reads the strategic initiative and goal records. The founder performs it. It writes the strategic initiative record."
export const e1_3_1_3: Element = {
  id: "1.3.1.3", level: 4, parent: E1_3_1,
  pcf_id: 19977,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.63), content: proposed("gather", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FeedbackTemplate, { of: StrategicInitiative, words: "the proposed strategic projects" }, {
    from: proposed({ record: StakeholderProfile }, TEMPLATE_DRAFT),
    about: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    says: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    means: proposed({ record: StrategicInitiative }, TEMPLATE_DRAFT),
    answer: proposed({ none: "no record says whether the people asked were told what was done with their words" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: StrategicInitiative, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: StrategicInitiative, place: "inside" },
    { record: Goal, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
