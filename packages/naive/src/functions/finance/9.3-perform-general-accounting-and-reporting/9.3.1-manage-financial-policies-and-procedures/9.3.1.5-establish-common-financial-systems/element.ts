import { E9_3_1, E9_3_1_5 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequestTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, FinancialSystemsRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ElementOwners } from "../../../../../records/types/element-owners.record.ts";
import { LedgerAccount } from "../../../../../records/types/ledger-account.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 10818, name: "Establish common financial systems"
// APQC PCF 8.0, element 10818, definition: "Establishing processes and procedures to exercise financial control and accountability. Record, verify, and report transactions that affect revenues, expenditures, assets, and liabilities."
// Ours, printed from the slots below, name: "Raise each request for shared accounting, billing and bank systems"
// Ours, printed from the slots below, definition: "Raise each request for shared accounting, billing and bank systems, so that whoever asks for shared accounting, billing and bank systems gets a fair answer in time. Who asks is stated by a financial systems request that activity 9.3.1.5 raises. What is asked is stated by a financial systems request that activity 9.3.1.5 raises. What entitles them to it is stated by the policy record. Who may answer it is stated by the element owners record. By when it is answered is stated by nothing, because no record gives this request a date to be answered by. The answer, and why, is stated by the connection record. It starts when the policy record is written. It reads the policy, connection and ledger account records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the request record."
export const e9_3_1_5: Element = {
  id: "9.3.1.5", level: 4, parent: E9_3_1,
  pcf_id: 10818,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.92, ["stable"]), content: proposed("raise", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequestTemplate, { of: Connection, words: "shared accounting, billing and bank systems" }, {
    asker: proposed({ request: FinancialSystemsRequest, raised_by: E9_3_1_5 }, TEMPLATE_DRAFT),
    asked: proposed({ request: FinancialSystemsRequest, raised_by: E9_3_1_5 }, TEMPLATE_DRAFT),
    entitled: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answered_by: proposed({ record: ElementOwners }, TEMPLATE_DRAFT),
    due: proposed({ none: "no record gives this request a date to be answered by" }, TEMPLATE_DRAFT),
    answer: proposed({ record: Connection }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Request, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Policy, place: "inside" },
    { record: Connection, place: "inside" },
    { record: LedgerAccount, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
