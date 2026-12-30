import { E3_4_2, E3_5_5_3 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { ProcessTemplate, ProgramTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { AllianceProgramDecision, Founder, PartnerResultsComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Partner } from "../../../../../records/types/partner.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10139, name: "Design alliance programs and methods for selecting and managing relationships"
// APQC PCF 8.0, element 10139, definition: "Creating the frameworks needed to select alliance partners, and maintaining relationships with them. Create a framework for structured programs that can receive and support multiple alliances. Clearly outline the responsibilities and benefits of the alliance partners. Create frameworks for selecting the right alliance partners, and maintain a relationship with them. Create or repurpose teams of relationship managers and outline a methodology for selecting alliance partners."
// Ours, printed from the slots below, name: "Design the program for selling through partners"
// Ours, printed from the slots below, definition: "Design the program for selling through partners, so that the separate work on selling through partners adds up to one lasting benefit. The benefit it serves is stated by the alliance program decision. The work it holds together is stated by the alliance program decision. Who takes part is stated by the alliance program decision. The rules it runs by are stated by the alliance program decision. The money it may use is stated by nothing, because no record sets money aside for the partner program. Whether the benefit comes is seen from partner results, which activity 3.5.5.3 computes. It is changed or ended only by the decision rights record. Its other object is the process for choosing partners and working with them, so that choosing partners and working with them comes out the same way each time, whoever does the work. What starts it is stated by nothing, because no record says what starts the search for a partner. What it takes in is stated by the relationship record, the segment record and the channel record. The steps are stated by the alliance program decision. The rules it is held to are stated by the alliance program decision. What comes out is stated by the relationship record and the contract record. Whether it goes right is seen from partner results, which activity 3.5.5.3 computes. Who answers for it is stated by the partner record. It starts when a partner channel is selected or a major customer is named. It reads the channel, segment and product records. It is held to the decision rights record. The founder performs it. It writes the decision record record. It records the alliance program decision."
export const e3_4_2_2: Element = {
  id: "3.4.2.2", level: 4, parent: E3_4_2,
  pcf_id: 10139,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.91, ["stable"]), content: proposed("design", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(ProgramTemplate, { of: AllianceProgramDecision, words: "selling through partners" }, {
    benefit: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    work: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    members: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    rules: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
    cost: proposed({ none: "no record sets money aside for the partner program" }, TEMPLATE_DRAFT),
    progress: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
    ends: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: Relationship, words: "choosing partners and working with them" }, {
      start: proposed({ none: "no record says what starts the search for a partner" }, TEMPLATE_DRAFT),
      uses: proposed([{ record: Relationship }, { record: Segment }, { record: Channel }], TEMPLATE_DRAFT),
      steps: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
      rules: proposed({ decision: AllianceProgramDecision }, TEMPLATE_DRAFT),
      result: proposed([{ record: Relationship }, { record: Contract }], TEMPLATE_DRAFT),
      watched: proposed({ computed: PartnerResultsComputation, from: E3_5_5_3 }, TEMPLATE_DRAFT),
      owner: proposed({ record: Partner }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([
    { record: AllianceProgramDecision, type: "stored", place: "inside" },
    { record: DecisionRecord, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Channel, place: "inside" },
    { record: Segment, place: "inside" },
    { record: Product, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DecisionRights, source: E3_4_2 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to select alliance partners", DEFINITION_CUE, 0.73, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
