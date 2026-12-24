import { Effect } from "effect";
import type { CodeStep, StepContext } from "../../../../../engine/program/code.ts";
import { liveNamed, liveProducts } from "../../../what-the-rules-read.ts";

/** The test of "the venture has a product people use today", read from the product cards and the capabilities. */
export const aProductInUse = Effect.fn("aProductInUse")(function* (ctx: StepContext) {
  const live = yield* liveProducts(ctx.dir);
  if (live.products.length || live.capabilities.length) return { holds: true, why: `the business records ${liveNamed(live)}` };
  return { holds: false, why: "no product card and no capability is live, so nobody uses a product of this business yet" };
});

/** The rule element 2.2.2.5 runs. */
export const improvementsToExistingRule: CodeStep = { element: "2.2.2.5", from: "products/2-2-2-generate-new-product-service-concepts", step: "improvements-to-existing", kind: "test", run: aProductInUse };
