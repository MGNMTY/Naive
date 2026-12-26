// What a bill needs and does not have yet (9.2.2.1). Each customer must name a party with a registered name and a number,
// and each thing sold must have one price in force and a unit. What is lacking is asked of whoever keeps the record, in
// one request for each record. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../../records/record-type.ts";
import { Customer } from "../../../../../records/types/customer.record.ts";
import { Party } from "../../../../../records/types/party.record.ts";
import { PriceList } from "../../../../../records/types/price-list.record.ts";
import { ServiceOffer } from "../../../../../records/types/service-offer.record.ts";
import { E9_2_2_1 } from "../../../handles.ts";
import { one, read, type Entry, type Figures } from "../../business.ts";
import { inWords } from "../../money.ts";
import { requestOf, waiting, type Want } from "../../requests.ts";

export const FROM: string = E9_2_2_1;
/** One thing to put right: the record to mend, what to say about it, what cannot be billed until then and what it lacks. */
interface Gap { readonly wants: RecordHandle; readonly subject: string; readonly about: string; readonly basis: readonly string[]; readonly stops?: { readonly what: string; readonly lacks: readonly string[] } }
/** The name a person knows a record by. */
const named = (r: { readonly id: string; readonly value: { readonly name?: string } }): string => r.value.name ?? r.id;

/** What a customer's own record and the party behind it lack. A private person needs no registered name and no number. */
const customerGaps = (f: Facts, c: Entry<Customer>): readonly Gap[] => {
  const basis = `customer/${c.id}`, says = `${named(c)} cannot be billed yet.`;
  if (!c.value.party) return [{ wants: Customer, subject: c.id, about: `${says} The customer record does not say which party it is.`, basis: [basis], stops: { what: c.id, lacks: ["a party"] } }];
  const party = one(f, Party, c.value.party);
  if (party?.value.kind === "person") return [];
  const lacks = [...(party?.value.legal_name ? [] : ["a registered name"]), ...(party?.value.identifiers?.length ? [] : ["a tax or registration number"])];
  return lacks.length ? [{ wants: Party, subject: c.value.party, about: `${says} The party record lacks ${lacks.join(" and ")}.`, basis: [basis, ...(party ? [`party/${party.id}`] : [])], stops: { what: c.id, lacks } }] : [];
};

/** How a service is sold where its price stands on the offer. The other ways are priced case by case. */
const PRICED: Readonly<Partial<Record<ServiceOffer["price_model"], string>>> = {
  fixed: "at a fixed price and the service offer holds none", subscription: "by subscription and the service offer holds no price", retainer: "on a retainer and the service offer holds no price",
};
const offerGaps = (f: Facts): readonly Gap[] => read(f, ServiceOffer).flatMap((o) => {
  const how = o.value.status === "offered" && typeof o.value.price !== "number" ? PRICED[o.value.price_model] : undefined;
  return how ? [{ wants: ServiceOffer, subject: o.id, about: `${o.value.name} cannot be billed yet. It is sold ${how}.`, basis: [`service-offer/${o.id}`], stops: { what: o.id, lacks: ["a price"] } }] : [];
});

type Line = PriceList["lines"][number];
/** The thing a line prices, by its own id where the line names one. */
const thing = (l: Line): string => l.offer ?? l.product ?? l.id;
const inForce = (f: Facts, { value: p }: Entry<PriceList>): boolean => p.status === "approved" && (p.valid_from ?? f.today) <= f.today && (p.valid_to ?? f.today) >= f.today;
/** Why a list that once held prices holds none now, or null for one that never did yet. */
const ended = (f: Facts, l: Entry<PriceList>): string | null =>
  l.value.status === "retired" || l.value.status === "superseded" ? `The price list ${named(l)} was taken back and none replaces it.`
    : l.value.status === "approved" && l.value.valid_to !== undefined && l.value.valid_to < f.today ? `The price list ${named(l)} ran out on ${l.value.valid_to} and none replaces it.` : null;
const priceGaps = (f: Facts): readonly Gap[] => {
  const lists = read(f, PriceList), current = lists.filter((l) => inForce(f, l)), priced = new Set(current.flatMap((l) => l.value.lines.map(thing)));
  const gap = (list: Entry<PriceList>, l: Line, about: string, lacks?: string): Gap => {
    const offer = one(f, ServiceOffer, l.offer);
    return { wants: PriceList, subject: list.id, about, basis: [`price-list/${list.id}`, ...(offer ? [`service-offer/${offer.id}`] : [])], ...(lacks ? { stops: { what: thing(l), lacks: [lacks] } } : {}) };
  };
  const wrong = current.flatMap((list) => list.value.lines.flatMap((l): readonly Gap[] => {
    const offer = one(f, ServiceOffer, l.offer)?.value, other = offer?.price;
    if (offer?.status === "retired") return [gap(list, l, `Take ${l.name} off the price list ${named(list)}, because the service is no longer sold.`)];
    return [
      ...(l.unit ? [] : [gap(list, l, `${l.name} cannot be billed yet. Its line on the price list ${named(list)} lacks a unit.`, "a unit")]),
      ...(typeof other === "number" && (offer?.currency ?? l.price.currency) === l.price.currency && other !== l.price.value
        ? [gap(list, l, `${l.name} has two prices, ${inWords(l.price.value, l.price.currency)} on the price list ${named(list)} and ${inWords(other, l.price.currency)} on the service offer. Say which one holds.`, "one price")] : []),
    ];
  }));
  const seen = new Set(priced), gone = lists.toSorted((a, b) => (b.value.valid_from ?? "").localeCompare(a.value.valid_from ?? "")).flatMap((list) => {
    const why = ended(f, list), lost = why === null ? [] : list.value.lines.filter((l) => !seen.has(thing(l)) && one(f, ServiceOffer, l.offer)?.value.status !== "retired");
    for (const l of lost) seen.add(thing(l));
    return lost.map((l) => gap(list, l, `${why} Say which price holds for ${l.name}.`, "a price in force"));
  });
  return [...wrong, ...gone];
};

const gaps = (f: Facts): readonly Gap[] => [...read(f, Customer).flatMap((c) => customerGaps(f, c)), ...offerGaps(f), ...priceGaps(f)];

/** Every record a request may be about, with the name to say once nothing is lacking. */
const checked = (f: Facts): readonly { readonly wants: RecordHandle; readonly subject: string; readonly name: string }[] => [
  ...read(f, Customer).flatMap((c) => [{ wants: Customer, subject: c.id, name: named(c) }, ...(c.value.party ? [{ wants: Party, subject: c.value.party, name: named(c) }] : [])]),
  ...read(f, PriceList).map((l) => ({ wants: PriceList, subject: l.id, name: `The price list ${named(l)}` })), ...read(f, ServiceOffer).map((o) => ({ wants: ServiceOffer, subject: o.id, name: named(o) })),
];
/** One request for each record to mend, and a word in each one still waiting whose record lacks nothing any more. */
export const wants = (f: Facts): readonly Want[] => {
  const out = new Map<string, Want>();
  for (const { stops: _stops, ...g } of gaps(f)) {
    const had = out.get(requestOf(g));
    out.set(requestOf(g), had ? { ...had, about: [...new Set([had.about, g.about])].join(" "), basis: [...new Set([...had.basis, ...g.basis])] } : g);
  }
  const open = new Map(waiting(f, FROM).map((r) => [r.id, r.value]));
  for (const { name, ...c } of checked(f)) {
    const id = requestOf({ ...c, about: "", basis: [] }), r = open.get(id);
    if (r && !out.has(id)) out.set(id, { ...c, about: `${name} now has all that a bill needs, so this request can be withdrawn.`, basis: r.basis ?? [] });
  }
  return [...out.values()];
};

export const figures = (f: Facts): Figures => {
  const stopped = gaps(f).flatMap((g) => g.stops ? [g.stops] : []);
  return { "Which customers and items cannot be billed yet, and what each lacks": Object.fromEntries([...new Set(stopped.map((s) => s.what))].map((what) => [what, [...new Set(stopped.filter((s) => s.what === what).flatMap((s) => s.lacks))]])) };
};
