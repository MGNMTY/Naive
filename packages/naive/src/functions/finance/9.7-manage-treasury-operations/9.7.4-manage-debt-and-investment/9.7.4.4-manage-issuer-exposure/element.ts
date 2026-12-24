import { E9_7_4, E9_7_4_4 } from "../../../handles.ts";
import { opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { FinancialPosition } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { FinanceAgent, InvestmentPolicyControl, IssuerExposure, IssuerExposureComputation } from "../../../../shared/owed.ts";
import { owed } from "../../../../../records/record-type.ts";
import { FinancialInstrument } from "../../../../../records/types/financial-instrument.record.ts";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

const Relationship = owed("relationship", "record-type", "the function views name it; its schema is not built");

// APQC PCF 8.0, element 10910, name: "Manage issuer exposure"
// APQC PCF 8.0, element 10910, definition: "Managing the exposure incurred by the issuer for providing credit to the borrower."
// Ours, printed from the slots below, name: "Measure the financial position in money placed with any one borrower"
// Ours, printed from the slots below, definition: "Measure the financial position in money placed with any one borrower, so that the business can pay what it owes, and is not surprised by a move in money placed with any one borrower. How much is held or owed is stated by issuer exposure, which activity 9.7.4.4 computes. When it falls due is stated by the financial instrument record. With whom is stated by the financial instrument record. What could change its worth is stated by the risk record. The limit it stays within is stated by the policy record. What is done to hold it there is stated by nothing, because this step works out how much is at stake and names nothing that lowers it. It starts when the intake of a new business is finished, a raise opens, a financial instrument is signed or a restructuring decision is made in Strategy. It reads the financial instrument, relationship and risk records. It is held to the investment policy record. The finance agent performs it. It computes issuer exposure."
export const e9_7_4_4: Element = {
  id: "9.7.4.4", level: 4, parent: E9_7_4,
  pcf_id: 10910,
  verb: { generic: proposed("manage", JEV_GENERIC_VERB, 0.73, ["stable"]), content: proposed("measure", TEMPLATE_DRAFT) },
  object: proposed(objectOf(FinancialPosition, { of: IssuerExposure, words: "money placed with any one borrower" }, {
    amount: proposed({ computed: IssuerExposureComputation, from: E9_7_4_4 }, TEMPLATE_DRAFT),
    date: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    with: proposed({ record: FinancialInstrument }, TEMPLATE_DRAFT),
    moves: proposed({ record: Risk }, TEMPLATE_DRAFT),
    limit: proposed({ record: Policy }, TEMPLATE_DRAFT),
    answer: proposed({ none: "this step works out how much is at stake and names nothing that lowers it" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: IssuerExposure, type: "computed", place: "inside", by: IssuerExposureComputation }], CONTRACT_CHOICE),
  output_types: proposed(["computed"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: FinancialInstrument, place: "inside" },
    { record: Relationship, place: "inside" },
    { record: Risk, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: proposed([{ ref: InvestmentPolicyControl, source: E9_7_4 }], CONTRACT_CHOICE),
  mechanism: proposed({ role: FinanceAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
