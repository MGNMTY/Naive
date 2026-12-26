// 3.3.7.1 "Plan packaging strategy": the options of the question how each product is packaged, and for whom. A worker says
// what each option is and why. Code shows it only what may be used, refuses a line, a part or a segment that is not there,
// and writes the change an option carries to a price list. Everything here is pure, and the program (../program.ts) names it.
import type { Brief, Facts, Rec } from "../../../../../engine/program/program.ts";
import { filesOf } from "../../../../../engine/program/acts.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import { MarketingBrand } from "../../../../../records/types/marketing-brand.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { Product } from "../../../../../records/types/product.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { ValidationPricing } from "../../../../../records/types/validation-pricing.record.ts";
import { AGENT, madeUpNumber, refusedIn, unanswered, valuesOf } from "../../what-a-worker-may-say.ts";
import { FIND_CAUSE, FIRST, KEEP, productOf, type Candidate } from "../packaging-decisions.ts";

type Package = NonNullable<PriceList["packages"]>[number];
const isPackage = (v: unknown): v is Package => typeof v === "object" && v !== null && "line" in v && typeof v.line === "string";
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a) === JSON.stringify(b);

/** The products that need a package: being built or on sale. An idea may never be made, and a retired one is not sold. */
export const toPackage = (f: Facts): readonly Product[] => valuesOf(f, Product).filter((p) => p.status === "building" || p.status === "live");
const questionOf = (p: Product): string => `How should ${p.name} be packaged, and for whom?`;
const askedOf = (f: Facts, p: Product): DecisionRecord | undefined => valuesOf(f, DecisionRecord).find((d) => d.id === `${FIRST}${p.id}`);
/** Whether 3.3.7.2 has not opened a question yet. One that is deferred and has reasons was opened and then put off by a person. */
const isDraft = (d: DecisionRecord): boolean => d.status === "deferred" && !d.reasons?.length;

const FILE = filesOf(PriceList)[0] ?? "", fileOf = (list: PriceList): string => FILE.replace("*", list.id);
/** The price lists a package may be written on. A list that is retired or replaced takes no change. */
const lists = (f: Facts): readonly PriceList[] => valuesOf(f, PriceList).filter((l) => l.status !== "retired" && l.status !== "superseded");
/** What the worker may build an option from. What is missing or may not be used is left out, so nothing is said about it. */
const shownFor = (f: Facts, p: Product) => ({
  product: { id: p.id, name: p.name, description: p.description },
  services: valuesOf(f, ServiceOffer).filter((s) => s.product === p.id && s.status !== "retired").map((s) => ({ name: s.name, outcome: s.outcome, includes: s.includes })),
  prices: valuesOf(f, ValidationPricing).filter((v) => v.product === p.id).flatMap((v) => v.points ?? []),
  segments: valuesOf(f, Segment).filter((s) => s.status !== "retired").map((s) => ({ id: s.id, name: s.name, definition: s.definition })),
  known_for: valuesOf(f, MarketingBrand).flatMap((b) => b.associations ?? []).map((a) => a.statement),
  lists: lists(f).flatMap((l) => {
    const lines = l.lines.filter((x) => x.product === p.id);
    return lines.length ? [{ file: fileOf(l), list: l.id, lines: lines.map((x) => ({ id: x.id, name: x.name, price: x.price, includes: x.includes ?? [] })), packages_there: (l.packages ?? []).map((x) => ({ line: x.line })) }] : [];
  }),
});

const briefFor = (f: Facts, p: Product): Brief => {
  const now = askedOf(f, p);
  return {
    about: `${FIRST}${p.id}`, inputs: { ...shownFor(f, p), ...(now?.candidates ? { options_now: now.candidates } : {}) },
    fixed: { id: `${FIRST}${p.id}`, question: questionOf(p), class: "public-commitment", status: "deferred", decides: { record: "product", path: `products/${p.id}.json` } },
  };
};
/** The questions 3.3.7.2 has not opened, for their options to be drawn up again. */
export const toDrawAgain = (f: Facts): readonly Brief[] => toPackage(f).filter((p) => { const d = askedOf(f, p); return d !== undefined && isDraft(d); }).map((p) => briefFor(f, p));
/** The products nobody has asked about. */
export const toDraw = (f: Facts): readonly Brief[] => toPackage(f).filter((p) => !askedOf(f, p)).map((p) => briefFor(f, p));

/** The change an option carries to the packages of a price list, when it carries one. */
const packagesPatch = (c: Candidate) => c.patch?.find((x) => x.field === "packages");
const listOf = (f: Facts, file: string | undefined): PriceList | undefined => lists(f).find((l) => fileOf(l) === file);
/** The one package an option is about: the entry for a line of this product that is not simply what the list has already. */
const ownIn = (value: unknown, list: PriceList, product: string): readonly Package[] => {
  const theirs = (Array.isArray(value) ? value : []).filter(isPackage).filter((x) => list.lines.some((l) => l.id === x.line && l.product === product));
  const fresh = theirs.filter((x) => !list.packages?.some((y) => same(x, y)));
  return fresh.length ? fresh : theirs.slice(-1);
};
/** The change that puts one package on a list. A yes replaces all the packages there, so every other one goes along as it stands. */
const patchWith = (list: PriceList, own: Package): NonNullable<Candidate["patch"]> => [{ file: fileOf(list), field: "packages", value: [...(list.packages ?? []).filter((x) => x.line !== own.line), own] }];

/** What is wrong with the change one option carries, or null. */
const wrongPatch = (f: Facts, p: Product, c: Candidate): string | null => {
  if (!c.patch) return null;
  const patch = packagesPatch(c), list = listOf(f, patch?.file);
  if (!patch || c.patch.length > 1) return `${c.id} changes something other than the packages of one price list`;
  if (!list) return `${c.id} changes ${patch.file ?? "a file it does not name"}, which is no price list you were shown`;
  const strange = (Array.isArray(patch.value) ? patch.value : []).find((x) => !isPackage(x) || !list.lines.some((l) => l.id === x.line));
  if (strange !== undefined) return `${c.id} packs ${isPackage(strange) ? strange.line : "something without a line"}, and ${list.id} has no such line`;
  const own = ownIn(patch.value, list, p.id), [mine] = own;
  if (!mine || own.length > 1) return `${c.id} has to put exactly one package on ${list.id}, for a line that sells ${p.id}`;
  const services = shownFor(f, p).services, there = new Set([p.name, ...(list.lines.find((l) => l.id === mine.line)?.includes ?? []), ...services.flatMap((s) => [s.name, ...s.includes])].map((x) => x.toLowerCase()));
  const part = mine.parts?.find((x) => !there.has(x.part.toLowerCase()));
  if (part) return `${c.id} holds "${part.part}", which is no part of the line, the product or a service sold with it`;
  return mine.segment === undefined || shownFor(f, p).segments.some((s) => s.id === mine.segment) ? null : `${c.id} is for ${mine.segment}, which is no segment you were shown`;
};
const productFor = (f: Facts, id: string): Product | undefined => toPackage(f).find((p) => `${FIRST}${p.id}` === id);
/** What is wrong with the options of one question, or null. */
export const wrongOptions = (draft: Rec, f: Facts): string | null => {
  const p = productFor(f, draft.id), options = (draft.value as DecisionRecord).candidates ?? [];
  if (!p) return `${draft.id} is about no product that needs a package`;
  if (options.length < 2) return "a choice needs at least two options";
  if (new Set(options.map((c) => c.id)).size < options.length || new Set(options.map((c) => c.label.toLowerCase())).size < options.length) return "two options have the same id or the same label";
  const fixed = options.find((c) => c.id === KEEP || c.id === FIND_CAUSE);
  if (fixed) return `${fixed.id} is the id of an option that names no new package, so give this one another`;
  const shown = shownFor(f, p);
  return options.map((c) => (c.why?.trim() ? madeUpNumber(`${c.label} ${c.why}`, shown) ?? wrongPatch(f, p, c) : `${c.id} does not say why`)).find((x) => x !== null) ?? null;
};
/** The options as they are kept: who drafted them, and the change each carries as code writes it. */
export const settled = (draft: Rec, f: Facts): Rec => {
  const p = productFor(f, draft.id), d = draft.value as DecisionRecord;
  return { id: draft.id, value: { ...d, candidates: (d.candidates ?? []).map((c): Candidate => {
    const patch = packagesPatch(c), list = listOf(f, patch?.file), own = p && list ? ownIn(patch?.value, list, p.id)[0] : undefined;
    return { id: c.id, label: c.label, ...(c.why ? { why: c.why } : {}), ...(list && own ? { patch: patchWith(list, own) } : {}), proposed_by: AGENT };
  }) } };
};

/** An option whose change to a price list fits the list as it is now. One nobody can carry out any more is dropped, and the option stays in words. An option a person added is theirs and is left alone. */
const upToDate = (f: Facts, product: string | null, c: Candidate): Candidate => {
  const patch = packagesPatch(c);
  if (!patch || c.proposed_by.kind !== "agent" || c.proposed_by.id !== AGENT.id) return c;
  const { patch: _gone, ...inWords } = c, list = listOf(f, patch.file), own = Array.isArray(patch.value) ? patch.value.filter(isPackage).at(-1) : undefined;
  return list && own && list.lines.some((l) => l.id === own.line && l.product === product) ? { ...inWords, patch: patchWith(list, own) } : inWords;
};
/** The questions that are opened and not answered, each with the changes its options carry brought up to date. Nothing else of them moves. */
export const withPatches = (f: Facts): readonly Rec[] => valuesOf(f, DecisionRecord).filter((d) => d.id.startsWith(FIRST) && unanswered(d) && !isDraft(d) && d.candidates?.length).map((d) => ({ id: d.id, value: { ...d, candidates: d.candidates?.map((c) => upToDate(f, productOf(d), c)) } }));

/** What is still wrong once the tasks have run: a product nobody asked about, a draft that is not about the records as they are, or an option whose change no longer fits its list. */
export const optionsWrong = (...tasks: readonly string[]) => (f: Facts): readonly string[] => [
  ...refusedIn(f, ...tasks),
  ...toPackage(f).flatMap((p) => {
    const d = askedOf(f, p);
    if (!d) return [`nobody is asked how to package ${p.id}`];
    if (!unanswered(d)) return [];
    const stale = (d.candidates ?? []).filter((c) => !same(upToDate(f, p.id, c).patch, c.patch)).map((c) => `the change ${c.id} of ${d.id} carries does not fit its price list as it is now`);
    const wrong = isDraft(d) ? (d.question === questionOf(p) ? wrongOptions({ id: d.id, value: d }, f) : `it does not ask about ${p.name}`) : null;
    return [...(wrong === null ? [] : [`${d.id}: ${wrong}`]), ...stale];
  }),
];
