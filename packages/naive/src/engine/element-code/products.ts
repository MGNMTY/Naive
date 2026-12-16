// The hand-written code steps of products's old workflows, kept for the element programs (plan row B4). No element
// calls them yet. Each was a body or a test of a step in a workflow module that plan row D2 deleted, and
// CODE_STEPS at the end names the element and the old step each one served (products-test.ts tests them).
//
// Nothing here writes a record. A code body is a rule, and a rule reports what it read
// (packages/naive/src/engine/workflow-module.ts), so a step that must write a record keeps its agent.

import { Effect } from "effect";
import { readJson, VentureFs } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import type { Product, ProductCapability, ValidationFeedback, ValidationInterview, Venture } from "../../records/types/records.d.ts";
import { readRuns } from "../due.ts";
import type { StepContext } from "../workflow-module.ts";
import type { CodeStep } from "./types.ts";

// The rules more than one products workflow asks, and the record helpers every products step reads the business through.

/** The lifecycle phases in order, as venture.schema.json declares them (check-team.ts holds the same list). */
export const PHASES = ["discovery", "validation", "beachhead", "scale", "platform"];

/** Every JSON record directly in one logical folder of the business, each with its file name. Unreadable files are left out. */
export const recordsIn = Effect.fnUntraced(function* <T>(dir: string, folder: string) {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, folder);
  if (!(yield* fs.exists(at))) return [] as { name: string; record: T }[];
  const out: { name: string; record: T }[] = [];
  for (const name of (yield* fs.list(at)).toSorted()) {
    if (!name.endsWith(".json")) continue;
    const record = yield* readJson(`${at}/${name}`).pipe(Effect.orElseSucceed((): unknown => null));
    if (record !== null && typeof record === "object") out.push({ name, record: record as T });
  }
  return out;
});

/** One record of the business by its logical path, or null when it is missing or is not a JSON object. */
export const readRecord = Effect.fnUntraced(function* <T>(dir: string, rel: string) {
  const fs = yield* VentureFs;
  const at = ventureFile(dir, rel);
  if (!(yield* fs.exists(at))) return null;
  const r = yield* readJson(at).pipe(Effect.orElseSucceed((): unknown => null));
  return r !== null && typeof r === "object" ? (r as T) : null;
});

/** The business's phase, or null when venture.json is missing or names none this list holds. */
export const phaseOf = Effect.fnUntraced(function* (dir: string) {
  const v = yield* readRecord<Venture>(dir, "venture.json");
  const phase: unknown = v?.phase;
  return typeof phase === "string" && PHASES.includes(phase) ? phase : null;
});

/** Whether a business at `phase` stands at `least` or later. A phase nobody recorded is later than nothing. Pure. */
export const atLeast = (phase: string | null, least: string): boolean => phase !== null && PHASES.indexOf(phase) >= PHASES.indexOf(least);

/** The product cards of the business: every products/<id>.json, which is where a card sits. */
export const productCards = Effect.fnUntraced(function* (dir: string) {
  return (yield* recordsIn<Product>(dir, "products")).map((p) => p.record);
});

/** The products and capabilities the business records as live, which is what "a product people use today" names. */
export const liveProducts = Effect.fnUntraced(function* (dir: string) {
  const products = (yield* productCards(dir)).filter((p) => p.status === "live");
  const capabilities = (yield* recordsIn<ProductCapability>(dir, "product/capabilities")).map((c) => c.record).filter((c) => c.status === "live");
  return { products, capabilities };
});

/** How what is live reads in a sentence. Pure. */
export const liveNamed = (live: { products: Product[]; capabilities: ProductCapability[] }): string =>
  [
    live.products.length ? `${live.products.length} live product${live.products.length === 1 ? "" : "s"} (${live.products.map((p) => p.id).join(", ")})` : "",
    live.capabilities.length ? `${live.capabilities.length} live capabilit${live.capabilities.length === 1 ? "y" : "ies"} (${live.capabilities.map((c) => c.id).join(", ")})` : "",
  ]
    .filter(Boolean)
    .join(" and ");

/** The test of "the venture has a product people use today", read from the product cards and the capabilities. */
export const aProductInUse = Effect.fn("aProductInUse")(function* (ctx: StepContext) {
  const live = yield* liveProducts(ctx.dir);
  if (live.products.length || live.capabilities.length) return { holds: true, why: `the business records ${liveNamed(live)}` };
  return { holds: false, why: "no product card and no capability is live, so nobody uses a product of this business yet" };
});

// From the workflow products/2-2-3-define-product-service-development-requirements.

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

// From the workflow products/intake.

/** The test of "the business is in Validation or later, or users already use a product". */
export const validationOrAProductInUse = Effect.fn("validationOrAProductInUse")(function* (ctx: StepContext) {
  const phase = yield* phaseOf(ctx.dir);
  const standing = phase === null ? "the business records no phase" : `the business is in ${phase}`;
  if (atLeast(phase, "validation")) return { holds: true, why: `${standing}, which is validation or later` };
  const live = yield* liveProducts(ctx.dir);
  if (live.products.length || live.capabilities.length) return { holds: true, why: `${standing}, and the business records ${liveNamed(live)}` };
  return { holds: false, why: `${standing}, which is before validation, and no product card and no capability is live, so nobody hits a defect yet` };
});

// From the workflow products/weekly-product-review.

/** When this workflow last finished a run, or null. */
const lastFinished = Effect.fnUntraced(function* (ctx: StepContext) {
  const runs = (yield* readRuns(ctx.dir)).filter((r) => r.workflow === ctx.workflow && r.outcome === "done" && r.run !== ctx.run);
  return runs.length ? (runs.map((r) => r.at).toSorted().at(-1) ?? null) : null;
});

/**
 * The week's touchpoints: the interviews and the checkpoint feedback recorded since this review last finished.
 * The window is the last finished run, because that is what makes a week of a weekly review; with no earlier run
 * every touchpoint the business has recorded counts, and the sentence says so. A call nobody wrote down is not
 * counted, because no record type holds one.
 */
export const checkTouchpoints = Effect.fn("checkTouchpoints")(function* (ctx: StepContext) {
  const since = yield* lastFinished(ctx);
  const after = (at: unknown): boolean => typeof at === "string" && (since === null || at >= since.slice(0, at.length));
  const interviews = (yield* recordsIn<ValidationInterview>(ctx.dir, "validation/interviews")).map((r) => r.record).filter((r) => after(r.at));
  const feedback = (yield* recordsIn<ValidationFeedback>(ctx.dir, "validation/feedback")).map((r) => r.record).filter((r) => after(r.at));
  const window = since === null ? "since the business began, because this review has not finished a run before" : `since this review last finished on ${since.slice(0, 10)}`;
  const counted = `${interviews.length} interview${interviews.length === 1 ? "" : "s"} and ${feedback.length} checkpoint session${feedback.length === 1 ? "" : "s"} ${window}`;
  if (!interviews.length && !feedback.length) return { ok: true, why: `flagged: ${counted}, so nobody outside the venture was heard from this week; no record type holds a call, so a call that happened is not counted here` };
  const named = [...interviews.map((r) => `${r.id} (${r.at})`), ...feedback.map((r) => `${r.id} (${r.at.slice(0, 10)})`)].join(", ");
  return { ok: true, why: `${counted}: ${named}; no record type holds a call, so a call that happened is not counted here` };
});

/** One entry per step of products' old workflows that carried a body or a test. */
export const CODE_STEPS: readonly CodeStep[] = [
  { element: "2.2.2.5", from: "products/2-2-2-generate-new-product-service-concepts", step: "improvements-to-existing", kind: "test", run: aProductInUse },
  { element: "2.2.3.3", from: "products/2-2-3-define-product-service-development-requirements", step: "bundling-opportunities", kind: "test", run: moreThanOneOffering },
  { element: null, from: "products/intake", step: "ask-bugs", kind: "test", run: validationOrAProductInUse },
  { element: null, from: "products/weekly-product-review", step: "check-touchpoints", kind: "body", run: checkTouchpoints },
];
