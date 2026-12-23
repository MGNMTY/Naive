import { readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { E2_1_4 } from "../../../handles.ts";
import { DataAccessDecision, DataAccessRequested, DisclosureLevelsControl, Founder } from "../../../../shared/owed.ts";
import { BillOfMaterials } from "../../../../../records/types/bill-of-materials.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 11750, name: "Review and approve data access requests"
// APQC PCF 8.0, element 11750, definition: "Determining the requests pertaining to data accessibility. Review the requester details based on internal data security policies and permit data access only if internal policies and data access parameters are met."
// Ours, printed from the slots below, name: "Answer each request for access to product data"
// Ours, printed from the slots below, definition: "Answer each request for access to product data, so that whoever asks for access to product data gets a fair answer in time. Who asks is stated by the request record. What is asked is stated by the request record. What entitles them to it is stated by the request record. Who may answer it is stated by the decision rights record. By when it is answered is stated by nothing, because a request holds no date by which it must be answered. The answer, and why, is stated by the data access decision. It starts when someone asks for access to product data. It reads the product and bill of materials records. It is held to the disclosure levels record. The founder performs it. It records the data access decision."
export const e2_1_4_10: Element = {
  id: "2.1.4.10", level: 4, parent: E2_1_4,
  pcf_id: 11750,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.99, ["stable"]), content: proposed("answer", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Product, words: "access to product data" }, {
    asker: proposed({ record: Request }, TEMPLATE_DRAFT),
    asked: proposed({ record: Request }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Request }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request holds no date by which it must be answered" }, TEMPLATE_DRAFT),
    answer: proposed({ decision: DataAccessDecision }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: DataAccessDecision, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Product, place: "inside" },
    { record: BillOfMaterials, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: DisclosureLevelsControl, source: E2_1_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: Founder, place: "inside" }, CONTRACT_CHOICE),
  trigger: proposed([{ kind: "request", ref: DataAccessRequested }], CONTRACT_CHOICE),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
