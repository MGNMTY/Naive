import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import type { Venture } from "../../../../../records/types/records.d.ts";
import { productCards, readRecord } from "../../../what-the-rules-read.ts";

/** The test of "the venture has more than one product or kit in the lineup". A retired product is still in the lineup. */
export const moreThanOneOffering = Effect.fn("moreThanOneOffering")(function* (ctx: StepContext) {
  const products = yield* productCards(ctx.dir);
  const kits = (yield* readRecord<Venture>(ctx.dir, "venture.json"))?.kits ?? [];
  const named = [...products.map((p) => `${p.id} (product)`), ...kits.map((k) => `${k} (kit)`)].join(", ");
  const total = products.length + kits.length;
  if (total > 1) return { holds: true, why: `the business records ${total} offerings: ${named}` };
  if (total === 1) return { holds: false, why: `the business records one offering, ${named}, so there is nothing to bundle it with` };
  return { holds: false, why: "the business records no product card and no kit, so there is no lineup to bundle" };
});

/** The rule element 2.2.3.3 runs. */
export const bundlingOpportunitiesRule: CodeStep = { element: "2.2.3.3", from: "products/2-2-3-define-product-service-development-requirements", step: "bundling-opportunities", kind: "test", run: moreThanOneOffering };
