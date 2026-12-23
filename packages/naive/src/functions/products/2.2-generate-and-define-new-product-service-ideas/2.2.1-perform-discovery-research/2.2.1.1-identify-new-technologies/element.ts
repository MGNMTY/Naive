import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { TechnologyTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, DEFINITION_CUE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_2_1 } from "../../../handles.ts";
import { ProductsAgent, TechnologyAssessment } from "../../../../shared/owed.ts";
import { Bet } from "../../../../../records/types/bet.record.ts";
import { CompetitorSignals } from "../../../../../records/types/competitor-signals.record.ts";
import { Competitor } from "../../../../../records/types/competitor.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { IndustryAnatomy } from "../../../../../records/types/industry-anatomy.record.ts";

// APQC PCF 8.0, element 10070, name: "Identify new technologies"
// APQC PCF 8.0, element 10070, definition: "Determining new technologies to revise the portfolio of solution offerings. Identify recently developed technological advances that can be leveraged in the development or advancement of the organization's product/service portfolio. Enlist senior management in conjunction with personnel responsible for the design, processing, and delivery of products/services. Have the organization's research division(s) carry out the process."
// Ours, printed from the slots below, name: "Look for each technology open to a product that does not use it yet"
// Ours, printed from the slots below, definition: "Look for each technology open to a product that does not use it yet, so that a product that does not use it yet keeps meeting its customers' need in the way that serves them best, and sees a better way coming. The need it meets is stated by the bet record. How the product meets that need today is stated by the connection record. How fast it changes is stated by the industry anatomy record. What could replace it is stated by the technology assessment record, the competitor record and the competitor signals record. It starts when Strategy's industry anatomy names a technology shift, a bet needs a technology or the founder names a technology. It reads the technology assessment, industry anatomy, connection, bet, competitor and competitor signals records. It is held to the constraints and budget records. The products agent performs it. It writes the technology assessment record."
export const e2_2_1_1: Element = {
  id: "2.2.1.1", level: 4, parent: E2_2_1,
  pcf_id: 10070,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.71, ["stable"]), content: proposed("look for", TEMPLATE_DRAFT) },
  object: proposed(objectOf(TechnologyTemplate, { of: TechnologyAssessment, words: "a product that does not use it yet" }, {
    need: proposed({ record: Bet }, TEMPLATE_DRAFT),
    today: proposed({ record: Connection }, TEMPLATE_DRAFT),
    pace: proposed({ record: IndustryAnatomy }, TEMPLATE_DRAFT),
    replacement: proposed([{ record: TechnologyAssessment }, { record: Competitor }, { record: CompetitorSignals }], TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: TechnologyAssessment, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: TechnologyAssessment, place: "inside" },
    { record: IndustryAnatomy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: Bet, place: "inside" },
    { record: Competitor, place: "inside" },
    { record: CompetitorSignals, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ProductsAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: proposed("to revise the portfolio of solution offerings", DEFINITION_CUE, 0.93, ["grounded"]),
  arrows: derived(readersOfWhatItWrites),
};
