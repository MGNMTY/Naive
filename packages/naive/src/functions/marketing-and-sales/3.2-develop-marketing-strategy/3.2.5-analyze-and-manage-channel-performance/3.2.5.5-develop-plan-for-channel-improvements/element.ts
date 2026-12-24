import { E3_2_5, E3_2_5_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { PlanTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ChannelPerformance, ChannelPerformanceComputation, Founder } from "../../../../shared/owed.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";

// APQC PCF 8.0, element 16501, name: "Develop plan for channel improvements"
// APQC PCF 8.0, element 16501, definition: "Devising a course of action to be taken to improve under-performing channels and to promote or expand channels that surpass expectations."
// Ours, printed from the slots below, name: "Develop the plan for improving, growing or closing channels"
// Ours, printed from the slots below, definition: "Develop the plan for improving, growing or closing channels, so that those who work on improving, growing or closing channels reach one result by a date, and each knows their part. The result it is meant to reach is stated by the channel record. The work that gets there is stated by nothing, because a channel has a verdict of keep or drop and no list of the work to do. Who does each part is stated by the channel record. By when each part is done is stated by nothing, because a channel has a verdict and no date by which it is acted on. The money and hours it may use are stated by the channel record. What it takes for granted is stated by nothing, because a verdict on a channel does not say what it takes for granted. Whether it is on course is seen from channel performance, which activity 3.2.5.2 computes. It is approved only by the decision rights record. It starts when the channel performance record is written. It reads the channel and channel performance records. The founder performs it. It writes the channel record."
export const e3_2_5_5: Element = {
  id: "3.2.5.5", level: 4, parent: E3_2_5,
  pcf_id: 16501,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.95, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PlanTemplate, { of: Channel, words: "improving, growing or closing channels" }, {
    result: proposed({ record: Channel }, TEMPLATE_DRAFT),
    work: proposed({ none: "a channel has a verdict of keep or drop and no list of the work to do" }, TEMPLATE_DRAFT),
    who: proposed({ record: Channel }, TEMPLATE_DRAFT),
    dates: proposed({ none: "a channel has a verdict and no date by which it is acted on" }, TEMPLATE_DRAFT),
    cost: proposed({ record: Channel }, TEMPLATE_DRAFT),
    assumptions: proposed({ none: "a verdict on a channel does not say what it takes for granted" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: ChannelPerformanceComputation, from: E3_2_5_2 }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Channel, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: ChannelPerformance, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
