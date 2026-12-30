// The customs code of each thing the business sends across a border, for each place it is sent to. Code finds which codes
// are open and what each thing is made of, a model names the codes that could fit, and a person settles one.
import type { Facts } from "../../../../engine/program/program.ts";
import { AuthorityNotice } from "../../../../records/types/authority-notice.record.ts";
import { BillOfMaterials } from "../../../../records/types/bill-of-materials.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { InventoryItem } from "../../../../records/types/inventory-item.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Shipment } from "../../../../records/types/shipment.record.ts";
import { withWord, type Asking, type Want } from "../../asks-for-records.ts";
import { says, rounded, total } from "../../figures-and-words.ts";
import type { Question } from "../../open-questions.ts";
import { fileOf, groupedBy, readerOf, sortedBy, type Kept, type Sorted } from "../../records-of-a-run.ts";

const items = readerOf(InventoryItem), products = readerOf(Product), lists = readerOf(BillOfMaterials), notices = readerOf(AuthorityNotice), shipments = readerOf(Shipment), asked = readerOf(DecisionRecord, "customs-");
const itemsInUse = (f: Facts): readonly InventoryItem[] => items(f).map((i) => i.value).filter((i) => i.status !== "retired");
const productOf = (f: Facts, i: InventoryItem): Product | undefined => products(f).find((p) => p.id === i.product)?.value;

/** The list of materials in force for a product: approved, not replaced, and the newest that has come into effect. */
const materialsOf = (f: Facts, product: string | undefined): BillOfMaterials | undefined => {
  const live = lists(f).map((b) => b.value).filter((b) => b.product === product && b.status === "approved" && (b.effective_from ?? "") <= f.today);
  return live.filter((b) => !live.some((other) => other.supersedes === b.id)).toSorted((a, b) => (b.effective_from ?? "").localeCompare(a.effective_from ?? "") || (b.revision ?? "").localeCompare(a.revision ?? "", "en", { numeric: true }))[0];
};
/** Each material's share, or null where the materials are counted in more than one unit and so cannot be added up. */
const sharesOf = (b: BillOfMaterials): Readonly<Record<string, number>> | null => {
  const all = total(b.lines, (l) => l.quantity);
  return new Set(b.lines.map((l) => l.unit)).size === 1 ? Object.fromEntries([...groupedBy(b.lines, (l) => l.item)].map(([item, ls]) => [item, rounded(total(ls, (l) => l.quantity) / all, 4)])) : null;
};
const rulings = (f: Facts): readonly AuthorityNotice[] => notices(f).map((n) => n.value).filter((n) => n.kind === "ruling" && n.status !== "withdrawn");

/** A place as an id writes it, so `South Korea` and `south korea` are one place. */
const placeInAnId = (place: string): string => place.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "").replace(/[^a-z0-9-]/g, (c) => c.codePointAt(0)?.toString(16) ?? "");
/** The country of a place as a shipment writes it, which comes last: `Lyon, France` is in France. A place with no comma is taken as it is. */
const countryIn = (place = ""): string => place.split(",").map((part) => part.trim()).filter(Boolean).at(-1) ?? "";
const DAY = /-\d{4}-\d\d-\d\d$/;
/** The place a question is about, read back from how it was asked. */
const placeAsked = (d: DecisionRecord): string => / in (.+)\?$/.exec(d.question)?.[1] ?? "";
const questionsOn = (f: Facts, i: InventoryItem): readonly { readonly place: string; readonly d: Kept<DecisionRecord> }[] =>
  asked(f).map((d) => ({ place: placeAsked(d.value), d })).filter(({ place, d }) => place !== "" && d.id.replace(DAY, "") === `customs-${i.id}-${placeInAnId(place)}`);

/** One thing sent to one place. Without a code there, customs holds it or taxes it by guess. */
export type Sent = { readonly item: InventoryItem; readonly place: string; readonly at: string };
const wentOut = (f: Facts): readonly Shipment[] => shipments(f).map((s) => s.value).filter((s) => s.direction === "outbound" && s.status !== "cancelled" && s.status !== "failed");
const toPlaces = (f: Facts): readonly Sent[] => itemsInUse(f).flatMap((item) => {
  const abroad = wentOut(f).filter((s) => s.lines.some((l) => l.item === item.id)).flatMap((s) => { const to = countryIn(s.to_place); return to && placeInAnId(to) !== placeInAnId(countryIn(s.from_place)) ? [to] : []; });
  return [...groupedBy(abroad, placeInAnId)].map(([at, [place = at]]) => ({ item, place, at })).toSorted((a, b) => a.at.localeCompare(b.at));
});
/** What still has to be known before anybody can say which codes fit one thing. A material or a part is judged by its name. */
const itemLacks = (f: Facts, i: InventoryItem): readonly string[] => {
  const p = productOf(f, i);
  if (!i.product) return i.kind === "finished-good" ? [`the inventory item ${i.id} does not say which product it is`] : [];
  if (!p) return [`there is no product ${i.product} on record for the inventory item ${i.id}`];
  const made = lists(f).map((b) => b.value).filter((b) => b.product === p.id), now = materialsOf(f, p.id);
  return [
    ...(p.description.trim() ? [] : [`the product ${p.id} does not say what it does`]),
    // A list that was withdrawn leaves the description to judge by. One that was never there, or is not approved yet, has to come first.
    ...(!made.length ? [`there is no bill of materials for the product ${p.id}`] : now ? now.lines.filter((l) => !l.unit).map((l) => `the bill of materials ${now.id} does not say in which unit ${l.item} is counted`) : made.some((b) => b.status !== "superseded" && b.status !== "retired") ? [`the bill of materials for the product ${p.id} is not in force yet`] : []),
  ];
};
/** What leaves every code open, whatever the thing is. */
export const borderLacks = (f: Facts): readonly string[] => rulings(f).filter((n) => !n.reference?.trim() && n.status !== "open" && n.status !== "in-progress").map((n) => `the authority notice ${n.id} gives no number for its ruling, so only a summary of it is held`);
export const sentAbroad = (f: Facts): Sorted<Sent> => {
  const things = sortedBy(itemsInUse(f).filter((i) => wentOut(f).some((s) => s.lines.some((l) => l.item === i.id))), (i) => itemLacks(f, i)), nowhere = wentOut(f).filter((s) => !countryIn(s.to_place));
  return { ready: toPlaces(f).filter((s) => things.ready.includes(s.item)), waits: [...things.waits, ...nowhere.map((s) => `the shipment ${s.id} does not say where it goes`)] };
};

const codeOf = (d: DecisionRecord): string | null => (d.status === "decided" && d.answer?.trim() ? d.answer.trim() : null);
export const sharesOfMaterials = (f: Facts): Readonly<Record<string, Readonly<Record<string, number>>>> => Object.fromEntries([...new Set(itemsInUse(f).flatMap((i) => i.product ?? []))].flatMap((p) => { const b = materialsOf(f, p), shares = b && sharesOf(b); return shares ? [[p, shares]] : []; }));
export const withoutShares = (f: Facts): readonly string[] => [...new Set(itemsInUse(f).flatMap((i) => materialsOf(f, i.product) ?? []))].filter((b) => sharesOf(b) === null).map((b) => `the bill of materials ${b.id} counts its materials in more than one unit, so no share is worked out`);
export const withoutACode = (f: Facts): Readonly<Record<string, readonly string[]>> =>
  Object.fromEntries([...groupedBy(sentAbroad(f).ready.filter((s) => !questionsOn(f, s.item).some(({ place, d }) => placeInAnId(place) === s.at && codeOf(d.value) !== null)), (s) => s.item.id)].map(([id, all]) => [id, all.map((s) => s.place)]));

const CODE = /^\d{4}(?:[. ]?\d{2}){1,3}$/;
/** What is wrong with the codes a model offers, or null: too few to choose from, one that is no customs code, or one that only a reason names. */
const wrongCodes = (d: DecisionRecord, known: string): string | null => {
  const offered = d.options ?? [], bare = (c: string): string => c.replace(/\D/g, ""), strange = offered.find((o) => !CODE.test(o));
  if (strange !== undefined) return `the option ${JSON.stringify(strange)} is no customs code, which is six to ten digits`;
  if (new Set(offered.map(bare)).size < 2 || new Set(offered.map(bare)).size < offered.length) return "it does not offer two or more different codes to choose from";
  const named = (d.reasons ?? []).flatMap((r) => r.claim.match(/(?<![\d.])\d{4}\.?\d{2}(?:\.?\d{2}){0,2}(?![\d]|\.\d)/g) ?? []).find((c) => !says(known, c) && !offered.some((o) => bare(o) === bare(c)));
  return named === undefined ? null : `a reason names the code ${named}, which is not one of the options`;
};
const whyNoRuling = (f: Facts): string => (notices(f).some((n) => n.value.kind === "ruling") ? "the ruling customs gave was withdrawn" : "nobody checked whether customs has ruled on these goods");
/** The question of each thing and place that has no code yet, as it should be put now. */
export const codeQuestions = (f: Facts): readonly Question[] => sentAbroad(f).ready.map(({ item, place, at }) => {
  const standing = questionsOn(f, item).filter((q) => placeInAnId(q.place) === at).map((q) => q.d).toSorted((a, b) => Number(b.value.status === "open") - Number(a.value.status === "open") || b.id.localeCompare(a.id))[0];
  const product = productOf(f, item), made = materialsOf(f, item.product), replaced = made ? [] : lists(f).filter((b) => b.value.product === item.product), shares = made && sharesOf(made), ruled = rulings(f);
  const nameOf = (id: string): string => items(f).find((i) => i.id === id)?.value.name ?? id;
  return {
    id: `customs-${item.id}-${at}-${f.today}`, ...(standing ? { standing } : {}),
    settled: { question: `Which customs code does ${item.name} go under in ${place}?` },
    opensWith: { decides: { record: "product" }, class: "domain-fact", provenance: { drafted_by: { kind: "agent" } } },
    inputs: {
      goods: { name: item.name, kind: item.kind, file: fileOf(InventoryItem, item.id) }, "sent to": place,
      "what it is": product ? { name: product.name, description: product.description, file: fileOf(Product, product.id) } : "a part or a material the business buys, so judge it by its name",
      "what it is made of": made ? { file: fileOf(BillOfMaterials, made.id), materials: made.lines.map((l) => ({ item: nameOf(l.item), quantity: l.quantity, unit: l.unit, share: shares?.[l.item] ?? "not known, because the materials are counted in different units" })) } : { why: "no list of its materials is in force", files: replaced.map((b) => fileOf(BillOfMaterials, b.id)) },
      "what customs has ruled": ruled.length ? ruled.map((n) => ({ file: fileOf(AuthorityNotice, n.id), authority: n.authority, number: n.reference, ruled: n.subject, state: n.status })) : whyNoRuling(f),
    },
    held: { must: [] },
    cites: [fileOf(InventoryItem, item.id), ...(product ? [fileOf(Product, product.id)] : []), ...(made ? [fileOf(BillOfMaterials, made.id)] : replaced.map((b) => fileOf(BillOfMaterials, b.id))), ...ruled.map((n) => fileOf(AuthorityNotice, n.id))],
    refuse: (d) => wrongCodes(d, ruled.map((n) => n.subject).join("\n")),
  };
});

/** The codes a person settled that belong on a product. A bought part is no product of ours, so its decision alone holds the code. */
export const codesWanted = (f: Facts): readonly Want[] => {
  const settled = itemsInUse(f).flatMap((item) => {
    const product = productOf(f, item);
    return [...groupedBy(questionsOn(f, item), (q) => placeInAnId(q.place))].flatMap(([at, all]) => {
      const last = all.filter((q) => codeOf(q.d.value) !== null).toSorted((a, b) => (b.d.value.decided_at ?? b.d.id.slice(-10)).localeCompare(a.d.value.decided_at ?? a.d.id.slice(-10)))[0], code = last && codeOf(last.d.value);
      return product && last && code ? [{ item, product, at, place: last.place, code, decision: last.d.id }] : [];
    });
  });
  return [...groupedBy(settled, (s) => `${s.product.id} ${s.at}`).values()].flatMap((same) => {
    // Items of one product share its code. Where they do not, each is asked for by its own name.
    const agree = new Set(same.map((s) => s.code)).size === 1;
    return (agree ? same.slice(0, 1) : same).map((s): Want => {
      const about = `Put customs code ${s.code} for ${s.place} on ${s.product.name}${agree ? "" : `, for its item ${s.item.name}`}.`;
      return {
        type: Product, subject: withWord({ type: Product, id: s.product.id }, `${agree ? "" : `${s.item.id} `}${s.at} customs code`), about, basis: [`product/${s.product.id}`, ...(agree ? same : [s]).map((x) => `decision-record/${x.decision}`)],
        news: (was) => (says(was.about, s.code) ? undefined : s.code),
      };
    });
  });
};
/** What is asked of whoever keeps the products. The activity is our own, so the process above it is who asks. */
export const productCodes: Asking = { from: "9.11.3", types: [Product], about: { [Product.id]: [Product] }, reads: [InventoryItem], mayRead: [Product, DecisionRecord], wants: codesWanted };
