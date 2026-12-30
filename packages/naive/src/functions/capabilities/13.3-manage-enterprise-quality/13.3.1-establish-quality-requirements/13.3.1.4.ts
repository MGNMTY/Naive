// 13.3.1.4 "Prove capability to assess compliance with requirements": how often a quality check gives the same answer
// twice, and how much room its results leave before the limit, worked out from checks that were made again.
//
// A reading holds such a study when its components are named "<thing>, first look", "<thing>, same person again" and
// "<thing>, another person". Any other reading is left alone.

import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { Inspection } from "../../../../records/types/inspection.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { Requirement } from "../../../../records/types/requirement.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { applying, duties, named, show, standing } from "./parts.ts";

export const prompts = {
  canItBeReliedOn: {
    id: "canItBeReliedOn",
    text: "A quality check was tried out by making it again on the same things. Ask for a verdict on whether it can be relied on. Say how the check is made, how many things were looked at, and that they were looked at again by the same person, by another person or by both, as the results show. Say whether a tool is used, and when one is, whether it was compared with a known standard and when that is due again. When the records do not say, write that it is not on record. Name the requirement that rests on the check, or say that none stands behind it when the list is empty. When its weight is 1, say that a single repeat is enough next time, because little is lost if the check is a bit off. Say whether a duty sets how the check must be made. When duties says none on record, say that the business sets its own bar. Say nothing about a duty that does not apply. End by asking a named person to say whether the check can be relied on. Give no verdict yourself.",
  },
  whyAnswersDiffer: {
    id: "whyAnswersDiffer",
    text: "A quality check gave another answer when it was made again on the same things. Ask for it to be put right. Say how many of the repeats differed, using the counts you are given, and why, as far as the note on the results shows. Say plainly when the note does not show why. Say what should change about how the check is made, and that the owner of the measure sees to it before anyone relies on the figure again. When there is no owner, say that somebody has to be named.",
  },
} as const;

const SAME = "same-answer-twice", ROOM = "room-before-the-limit", RELIED = "whether-a-check-can-be-relied-on", DIFFERS = "a-check-that-gives-different-answers";
/** The fewest things looked at again that show anything about a check, and the results a firm figure rests on. */
const FEWEST = 3, FIRM = 30;
const LOOK = /^(.+), (first look|same person again|another person)$/;
type Component = { readonly name: string; readonly value: number };
/** One check that was tried out: its measure, the reading that holds the results, each first look, and the repeats beside it. */
type Study = { readonly check: Rec; readonly reading: Rec; readonly first: readonly number[]; readonly things: number; readonly same: Repeats; readonly another: Repeats };
type Repeats = { readonly of: number; readonly agreed: number };

const twoDecimals = (n: number): number => Math.round(n * 100) / 100;
const studyOf = (check: Rec, reading: Rec): Study => {
  const looks = (Array.isArray(reading.value["components"]) ? reading.value["components"] as readonly Component[] : []).flatMap((c) => { const at = LOOK.exec(c.name); return at ? [{ thing: at[1], who: at[2], value: c.value }] : []; });
  const first = new Map(looks.filter((l) => l.who === "first look").map((l) => [l.thing, l.value]));
  const again = looks.filter((l) => l.who !== "first look" && first.has(l.thing));
  const by = (who: string): Repeats => { const its = again.filter((l) => l.who === who); return { of: its.length, agreed: its.filter((l) => l.value === first.get(l.thing)).length }; };
  return { check, reading, first: [...first.values()], things: new Set(again.map((l) => l.thing)).size, same: by("same person again"), another: by("another person") };
};
/** The last study of each check that is still in use, when enough things were looked at again. */
const studies = (f: Facts): readonly Study[] => all(f, Metric).filter((m) => m.value["status"] !== "retired").flatMap((check) => {
  const its = all(f, MetricReading).filter((r) => r.value["metric"] === check.id).map((r) => studyOf(check, r)).filter((s) => s.things >= FEWEST);
  return its.toSorted((a, b) => (String(a.reading.value["as_of"]) < String(b.reading.value["as_of"]) ? 1 : -1)).slice(0, 1);
});
const repeats = (s: Study): Repeats => ({ of: s.same.of + s.another.of, agreed: s.same.agreed + s.another.agreed });
const differed = (s: Study): boolean => repeats(s).agreed < repeats(s).of;
/** How far the usual result is from the target, in threes of the usual spread, or null when that cannot be said: no target, one to hold and not to pass, or results that are all the same. */
const room = (s: Study): number | null => {
  const target = s.check.value["target"] as { readonly value: number; readonly direction: string } | undefined;
  const n = s.first.length, mean = s.first.reduce((a, b) => a + b, 0) / n, spread = Math.sqrt(s.first.reduce((a, b) => a + (b - mean) ** 2, 0) / (n - 1));
  if (!target || target.direction === "hold" || !(spread > 0)) return null;
  return twoDecimals((target.direction === "down" ? target.value - mean : mean - target.value) / (3 * spread));
};
const hasMeasure = (f: Facts, id: string): boolean => all(f, Metric).some((r) => r.id === id);
/** What a worker is told about how a check came out when it was made again. */
const cameOut = (s: Study) => ({ things_looked_at_again: s.things, repeats: repeats(s).of, repeats_that_differed: repeats(s).of - repeats(s).agreed, by_the_same_person: s.same.of, by_another_person: s.another.of });

const inUse: Guard = { says: `${placeOf(Metric)} holds a measure that is still used`, reads: [placeOf(Metric)], holds: (f) => all(f, Metric).some((m) => m.value["status"] !== "retired") };
const triedOut: Guard = {
  says: `${placeOf(MetricReading)} holds the results of a check that was made again on at least ${FEWEST} things, by the same person or by another`,
  reads: [placeOf(MetricReading)], holds: (f) => studies(f).length > 0,
};

export const proveTheCheck = activity({
  title: "Prove capability to assess compliance with requirements",
  entry: both(inUse, triedOut),
  exit: leftBehind("one figure says how often a check agrees with itself, and a verdict on it is asked for", [
    { record: Metric, which: (r) => r.id === SAME, fields: ["id", "name", "information_need", "kind", "attribute", "unit", "measurement_function", "target", "status"], unless: "nobody has said how often a check must agree with itself" },
    { record: Metric, which: (r) => r.id === ROOM, fields: ["id", "name", "information_need", "kind", "attribute", "unit", "measurement_function", "target", "status"], unless: "no check has a target and results that differ" },
    { record: MetricReading, which: (r) => named(r, `${SAME}-`), fields: ["id", "metric", "entity", "as_of", "value", "count", "components", "source"] },
    {
      record: MetricReading, which: (r) => named(r, `${ROOM}-`), fields: ["id", "metric", "entity", "as_of", "value", "count", "source"], unless: "no check has a target and results that differ",
      wrong: (r) => (r.value["note"] === undefined && Number(r.value["count"]) < FIRM ? `has no note, and it rests on fewer than ${FIRM} results` : null),
    },
    { record: Request, which: requestsFor(Inspection, RELIED), fields: RAISED },
    { record: Request, which: requestsFor(CorrectiveAction, DIFFERS), fields: RAISED, unless: "every repeat gave the same answer" },
  ], [Requirement, Obligation]),
  tasks: {
    "13.3.1.4.N1": leaving(task.code.compute({
      title: "Define how often a check must agree with itself", act: create(Metric, "id", { ids: [SAME] }), reads: [Metric, MetricReading],
      compute: (f) => (hasMeasure(f, SAME) ? [] : [{ id: SAME, value: {
        id: SAME, name: "Same answer twice", information_need: "If we check the same thing again, do we get the same answer?", kind: "derived", attribute: "repeat checks that agree with the first", unit: "percent",
        measurement_function: "repeat checks that gave the same answer as the first, over all repeat checks", status: "proposed",
      } }]),
    }), ["target"]),
    "13.3.1.4.N2": task.person({
      title: "Say when a check can be trusted", act: create(Metric, "id", { ids: [SAME] }), reads: [Metric, MetricReading],
      asks: { id: "trust", text: "Out of ten things checked twice, how many must come out the same before you trust the check? Give it as a percentage, where nine in ten is 90 and higher is better." },
      fill: ["target"], confirm: {}, only: (r) => r.id === SAME,
    }),
    "13.3.1.4.N3": task.code.compute({
      title: "Define how much room there is before the limit", act: create(Metric, "id", { ids: [ROOM] }), reads: [Metric, MetricReading],
      compute: (f) => (hasMeasure(f, ROOM) || !studies(f).some((s) => room(s) !== null) ? [] : [{ id: ROOM, value: {
        id: ROOM, name: "Room before the limit", information_need: "Do our usual results stay clear of the limit, or only just make it?", kind: "derived", attribute: "distance from the average result to the limit, against the usual spread", unit: "ratio",
        measurement_function: "the distance from the average to the nearer limit, over three standard deviations of the results", target: { value: 1, direction: "up" }, status: "proposed",
      } }]),
    }),
    "13.3.1.4.N4": task.code.compute({
      title: "Work out how often each check agreed with itself", act: create(MetricReading, "id", { ids: [`${SAME}-`] }), reads: [Metric, MetricReading],
      compute: (f) => (hasMeasure(f, SAME) ? studies(f).map((s) => {
        const id = `${SAME}-${s.check.id}-${f.today}`, { of, agreed } = repeats(s);
        return { id, value: {
          id, metric: SAME, entity: s.check.id, as_of: f.today, value: twoDecimals(agreed / of * 100), count: s.things, source: "the repeated checks",
          components: [{ name: "Agreed when the same person checked again", value: s.same.agreed }, { name: "Agreed when another person checked", value: s.another.agreed }],
        } };
      }) : []),
    }),
    "13.3.1.4.N5": task.code.compute({
      title: "Work out how much room each check's results leave", act: create(MetricReading, "id", { ids: [`${ROOM}-`] }), reads: [Metric, MetricReading],
      compute: (f) => studies(f).flatMap((s) => {
        const id = `${ROOM}-${s.check.id}-${f.today}`, value = room(s), count = s.first.length;
        return value === null ? [] : [{ id, value: {
          id, metric: ROOM, entity: s.check.id, as_of: f.today, value, count, source: "the readings of the measure",
          ...(count < FIRM ? { note: `A first sign only: it rests on ${count} results, and thirty are needed for a firm one.` } : {}),
        } }];
      }),
    }),
    "13.3.1.4.N6": request({
      title: "Ask for a verdict on each check", from: "13.3.1.4", wants: Inspection, subject: RELIED, reads: [Metric, MetricReading], mayRead: [Requirement, Obligation], prompt: prompts.canItBeReliedOn,
      due: (f) => studies(f).map((s) => ({
        of: s.check.id, inputs: { check: show([s.check], "name", "collection_method"), came_out: cameOut(s), results: s.reading.value["components"], requirements: show(standing(f), "statement", "weight"), ...duties(f) },
        basis: [...basisOf(Metric, [s.check]), ...basisOf(MetricReading, [s.reading]), ...basisOf(Requirement, standing(f)), ...basisOf(Obligation, applying(f))],
      })),
    }),
    "13.3.1.4.N7": request({
      title: "Ask for a check that gives different answers to be put right", from: "13.3.1.4", wants: CorrectiveAction, subject: DIFFERS, reads: [Metric, MetricReading], prompt: prompts.whyAnswersDiffer,
      due: (f) => studies(f).filter(differed).map((s) => ({
        of: s.check.id, inputs: { check: show([s.check], "name", "collection_method", "owner"), came_out: cameOut(s), results: s.reading.value["components"], note: s.reading.value["note"] ?? "none" },
        basis: [...basisOf(Metric, [s.check]), ...basisOf(MetricReading, [s.reading])],
      })),
    }),
  },
});
