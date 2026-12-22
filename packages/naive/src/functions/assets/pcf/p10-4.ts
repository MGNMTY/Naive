// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { E10, E10_4_1_1 } from "./handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT, VERB_CLASS } from "../../metamodel/sources.ts";
import { controlsOfItsProcesses, inputsFromOutside, outputsOfItsProcesses, readersOfWhatItWrites, readsAndWritesExist, roleOfItsProcesses, servesItsParent, startsOfItsProcesses } from "../../metamodel/derivations.ts";
import { ProcessTemplate } from "../../metamodel/head-nouns.ts";
import { DecisionRights } from "../../../records/types/decision-rights.record.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { WasteManifest } from "../../../records/types/waste-manifest.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EndOfLifeWatchlistComputation = owed("end-of-life-watchlist", "computation", "a computation with no module yet");
const AssetDispositionDecision = owed("asset-disposition", "decision", "a decision kind with no module yet", "asset disposition");
const PartDisposition = owed("part-disposition", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 21576, name: "Manage asset end-of-life"
// APQC PCF 8.0, element 21576, definition: "Managing the disposition of assets at their end-of-life. End-of-life for an asset may be due to obsolescence, replacement, excess capacity, or disrepair among other potential factors. Steps may include decommissioning, disassembly, recycling, etc. Tracking and reporting may also be appropriate for some or all asset types due to law, regulation, or social/environmental responsibility."
// Ours, printed from the slots below, name: "Manage the process for letting go of what the business no longer needs"
// Ours, printed from the slots below, definition: "Manage the process for letting go of what the business no longer needs, so that letting go of what the business no longer needs comes out the same way each time, whoever does the work. What starts it is stated by end of life watchlist, which activity 10.4.1.1 computes and the asset disposition decision. What it takes in is stated by the fixed asset record, the hazardous substance record and the lease record. The steps are stated by nothing, because each way of letting go has its own steps, and no record joins them. The rules it is held to are stated by the obligation record and the decision rights record. What comes out is stated by the fixed asset record, the part disposition record and the waste manifest record. Whether it goes right is seen from end of life watchlist, which activity 10.4.1.1 computes. Who answers for it is stated by the decision rights record. It starts when an item crosses its useful life line, an item crosses its warranty line, an item crosses its repair-cost line, a disposition decision retires the item, a replacement is commissioned, the monthly review falls due, a disposition decision says sell or trade, a disposition decision names take-back, the business starts selling a physical product, a disposition decision says dismantle, a part is recorded, a part is used, a part is moved, a disposition says recycle, an item to be sent contains something a carrier treats as hazardous, an obligation to report falls due, the founder decides to leave a site, a hazardous material arrives, a safety data sheet is revised, a rule for hazardous materials changes or a hazardous material is due to leave. It reads the capital plan, connection, product, obligation, supplier and risk records. It is held to the carrier and transport rules for dangerous goods, publication policy, lease's restoration and handover terms, hazardous waste and transport rules and decision rights records and the rule that only a person files with a government body. The assets agent performs it. It writes the take back route, part disposition, lease, work order, access grant, fixed asset, hazardous substance and waste manifest records. It records the asset disposition, sale, destroy data, sign declaration, end lease and disposition route decisions. It raises a replacement request, a request to end connections, a request to stop spend, a request to record proceeds, a product take-back request, a request to ship hazardous material, a request to file return, a monitoring obligation request and a request to register obligation. It computes end of life watchlist and disposition due. It compiles asset return, handover pack and hazardous material audit pack."
export const e10_4: Element = {
  id: "10.4", level: 2, parent: E10,
  pcf_id: 21576,
  verb: { generic: proposed("destroy", JEV_GENERIC_VERB, 0.66), content: proposed("manage", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProcessTemplate, { of: FixedAsset, words: "letting go of what the business no longer needs" }, {
    start: proposed([{ computed: EndOfLifeWatchlistComputation, from: E10_4_1_1 }, { decision: AssetDispositionDecision }], TEMPLATE_DRAFT),
    uses: proposed([{ record: FixedAsset }, { record: HazardousSubstance }, { record: Lease }], TEMPLATE_DRAFT),
    steps: proposed({ none: "each way of letting go has its own steps, and no record joins them" }, TEMPLATE_DRAFT),
    rules: proposed([{ record: Obligation }, { record: DecisionRights }], TEMPLATE_DRAFT),
    result: proposed([{ record: FixedAsset }, { record: PartDisposition }, { record: WasteManifest }], TEMPLATE_DRAFT),
    watched: proposed({ computed: EndOfLifeWatchlistComputation, from: E10_4_1_1 }, TEMPLATE_DRAFT),
    owner: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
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
