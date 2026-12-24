import { E13_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ResourceTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent } from "../../../../shared/owed.ts";
import { ElementRetirement } from "../../../../../records/types/element-retirement.record.ts";
import { Process } from "../../../../../records/types/process.record.ts";
import { ToolCatalog } from "../../../../../records/types/tool-catalog.record.ts";

// APQC PCF 8.0, element 16381, name: "Establish and maintain process tools and templates"
// APQC PCF 8.0, element 16381, definition: "Instituting, organizing, and maintaining the upkeep of the techniques used for business process management (BPM). Create and maintain templates of BPM tools that can be readily implemented, including process engine, business analytics, content management, and collaboration tools."
// Ours, printed from the slots below, name: "Set up the resources for writing down and running processes with the same templates and tools"
// Ours, printed from the slots below, definition: "Set up the resources for writing down and running processes with the same templates and tools, so that the work of writing down and running processes with the same templates and tools is not stopped or slowed for want of something it needs. What is needed, and how much, is stated by the process record. What is there is stated by the tool catalog record. When it is needed is stated by the process record. Where it comes from is stated by the tool catalog record. What it costs is stated by nothing, because no record says what the templates and tools for processes cost. What happens when there is not enough is stated by nothing, because no record says what happens to a process that has no template. It starts when the intake of a new business is finished, a process has no owner or the process governance review falls due. It reads the process and element retirement records. It is held to the decision rights, delegation and values records. The capabilities agent performs it. It writes the process record."
export const e13_1_1_2: Element = {
  id: "13.1.1.2", level: 4, parent: E13_1_1,
  pcf_id: 16381,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.79, ["stable"]), content: proposed("set up", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ResourceTemplate, { of: Process, words: "writing down and running processes with the same templates and tools" }, {
    what: proposed({ record: Process }, TEMPLATE_DRAFT),
    have: proposed({ record: ToolCatalog }, TEMPLATE_DRAFT),
    when: proposed({ record: Process }, TEMPLATE_DRAFT),
    from: proposed({ record: ToolCatalog }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record says what the templates and tools for processes cost" }, TEMPLATE_DRAFT),
    short: proposed({ none: "no record says what happens to a process that has no template" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Process, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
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
