import { E9_6_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InformationTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, TaxReturnDocument } from "../../../../shared/owed.ts";
import { Audit } from "../../../../../records/types/audit.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { ControlTest } from "../../../../../records/types/control-test.record.ts";
import { Invoice } from "../../../../../records/types/invoice.record.ts";
import { Payment } from "../../../../../records/types/payment.record.ts";
import { Supplier } from "../../../../../records/types/supplier.record.ts";

// APQC PCF 8.0, element 10878, name: "Retain records"
// APQC PCF 8.0, element 10878, definition: "Keeping bills of every transaction for future reference."
// Ours, printed from the slots below, name: "Keep the information about bills and payments already settled"
// Ours, printed from the slots below, definition: "Keep the information about bills and payments already settled, so that anyone who may see it can rely on what is on record about bills and payments already settled. What it says is stated by the invoice record and the payment record. Where it comes from is stated by the supplier record and the connection record. What it is used for is stated by the audit record and the tax return record. That it is right is shown by the control test record. Who may see and change it is stated by nothing, because no record says who may read or change a settled bill. How long it is kept is stated by nothing, because neither the bill nor the payment record has a field for how long it is kept. It starts when a bill arrives or a bill falls due. It reads the invoice and payment records. It is held to the decision rights and delegation records. The finance agent performs it. It writes the invoice and payment records."
export const e9_6_1_10: Element = {
  id: "9.6.1.10", level: 4, parent: E9_6_1,
  pcf_id: 10878,
  verb: { generic: proposed("preserve", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InformationTemplate, { of: Invoice, words: "bills and payments already settled" }, {
    holds: proposed([{ record: Invoice }, { record: Payment }], TEMPLATE_DRAFT),
    source: proposed([{ record: Supplier }, { record: Connection }], TEMPLATE_DRAFT),
    used_for: proposed([{ record: Audit }, { record: TaxReturnDocument }], TEMPLATE_DRAFT),
    correct: proposed({ record: ControlTest }, TEMPLATE_DRAFT),
    access: proposed({ none: "no record says who may read or change a settled bill" }, TEMPLATE_DRAFT),
    kept_until: proposed({ none: "neither the bill nor the payment record has a field for how long it is kept" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: Invoice, type: "stored", place: "inside" },
    { record: Payment, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Invoice, place: "inside" },
    { record: Payment, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
