import { E3_2_4_7 } from "../../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../../metamodel/element.ts";
import { PolicyTemplate, ProcessTemplate } from "../../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../../metamodel/sources.ts";
import { CustomerExperienceStrategy, MarketingAndSalesAgent } from "../../../../../shared/owed.ts";
import { Channel } from "../../../../../../records/types/channel.record.ts";
import { CustomerJourney } from "../../../../../../records/types/customer-journey.record.ts";
import { DecisionRights } from "../../../../../../records/types/decision-rights.record.ts";
import { PolicyException } from "../../../../../../records/types/policy-exception.record.ts";

// APQC PCF 8.0, element 16592, name: "Develop omni-channel policies and procedures"
// APQC PCF 8.0, element 16592, definition: "Determining the detailed policies and procedures that each of the channels needs to follow in order to conform to the organizational marketing strategy and to provide seamless customer service experience."
// Ours, printed from the slots below, name: "Develop the policy on serving one customer across several channels"
// Ours, printed from the slots below, definition: "Develop the policy on serving one customer across several channels, so that every case of serving one customer across several channels is decided the same way, without asking each time. The rules are stated by nothing, because a customer journey has stages and no field for the rules a channel keeps. Whom and what they bind is stated by the customer journey record and the channel record. The figures it fixes are stated by nothing, because no record fixes a figure such as how long a return may take. A departure from a rule is allowed only by the policy exception record. A broken rule is seen from the customer journey record. It is approved, and changed, only by the decision rights record. When it is read again is stated by nothing, because a customer journey has no date on which its rules are read again. Its other object is the process for handing a customer from one channel to the next, so that handing a customer from one channel to the next comes out the same way each time, whoever does the work. What starts it is stated by the customer journey record. What it takes in is stated by the customer journey record and the channel record. The steps are stated by the customer journey record. The rules it is held to are stated by the customer experience strategy record. What comes out is stated by the customer journey record. Whether it goes right is seen from the customer journey record. Who answers for it is stated by the customer journey record. It starts when the channel record is written. It reads the customer journey, channel and customer experience strategy records. It is held to the publication policy and marketing matrix records. The marketing and sales agent performs it. It writes the customer journey record."
export const e3_2_4_7_3: Element = {
  id: "3.2.4.7.3", level: 5, parent: E3_2_4_7,
  pcf_id: 16592,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 1, ["stable"]), content: proposed("develop", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(PolicyTemplate, { of: CustomerJourney, words: "serving one customer across several channels" }, {
    rules: proposed({ none: "a customer journey has stages and no field for the rules a channel keeps" }, TEMPLATE_DRAFT),
    binds: proposed([{ record: CustomerJourney }, { record: Channel }], TEMPLATE_DRAFT),
    limits: proposed({ none: "no record fixes a figure such as how long a return may take" }, TEMPLATE_DRAFT),
    exceptions: proposed({ record: PolicyException }, TEMPLATE_DRAFT),
    breach: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
    review: proposed({ none: "a customer journey has no date on which its rules are read again" }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  also: proposed([
    objectOf(ProcessTemplate, { of: CustomerJourney, words: "handing a customer from one channel to the next" }, {
      start: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      uses: proposed([{ record: CustomerJourney }, { record: Channel }], TEMPLATE_DRAFT),
      steps: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      rules: proposed({ record: CustomerExperienceStrategy }, TEMPLATE_DRAFT),
      result: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      watched: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
      owner: proposed({ record: CustomerJourney }, TEMPLATE_DRAFT),
    }),
  ], TEMPLATE_DRAFT),
  outputs: proposed([{ record: CustomerJourney, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: CustomerJourney, place: "inside" },
    { record: Channel, place: "inside" },
    { record: CustomerExperienceStrategy, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: MarketingAndSalesAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
