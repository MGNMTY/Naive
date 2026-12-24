// Every program of the 13 functions. Written by packages/naive/importers/generate-programs.ts on every run; do not edit.

import type { Program } from "../engine/program/program.ts";
import { programs as strategy } from "./strategy/programs.ts";
import { programs as products } from "./products/programs.ts";
import { programs as marketing_and_sales } from "./marketing-and-sales/programs.ts";
import { programs as supply_chain } from "./supply-chain/programs.ts";
import { programs as service_delivery } from "./service-delivery/programs.ts";
import { programs as customer_service } from "./customer-service/programs.ts";
import { programs as human_capital } from "./human-capital/programs.ts";
import { programs as it } from "./it/programs.ts";
import { programs as finance } from "./finance/programs.ts";
import { programs as assets } from "./assets/programs.ts";
import { programs as risk_and_compliance } from "./risk-and-compliance/programs.ts";
import { programs as external_relationships } from "./external-relationships/programs.ts";
import { programs as capabilities } from "./capabilities/programs.ts";

/** Every program, one per level 3 process, by function in APQC's order. */
export const allPrograms: readonly Program[] = [...strategy, ...products, ...marketing_and_sales, ...supply_chain, ...service_delivery, ...customer_service, ...human_capital, ...it, ...finance, ...assets, ...risk_and_compliance, ...external_relationships, ...capabilities];
