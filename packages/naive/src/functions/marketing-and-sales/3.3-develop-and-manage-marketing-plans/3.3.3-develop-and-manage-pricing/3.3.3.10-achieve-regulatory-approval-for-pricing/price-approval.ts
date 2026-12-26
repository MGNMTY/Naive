// 3.3.3.10 "Achieve regulatory approval for pricing": which prices an authority sets, and what the request to apply for
// each one has to say. Code picks the prices and refuses a price or a place the list does not hold. A worker only words
// the request. Everything here is pure, and the program (../program.ts) names it.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { madeUpNumber, nextId, raisedAbout, refusedIn, valuesOf, waiting } from "../../what-a-worker-may-say.ts";

type Line = PriceList["lines"][number];
type Controlled = { readonly list: PriceList; readonly line: Line; readonly product: Product | undefined; readonly id: string };
/** Every price an authority sets, on a list that is not retired or replaced, for something that is still sold. */
export const controlled = (f: Facts): readonly Controlled[] => valuesOf(f, PriceList).filter((l) => l.status !== "retired" && l.status !== "superseded").flatMap((list) => list.lines.flatMap((line) => {
  const product = valuesOf(f, Product).find((p) => p.id === line.product);
  return line.method === "set-by-authority" && product?.status !== "retired" ? [{ list, line, product, id: `wants-filing-${list.id}-${line.id}` }] : [];
}));

const EVERYWHERE = "everywhere the business sells";
const shownFor = ({ list, line, product }: Controlled) => ({
  sold: line.name, price: `${line.price.value} ${line.price.currency}`, ...(line.unit ? { per: line.unit } : {}), where: list.territory?.length ? list.territory : EVERYWHERE,
  product: product ? { name: product.name, description: product.description } : "The product has no record of its own.",
});
const basisOf = ({ list, product }: Controlled): readonly string[] => [`price-list/${list.id}`, ...(product ? [`product/${product.id}`] : [])];

/** The English name of every country, with its code, to find a place that was written out. */
const COUNTRIES: readonly (readonly [string, string])[] = (() => {
  const names = new Intl.DisplayNames(["en"], { type: "region", fallback: "none" }), letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
  return letters.flatMap((a) => letters.flatMap((b) => { const name = names.of(a + b); return name === undefined ? [] : [[a + b, name] as const]; }));
})();
const stands = (text: string, word: string): boolean => new RegExp(`(?<![\\p{L}\\d.,-])${word.replaceAll(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\d-]|[.,]\\d)`, "u").test(text);
/** What of a price a request leaves out, or null: the price itself, what it is per and each place it is for. */
const leavesOut = (about: string, c: Controlled): string | null => {
  const { price, per, where } = shownFor(c);
  if (!stands(about, price)) return `it does not say the price as ${price}`;
  if (per !== undefined && !stands(about, per)) return `it does not say what the price is per, as "${per}"`;
  const place = (typeof where === "string" ? [where] : where).find((w) => !stands(about, w));
  return place === undefined ? null : `it does not say where, as ${place}`;
};
/** A place in the text that the list does not hold, by its code or by its name. */
const strangePlace = (about: string, c: Controlled): string | null => {
  const shown = JSON.stringify(shownFor(c)), codes = about.match(/(?<![\p{L}\d-])[A-Z]{2}(?:-[A-Z0-9]{1,3})?(?![\p{L}\d-])/gu) ?? [];
  return codes.find((x) => !stands(shown, x)) ?? COUNTRIES.find(([, name]) => stands(about, name) && !stands(shown, name))?.[1] ?? null;
};
/** What is wrong with the words of one request, or null. */
const wrongAbout = (about: string, c: Controlled): string | null => {
  const place = strangePlace(about, c);
  return !stands(about, c.line.name) ? `it does not name ${c.line.name}` : leavesOut(about, c) ?? madeUpNumber(about, shownFor(c)) ?? (place === null ? null : `it names ${place}, and the list holds no such place. Write a place by the code you were shown`);
};

/** The unanswered request about each price that has one, to be written again from the price and the product as they are now. */
export const toRewrite = (f: Facts): readonly Brief[] => controlled(f).flatMap((c) => {
  const open = waiting(raisedAbout(valuesOf(f, Request), c.id));
  return open ? [{ about: open.id, inputs: { ...shownFor(c), request_now: open.about ?? null }, fixed: { id: open.id, basis: basisOf(c) } }] : [];
});
/** Whether a price still needs a request: none was raised, or the last one was answered for another price. */
const needsOne = (f: Facts, c: Controlled): boolean => { const raised = raisedAbout(valuesOf(f, Request), c.id), last = raised[0]; return !last || (!waiting(raised) && leavesOut(last.about ?? "", c) !== null); };
/** The prices to raise a request for, each beside the one that was answered for an earlier price. */
export const toRaise = (f: Facts): readonly Brief[] => controlled(f).filter((c) => needsOne(f, c)).map((c) => {
  const id = nextId(raisedAbout(valuesOf(f, Request), c.id), c.id, f.today);
  return { about: id, inputs: shownFor(c), fixed: { id, wants: "filing", from: "3.3.3.10", status: "requested", raised: f.today, basis: basisOf(c) } };
});

/** What is wrong with one drafted request, or null. */
export const wrongRequest = (draft: Rec, f: Facts): string | null => {
  const c = controlled(f).find((x) => raisedAbout([draft.value as Request], x.id).length > 0);
  return c ? wrongAbout(String(draft.value["about"] ?? ""), c) : `${draft.id} is about no price an authority sets`;
};
/** Each price an authority sets that nobody was asked to have approved as it is now. */
export const unasked = (...tasks: readonly string[]) => (f: Facts): readonly string[] => [...refusedIn(f, ...tasks), ...controlled(f).flatMap((c) => {
  const raised = raisedAbout(valuesOf(f, Request), c.id), open = waiting(raised);
  if (!open) return needsOne(f, c) && raised[0]?.raised !== f.today ? [`nobody was asked to have the price of ${c.line.id} on ${c.list.id} approved`] : [];
  const wrong = wrongAbout(open.about ?? "", c);
  return wrong !== null ? [`${open.id}: ${wrong}`] : JSON.stringify(open.basis) === JSON.stringify(basisOf(c)) ? [] : [`${open.id} does not name the records it now rests on`];
})];
