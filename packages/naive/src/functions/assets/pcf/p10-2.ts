// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E10, E10_2_3_5 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { AssetTemplate } from "../../metamodel/head-nouns.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { WorkOrder } from "../../../records/types/work-order.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const CapitalPlan = owed("capital-plan", "record-type", "the function views name it; its schema is not built");
const ConstructionPlan = owed("construction-plan", "record-type", "the function views name it; its schema is not built");
const RetireReplacedAssetRequest = owed("retire-replaced-asset", "request", "a request kind with no module yet", "retire replaced asset");

// APQC PCF 8.0, element 21575, name: "Design and construct assets"
// APQC PCF 8.0, element 21575, definition: "Designing and constructing assets such as machines, tools, factories, etc. Manage steps to acquire assets including managing capital, as well as planning, scheduling, and overseeing acquisition/construction."
// Ours, printed from the slots below, name: "Fund and build the assets for goals that need something large bought or built"
// Ours, printed from the slots below, definition: "Fund and build the assets for goals that need something large bought or built, so that the business gets the use of what it owns for goals that need something large bought or built, for longer than it cost to have. What it is, and where, is stated by the capital plan record and the construction plan record. What it is used for is stated by the capital plan record. What it cost, and what it is worth now, is stated by the capital plan record and the fixed asset record. Its fitness is stated by the work order record. It is kept fit by the maintenance plan record. Who answers for it is stated by the fixed asset record. When and how it is let go is stated by the fixed asset record and a request to retire replaced asset that activity 10.2.3.5 raises. It starts when a goal changes, the team plan changes, a replacement request arrives from Maintain assets or Manage asset end-of-life, a period ends, a capital plan line needs something built, fitted out or modified, a request from Plan facility needs something built, fitted out or modified, the build is approved and its permits are issued, a construction milestone is reached, an inspection falls due or a work order finishes. It reads the goal, team plan, budget, spend register, maintenance plan, property strategy, lease, product, supplier, purchase order and risk records. It is held to the capital project, building codes and the permits the authority sets, permit and decision rights records. The assets agent performs it. It writes the capital plan, construction plan, fixed asset, work order, permit and access grant records. It records the financing and approve build decisions. It raises a request to secure financing, a request to obtain resources, a request to retire replaced asset and a report hazard request. It computes capital program variance and construction progress."
export const e10_2: Element = {
  id: "10.2", level: 2, parent: E10,
  pcf_id: 21575,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("fund and build", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssetTemplate, { of: CapitalPlan, words: "goals that need something large bought or built" }, {
    what: proposed([{ record: CapitalPlan }, { record: ConstructionPlan }], TEMPLATE_DRAFT),
    use: proposed({ record: CapitalPlan }, TEMPLATE_DRAFT),
    worth: proposed([{ record: CapitalPlan }, { record: FixedAsset }], TEMPLATE_DRAFT),
    condition: proposed({ record: WorkOrder }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    end: proposed([{ record: FixedAsset }, { request: RetireReplacedAssetRequest, raised_by: E10_2_3_5 }], TEMPLATE_DRAFT),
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
