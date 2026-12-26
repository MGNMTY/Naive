// What 3.5.2.4 opens: one note for each customer the business gets in touch with, and why it does. Pure.
import type { Brief, Facts } from "../../../../../engine/program/program.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { ServiceEngagement } from "../../../../../records/types/service-engagement.record.ts";
import { SupportCase } from "../../../../../records/types/support-case.record.ts";
import { exchanges, type Note } from "../../an-exchange-a-person-tells.ts";
import { customersOf } from "../customers-who-ordered.ts";
import { all } from "../../../what-a-run-reads.ts";

export const contacts = exchanges({ prefix: "contact-", told: (n) => !!n.outcome?.trim() });
export const kept = (f: Facts): readonly string[] => customersOf(all(f, SalesOrder));

/** The earlier exchange with a customer whose promise fell due first and that no later one has carried out. */
const promised = (f: Facts, customer: string): Note | undefined => {
  const exchanged = all(f, Interaction), first = (n: Note): string => (n.follow_up ?? []).map((p) => p.due).toSorted()[0] ?? "";
  return exchanged.filter((n) => n.customer === customer && first(n) !== "" && first(n) <= f.today && !exchanged.some((x) => x.in_reply_to === n.id)).toSorted((a, b) => first(a).localeCompare(first(b)))[0];
};

/** One contact for each customer who has none open, drawn from what they bought, the work done for them and the problems they had. */
export const toContact = (f: Facts): readonly Brief[] => kept(f).filter((c) => contacts.isDue(f, c)).map((customer) => {
  const earlier = promised(f, customer);
  return {
    about: contacts.idOf(f, customer),
    inputs: {
      bought: all(f, SalesOrder).filter((o) => o.customer === customer && customersOf([o]).length).flatMap((o) => o.lines.map((l) => l.description)),
      work: all(f, ServiceEngagement).filter((w) => w.client === customer && w.status !== "cancelled").map(({ title, status, end }) => ({ title, status, end })),
      problems: all(f, SupportCase).filter((c) => c.customer === customer).map(({ summary, status, resolution }) => ({ summary, status, resolution })),
    },
    fixed: { ...contacts.settled(f, customer), kind: "call", customer, ...(earlier ? { in_reply_to: earlier.id } : {}) },
  };
});
