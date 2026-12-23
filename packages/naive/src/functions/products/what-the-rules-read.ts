import { Effect } from "effect";
import { VentureFs, readJson } from "../../core/effect/fs.ts";
import { ventureFile } from "../../core/venture-paths.ts";
import type { Product, ProductCapability } from "../../records/types/records.d.ts";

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
