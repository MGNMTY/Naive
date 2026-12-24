import { E9_7_1, E9_7_1_8 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { RequirementTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, SecurityRequirementsRequest } from "../../../../shared/owed.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { MoneyAccount } from "../../../../../records/types/money-account.record.ts";
import { People } from "../../../../../records/types/people.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 10892, name: "Define treasury security requirements"
// APQC PCF 8.0, element 10892, definition: "Describing the need of treasury security requirements for controlling access, reliability of information, accountability, and availability of information in the organization."
// Ours, printed from the slots below, name: "Set each requirement of safe access to the bank accounts"
// Ours, printed from the slots below, definition: "Set each requirement of safe access to the bank accounts, so that whoever makes safe access to the bank accounts, and whoever checks it, mean the same thing by done. What must hold is stated by a request to set the security requirements on bank connections that activity 9.7.1.8 raises. Where it comes from is stated by the risk record. What must meet it is stated by the connection record. By when it must hold is stated by nothing, because a request has no field for the date it must be met by. That it holds is shown by nothing, because no record yet shows that a bank link meets what was asked of it. It is changed or dropped only by the decision rights record. It starts when the intake of a new business is finished, a new money account is added or a new financial instrument is added. It reads the money account, risk and people records. It is held to the decision rights and delegation records. The finance agent performs it. It raises a request to set the security requirements on bank connections."
export const e9_7_1_8: Element = {
  id: "9.7.1.8", level: 4, parent: E9_7_1,
  pcf_id: 10892,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.89, ["stable"]), content: proposed("set", TEMPLATE_DRAFT) },
  object: proposed(objectOf(RequirementTemplate, { of: Connection, words: "safe access to the bank accounts" }, {
    must_hold: proposed({ request: SecurityRequirementsRequest, raised_by: E9_7_1_8 }, TEMPLATE_DRAFT),
    asked_by: proposed({ record: Risk }, TEMPLATE_DRAFT),
    met_by: proposed({ record: Connection }, TEMPLATE_DRAFT),
    due: proposed({ none: "a request has no field for the date it must be met by" }, TEMPLATE_DRAFT),
    check: proposed({ none: "no record yet shows that a bank link meets what was asked of it" }, TEMPLATE_DRAFT),
    changed_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: SecurityRequirementsRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: MoneyAccount, place: "inside" },
    { record: Risk, place: "inside" },
    { record: People, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
