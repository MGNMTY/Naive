import { E13_9_2, E13_9_2_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { IdeaTemplate, RiskTemplate } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { CapabilitiesAgent, EhsObligationsAndRisksRequest } from "../../../../shared/owed.ts";
import { EhsEvent } from "../../../../../records/types/ehs-event.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { Risk } from "../../../../../records/types/risk.record.ts";

// APQC PCF 8.0, element 11189, name: "Assess future risks and opportunities"
// APQC PCF 8.0, element 11189, definition: "Evaluating any risks and opportunities that might affect the environmental, health, and safety of products/services. Leverage techniques such as cost-benefit analysis, trend extrapolation, systems analysis, social surveys, historical surveys, historical analogy, Delphi, conferences, workshops, briefings, hearings, advisory committees, moot courts, artistic judgment, on-site field investigation, scaling techniques, and scenario creation."
// Ours, printed from the slots below, name: "Assess each risk to safe and clean work in the years ahead"
// Ours, printed from the slots below, definition: "Assess each risk to safe and clean work in the years ahead, so that what could harm safe and clean work in the years ahead is answered before it happens. What could happen is stated by an EHS obligations and risks request that activity 13.9.2.2 raises. What would cause it is stated by the risk record and the ehs event record. Its likelihood is stated by the risk record. What it would do is stated by the risk record. What is done about it is stated by the risk record. Who answers for it is stated by the risk record. When it is looked at again is stated by the risk record. Its other object is each idea for safer and cleaner work, so that a good idea for safer and cleaner work is not lost, and a weak one is dropped early. The thing itself is stated by an EHS obligations and risks request that activity 13.9.2.2 raises. Who had it is stated by the request record. The need it would meet is stated by nothing, because the request names a chance to do better and not who it would help. What it could be worth is stated by nothing, because nobody has put a price on the chance. The cheapest way to find out is stated by nothing, because nothing written says how the chance would be tried out. Whether it is taken up, kept or dropped is stated by the request record. It starts when the EHS impacts are known or an EHS event happens. It reads the risk and ehs event records. It is held to the decision rights record. The capabilities agent performs it. It raises an EHS obligations and risks request."
export const e13_9_2_2: Element = {
  id: "13.9.2.2", level: 4, parent: E13_9_2,
  pcf_id: 11189,
  verb: { generic: proposed("decide", JEV_GENERIC_VERB, 0.94, ["stable"]), content: proposed("assess", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(RiskTemplate, { of: Risk, words: "safe and clean work in the years ahead" }, {
    event: proposed({ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_2 }, TEMPLATE_DRAFT),
    source: proposed([{ record: Risk }, { record: EhsEvent }], TEMPLATE_DRAFT),
    likelihood: proposed({ record: Risk }, TEMPLATE_DRAFT),
    effect: proposed({ record: Risk }, TEMPLATE_DRAFT),
    answer: proposed({ record: Risk }, TEMPLATE_DRAFT),
    owner: proposed({ record: Risk }, TEMPLATE_DRAFT),
    review: proposed({ record: Risk }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(IdeaTemplate, { of: Risk, words: "safer and cleaner work" }, {
      what: proposed({ request: EhsObligationsAndRisksRequest, raised_by: E13_9_2_2 }, TEMPLATE_DRAFT),
      from: proposed({ record: Request }, TEMPLATE_DRAFT),
      need: proposed({ none: "the request names a chance to do better and not who it would help" }, TEMPLATE_DRAFT),
      worth: proposed({ none: "nobody has put a price on the chance" }, TEMPLATE_DRAFT),
      test: proposed({ none: "nothing written says how the chance would be tried out" }, TEMPLATE_DRAFT),
      fate: proposed({ record: Request }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: EhsObligationsAndRisksRequest, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Risk, place: "inside" },
    { record: EhsEvent, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: CapabilitiesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
