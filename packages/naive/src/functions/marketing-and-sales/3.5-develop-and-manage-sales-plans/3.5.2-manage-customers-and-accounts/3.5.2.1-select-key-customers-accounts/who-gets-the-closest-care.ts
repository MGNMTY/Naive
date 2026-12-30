// What 3.5.2.1 asks about: which of the customers who have bought get the closest care this year. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { questions, type Due } from "../../a-question-a-person-answers.ts";
import { customersOf } from "../customers-who-ordered.ts";
import { all } from "../../../what-a-run-reads.ts";

/** The customers there are to choose between: none when only one has bought. */
export const toChooseBetween = (f: Facts): readonly string[] => { const customers = customersOf(all(f, SalesOrder)); return customers.length < 2 ? [] : customers; };

const due = (f: Facts): readonly Due[] => {
  const customers = toChooseBetween(f), orders = all(f, SalesOrder).filter((o) => customersOf([o]).length);
  return customers.length ? [{
    id: `key-customers-${f.today.slice(0, 4)}`,
    question: "Which customers get the closest care this year?",
    shown: { customers, orders: orders.map((o) => ({ ref: o.id, customer: o.customer, status: o.status, issue_date: o.issue_date, lines: o.lines.map(({ description, quantity }) => ({ description, quantity })) })) },
    refs: orders.map((o) => o.id),
    gap: false,
  }] : [];
};

export const keyCustomers = questions("key-customers", due);
