// Written by packages/naive/importers/generate-pcf-elements.ts from APQC's PCF 8.0 (EE-337). Once written this file is source: fill its holes by pull request.
// APQC's name and definition are the comment above each element, printed from APQC's source by its id and checked against it (EE-483). APQC's attribution: packages/naive/src/functions/pcf-definitions/README.md.
import { open, type Element } from "./element.ts";
import { elements as strategy } from "../strategy/pcf/index.ts";
import { elements as products } from "../products/pcf/index.ts";
import { elements as marketing_and_sales } from "../marketing-and-sales/pcf/index.ts";
import { elements as supply_chain } from "../supply-chain/pcf/index.ts";
import { elements as service_delivery } from "../service-delivery/pcf/index.ts";
import { elements as customer_service } from "../customer-service/pcf/index.ts";
import { elements as human_capital } from "../human-capital/pcf/index.ts";
import { elements as it } from "../it/pcf/index.ts";
import { elements as finance } from "../finance/pcf/index.ts";
import { elements as assets } from "../assets/pcf/index.ts";
import { elements as risk_and_compliance } from "../risk-and-compliance/pcf/index.ts";
import { elements as external_relationships } from "../external-relationships/pcf/index.ts";
import { elements as capabilities } from "../capabilities/pcf/index.ts";

/** Level 0: the business itself, the root every function sits under. */
export const business: Element = open({ id: "0", level: 0, parent: null, pcf_id: null });

/** Every element of levels 0 to 5, the business first, then the 13 functions in APQC's order. */
export const pcfElements: readonly Element[] = [
  business,
  ...strategy,
  ...products,
  ...marketing_and_sales,
  ...supply_chain,
  ...service_delivery,
  ...customer_service,
  ...human_capital,
  ...it,
  ...finance,
  ...assets,
  ...risk_and_compliance,
  ...external_relationships,
  ...capabilities,
];
