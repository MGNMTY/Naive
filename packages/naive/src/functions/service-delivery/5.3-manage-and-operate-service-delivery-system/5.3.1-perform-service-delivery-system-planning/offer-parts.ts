// What the activities of 5.3.1 ask about an offer, its plan and the parts the plan is made of. Everything here is pure.

import { placeOf } from "../../../../engine/program/acts.ts";
import type { Facts } from "../../../../engine/program/program.ts";
import { withoutContacts } from "../../../../platform/redact.ts";
import { withoutNames } from "../../../../platform/without-names.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import type { Connection as ConnectionRecord, FixedAsset as AssetRecord, Lease as LeaseRecord, Request as RequestRecord, ServiceOffer as OfferRecord, ServiceSystem as SystemRecord, Supplier as SupplierRecord } from "../../../../records/types/records.d.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { ServiceOffer } from "../../../../records/types/service-offer.record.ts";
import { ServiceSystem } from "../../../../records/types/service-system.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { requestIdFor } from "../../../../engine/program/request-id.ts";
import { requestNow } from "../../raises.ts";

export type Part = SystemRecord["parts"][number];

/** Every record of a type the run read. */
export const all = <T>(f: Facts, type: RecordHandle): readonly T[] => (f.records.get(placeOf(type)) ?? []).map((r) => r.value as T);
/** A list as a sentence's part: `a, b and c`. */
export const listed = (words: readonly string[]): string => words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;
/** Words a person wrote, as a model, a judge or another function sees them: on one line, with no contact detail. */
export const plain = (text: string): string => withoutContacts(text).replace(/\s+/g, " ").trim();

/** Two people's typing of one promise: the same words, whatever the capitals and spaces. */
const key = (text: string): string => plain(text).toLowerCase();

/** The offer this run is for, while it is for sale. A draft has nobody to serve yet, and a retired one no longer has. */
export const onSale = (f: Facts): OfferRecord | null => all<OfferRecord>(f, ServiceOffer).find((o) => o.status === "offered") ?? null;
/** A place an offer needs, in words. `near` may say what to be close to or what to keep away from, so it is passed on as it is. */
const placeIn = (p: NonNullable<OfferRecord["places"]>[number]): string =>
  `a place for ${p.used_for}${p.people === undefined ? "" : `, for ${p.people} ${p.people === 1 ? "person" : "people"}`}${p.private ? ", private" : ""}${p.near === undefined ? "" : `, near or away from: ${p.near}`}`;
/** What an offer needs a part for, once each: every inclusion, every piece of equipment and every place it names. */
export const promisesOf = (o: OfferRecord): readonly string[] =>
  [...new Set([...o.includes, ...(o.equipment ?? []).map((e) => e.what), ...(o.places ?? []).map(placeIn)].map(plain).filter((t) => t !== ""))];
/** A piece of equipment an offer needs: what it is, and how many when the offer says or one is not enough. */
type Piece = { readonly what: string; readonly quantity?: number };
/** The equipment an offer names that the asset register does not hold, by name, whatever the capitals. A disposed asset is not held. */
export const lackingOf = (f: Facts, o: OfferRecord): readonly Piece[] => {
  const needs = new Map<string, { what: string; count: number; said: boolean }>();
  for (const e of o.equipment ?? []) {
    const what = plain(e.what), n = needs.get(key(what)) ?? { what, count: 0, said: false };
    if (what) needs.set(key(what), { ...n, count: n.count + (e.quantity ?? 1), said: n.said || e.quantity !== undefined });
  }
  return [...needs].flatMap(([k, n]) => {
    const left = n.count - all<AssetRecord>(f, FixedAsset).filter((a) => a.status !== "disposed" && key(a.name) === k).length;
    return left < 1 ? [] : [{ what: n.what, ...(n.said || n.count > 1 ? { quantity: left } : {}) }];
  });
};
const piece = (e: Piece): string => e.quantity === undefined ? e.what : `${e.what}, ${e.quantity}`;
const HOLD = " needs and the register does not hold: ";
/** What the one request for an offer's equipment asks for. */
export const equipmentAbout = (o: OfferRecord, lacking: readonly Piece[]): string => `every piece of equipment ${plain(o.name)}${HOLD}${lacking.map(piece).join("; ")}`;
/** Whether a request for an offer's equipment asks for one piece. */
const asksFor = (r: RequestRecord, e: Piece): boolean => r.about.slice(r.about.indexOf(HOLD) + HOLD.length).split("; ").some((x) => key(x) === key(e.what) || key(x).startsWith(`${key(e.what)}, `));

const systemsOf = (f: Facts, o: OfferRecord): readonly SystemRecord[] => all<SystemRecord>(f, ServiceSystem).filter((s) => s.offer === o.id);
/** The id of the next plan for an offer. */
export const nextId = (f: Facts, o: OfferRecord): string => {
  const first = `${o.id}-system`, taken = systemsOf(f, o).map((s) => s.id === first ? 1 : Number(s.id.slice(first.length + 1)) || 0), n = Math.max(0, ...taken) + 1;
  return n === 1 ? first : `${first}-${n}`;
};
/** The system the offer is delivered on now or, when one is being started up to take over from it, that one. */
export const runningOf = (f: Facts, o: OfferRecord): SystemRecord | null => {
  const up = systemsOf(f, o).filter((s) => s.status === "starting" || s.status === "live" || s.status === "held");
  return up.findLast((s) => !up.some((x) => x.replaces === s.id)) ?? up.at(-1) ?? null;
};
/** Every plan for an offer that no run has started up yet. */
export const plansOf = (f: Facts, o: OfferRecord): readonly SystemRecord[] => systemsOf(f, o).filter((s) => s.status === "draft" || s.status === "turned-down" || s.status === "planned");
/** What an offer promises that no part of a system is there for. */
export const uncovered = (o: OfferRecord, parts: readonly Part[]): readonly string[] => {
  const there = new Set(parts.flatMap((p) => p.needed_for.map(key)));
  return promisesOf(o).filter((t) => !there.has(key(t)));
};
/** The plan being made for an offer, or null. One made to take over from a system that covers the whole offer again is needed no more. */
export const planOf = (f: Facts, o: OfferRecord): SystemRecord | null => {
  const now = runningOf(f, o);
  return plansOf(f, o).findLast((s) => !(now && s.replaces === now.id && !uncovered(o, now.parts).length)) ?? null;
};
/** What a part is said to be for that the offer does not promise, or no longer does. */
export const beyond = (o: OfferRecord, part: Part): readonly string[] => { const promised = new Set(promisesOf(o).map(key)); return part.needed_for.filter((t) => !promised.has(key(t))); };

/** The kinds of part a record holds: the field of the part that names it, and the record type to ask for when it is missing. */
export const HELD = {
  "connection": { field: "connection", type: Connection },
  "fixed-asset": { field: "fixed_asset", type: FixedAsset },
  "lease": { field: "lease", type: Lease },
  "supplier": { field: "supplier", type: Supplier },
} as const;
export type HeldKind = keyof typeof HELD;
export const isHeld = (kind: Part["kind"]): kind is HeldKind => kind in HELD;
/** The field that says what a part is, for each kind. */
export const fieldOf = (kind: Part["kind"]): "connection" | "fixed_asset" | "lease" | "supplier" | "role" | "other" => isHeld(kind) ? HELD[kind].field : kind;

/** Something the business has already that a part can be: its kind, its record's id, what it is, and what is wrong with it now. */
export type Means = { readonly kind: HeldKind; readonly id: string; readonly is: string; readonly trouble?: string };
const TROUBLE: Readonly<Record<string, string>> = { "failing": "is not working now", "in-repair": "is being repaired", "conditional": "is approved with conditions" };
const trouble = (status: string | undefined): { readonly trouble?: string } => { const t = TROUBLE[status ?? ""]; return t === undefined ? {} : { trouble: t }; };
/** An asset's name without the name of whoever keeps it, which its own record gives: `Mina Shah's laptop` kept by `mina-shah` is a laptop. */
const nameOf = (a: AssetRecord): string => {
  const keeper = new Set((a.custodian ?? "").toLowerCase().split(/[^\p{L}]+/u).filter((w) => w.length > 1));
  return a.name.split(/\s+/).filter((w) => !keeper.has(w.toLowerCase().replace(/['’]s$/, ""))).join(" ") || a.category;
};
/** What the business has. What it only wrote down, lost, is giving up or never approved is left out. */
export const meansOf = (f: Facts): readonly Means[] => [
  ...all<ConnectionRecord>(f, Connection).filter((c) => c.status !== "revoked" && c.status !== "declared").map((c): Means => ({ kind: "connection", id: c.id, is: plain(`${c.title ?? c.id}, for ${c.cluster}`), ...trouble(c.status) })),
  ...all<AssetRecord>(f, FixedAsset).filter((a) => a.status !== "disposed").map((a): Means => ({ kind: "fixed-asset", id: a.id, is: plain(`${nameOf(a)}, ${a.category}`), ...trouble(a.status) })),
  ...all<LeaseRecord>(f, Lease).filter((l) => l.status === "active").map((l): Means => ({ kind: "lease", id: l.id, is: `a lease of ${l.kind}` })),
  ...all<SupplierRecord>(f, Supplier).filter((s) => s.status === "approved" || s.status === "conditional").map((s): Means => ({ kind: "supplier", id: s.id, is: plain(`a supplier of ${s.supplies.join(", ")}`), ...trouble(s.status) })),
];
/** The record a part names, as the business has it now, or null when it names none or that one is gone. */
export const meansFor = (means: readonly Means[], p: Part): Means | null => { const kind = p.kind; return isHeld(kind) ? means.find((m) => m.kind === kind && m.id === p[HELD[kind].field]) ?? null : null; };
/** What the business had, as a plan keeps it. */
export const seen = (m: Means): string => `${HELD[m.kind].type.id}/${m.id}`;

/** What a part is, in words. */
export const wordsOf = (p: Part): string => plain(p.other ?? p.role ?? p.id.replaceAll("-", " "));
export type Missing = Part & { readonly kind: HeldKind };
/** The parts of a plan that a record should hold and none does: nothing was named, or what was named is gone. */
export const missingIn = (f: Facts, parts: readonly Part[]): readonly Missing[] => { const means = meansOf(f); return parts.filter((p): p is Missing => isHeld(p.kind) && meansFor(means, p) === null); };
/** Whether a part names a record that is gone. */
export const gone = (f: Facts, p: Part): boolean => isHeld(p.kind) && p[HELD[p.kind].field] !== undefined && meansFor(meansOf(f), p) === null;

const lost = (p: Missing): string | undefined => p[HELD[p.kind].field];
const words = (text: string): string => ` ${key(text).replace(/[^\p{L}\p{N}]+/gu, " ").trim().replace(/^(?:an?|the|one) /, "")} `;
/**
 * The part of a plan that is one piece of the offer's own equipment, when nothing on record is it yet: the part called the
 * same or, when everything that is there for the piece is equipment, the one that holds its name. The only part there for
 * a piece is that piece whatever a model called it, until the piece was refused: then it is something else in its place.
 */
const partFor = (e: Piece, parts: readonly Part[], refused: boolean): Part | undefined => {
  const things = parts.filter((p) => p.kind === "fixed-asset"), same = things.find((p) => words(wordsOf(p)) === words(e.what));
  if (same) return same;
  const there = parts.filter((p) => p.kind !== "role" && p.kind !== "other" && p.needed_for.some((t) => key(t) === key(e.what)));
  if (there.some((p) => p.kind !== "fixed-asset")) return undefined;
  return there.find((p) => words(wordsOf(p)).includes(words(e.what))) ?? (there.length === 1 && !refused ? there[0] : undefined);
};
/** The one request for an offer's equipment as it stands now, or null when none was raised. */
const equipmentRequest = (f: Facts, o: OfferRecord): RequestRecord | null => { const id = requestNow(f, FixedAsset, { type: ServiceOffer, id: o.id }); return all<RequestRecord>(f, Request).find((r) => r.id === id) ?? null; };
/**
 * Whether the one request for the offer's equipment asks for a missing part, so that nobody asks for it twice. While that
 * request is open it is written again to hold whatever the offer lacks. Once it is answered it stands for what it names,
 * and one a person withdrew stands for nothing.
 */
export const inEquipment = (f: Facts, o: OfferRecord, parts: readonly Part[], p: Missing): boolean => {
  if (p.kind !== "fixed-asset" || p.fixed_asset !== undefined) return false;
  const r = equipmentRequest(f, o), open = r === null || r.status === "requested";
  return r?.status !== "withdrawn" && lackingOf(f, o).some((e) => (open || asksFor(r, e)) && partFor(e, parts, r?.status === "rejected") === p);
};
/** What a missing part is asked for as. One that stands in for something lost says so, so it is a request of its own. */
const thing = (p: Missing): string => `${wordsOf(p).replace(/[.\s]+$/, "")}${lost(p) === undefined ? "" : `, in place of ${lost(p)}`}`;
const FOR = " needs it for: ";
/** What is asked for, in words the function that answers can act on. */
export const about = (o: OfferRecord, p: Missing): string => `${thing(p)}. ${plain(o.name)}${FOR}${p.needed_for.map(plain).join("; ")}`;
/** Whether a request was raised for a part of a plan, and not for the equipment the offer itself names. */
export const forPart = (basis: unknown): boolean => Array.isArray(basis) && basis.some((b) => typeof b === "string" && b.startsWith(`${ServiceSystem.id}/`));
/** Every request this process raised for a part of an offer's plans. */
export const raisedFor = (f: Facts, o: OfferRecord): readonly RequestRecord[] => all<RequestRecord>(f, Request).filter((r) => r.from === "5.3.1" && forPart(r.basis) && r.basis?.includes(`${ServiceOffer.id}/${o.id}`) === true);
/**
 * The last request for a missing part: the one for the offer's equipment when it holds the part, and else one of its own, matched by what it asks for and never by the part's id, which may come to mean
 * something else. An open or a granted request counts for any plan of the offer, so nothing is bought twice, and a no counts
 * for the plan it was asked for. One a person withdrew counts for nothing, so a part that is needed after all is asked for again.
 */
export const requestFor = (f: Facts, o: OfferRecord, plan: SystemRecord, parts: readonly Part[], p: Missing): RequestRecord | undefined => {
  if (inEquipment(f, o, parts, p)) return equipmentRequest(f, o) ?? undefined;
  const want = thing(p).toLowerCase(), same = raisedFor(f, o).filter((r) => {
    const what = r.about.toLowerCase();
    return r.wants === HELD[p.kind].type.id && (what.startsWith(`${want}. `) || (lost(p) === undefined && what.startsWith(`${want}, in place of `))) && (r.status === "requested" || r.status === "approved" || r.basis?.includes(`${ServiceSystem.id}/${plan.id}`) === true);
  });
  const last = same.toSorted((a, b) => (a.raised ?? "").localeCompare(b.raised ?? "") || a.id.length - b.id.length || a.id.localeCompare(b.id)).at(-1);
  return last?.status === "withdrawn" ? undefined : last;
};
/** What the request for a missing part is about: the part of the offer. A part id may come to mean something else, so an id that is taken gets a number. */
export const partAskedFor = (f: Facts, o: OfferRecord, p: Missing, taken: ReadonlySet<string>): string => {
  const under = (id: string): string => requestIdFor(HELD[p.kind].type, { type: ServiceOffer, id }), first = `${o.id}-${p.id}`;
  const used = new Set([...all<RequestRecord>(f, Request).map((r) => r.id), ...taken]);
  let part = first;
  for (let n = 2; used.has(under(part)); n++) part = `${first}-${n}`;
  return part;
};
/** The missing parts the business was told it will not get, so the plan has to do without them. */
export const denied = (f: Facts, o: OfferRecord, plan: SystemRecord, parts: readonly Part[]): readonly Missing[] =>
  missingIn(f, parts).filter((p) => requestFor(f, o, plan, parts, p)?.status === "rejected");
/** What the business got since a plan's parts were chosen that a missing part could be. */
export const newFor = (f: Facts, plan: SystemRecord): readonly Means[] => {
  const kinds = new Set<string>(missingIn(f, plan.parts).map((p) => p.kind)), had = new Set(plan.considered ?? []);
  return meansOf(f).filter((m) => kinds.has(m.kind) && !had.has(seen(m)));
};
/**
 * Words a person wrote that nobody has to copy, as a model sees them: with no contact detail, and no name where people give
 * one. The words of the offer and of what the business has are its own, so a tool or a van called by its name stays.
 */
export const nameless = (f: Facts, o: OfferRecord, text: string): string => plain(withoutNames(text, [], [o.name, ...promisesOf(o), ...meansOf(f).map((m) => m.is)], promisesOf(o)));
