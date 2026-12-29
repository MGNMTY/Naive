// What 3.5.5.3 asks about: what changes in how the business works with each sales partner until its next review. Pure.
import type { Facts } from "../../../../../engine/program/program.ts";
import { Contract } from "../../../../../records/types/contract.record.ts";
import { Opportunity } from "../../../../../records/types/opportunity.record.ts";
import { SalesOrder } from "../../../../../records/types/sales-order.record.ts";
import { quarterOf, questions, type Due } from "../../a-question-a-person-answers.ts";
import { all } from "../../../what-a-run-reads.ts";
import { activePartners } from "../active-partners.ts";

/** One question for each company, also when two partner records name it. */
const due = (f: Facts): readonly Due[] => [...new Set(activePartners(f).map((p) => p.party))].map((party): Due => {
  const partners = activePartners(f).filter((p) => p.party === party);
  // A draft binds nobody, and a void agreement no longer does.
  const agreements = all(f, Contract).filter((c) => partners.some((p) => p.agreement === c.id) && c.status !== undefined && c.status !== "draft" && c.status !== "void");
  const sales = all(f, Opportunity).filter((o) => partners.some((p) => p.id === o.partner));
  const placed = all(f, SalesOrder).filter((o) => o.status !== "draft" && o.status !== "void"), orders = placed.filter((o) => sales.some((s) => s.id === o.opportunity));
  // An order whose sale is gone, or came through a partner that nobody named, may be this partner's and is credited to none.
  const known = new Map(all(f, Opportunity).map((o) => [o.id, o])), unclear = placed.filter((o) => { const sale = known.get(o.opportunity ?? ""); return o.opportunity !== undefined && (!sale || (sale.source === "partner" && !sale.partner)); });
  return {
    id: `partner-review-${party}-${quarterOf(f.today)}`,
    question: `What do we change in how we work with ${party} until the next review?`,
    shown: {
      purposes: partners.map((p) => p.purpose),
      signed_agreements: agreements.map((c) => ({ ref: c.id, terms: (c.terms ?? []).map(({ on, kind, text, due: by }) => ({ on, kind, text, due: by })) })),
      sales_it_brought: sales.map(({ id, title, pipeline_stage }) => ({ ref: id, title, pipeline_stage })),
      orders_from_those_sales: orders.map(({ id, status, opportunity }) => ({ ref: id, status, from_sale: opportunity })),
      ...(unclear.length ? { orders_nobody_can_credit: unclear.map(({ status, opportunity }) => ({ status, from_sale: opportunity })) } : {}),
    },
    refs: [...agreements, ...sales, ...orders].map((r) => r.id),
    gap: !agreements.length || !sales.length || !orders.length,
  };
});

export const review = questions("partner-review-", due);
