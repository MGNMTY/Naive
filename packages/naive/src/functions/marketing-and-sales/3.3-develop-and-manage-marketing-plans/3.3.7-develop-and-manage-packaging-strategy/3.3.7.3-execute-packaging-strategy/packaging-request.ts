// 3.3.7.3 "Execute packaging strategy": the request that asks Products to put the package a person chose on the product.
// Code writes all of it, in the words the person said yes to. Everything here is pure, and the program (../program.ts)
// names it.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { DecisionRecord } from "../../../../../records/types/decision-record.record.ts";
import type { Product } from "../../../../../records/types/product.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { isWaiting, nextId, under } from "../../../records-under-one-name.ts";
import { all } from "../../../what-a-run-reads.ts";
import { FIND_CAUSE, chosenIn, isPackaging, namesAPackage, packagesInUse, productCalled, productOf } from "../packaging-decisions.ts";

type Chosen = { readonly decision: DecisionRecord; readonly product: Product };
const nameFor = (d: DecisionRecord): string => `wants-product-${d.id}`;
/** The requests raised from one decision, first to last. */
const raisedFor = (f: Facts, d: DecisionRecord): readonly Request[] => under(all(f, Request), nameFor(d));
/** The packaging decisions a person has answered, each with its product. One whose product is retired or has no record is left out. */
const answered = (f: Facts): readonly Chosen[] => all(f, DecisionRecord).filter((d) => isPackaging(d) && d.status === "decided").flatMap((decision) => {
  const product = productCalled(f, productOf(decision));
  return product && product.status !== "retired" ? [{ decision, product }] : [];
});
/** What is asked for. When the answer no longer names a new package, a request that waits says that no change is wanted, because only a person withdraws one. */
const aboutOf = ({ decision, product }: Chosen): string => {
  if (namesAPackage(decision)) return `Carry the chosen package on ${product.name}: ${chosenIn(decision)}.`;
  return `Make no change to the package of ${product.name}: the answer is now to ${decision.answer === FIND_CAUSE ? "find the cause of the trouble first" : "keep the one it has"}.`;
};
/** Whether a request asks for the package that is chosen now, whatever the product was called then. */
const asksFor = (r: Request, d: DecisionRecord): boolean => (r.about ?? "").endsWith(`: ${chosenIn(d)}.`);

/** The requests nobody has answered, in the words of the answer and the product's name as they are now. */
export const reworded = (f: Facts): readonly Rec[] => answered(f).flatMap((c) => { const open = raisedFor(f, c.decision).find(isWaiting); return open ? [{ id: open.id, value: { ...open, about: aboutOf(c) } }] : []; });
/** The chosen packages nobody was asked to put on their product: the last one chosen for each, so a package that was replaced is not sent on late. */
const unsent = (f: Facts): readonly Chosen[] => answered(f).filter(({ decision }) => {
  const raised = raisedFor(f, decision), last = raised.at(-1);
  return packagesInUse(f).some((d) => d.id === decision.id) && !raised.some(isWaiting) && !(last && asksFor(last, decision));
});
/** A request for each of those, beside the one that was answered for another choice. */
export const toSendOn = (f: Facts): readonly Rec[] => unsent(f).flatMap((c) => {
  const id = nextId(raisedFor(f, c.decision), nameFor(c.decision), f.today);
  return id === null ? [] : [{ id, value: { id, wants: "product", from: "3.3.7.3", status: "requested", raised: f.today, basis: [`decision-record/${c.decision.id}`, `product/${c.product.id}`], about: aboutOf(c) } satisfies Request }];
});

/** Whether a person has chosen a package for a product that is there, or has changed the answer a waiting request was raised from. */
export const chosen = (f: Facts): boolean => answered(f).some((c) => namesAPackage(c.decision) || raisedFor(f, c.decision).find(isWaiting) !== undefined);
/** What is still wrong once the tasks have run: a chosen package nobody was asked for, or a waiting request in old words. */
export const unasked = (f: Facts): readonly string[] => [
  ...unsent(f).filter((c) => nextId(raisedFor(f, c.decision), nameFor(c.decision), f.today) !== null).map((c) => `nobody was asked to put the package chosen in ${c.decision.id} on ${c.product.id}`),
  ...answered(f).flatMap((c) => { const open = raisedFor(f, c.decision).find(isWaiting); return open && open.about !== aboutOf(c) ? [`${open.id} does not say what ${c.decision.id} says now`] : []; }),
];
