import { E8_7_2 } from "../../../handles.ts";
import { heldLikeItsParent, opensOnWhatItReads, readersOfWhatItWrites, readsAndWritesExist, servesItsParent } from "../../../../metamodel/derivations.ts";
import { type Element, derived, objectOf, proposed } from "../../../../metamodel/element.ts";
import { InvestmentPortfolio } from "../../../../metamodel/head-nouns.ts";
import { CONTRACT_CHOICE, JEV_GENERIC_VERB, NAME_PARSE, TEMPLATE_DRAFT } from "../../../../metamodel/sources.ts";
import { ItAgent, ItSupportModelDecision } from "../../../../shared/owed.ts";
import { DecisionRights } from "../../../../../records/types/decision-rights.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Service } from "../../../../../records/types/service.record.ts";
import { SpendRegister } from "../../../../../records/types/spend-register.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { ConfigurationItem } from "../../../../../records/types/configuration-item.record.ts";
import { TeamPlan } from "../../../../../records/types/team-plan.record.ts";
import { ServiceRequest } from "../../../../../records/types/service-request.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";

// APQC PCF 8.0, element 20875, name: "Define IT service support portfolio"
// APQC PCF 8.0, element 20875, definition: "Defining different IT support services and solutions such as remote support and cloud support. Include planned IT initiatives and ongoing IT services (such as application support)."
// Ours, printed from the slots below, name: "Define the portfolio of kinds of IT support on offer"
// Ours, printed from the slots below, definition: "Define the portfolio of kinds of IT support on offer, so that money and time go to the kinds of IT support on offer that serve the business best, and stop going to the rest. What is in it is stated by the service record and the IT support model decision. Each is judged by the support case record. How much each one gets is stated by the spend register record. How the whole is balanced is stated by the IT support model decision. What leaves it, and why, is stated by the IT support model decision. Who decides is stated by the decision rights record. It starts when the first service request is made or support load crosses a line. It reads the service, product, support case, configuration item, team plan and service request records. The IT agent performs it. It writes the service and request records. It records the IT support model decision."
export const e8_7_2_2: Element = {
  id: "8.7.2.2", level: 4, parent: E8_7_2,
  pcf_id: 20875,
  verb: { generic: proposed("create", JEV_GENERIC_VERB, 0.5), content: proposed("define", NAME_PARSE, null, ["grounded"]) },
  object: proposed(objectOf(InvestmentPortfolio, { of: Service, words: "kinds of IT support on offer" }, {
    members: proposed([{ record: Service }, { decision: ItSupportModelDecision }], TEMPLATE_DRAFT),
    judged_by: proposed({ record: SupportCase }, TEMPLATE_DRAFT),
    share: proposed({ record: SpendRegister }, TEMPLATE_DRAFT),
    balance: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    dropped: proposed({ decision: ItSupportModelDecision }, TEMPLATE_DRAFT),
    settled_by: proposed({ record: DecisionRights }, TEMPLATE_DRAFT),
  }), TEMPLATE_DRAFT),
  outputs: proposed([
    { record: ItSupportModelDecision, type: "stored", place: "inside" },
    { record: Service, type: "stored", place: "inside" },
    { record: Request, type: "stored", place: "inside" },
  ], CONTRACT_CHOICE),
  output_types: proposed(["stored"], CONTRACT_CHOICE),
  inputs: proposed([
    { record: Service, place: "inside" },
    { record: Product, place: "inside" },
    { record: SupportCase, place: "inside" },
    { record: ConfigurationItem, place: "inside" },
    { record: TeamPlan, place: "inside" },
    { record: ServiceRequest, place: "inside" },
  ], CONTRACT_CHOICE),
  controls: derived(heldLikeItsParent),
  mechanism: proposed({ role: ItAgent, place: "inside" }, CONTRACT_CHOICE),
  trigger: derived(opensOnWhatItReads),
  conditions: derived(readsAndWritesExist),
  purpose: derived(servesItsParent),
  arrows: derived(readersOfWhatItWrites),
};
