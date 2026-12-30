// 6.5.3.4: how customers scored each product last month. An answer that names no product counts for none.

import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { grouped, meanScore, scored, taken } from "../../monthly-measures.ts";

export const PRODUCT_SATISFACTION = "product-satisfaction";
export const productReadings = (f: Facts): readonly Rec[] =>
  taken(f, PRODUCT_SATISFACTION, grouped(scored(f), (x) => x.response.product).flatMap(([product, all]) => meanScore(all, product))).map((t) => t.reading);
