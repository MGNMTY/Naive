import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PerformanceTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { E2_3_3_3, E2_3_3_4, E2_3_3_4_1 } from "../../../../handles.ts";
import { ChangeAsked, InitialRunMonitoring, InitialRunMonitoringComputation, ProductsAgent } from "../../../../../shared/owed.ts";
import { Bug } from "../../../../../../records/types/bug.record.ts";
import { Process } from "../../../../../../records/types/process.record.ts";
import { SoftwareRelease } from "../../../../../../records/types/software-release.record.ts";
import { VersionScope } from "../../../../../../records/types/version-scope.record.ts";

// APQC PCF 8.0, element 11417, name: "Monitor initial production runs"
// APQC PCF 8.0, element 11417, definition: "Regularly monitoring production runs of the production and/or delivery operations."
// Ours, printed from the slots below, name: "Watch the performance of the first run of a new product"
// Ours, printed from the slots below, definition: "Watch the performance of the first run of a new product, so that where the first run of a new product falls short is seen while there is still time to act. What was expected is stated by the version scope record and the process record. What happened is stated by the software release record and the bug record. How far apart the two are is initial run monitoring, which task 2.3.3.4.1 computes. Why they differ is stated by the bug record. What is done about it is stated by a change request that activity 2.3.3.3 raises. It starts when the founder decided to continue after the market test, and a version scope is committed. It reads the software release and bug records. It is held to the decision rights and venture phase records. The products agent performs it. It computes initial run monitoring."
export const e2_3_3_4_1: Element = {
  id: "2.3.3.4.1", level: 5, parent: E2_3_3_4,
  pcf_id: 11417,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.96, ["stable"]), content: proposed("watch", TEMPLATE_DRAFT) },
  object: proposed(objectOf(PerformanceTemplate, { of: SoftwareRelease, words: "the first run of a new product" }, {
    expected: proposed([{ record: VersionScope }, { record: Process }], TEMPLATE_DRAFT),
    happened: proposed([{ record: SoftwareRelease }, { record: Bug }], TEMPLATE_DRAFT),
    gap: proposed({ computed: InitialRunMonitoringComputation, from: E2_3_3_4_1 }, TEMPLATE_DRAFT),
    causes: proposed({ record: Bug }, TEMPLATE_DRAFT),
    answer: proposed({ request: ChangeAsked, raised_by: E2_3_3_3 }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: InitialRunMonitoring, type: "computed", place: "inside", by: InitialRunMonitoringComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: SoftwareRelease, place: "inside" },
    { record: Bug, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
