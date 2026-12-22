// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { derived, objectOf, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E12, E12_5 } from "./handles.ts";
import { E13_6_6, E13_6_7 } from "../../capabilities/pcf/handles.ts";
import { E3_2_5 } from "../../marketing-and-sales/pcf/handles.ts";
import { JEV_GENERIC_VERB, PAIRWISE_ARROWS, TEMPLATE_DRAFT, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { readsAndWritesExist, servesItsParent } from "../../metamodel/derivations.ts";
import { CommunicationTemplate } from "../../metamodel/head-nouns.ts";
import { Disclosure } from "../../../records/types/disclosure.record.ts";
import { Interaction } from "../../../records/types/interaction.record.ts";
import { PressRelease } from "../../../records/types/press-release.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { owed } from "../../../records/record-type.ts";

// The things this module names that have no module of their own yet: each is owed, with its kind and the reason.
const EmbargoTimeControl = owed("embargo-time", "control", "a rule the function views name, with no module yet", "embargo time");
const ApproveTheTextDecision = owed("approve-the-text", "decision", "a decision kind with no module yet", "approve the text");
const LogThePublicationRequest = owed("log-the-publication", "request", "a request kind with no module yet", "log the publication");
const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
const PressReleaseCleared = owed("press-release-cleared", "trigger", "an event with no module yet", "a press release's text is approved and its embargo has passed");

// APQC PCF 8.0, element 11070, name: "Issue press releases"
// APQC PCF 8.0, element 11070, definition: "Issuing press releases to carefully selected media in distribution channels such as the web, newspapers, and social media."
// Ours, printed from the slots below, name: "Send out the communication about a piece of news approved for release"
// Ours, printed from the slots below, definition: "Send out the communication about a piece of news approved for release, so that the people a piece of news approved for release matters to know what they need to know, in time to use it. Whom it is for is stated by the press release record. What it says is stated by the press release record. In whose name it is sent is stated by the publication policy record. Where and when it reaches them is stated by the press release record and the disclosure record. What it changed is seen from the interaction record. It goes out only once approved by the publication policy record and the approve the text decision. It starts when a press release's text is approved and its embargo has passed. It reads the press release record. It is held to the publication policy and embargo time records. The founder performs it. It writes the disclosure record. It raises a log the publication request."
export const e12_5_5: Element = {
  id: "12.5.5", level: 3, parent: E12_5,
  pcf_id: 11070,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.82, ["stable"]), content: proposed("send out", TEMPLATE_DRAFT) },
  object: proposed(objectOf(CommunicationTemplate, { of: PressRelease, words: "a piece of news approved for release" }, {
    audience: proposed({ record: PressRelease }, TEMPLATE_DRAFT),
    message: proposed({ record: PressRelease }, TEMPLATE_DRAFT),
    sender: proposed({ record: PublicationPolicy }, TEMPLATE_DRAFT),
    channel: proposed([{ record: PressRelease }, { record: Disclosure }], TEMPLATE_DRAFT),
    effect: proposed({ record: Interaction }, TEMPLATE_DRAFT),
    approved_by: proposed([{ record: PublicationPolicy }, { decision: ApproveTheTextDecision }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Disclosure, type: "stored", place: "inside" },
    { record: LogThePublicationRequest, type: "stored", place: "inside" },
  ], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([{ record: PressRelease, place: "inside" }], VIEW_DRAFT),
  controls: proposed([
    { ref: PublicationPolicy, source: BUSINESS },
    { ref: EmbargoTimeControl, source: E12 },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: Founder, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([{ kind: "event", ref: PressReleaseCleared }], VIEW_DRAFT),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: proposed([{"to":E13_6_6,"kind":"input"},{"to":E3_2_5,"kind":"input"},{"to":E13_6_7,"kind":"input"}], PAIRWISE_ARROWS, 0.95),
};
