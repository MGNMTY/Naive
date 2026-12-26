import { E9_3_1, E9_3_1_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, ServiceLevelsRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { ServiceLevel } from "../../../../../records/types/service-level.record.ts";

// APQC PCF 8.0, element 10815, name: "Negotiate service-level agreements"
// APQC PCF 8.0, element 10815, definition: "Agreeing upon terms and conditions. Negotiate an agreement between two or more parties, the customer and service providers. Specify scope, quality, and responsibilities."
// Ours, printed from the slots below, name: "Raise each request for a promised level of service from outside finance providers"
// Ours, printed from the slots below, definition: "Raise each request for a promised level of service from outside finance providers, so that whoever asks for a promised level of service from outside finance providers gets a fair answer in time. Who asks is stated by a service levels request that activity 9.3.1.1 raises. What is asked is stated by a service levels request that activity 9.3.1.1 raises. What entitles them to it is stated by nothing, because no record says what level of service the books need from a provider. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the service level record. It starts when the intake of a new business is finished, the business changes its accounting basis, the business changes its systems or the business changes its people. It reads the connection and contract records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the request record."
export const e9_3_1_1: Element = {
  id: "9.3.1.1", level: 4, parent: E9_3_1,
  pcf_id: 10815,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.51), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: ServiceLevel, words: "a promised level of service from outside finance providers" }, {
    asker: proposed({ request: ServiceLevelsRequest, raised_by: E9_3_1_1 }, TEMPLATE_DRAFT),
    asked: proposed({ request: ServiceLevelsRequest, raised_by: E9_3_1_1 }, TEMPLATE_DRAFT),
    entitled: proposed({ none: "no record says what level of service the books need from a provider" }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: ServiceLevel }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: Contract, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
