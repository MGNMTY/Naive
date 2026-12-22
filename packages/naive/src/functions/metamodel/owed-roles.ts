// Roles that perform elements. The role library sits above the functions, so no role module can be imported by an element yet.
// Each is owed once, here, so an element of any function names the same thing by the same import (EE-483).
// When the real module is built, its line goes and the elements import that module instead.
import { owed } from "../../records/record-type.ts";

export const AssetsAgent = owed("assets-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const CapabilitiesAgent = owed("capabilities-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const CustomerServiceAgent = owed("customer-service-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const ExternalRelationshipsAgent = owed("external-relationships-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const FinanceAgent = owed("finance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const FloorWorker = owed("floor-worker", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const Founder = owed("founder", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const HumanCapitalAgent = owed("human-capital-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const ItAgent = owed("it-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const MarketingAndSalesAgent = owed("marketing-and-sales-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const ProductsAgent = owed("products-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const RiskAndComplianceAgent = owed("risk-and-compliance-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const ServiceDeliveryAgent = owed("service-delivery-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const StrategyAgent = owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
export const SupplyChainAgent = owed("supply-chain-agent", "role", "the role library sits above the functions, so no role module can be imported here yet");
