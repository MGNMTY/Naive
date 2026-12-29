import { E8_4_3, E8_4_3_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { DataLifecycleConformanceComputation, ItAgent } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { KnowledgeSources } from "../../../../../records/types/knowledge-sources.record.ts";
import { Obligation } from "../../../../../records/types/obligation.record.ts";
import { PolicyException } from "../../../../../records/types/policy-exception.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { VentureDataModel } from "../../../../../records/types/venture-data-model.record.ts";

// APQC PCF 8.0, element 20777, name: "Define and maintain enterprise information policies, standards, and procedures"
// APQC PCF 8.0, element 20777, definition: "Outlining and establishing policies for information and setting information standards and procedures. Establish policies to regulate the creation, use, storage, access, communication, and dissemination of information."
// Ours, printed from the slots below, name: "Write the policy on how long and where information is kept"
// Ours, printed from the slots below, definition: "Write the policy on how long and where information is kept, so that every case of how long and where information is kept is decided the same way, without asking each time. The rules are stated by the policy record. Whom and what they bind is stated by the policy record. The figures it fixes are stated by the policy record. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from data lifecycle conformance, which activity 8.4.3.2 computes. It is approved, and changed, only by the decision rights record. When it is read again is stated by the policy record. Its other object is the process for creating, sharing and storing information, so that creating, sharing and storing information comes out the same way each time, whoever does the work. What starts it is stated by the process record. What it takes in is stated by the process record. The steps are stated by the process record. The rules it is held to are stated by the policy record. What comes out is stated by the process record. Whether it goes right is seen from data lifecycle conformance, which activity 8.4.3.2 computes. Who answers for it is stated by the process record. It starts when an obligation is added, a record type is added or the yearly review falls due. It reads the obligation, policy, venture data model and knowledge sources records. The IT agent performs it. It writes the policy record."
export const e8_4_3_1: Element = {
  id: "8.4.3.1", level: 4, parent: E8_4_3,
  pcf_id: 20777,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.98, ["stable"]), content: proposed("write", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PolicyTemplate, { of: Policy, words: "how long and where information is kept" }, {
    rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
    binds: proposed({ record: Policy }, TEMPLATE_DRAFT),
    limits: proposed({ record: Policy }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ record: Policy }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Process, words: "creating, sharing and storing information" }, {
      start: proposed({ record: Process }, TEMPLATE_DRAFT),
      uses: proposed({ record: Process }, TEMPLATE_DRAFT),
      steps: proposed({ record: Process }, TEMPLATE_DRAFT),
      rules: proposed({ record: Policy }, TEMPLATE_DRAFT),
      result: proposed({ record: Process }, TEMPLATE_DRAFT),
      watched: proposed({ computed: DataLifecycleConformanceComputation, from: E8_4_3_2 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Process }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: Policy, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: Policy, place: "inside" },
    { record: VentureDataModel, place: "inside" },
    { record: KnowledgeSources, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to regulate the creation , use , storage , access , communication , and dissemination of information", DEFINITION_CUE, 0.84),
  arrows: derived(readersOfWhatItWrites),
};
