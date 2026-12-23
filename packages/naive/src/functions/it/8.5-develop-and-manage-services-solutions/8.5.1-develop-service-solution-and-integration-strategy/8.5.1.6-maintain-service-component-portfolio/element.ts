import { E8_5_1 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { BuildOrBuyDecision, ItAgent, SolutionLifecycleDecision } from "../../../../shared/owed.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";

// APQC PCF 8.0, element 20791, name: "Maintain service component portfolio"
// APQC PCF 8.0, element 20791, definition: "Creating and establishing service component portfolio by defining investments, and activities. Analyze and examine the value of the service component portfolio, and allocate resources towards it."
// Ours, printed from the slots below, name: "Keep the portfolio of software parts and outside systems"
// Ours, printed from the slots below, definition: "Keep the portfolio of software parts and outside systems, so that money and time go to the software parts and outside systems that serve the business best, and stop going to the rest. What is in it is stated by the connection record and the configuration item record. Each is judged by the build or buy decision. How much each one gets is stated by the spend register record. How the whole is balanced is stated by nothing, because no record weighs the software parts against each other as a whole. What leaves it, and why, is stated by the connection record and the solution lifecycle decision. Who decides is stated by the decision rights record. It starts when the intake of a new business is finished, a business case is decided or a tool is asked for. It reads the connection, configuration item and spend register records. It is held to the decision rights record. The IT agent performs it. It writes the connection record."
export const e8_5_1_6: Element = {
  id: "8.5.1.6", level: 4, parent: E8_5_1,
  pcf_id: 20791,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.54), content: proposed("keep", TEMPLATE_DRAFT) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Connection, words: "software parts and outside systems" }, {
    members: proposed([{ record: Connection }, { record: ConfigurationItem }], TEMPLATE_DRAFT),
    judged_by: proposed({ decision: BuildOrBuyDecision }, TEMPLATE_DRAFT),
    share: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    balance: proposed({ none: "no record weighs the software parts against each other as a whole" }, TEMPLATE_DRAFT),
    dropped: proposed([{ record: Connection }, { decision: SolutionLifecycleDecision }], TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([{ record: Connection, type: "stored", place: "inside" }], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Connection, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: SpendRegister, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
