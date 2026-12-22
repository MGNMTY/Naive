// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { hole, proposed, type Element } from "../../metamodel/element.ts";
import { BUSINESS } from "../../../core/element-id.ts";
import { E6, E6_1 } from "./handles.ts";
import { E5_4_2 } from "../../service-delivery/pcf/handles.ts";
import { JEV_GENERIC_VERB, NAME_PARSE, PAIRWISE_ARROWS, VIEW_DRAFT } from "../../metamodel/sources.ts";
import { BusinessWideChannelPolicyControl, ConsentControl } from "../../metamodel/owed-controls.ts";
import { StakeholderProfile } from "../../metamodel/owed-records.ts";
import { CustomerServiceAgent } from "../../metamodel/owed-roles.ts";
import { ChannelVolumePassedForecast, ConnectionChanged, ServiceExperienceAccepted } from "../../metamodel/owed-triggers.ts";
import { Connection } from "../../../records/types/connection.record.ts";
import { PublicationPolicy } from "../../../records/types/publication-policy.record.ts";
import { SupportCase } from "../../../records/types/support-case.record.ts";
import { SupportPolicy } from "../../../records/types/support-policy.record.ts";

// APQC PCF 8.0, element 20088, name: "Define and manage customer service channel strategy"
// APQC PCF 8.0, element 20088, definition: "Define the channels and communication methods that will be used to deliver customer service, including phone, email, chat, social media, and in-person interactions."
export const e6_1_3: Element = {
  id: "6.1.3", level: 3, parent: E6_1,
  pcf_id: 20088,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.4), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: hole("not derived yet"),
  outputs: proposed([{ record: SupportPolicy, type: "stored", place: "inside" }], VIEW_DRAFT),
  output_types: proposed(["stored"], VIEW_DRAFT),
  inputs: proposed([
    { record: SupportPolicy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: StakeholderProfile, place: "inside" },
  ], VIEW_DRAFT),
  controls: proposed([
    { ref: BusinessWideChannelPolicyControl, source: E6 },
    { ref: ConsentControl, source: BUSINESS },
    { ref: PublicationPolicy, source: BUSINESS },
  ], VIEW_DRAFT),
  mechanism: proposed({ role: CustomerServiceAgent, place: "inside" }, VIEW_DRAFT),
  trigger: proposed([
    { kind: "event", ref: ServiceExperienceAccepted },
    { kind: "event", ref: ConnectionChanged },
    { kind: "event", ref: ChannelVolumePassedForecast },
  ], VIEW_DRAFT),
  conditions: hole("not derived yet"),
  purpose: hole("not derived yet"),
  arrows: proposed([{"to":E5_4_2,"kind":"control"}], PAIRWISE_ARROWS, 0.97),
};
