// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E10 } from "./handles.ts";
import { JEV_GENERIC_VERB, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { AssetTemplate } from "../../metamodel/head-nouns.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { MaintenancePlan } from "../../../records/types/maintenance-plan.record.ts";
import { PropertyOption } from "../../../records/types/property-option.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const SignRenewOrGiveNoticeDecision = owed("sign-renew-or-give-notice", "decision", "a decision kind with no module yet", "sign, renew or give notice");
const PropertyStrategy = owed("property-strategy", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10937, name: "Plan and acquire assets"
// APQC PCF 8.0, element 10937, definition: "Building and purchasing non-productive assets for the organization. Acquire and construct non-productive assets that are not yielding any income/profits to the business. Suggested KPI"
// Ours, printed from the slots below, name: "Plan and acquire the assets for the places the business works from"
// Ours, printed from the slots below, definition: "Plan and acquire the assets for the places the business works from, so that the business gets the use of what it owns for the places the business works from, for longer than it cost to have. What it is, and where, is stated by the lease record and the fixed asset record. What it is used for is stated by the property strategy record. What it cost, and what it is worth now, is stated by the property option record and the lease record. Its fitness is stated by the property option record. It is kept fit by the maintenance plan record. Who answers for it is stated by the fixed asset record. When and how it is let go is stated by the lease record and the sign, renew or give notice decision. It starts when a goal changes, a strategic initiative changes, the team plan changes, intake finds no position on space, the build, buy or lease decision chooses a space, the team outgrows the current space, the founder signs for the selected place, intake names a space, intake names equipment, a lease notice date falls inside 90 days, a person joins, someone moves, a person leaves, equipment moves or the monthly review falls due. It reads the goal, strategic initiative, budget, team plan, risk and people records. It is held to the publication policy, venture phase, capitalization threshold and decision rights records and the rule that no record holds a door or alarm code. The assets agent performs it. It writes the property option, property strategy, work order, lease, access grant and fixed asset records. It records the build, buy or lease, property selection, sign, renew or give notice and revoke access decisions. It raises a request to plan construction and a request to ship equipment."
export const e10_1: Element = {
  id: "10.1", level: 2, parent: E10,
  pcf_id: 10937,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("plan and acquire", TEMPLATE_DRAFT) },
  object: proposed(objectOf(AssetTemplate, { of: Lease, words: "the places the business works from" }, {
    what: proposed([{ record: Lease }, { record: FixedAsset }], TEMPLATE_DRAFT),
    use: proposed({ record: PropertyStrategy }, TEMPLATE_DRAFT),
    worth: proposed([{ record: PropertyOption }, { record: Lease }], TEMPLATE_DRAFT),
    condition: proposed({ record: PropertyOption }, TEMPLATE_DRAFT),
    upkeep: proposed({ record: MaintenancePlan }, TEMPLATE_DRAFT),
    keeper: proposed({ record: FixedAsset }, TEMPLATE_DRAFT),
    end: proposed([{ record: Lease }, { decision: SignRenewOrGiveNoticeDecision }], TEMPLATE_DRAFT),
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
