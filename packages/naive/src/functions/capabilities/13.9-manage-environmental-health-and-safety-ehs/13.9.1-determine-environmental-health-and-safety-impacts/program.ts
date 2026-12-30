// capabilities 13.9.1 "Determine environmental health and safety impacts". packages/naive/importers/generate-programs.ts wrote its skeleton
// from the element tree (B15, EE-340); its guards, checks, tasks and prompts are written by pull request.
//
// Both activities do what ./writes.ts says of them.

import { e13_9_1 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import type { RecordHandle } from "../../../../records/record-type.ts";
import { Audit } from "../../../../records/types/audit.record.ts";
import { AuditFinding } from "../../../../records/types/audit-finding.record.ts";
import { Control } from "../../../../records/types/control.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { EnvironmentalAspect } from "../../../../records/types/environmental-aspect.record.ts";
import { FixedAsset } from "../../../../records/types/fixed-asset.record.ts";
import { HazardousSubstance } from "../../../../records/types/hazardous-substance.record.ts";
import { Lease } from "../../../../records/types/lease.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Product } from "../../../../records/types/product.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Supplier } from "../../../../records/types/supplier.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestInTheirWords, requestsFor } from "../../activity-parts.ts";
import { applying, duties, held, lastYear, nextYear, safeguards, show } from "../ehs-parts.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whatTouches: {
    id: "whatTouches",
    text: "You are given one thing the business has or does: a product, a piece of equipment, a place or a supplier. In the name, say what it is and what about it touches the environment, such as heating the workshop. Under effects, give each thing it does to air, water, land, waste, resources, noise, wildlife or the climate, good or bad, in one plain sentence each. Use only what the record says and what follows from it. Give no figure. When the record says too little to know, name the one effect that things of its kind always have, and say that the rest is not known.",
  },
  whatToMeasure: {
    id: "whatToMeasure",
    text: "Say what to measure to show the largest thing this product and the business around it do to the environment. When entries with scores are given, the largest is the one with the highest scores. For the attribute, say what is counted and at which step of making, sending or using the product. For the boundary, say which places, equipment and suppliers are counted in and which are left out, and why. Equipment that is not in use is left out. A place whose lease has ended is counted only for the months it was held. A supplier that is still a candidate is left out. When there are no places, no equipment or no suppliers on record, say so.",
  },
  whatIsLeftOut: {
    id: "whatIsLeftOut",
    text: "A person is about to give one yearly figure for the largest effect of this product on the environment. Write the note that goes with it: what the figure does not cover. Name each supplier whose share is left out, equipment that is not in use, and a place that was held for only part of the year. When there are no places, no equipment or no suppliers on record, say so. State no figure.",
  },
  whichLaws: {
    id: "whichLaws",
    text: "Ask which laws and contracts apply to what this business does to the environment. Name each thing it makes, holds or throws away that a law or a contract may cover and that the duties on record do not cover yet, with the amount held when it is given. For a dangerous substance it no longer holds, ask only how the last of it had to be thrown away. Do not ask again about anything a duty on record covers, one judged not to apply included. When no duty is on record, say that first and ask about everything. State no law yourself.",
  },
  whatKeepsItDown: {
    id: "whatKeepsItDown",
    text: "Ask for the measures that keep these effects on the environment down. For each piece of equipment and each substance you are given, say what is to be done to keep its effect down and who does it. Start with a substance that has none of its safeguards in place, and use what its maker asks for when that is given. Pass over a substance that is retired, because it is no longer held. When the records do not say who would do it, say that a person has to be named.",
  },
  inspection: {
    id: "inspection",
    text: "Ask for an inspection of how safely and cleanly the business works. Say what it must find out, the places, equipment and substances it walks through, and the laws and contracts it is held to, by name. Pass over any duty that is not about health, safety or the environment. Start with a substance that has none of its safeguards. A place that is not signed for yet is left out. Equipment that is away for repair is looked at before anyone uses it again. With no place on record, it covers where people really work, desks at home included. With no equipment or no substance on record, whoever inspects writes down what they see. Say each of these only when it is so.",
  },
} as const;

const PRODUCTS = placeOf(Product), DUTIES = placeOf(Obligation);
/** Furthest along first. A product that is only an idea, or is no longer sold, uses nothing. */
const STAGES: readonly unknown[] = ["live", "building"];
const made = (f: Facts): readonly Rec[] => STAGES.flatMap((s) => all(f, Product).filter((r) => r.value["status"] === s));
const underWay: Guard = { says: `${PRODUCTS} holds a product that is being built or sold`, reads: [PRODUCTS], holds: (f) => made(f).length > 0 };
/** The one product the largest effect is measured on: the first of those that are furthest along. */
const main = (f: Facts): Rec | undefined => made(f)[0];
/** Equipment that burns, heats, cools or drives, and is in use. */
const HEAVY: readonly unknown[] = ["production-equipment", "lab-equipment", "vehicle"];
const working = (f: Facts): readonly Rec[] => all(f, FixedAsset).filter((r) => r.value["status"] === "in-use" && HEAVY.includes(r.value["category"]));
/** The leases on a place, and not on a machine or a car. */
const places = (f: Facts): readonly Rec[] => all(f, Lease).filter((r) => r.value["kind"] === "premises" || r.value["kind"] === "coworking");
const heldNow = (f: Facts): readonly Rec[] => places(f).filter((r) => r.value["status"] === "active" || r.value["status"] === "notice-given");
const boughtFrom = (f: Facts): readonly Rec[] => all(f, Supplier).filter((r) => r.value["status"] === "approved" || r.value["status"] === "conditional");

const LARGEST = "largest-effect-of-", ENVIRONMENT = "effects-on-the-environment", SAFE = "safe-and-clean-work";
const measureOf = (p: Rec): string => `${LARGEST}${p.id}`;
/** What the measure and the figure are worded from. */
const surroundings = (f: Facts) => ({
  product: show(made(f).slice(0, 1), "name", "description"), equipment: show(all(f, FixedAsset).filter((r) => r.value["status"] !== "disposed"), "name", "category", "status"),
  places: show(places(f), "kind", "status", "start", "end"), suppliers: show(all(f, Supplier), "name", "supplies", "status"),
});

/** One entry to write on what touches the environment: the record it comes from, and the fields that say what it is. */
const entry = (type: RecordHandle, ...fields: readonly string[]) => (f: Facts) => (r: Rec) => {
  const id = `${type.id}-${r.id}`;
  return { about: id, inputs: { kind: type.id.replaceAll("-", " "), record: show([r], ...fields) }, fixed: { id, source: `${placeOf(type)}/${r.id}`, review_due: nextYear(f), status: "proposed" } };
};
const SCORED = ["product-", "fixed-asset-", "lease-"] as const, SUPPLIED = "supplier-";
const ENTRY = ["id", "name", "source", "effects", "owner", "review_due", "status"], JUDGED = [...ENTRY, "scores", "significant"];
/** The records of a type this activity writes, by how their ids begin. */
const from = (start: string) => (r: Rec): boolean => r.id.startsWith(start);

/** Something of a substance or a machine has to be kept down: a machine is in use, or a substance has none of its safeguards. */
const toKeepDown = (f: Facts): boolean => working(f).length > 0 || held(f).some((r) => !safeguards(r).length);
/** A law may say something nobody asked about: a dangerous substance is on the register, held now or before, or no duty is on record. */
const lawsToFind = (f: Facts): boolean => all(f, HazardousSubstance).length > 0 || !duties(f).length;

const bound: Guard = { says: `${DUTIES} holds a law or a contract that applies to how the business works`, reads: [DUTIES], holds: (f) => applying(f).length > 0 };
/** What an inspection covers: the places that are not given up, the equipment that is not gone and the substances still held. */
const inspected = (f: Facts) => ({ places: places(f).filter((r) => r.value["status"] !== "ended"), equipment: all(f, FixedAsset).filter((r) => r.value["status"] !== "disposed"), substances: held(f) });

export const program = process(e13_9_1, {
  title: "Determine environmental health and safety impacts",
  activities: {
    "13.9.1.1": activity({
      title: "Evaluate environmental impact of products, services, and operations",
      entry: underWay,
      exit: leftBehind("each thing that touches the environment has an entry, the largest effect has a measure and a dated figure, and what the law says and what keeps it down are asked for", [
        { record: EnvironmentalAspect, which: from(SCORED[0]), fields: JUDGED },
        { record: EnvironmentalAspect, which: from(SCORED[1]), fields: JUDGED, unless: "no equipment that burns, heats, cools or drives is in use" },
        { record: EnvironmentalAspect, which: from(SCORED[2]), fields: JUDGED, unless: "the business has no lease on a place" },
        { record: EnvironmentalAspect, which: from(SUPPLIED), fields: ENTRY, unless: "nothing is bought from a supplier" },
        { record: Metric, which: from(LARGEST), fields: ["id", "name", "information_need", "kind", "entity", "attribute", "unit", "boundary", "frequency", "owner"], unless: "the largest effect has a measure already" },
        { record: MetricReading, which: from(LARGEST), fields: ["id", "metric", "as_of", "period_start", "value", "source", "note"] },
        { record: Request, which: requestsFor(Obligation, ENVIRONMENT), fields: RAISED, unless: "no dangerous substance was ever held, and the duties are on record" },
        { record: Request, which: requestsFor(Control, ENVIRONMENT), fields: RAISED, unless: "nothing has to be kept down" },
      ], [FixedAsset, Lease, Supplier, HazardousSubstance, Obligation]),
      tasks: {
        "13.9.1.1.N1": leaving(task.worker.generate({
          title: "Say how each product, machine and place touches the environment", act: create(EnvironmentalAspect, "id", { ids: SCORED }), reads: [Product], mayRead: [FixedAsset, Lease],
          prompt: prompts.whatTouches, fills: ["name", "effects"],
          each: (f) => [
            ...made(f).map(entry(Product, "name", "description")(f)),
            ...working(f).map(entry(FixedAsset, "name", "category", "location")(f)),
            ...heldNow(f).map(entry(Lease, "kind", "counterparty")(f)),
          ],
        }), ["scores", "significant", "owner"]),
        "13.9.1.1.N2": task.person({
          title: "Score each one and name who answers for it", act: create(EnvironmentalAspect, "id", { ids: SCORED }), reads: [Product], mayRead: [FixedAsset, Lease],
          asks: { id: "scores", text: "For each of these: from 1, the least, to 5, the most, how often does it happen and how much harm does it do? Does it matter enough to act on? Who answers for it?" },
          only: (r) => SCORED.some((x) => from(x)(r)), fill: ["scores", "significant", "owner"], confirm: {},
        }),
        "13.9.1.1.N3": leaving(task.worker.generate({
          title: "Say how each supplier touches the environment", act: create(EnvironmentalAspect, "id", { ids: [SUPPLIED] }), reads: [Product], mayRead: [Supplier],
          prompt: prompts.whatTouches, fills: ["name", "effects"], each: (f) => boughtFrom(f).map(entry(Supplier, "name", "supplies")(f)),
        }), ["owner"]),
        "13.9.1.1.N4": task.person({
          title: "Name who answers for each supplier's effect", act: create(EnvironmentalAspect, "id", { ids: [SUPPLIED] }), reads: [Product], mayRead: [Supplier],
          asks: { id: "supplierOwner", text: "Who answers for what each of these suppliers does to the environment on your behalf? They get no score, because nothing on record says how much they use or throw away." },
          only: from(SUPPLIED), fill: ["owner"], confirm: {},
        }),
        "13.9.1.1.N5": leaving(task.worker.generate({
          title: "Say what to measure of the largest effect", act: create(Metric, "id", { ids: [LARGEST] }), reads: [Product], mayRead: [FixedAsset, Lease, Supplier, EnvironmentalAspect, Metric],
          prompt: prompts.whatToMeasure, fills: ["attribute", "boundary"],
          each: (f) => made(f).slice(0, 1).filter((p) => !all(f, Metric).some((m) => m.id === measureOf(p))).map((p) => ({
            about: measureOf(p), inputs: { ...surroundings(f), entries: show(all(f, EnvironmentalAspect), "name", "effects", "scores", "significant") },
            fixed: { id: measureOf(p), information_need: "How much does what we make and do take from or put into the world around us?", kind: "base", entity: p.id, frequency: "yearly" },
          })),
        }), ["name", "unit", "owner"]),
        "13.9.1.1.N6": task.person({
          title: "Name the figure that shows the largest effect", act: create(Metric, "id", { ids: [LARGEST] }), reads: [Product], mayRead: [FixedAsset, Lease, Supplier],
          asks: { id: "measure", text: "Which one figure would show this effect best: energy used, waste made, or distance shipped? What does your bill or meter count it in, and who can get this figure each year?" },
          only: from(LARGEST), fill: ["name", "unit", "owner"], confirm: {},
        }),
        "13.9.1.1.N7": leaving(task.worker.generate({
          title: "Say what the figure for last year leaves out", act: create(MetricReading, "id", { ids: [LARGEST] }), reads: [Product], mayRead: [FixedAsset, Lease, Supplier],
          prompt: prompts.whatIsLeftOut, fills: ["note"],
          each: (f) => made(f).slice(0, 1).map((p) => { const as_of = lastYear(f).last, id = `${measureOf(p)}-${as_of}`; return { about: id, inputs: { ...surroundings(f), last_day: as_of }, fixed: { id, metric: measureOf(p), as_of } }; }),
        }), ["period_start", "value", "source"]),
        "13.9.1.1.N8": task.person({
          title: "Give the figure for last year", act: create(MetricReading, "id", { ids: [LARGEST] }), reads: [Product], mayRead: [FixedAsset, Lease, Supplier, Metric],
          asks: { id: "figure", text: "What figure does the bill, the meter or the supplier give for last year? From which day does it count, and which bill, meter or supplier is it from?" },
          shows: (_r, f) => { const p = main(f), m = p && all(f, Metric).find((x) => x.id === measureOf(p)); return m ? `the measure is ${String(m.value["name"])}, in ${String(m.value["unit"])}` : "the measure is not on record yet"; },
          only: from(LARGEST), fill: ["period_start", "value", "source"], confirm: {},
        }),
        "13.9.1.1.N9": request({
          title: "Ask which laws apply", from: "13.9.1.1", wants: Obligation, subject: ENVIRONMENT, reads: [Product], mayRead: [HazardousSubstance, Lease, Obligation], prompt: prompts.whichLaws,
          due: (f) => (lawsToFind(f) ? [{
            inputs: { products: show(made(f), "name", "description"), substances: show(all(f, HazardousSubstance), "name", "status", "hazard_classes", "quantity"), places: show(places(f), "kind", "status"), duties: show(duties(f), "title", "basis", "status") },
            basis: [...basisOf(Product, made(f)), ...basisOf(HazardousSubstance, all(f, HazardousSubstance)), ...basisOf(Lease, places(f)), ...basisOf(Obligation, duties(f))],
          }] : []),
        }),
        "13.9.1.1.N10": request({
          title: "Ask for what keeps the effects down", from: "13.9.1.1", wants: Control, subject: ENVIRONMENT, reads: [Product], mayRead: [HazardousSubstance, FixedAsset], prompt: prompts.whatKeepsItDown,
          due: (f) => (toKeepDown(f) ? [{
            inputs: { products: show(made(f), "name", "description"), substances: show(all(f, HazardousSubstance), "name", "status", "controls_held", "protection", "location"), equipment: show(working(f), "name", "category", "location", "custodian") },
            basis: [...basisOf(HazardousSubstance, held(f)), ...basisOf(FixedAsset, working(f)), ...basisOf(Product, made(f))],
          }] : []),
        }),
      },
    }),
    "13.9.1.2": activity({
      title: "Conduct health and safety and environmental audits",
      entry: bound,
      exit: leftBehind("the inspection is asked for, with what it found and what is done about each failure", [
        { record: Request, which: requestsFor(Audit, SAFE), fields: RAISED },
        { record: Request, which: requestsFor(AuditFinding, SAFE), fields: RAISED },
        { record: Request, which: requestsFor(CorrectiveAction, SAFE), fields: RAISED, unless: "everything the law asks for was met" },
      ], [Lease, FixedAsset, HazardousSubstance]),
      tasks: {
        "13.9.1.2.N1": request({
          title: "Ask for the inspection", from: "13.9.1.2", wants: Audit, subject: SAFE, reads: [Obligation], mayRead: [Lease, FixedAsset, HazardousSubstance], prompt: prompts.inspection,
          due: (f) => {
            const seen = inspected(f);
            return [{
              inputs: { duties: show(applying(f), "title", "basis"), places: show(seen.places, "kind", "status"), equipment: show(seen.equipment, "name", "category", "location", "status"), substances: show(seen.substances, "name", "location", "controls_held", "protection") },
              basis: [...basisOf(Obligation, applying(f)), ...basisOf(Lease, seen.places), ...basisOf(FixedAsset, seen.equipment), ...basisOf(HazardousSubstance, seen.substances)],
            }];
          },
        }),
        ...Object.fromEntries([
          ...requestInTheirWords({
            title: "Prepare the ask for what the inspection found", from: "13.9.1.2", wants: AuditFinding, subject: SAFE, reads: [Obligation], mayRead: [FixedAsset, HazardousSubstance],
            question: { id: "findings", text: "What did you see that day for each thing the law asks for, and was it met? Name the ones that were met too." },
            due: (f) => { const seen = inspected(f); return [{ basis: [...basisOf(Obligation, applying(f)), ...basisOf(HazardousSubstance, seen.substances), ...basisOf(FixedAsset, seen.equipment)] }]; },
          }),
          ...requestInTheirWords({
            title: "Prepare the ask for the repair of what was not met", from: "13.9.1.2", wants: CorrectiveAction, subject: SAFE, reads: [Obligation],
            question: { id: "repairs", text: "For each thing not met: what let it happen, what will be done, by whom and by when, and who looks afterwards? Anything that could hurt someone today is dealt with today. Say no when everything was met." },
            due: (f) => [{ basis: basisOf(Obligation, applying(f)) }],
          }),
        ].map((t, n) => [`13.9.1.2.N${n + 2}`, t])),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(Product, ["description"]), changed(FixedAsset, ["location", "status"]), changed(HazardousSubstance, ["quantity", "location"])],
});
