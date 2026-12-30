// capabilities 13.8.6 "Analyze data". It does what ./writes.ts says of it: the figure a study found stands as a reading, how
// it was found stands as an analysis result, and Strategy is asked to set it against the line fixed beforehand.

import { e13_8_6 } from "./element.ts";
import { create, placeOf } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, both, changed, process, task, type Facts, type Guard, type Rec } from "../../../../engine/program/program.ts";
import { AnalysisResult } from "../../../../records/types/analysis-result.record.ts";
import { Bet } from "../../../../records/types/bet.record.ts";
import { DataSet } from "../../../../records/types/data-set.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { PreRegistration } from "../../../../records/types/pre-registration.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor } from "../../activity-parts.ts";
import { claims, list, show } from "../study.ts";

/** The prompts this program sends, beside the tasks that send them (B15 rule 8). */
export const prompts = {
  whatItCannotTell: {
    id: "whatItCannotTell",
    text: "A figure is about to be read for this measure. Write the note that stands beside it: what the figure cannot tell, and who the plan leaves out of it. Then say what was expected, when a forecast written beforehand is given. When only an earlier figure is given, call it the figure before this one, with its day, and never what was expected. When neither is given, say that nobody had written down what they expected. The new figure itself is not known to you, so do not guess it.",
  },
  againstTheLine: {
    id: "againstTheLine",
    text: "Set each figure that was found beside the line the plan fixed for it beforehand, and say whether it passes. Where the number of cases is not the one the plan asked for, say which figure that touches. When the records do not say why it differs, say that the reason is not on record, and give none yourself. Do not reword the plan.",
  },
  whatItMeans: {
    id: "whatItMeans",
    text: "Say in plain words whether the figure that was found tells for or against each claim, by what the claim says would show it wrong and by the line of the plan. Say what the figure does not show. Do not give a verdict on the claim, because a person does that.",
  },
} as const;

const RESULT = "result-of-plan", ANALYSIS = "analysis-of", DAY = "\\d{4}-\\d\\d-\\d\\d";
const at = (r: Rec, field: string, key: string): unknown => (r.value[field] as Readonly<Record<string, unknown>> | undefined)?.[key];
/** The plans a person has fixed that say how the answers become a figure. */
const fixedPlans = (f: Facts): readonly Rec[] => all(f, PreRegistration).filter((r) => r.value["status"] === "registered" && typeof at(r, "method", "analysis") === "string");
/** The claims a plan tests: the ones it names, or every one that stands when it names none. */
const tested = (f: Facts, plan: Rec): readonly Rec[] => { const named = list(plan, "tests"); return claims(f).standing.filter((r) => !named.length || named.includes(r.id)); };
/** The measures a plan is worked out with: the ones in use that read from a source the plan names. */
const measuresOf = (f: Facts, plan: Rec): readonly Rec[] => {
  const from = new Set<unknown>(list(plan, "measures").map((m) => (m as { readonly source?: unknown }).source).filter((s) => s !== undefined));
  return all(f, Metric).filter((r) => r.value["status"] !== "retired" && list(r, "sources").some((s) => from.has(s)));
};
/** Each measure to read, with the first fixed plan it is read for. */
const toRead = (f: Facts): readonly { readonly metric: Rec; readonly plan: Rec }[] => {
  const out = new Map<string, { readonly metric: Rec; readonly plan: Rec }>();
  for (const plan of fixedPlans(f)) for (const metric of measuresOf(f, plan)) if (!out.has(metric.id)) out.set(metric.id, { metric, plan });
  return [...out.values()];
};
/** The newest reading a study took of a measure: its id is the measure and the day, so the highest is the newest. */
const found = (f: Facts, metric: Rec): Rec | undefined => all(f, MetricReading).filter((r) => new RegExp(`^${metric.id}-${DAY}$`).test(r.id)).toSorted((a, b) => (a.id < b.id ? -1 : 1)).at(-1);
/** What stood on a measure before the analysis: the newest forecast, else the newest figure from an earlier day. */
const before = (f: Facts, metric: Rec): readonly Rec[] => {
  const rs = all(f, MetricReading).filter((r) => r.value["metric"] === metric.id && String(r.value["as_of"]) <= f.today).toSorted((a, b) => (String(a.value["as_of"]) < String(b.value["as_of"]) ? -1 : 1));
  const forecast = rs.findLast((r) => r.value["scenario"] === "forecast"), actual = rs.findLast((r) => r.value["scenario"] !== "forecast" && String(r.value["as_of"]) < f.today);
  return forecast ? [forecast] : actual ? [actual] : [];
};
const prepared = (f: Facts): readonly Rec[] => all(f, DataSet).filter((r) => r.value["status"] !== "retired" && list(r, "made_from").length > 0);

const planFixed: Guard = { says: `${placeOf(PreRegistration)} holds a plan a person has fixed, which says how the answers become a figure`, reads: [placeOf(PreRegistration)], holds: (f) => fixedPlans(f).length > 0 };
const claimStands: Guard = { says: `${placeOf(Bet)} holds a claim that stands and that a fixed plan tests`, reads: [placeOf(Bet), placeOf(PreRegistration)], holds: (f) => fixedPlans(f).some((p) => tested(f, p).length > 0) };
const measureInUse: Guard = { says: `${placeOf(Metric)} holds a measure in use that reads from a source the plan names`, reads: [placeOf(Metric), placeOf(PreRegistration)], holds: (f) => toRead(f).length > 0 };
const dataPrepared: Guard = { says: `${placeOf(DataSet)} holds a data set in use that was prepared from a gathered one`, reads: [placeOf(DataSet)], holds: (f) => prepared(f).length > 0 };

/** One request for each fixed plan whose figures were found, with the figures beside the plan. */
const results = (f: Facts) => fixedPlans(f).flatMap((plan) => {
  const figures = measuresOf(f, plan).flatMap((m) => found(f, m) ?? []);
  return figures.length ? [{ plan, figures: show(figures, "metric", "value", "unit", "count", "note"), measures: show(measuresOf(f, plan), "name", "unit", "measurement_function") }] : [];
});

export const program = process(e13_8_6, {
  title: "Analyze data",
  activities: {
    "13.8.6.N1": activity({
      title: "Analyze data",
      entry: both(planFixed, claimStands, measureInUse, dataPrepared),
      exit: leftBehind("the figure stands with how it was found, and Strategy is asked what it means", [
        { record: MetricReading, which: (r, f) => toRead(f).some((x) => found(f, x.metric)?.id === r.id), fields: ["id", "metric", "as_of", "value", "count", "scenario", "source", "note"] },
        { record: AnalysisResult, which: (r) => r.id.startsWith(`${ANALYSIS}-`), fields: ["id", "question", "done_on", "data", "plan", "method", "why_method", "assumptions", "figures", "unusual"] },
        { record: Request, which: requestsFor(PreRegistration, RESULT), fields: RAISED },
        { record: Request, which: requestsFor(Bet, RESULT), fields: RAISED },
      ]),
      tasks: {
        "13.8.6.N1.N1": leaving(task.worker.generate({
          title: "Write what the figure cannot tell", act: create(MetricReading), reads: [Metric, PreRegistration], mayRead: [MetricReading], prompt: prompts.whatItCannotTell, fills: ["note"],
          each: (f) => toRead(f).map(({ metric, plan }) => {
            const id = `${metric.id}-${f.today}`;
            return {
              about: id, fixed: { id, metric: metric.id, as_of: f.today, scenario: "actual", source: list(metric, "sources").join(", ") },
              inputs: { measure: show([metric], "name", "information_need", "measurement_function", "limitations"), left_out: list(plan, "exclusions"), before: show(before(f, metric), "as_of", "value", "unit", "scenario") },
            };
          }),
        }), ["value", "count"]),
        "13.8.6.N1.N2": task.person({
          title: "Give the figure", act: create(MetricReading), reads: [Metric, PreRegistration],
          asks: { id: "figure", text: "What figure does the measure's own rule give, run over the prepared data? How many cases does it rest on, after those the plan leaves out?" },
          fill: ["value", "count"], confirm: {}, only: (r, f) => toRead(f).some((x) => r.id === `${x.metric.id}-${String(r.value["as_of"])}` && r.value["scenario"] === "actual"),
          shows: (r, f) => { const m = toRead(f).find((x) => x.metric.id === r.value["metric"])?.metric; return m ? `${String(m.value["name"])}, in ${String(m.value["unit"])}: ${String(m.value["measurement_function"] ?? m.value["attribute"])}` : r.id; },
        }),
        "13.8.6.N1.N3": leaving(task.code.compute({
          title: "Prepare the result of the analysis", act: create(AnalysisResult, "id", { ids: [ANALYSIS] }), reads: [Metric, PreRegistration], mayRead: [MetricReading],
          compute: (f) => toRead(f).flatMap(({ metric, plan }) => {
            if (!found(f, metric)) return [];
            const id = `${ANALYSIS}-${metric.id}-${f.today}`;
            return [{ id, value: { id, question: metric.value["information_need"], done_on: f.today, plan: plan.id, method: at(plan, "method", "analysis") } }];
          }),
        }), ["data", "why_method", "assumptions", "figures", "unusual"]),
        "13.8.6.N1.N4": task.person({
          title: "Say how the figure was found", act: create(AnalysisResult, "id", { ids: [ANALYSIS] }), reads: [Metric, PreRegistration], mayRead: [DataSet, MetricReading],
          asks: { id: "analysis", text: "Which prepared sets did you run it on? Why does this way of working it out suit the data, what does it take for granted, how did you check that, and did it hold? Which figures describe the data and give the answer, each with the range it may lie in, how sure that range is and the chance of an error? Name the reading where one holds the value. Which values stood out, what was done with each, and how does the answer change without them? None is an answer." },
          fill: ["data", "why_method", "assumptions", "figures", "unusual"], confirm: {}, only: (r) => r.id.startsWith(`${ANALYSIS}-`),
          shows: (r, f) => {
            const metric = toRead(f).find((x) => r.id.startsWith(`${ANALYSIS}-${x.metric.id}-`))?.metric, reading = metric && found(f, metric);
            return `Prepared sets on record: ${prepared(f).map((d) => d.id).join(", ")}.${reading ? ` The reading ${reading.id} holds the figure.` : ""}`;
          },
        }),
        "13.8.6.N1.N5": request({
          title: "Ask for the result beside the line", from: "13.8.6", wants: PreRegistration, subject: RESULT, reads: [PreRegistration, Metric], mayRead: [MetricReading], prompt: prompts.againstTheLine,
          due: (f) => results(f).map(({ plan, figures, measures }) => ({ of: plan.id, basis: basisOf(PreRegistration, [plan]), inputs: { plan: show([plan], "thesis", "method", "measures"), measures, figures } })),
        }),
        "13.8.6.N1.N6": request({
          title: "Ask what the figure means for the claim", from: "13.8.6", wants: Bet, subject: RESULT, reads: [Bet, PreRegistration, Metric], mayRead: [MetricReading], prompt: prompts.whatItMeans,
          due: (f) => results(f).map(({ plan, figures, measures }) => ({
            of: plan.id, basis: [...basisOf(Bet, tested(f, plan)), ...basisOf(PreRegistration, [plan])], inputs: { claims: show(tested(f, plan), "statement", "falsified_by"), lines: list(plan, "measures"), measures, figures },
          })),
        }),
      },
    }),
  },
  triggers: [{ kind: "request" }, changed(PreRegistration, ["measures", "method"]), changed(Metric, ["measurement_function"])],
});
