// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E10, E10_4 } from "./handles.ts";
import { E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { ReportTemplate } from "../../metamodel/head-nouns.ts";
import { FixedAsset } from "../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../records/types/lease.record.ts";
import { Obligation } from "../../../records/types/obligation.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { WasteManifest } from "../../../records/types/waste-manifest.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const OnlyAPersonFilesWithAGovernmentBodyControl = owed("only-a-person-files-with-a-government-body", "control", "a rule the function views name, with no module yet", "rule that only a person files with a government body");
const AssetReturnDocument = owed("asset-return", "document-kind", "a document kind with no module yet", "asset return");
const PartDisposition = owed("part-disposition", "record-type", "the function views name it; its schema is not built");
const FileReturnRequest = owed("file-return", "request", "a request kind with no module yet", "file return");
const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
const ReportingObligationDue = owed("reporting-obligation-due", "trigger", "a schedule with no module yet", "an obligation to report falls due");

// APQC PCF 8.0, element 12722, name: "Provide government reporting"
// APQC PCF 8.0, element 12722, definition: "Preparing and distributing government reports."
// Ours, printed from the slots below, name: "Prepare the report on what a government must be told about assets and waste"
// Ours, printed from the slots below, definition: "Prepare the report on what a government must be told about assets and waste, so that its readers know how what a government must be told about assets and waste stands, and can trust the figures without asking again. Who reads it is stated by the obligation record. What they decide with it is stated by nothing, because no record says what the authority decides with it. The period it covers is stated by the obligation record. What it says is stated by the asset return record. Its figures come from the fixed asset record, the lease record, the waste manifest record and the part disposition record. When it is due is stated by the obligation record. Who stands behind it is stated by the obligation record. It starts when an obligation to report falls due. It reads the obligation, fixed asset, lease, waste manifest and part disposition records. It is held to the publication policy record and the rule that only a person files with a government body. The assets agent performs it. It raises a request to file return. It compiles asset return."
export const e10_4_9: Element = {
  id: "10.4.9", level: 3, parent: E10_4,
  pcf_id: 12722,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("prepare", TEMPLATE_DRAFT) },
  object: proposed(objectOf(ReportTemplate, { of: Obligation, words: "what a government must be told about assets and waste" }, {
    readers: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    decides: proposed({ none: "no record says what the authority decides with it" }, TEMPLATE_DRAFT),
    period: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    content: proposed({ record: AssetReturnDocument }, TEMPLATE_DRAFT),
    source: proposed([{ record: FixedAsset }, { record: Lease }, { record: WasteManifest }, { record: PartDisposition }], TEMPLATE_DRAFT),
    due: proposed({ record: Obligation }, TEMPLATE_DRAFT),
    signed_by: proposed({ record: Obligation }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AssetReturnDocument, type: "compiled", place: "inside" },
    { record: FileReturnRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["compiled","stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: Obligation, place: "inside" },
    { record: FixedAsset, place: "inside" },
    { record: Lease, place: "inside" },
    { record: WasteManifest, place: "inside" },
    { record: PartDisposition, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: OnlyAPersonFilesWithAGovernmentBodyControl, source: E10 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: AssetsAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "schedule", ref: ReportingObligationDue }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_6,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.97),
};
