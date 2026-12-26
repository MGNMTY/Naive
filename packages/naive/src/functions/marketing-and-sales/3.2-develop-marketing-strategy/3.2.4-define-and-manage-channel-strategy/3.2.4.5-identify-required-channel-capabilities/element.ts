import { E3_2_4, E3_2_4_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { CapabilityTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelCapabilityRequest, MarketingAndSalesAgent } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20003, name: "Identify required channel capabilities"
// APQC PCF 8.0, element 20003, definition: "Determining the maximum output rate required from a distribution channel to optimally market and deliver the products and services the company offers or would like to offer. Ideally, a channel should be able to adapt to a certain degree of variability in the demand for the offerings, and able scale up if needed."
// Ours, printed from the slots below, name: "Identify the capability for running a channel"
// Ours, printed from the slots below, definition: "Identify the capability for running a channel, so that the business can do what running a channel asks of it when it is needed. What it lets the business do is stated by the channel record. How well it can do it today is stated by the connection record. How well it needs to is stated by a channel capability request that activity 3.2.4.5 raises. It rests on the connection record. What the shortfall costs is stated by nothing, because no record says what is lost when a channel cannot carry the demand. Who answers for it is stated by the channel record. It starts when a segment becomes primary or a channel's performance crosses a line. It reads the channel and connection records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the channel and request records. It raises a channel capability request."
export const e3_2_4_5: Element = {
  id: "3.2.4.5", level: 4, parent: E3_2_4,
  pcf_id: 20003,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.81, ["stable"]), content: proposed("identify", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(CapabilityTemplate, { of: Channel, words: "running a channel" }, {
    does: proposed({ record: Channel }, TEMPLATE_DRAFT),
    level: proposed({ record: Connection }, TEMPLATE_DRAFT),
    needed: proposed({ request: ChannelCapabilityRequest, raised_by: E3_2_4_5 }, TEMPLATE_DRAFT),
    rests_on: proposed({ record: Connection }, TEMPLATE_DRAFT),
    shortfall: proposed({ none: "no record says what is lost when a channel cannot carry the demand" }, TEMPLATE_DRAFT),
    owner: proposed({ record: Channel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Channel, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
    { record: ChannelCapabilityRequest, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Connection, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
