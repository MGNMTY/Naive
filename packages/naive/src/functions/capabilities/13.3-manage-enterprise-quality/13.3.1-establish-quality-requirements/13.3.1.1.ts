// 13.3.1.1 "Define critical-to-quality characteristics": what customers care about most becomes a measure and a trait with
// its limits, and a requirement that is missing or not finished is asked for.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { ProductCapability } from "../../../../records/types/product-capability.record.ts";
import { QualityCharacteristic } from "../../../../records/types/quality-characteristic.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { SupportCase } from "../../../../records/types/support-case.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { applying, CRITICAL, duties, named, show, standing } from "./parts.ts";

export const prompts = {
  whatToCount: {
    id: "whatToCount",
    text: "These customers contacted the business about one product for the same reason. Say how to measure whether their need is met. In name, write what is measured in the customers' own words. In information_need, write their need as one question that a figure can answer. In attribute, name the one thing about the product that can be counted or timed and that shows the need is met. In unit, write what it is counted in, such as minutes, days or percent. When a requirement is vague, go by what the customers said.",
  },
  traitThatMatters: {
    id: "traitThatMatters",
    text: "Write down the trait of this product that these customers care about, for the measure you are given. In trait, name it in the customers' own words. In need, say the need it answers as they put it, with no name or other personal detail. In requirement, give the id of the requirement on the list that comes nearest to the need, exactly as it is written there. Leave requirement out when the list is empty.",
  },
  requirementNeeded: {
    id: "requirementNeeded",
    text: "Ask for the requirements on this product to be put in order. When there are requirements on the list, say for each what it lacks: a rank, or one person who answers for it. When one is too vague for anybody to tell whether it is met, say so and put it in terms that can be counted. When the list is empty, say that nothing says yet what the product must do for the customer, and write the first requirement from what the customers said. Rank each from 1 to 3 beside the others, where 3 matters most, and say why from what customers said. A rank that is there already stands. Say whether one of the duties touches it. When duties says none on record, say that no legal duty was looked at. Say nothing about a duty that does not apply. End by asking who answers for it, and never name a person yourself.",
  },
} as const;

/** The most measures proposed for one product, so that the few things that matter stand out. Not tested yet. */
const MOST = 3;
const ABOUT = "what-customers-care-about";
/** The products customers can still buy. */
const sold = (f: Facts): readonly Rec[] => all(f, Product).filter((r) => r.value["status"] === undefined || r.value["status"] === "live");
/** The product a case is about: the one its capability belongs to, or the only one that is sold. */
const productOf = (f: Facts, c: Rec): Rec | undefined => {
  const its = all(f, ProductCapability).find((r) => r.id === c.value["capability"] && r.value["status"] !== "retired")?.value["product"], on = sold(f);
  return typeof its === "string" ? on.find((p) => p.id === its) : on.length === 1 ? on[0] : undefined;
};
/** The cases that show a need. Somebody who only asks a question shows none. */
const needful = (f: Facts): readonly Rec[] => all(f, SupportCase).filter((r) => r.value["kind"] !== "question");
type Need = { readonly id: string; readonly product: Rec; readonly cases: readonly Rec[] };
/** The needs that come up most for each product: its cases with one reason. A case that gives no reason stands by itself. */
const needs = (f: Facts): readonly Need[] => sold(f).flatMap((product) => {
  const its = needful(f).filter((c) => productOf(f, c) === product), reasonOf = (c: Rec): string => String(c.value["reason"] ?? c.id);
  return [...new Set(its.map(reasonOf))].map((reason) => ({ id: `${CRITICAL}-${product.id}-${reason}`, product, cases: its.filter((c) => reasonOf(c) === reason) }))
    .toSorted((a, b) => b.cases.length - a.cases.length || (a.id < b.id ? -1 : 1)).slice(0, MOST);
});
/** The requirements that nobody has ranked, or that nobody answers for. */
const unfinished = (f: Facts): readonly Rec[] => standing(f).filter((r) => r.value["weight"] === undefined || r.value["owner"] === undefined);

const canBeBought: Guard = { says: `${placeOf(Product)} holds a product customers can still buy`, reads: [placeOf(Product)], holds: (f) => sold(f).length > 0 };
const showsANeed: Guard = {
  says: `${placeOf(SupportCase)} holds a case that shows what a customer needs of one of those products, and not only a question`,
  reads: [placeOf(SupportCase)], holds: (f) => needs(f).length > 0,
};

export const defineCharacteristics = activity({
  title: "Define critical-to-quality characteristics",
  entry: both(canBeBought, showsANeed),
  exit: leftBehind("each thing customers care about most has a measure and a trait with its limits, and an unfinished requirement is asked for", [
    { record: Metric, which: (r) => named(r, CRITICAL), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "measurement_function", "status"] },
    {
      record: QualityCharacteristic, which: (r) => named(r, CRITICAL), fields: ["id", "trait", "of", "need", "metric", "lowest", "highest", "status"],
      wrong: (r, f) => (r.value["requirement"] === undefined && standing(f).length ? "has no requirement" : null),
    },
    { record: Request, which: requestsFor(Requirement, ABOUT), fields: RAISED, unless: "every requirement has its rank and its owner" },
  ], [ProductCapability, Requirement, Obligation]),
  tasks: {
    "13.3.1.1.N1": leaving(task.worker.generate({
      title: "Work out what to measure", act: create(Metric, "id", { ids: [CRITICAL] }), reads: [SupportCase, Product], mayRead: [ProductCapability, Requirement],
      prompt: prompts.whatToCount, fills: ["name", "information_need", "attribute", "unit"],
      each: (f) => needs(f).map((n) => ({
        about: n.id, inputs: { product: show([n.product], "name", "description"), customers_said: show(n.cases, "kind", "summary"), requirements: show(standing(f), "statement") },
        fixed: { id: n.id, kind: "indicator", entity: n.product.id, status: "proposed" },
      })),
    }), ["measurement_function"]),
    "13.3.1.1.N2": task.person({
      title: "Say how it is counted", act: create(Metric, "id", { ids: [CRITICAL] }), reads: [SupportCase, Product],
      asks: { id: "counting", text: "How would you count or time this without extra work?" }, fill: ["measurement_function"], confirm: {}, only: (r) => named(r, CRITICAL),
    }),
    "13.3.1.1.N3": leaving(task.worker.generate({
      title: "Write down the trait customers care about", act: create(QualityCharacteristic, "id", { ids: [CRITICAL] }), reads: [SupportCase, Product, Metric], mayRead: [ProductCapability, Requirement],
      prompt: prompts.traitThatMatters, fills: ["trait", "need", "requirement"],
      each: (f) => needs(f).flatMap((n) => {
        const measure = all(f, Metric).filter((m) => m.id === n.id);
        return measure.length ? [{
          about: n.id, inputs: { product: show([n.product], "name"), measure: show(measure, "name", "attribute", "unit"), customers_said: show(n.cases, "summary"), requirements: show(standing(f), "statement") },
          fixed: { id: n.id, of: `product/${n.product.id}`, metric: n.id, status: "proposed" },
        }] : [];
      }),
      refuse: (d, f) => (d.value["requirement"] === undefined
        ? standing(f).length ? "it names no requirement, and there is one on the list" : null
        : standing(f).some((r) => r.id === d.value["requirement"]) ? null : "it names a requirement that is not on the list"),
    }), ["lowest", "highest"]),
    "13.3.1.1.N4": task.person({
      title: "Say what a customer would still accept", act: create(QualityCharacteristic, "id", { ids: [CRITICAL] }), reads: [SupportCase, Product],
      asks: { id: "limits", text: "What are the lowest and the highest figure a customer would still accept? When one side has no limit, give the furthest the figure can go." },
      fill: ["lowest", "highest"], confirm: {}, only: (r) => named(r, CRITICAL),
      refuses: (r) => (Number(r.value["lowest"]) > Number(r.value["highest"]) ? "the lowest figure is above the highest one" : null),
    }),
    "13.3.1.1.N5": request({
      title: "Ask for the requirement to be written, ranked and owned", from: "13.3.1.1", wants: Requirement, subject: ABOUT, reads: [SupportCase, Product], mayRead: [ProductCapability, Requirement, Obligation], prompt: prompts.requirementNeeded,
      due: (f) => (standing(f).length && !unfinished(f).length ? [] : sold(f).flatMap((product) => {
        const cases = needs(f).filter((n) => n.product === product).flatMap((n) => n.cases);
        return cases.length ? [{
          of: product.id, inputs: { product: show([product], "name", "description"), customers_said: show(cases, "kind", "summary"), requirements: show(unfinished(f), "statement", "weight", "owner"), ...duties(f) },
          basis: [...basisOf(SupportCase, cases), ...basisOf(Requirement, unfinished(f)), ...basisOf(Product, [product]), ...basisOf(Obligation, applying(f))],
        }] : [];
      })),
    }),
  },
});
