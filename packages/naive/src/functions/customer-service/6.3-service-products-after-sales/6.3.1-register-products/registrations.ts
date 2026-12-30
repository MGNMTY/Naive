// The units customers register, worked out from the support cases that ask for it and the orders they name (APQC 6.3.1).
// Pure: which unit it is, by its serial number or its batch, and how the customer may be reached are a person's to say,
// so nothing here gives any of it.

import type { Check, Facts, Rec } from "../../../../engine/program/program.ts";
import { placeOf } from "../../../../engine/program/acts.ts";
import { ProductRegistration } from "../../../../records/types/product-registration.record.ts";
import { SalesOrder } from "../../../../records/types/sales-order.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { held, record } from "../../activity-tasks.ts";

/** The reason of a support case in which a customer registers a unit. */
const REGISTERS_A_UNIT = "registration";
/** How a unit was registered, by the channel its case came in on. A channel that is none of these is left out and not guessed. */
const REGISTERED_BY: Partial<Record<SupportCase["channel"], NonNullable<ProductRegistration["registered_by"]>>> =
  { email: "email", phone: "phone", form: "web", "in-app": "web", chat: "web" };

const asksToRegister = (f: Facts) => held(f, SupportCase).filter((c) => c.reason === REGISTERS_A_UNIT);
const idFor = (of: string): string => `registration-${of}`;
/** The order a case names, when it is there and can be the sale of this unit: it was not voided, and it names no other customer. When a line of it names a product, one has to name this one: a delivery charge names none. */
const saleOf = (f: Facts, c: SupportCase) => held(f, SalesOrder).find((o) =>
  o.id === c.order && o.status !== "void" && (o.customer === undefined || o.customer === c.customer) && (o.lines.every((l) => l.product === undefined) || o.lines.some((l) => l.product === c.product)));

/** What the records say of each unit a customer registered. A case that names no customer or no product gives none. */
const known = (f: Facts): readonly Rec[] => asksToRegister(f).flatMap((c) => {
  if (!c.customer || !c.product) return [];
  const sale = saleOf(f, c);
  return [record({ id: idFor(c.id), status: "proposed", product: c.product, customer: c.customer, order: sale?.id, bought_on: sale?.issue_date, registered_on: c.opened.slice(0, 10), registered_by: REGISTERED_BY[c.channel] })];
});
const there = (f: Facts) => held(f, ProductRegistration);
const isProposed = (r: ProductRegistration): boolean => r.status === undefined || r.status === "proposed";

/** A record for each case that has none. */
export const newRegistrations = (f: Facts): readonly Rec[] => { const ids = new Set(there(f).map((r) => r.id)); return known(f).filter((r) => !ids.has(r.id)); };
/** What the case and its order say of a registration now, a field they say nothing of being undefined. Nothing for one a person wrote by hand. */
const stated = (f: Facts, id: string): Partial<ProductRegistration> => {
  const now = known(f).find((r) => r.id === id)?.value as Partial<ProductRegistration> | undefined;
  return now ? { product: now.product, customer: now.customer, order: now.order, bought_on: now.bought_on, registered_on: now.registered_on, registered_by: now.registered_by } : {};
};
/** What a yes writes beside what the person said: the registration is in force, and it says what its case and its order say on that day. The day a person said they got it stands before the order's. */
export const inForce = (r: Rec, f: Facts): Readonly<Record<string, unknown>> => {
  const { bought_on, ...now } = stated(f, r.id), theirs = r.value["bought_on"] !== r.asked?.["bought_on"];
  return { ...now, ...(theirs || !Object.keys(now).length ? {} : { bought_on }), status: "active" };
};
/** What a question rests on, so that a yes to a case that was corrected meanwhile is asked again. */
export const statedInWords = (r: Rec, f: Facts): string => JSON.stringify(stated(f, r.id));
/** The registrations that still wait for a person. One written from a case that no longer asks for it waits for nobody, and one a person wrote by hand waits like any other. */
const unconfirmed = (f: Facts) => {
  const due = new Set(known(f).map((r) => r.id));
  return there(f).filter((r) => isProposed(r) && (due.has(r.id) || !r.id.startsWith(idFor(""))));
};
export const isUnconfirmed = (r: Rec, f: Facts): boolean => unconfirmed(f).some((x) => x.id === r.id);

/** Whose unit it is and what is known of it, as a person reads it before they answer. */
export const registrationShown = (r: Rec, f: Facts): string => {
  const was = there(f).find((x) => x.id === r.id);
  if (!was) return r.id;
  const u = { ...was, ...stated(f, r.id) };
  const order = u.order === undefined ? "No order of ours is known for it." : `It was sold with order ${u.order}${u.bought_on === undefined ? "" : ` on ${u.bought_on}`}.`;
  return `Customer ${u.customer} registered a unit of ${u.product} on ${u.registered_on}${u.registered_by === undefined ? "" : `, by ${u.registered_by}`}. ${order} If ${u.product} is ever unsafe, this record is how you find who has that unit and warn them.`;
};
/** Why what a person said of a unit cannot stand, or null. */
export const registrationFault = (r: Rec, f: Facts): string | null => {
  const { serial, batch, product, bought_on, registered_on } = { ...r.value, ...inForce(r, f) } as Partial<ProductRegistration>;
  if (!serial && !batch) return "it names neither a serial number nor a batch, so nobody could tell which unit it is";
  if (bought_on !== undefined && bought_on > f.today) return `bought_on is ${bought_on}, and that day has not come`;
  if (bought_on !== undefined && registered_on !== undefined && bought_on > registered_on) return `bought_on is ${bought_on}, and the unit was registered before that, on ${registered_on}`;
  const other = (f.others ?? []).find(({ value: o }) => serial && o["serial"] === serial && o["product"] === product && o["status"] === "active" && !o["passed_to"]);
  return other ? `serial ${serial} is registered already, on ${other.id} for customer ${String(other.value["customer"])}` : null;
};

/** Each case has its record. A case that names nobody or no product is said, because nothing can be registered from it. */
export const everyCaseWritten: Check = {
  says: "every case in which a customer registers a unit has a registration",
  reads: [SupportCase, SalesOrder, ProductRegistration].map(placeOf),
  check: (f) => {
    const left = newRegistrations(f).map((r) => r.id), short = asksToRegister(f).filter((c) => !c.customer || !c.product).map((c) => c.id);
    if (left.length) return { ok: false, why: `${left.join(", ")} is not written` };
    return { ok: true, why: "every unit a customer registered has a record", ...(short.length ? { lowers: `${short.join(", ")} names no customer or no product, so nothing is registered from it` } : {}) };
  },
};
/** A person confirmed which unit it is. */
export const unitConfirmed: Check = {
  says: "a person said which unit it is, or its case no longer registers one",
  reads: [SupportCase, SalesOrder, ProductRegistration].map(placeOf),
  check: (f) => {
    const left = unconfirmed(f).map((r) => r.id);
    return left.length ? { ok: false, why: `nobody said yet which unit ${left.join(", ")} is` } : { ok: true, why: "no registration waits for a person" };
  },
};
