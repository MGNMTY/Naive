// 13.5.4.3 "Expand KM infrastructure to meet demand", as ./writes.ts says it: each part of the knowledge system has a measure of
// how full it is, a person decides how to make room once use reaches the warning, and the growth, cost and duties are asked for.

import { create } from "../../../../engine/program/acts.ts";
import { leaving } from "../../../../engine/program/ask-first.ts";
import { activity, task, type Facts, type Rec } from "../../../../engine/program/program.ts";
import { Budget } from "../../../../records/types/budget.record.ts";
import { Connection } from "../../../../records/types/connection.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Forecast } from "../../../../records/types/forecast.record.ts";
import { Metric } from "../../../../records/types/metric.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Obligation } from "../../../../records/types/obligation.record.ts";
import { Request } from "../../../../records/types/request.record.ts";
import { all, basisOf, leftBehind, RAISED, request, requestsFor, stillToSay } from "../../activity-parts.ts";
import { grouped, entries, figure, found, show, text } from "../kept-knowledge.ts";

export const prompts = {
  partName: {
    id: "partName",
    text: "This part of the system that keeps the business's knowledge can fill up. In name, say which part it is and what of it is being used up, such as storage, seats or searches, in at most eight words. Use the part's own title. When what fills up is not on record, say only that its room is used.",
  },
  makeRoom: {
    id: "makeRoom",
    text: "The room of the system that keeps the business's knowledge is nearly used up. Write each way to make room as a candidate, with a short id of lower-case words joined by hyphens, a label that says in a few words what would be done, and in why its case with the figures you are given. Clearing out answers nobody uses comes first, because it costs nothing. When a tool can no longer be reached, moving what it held is one of the ways. When no outside tool is on record, say so and look only at the business's own files. In why, say of one candidate that it is recommended and for what reason. A person chooses. Set proposed_by to {\"kind\": \"agent\"}.",
  },
  growth: {
    id: "growth",
    text: "Ask how far the use of the system that keeps the business's knowledge will grow. State the two figures you are given for each measure, with their days, and ask for the growth month by month and for what has to stay true for it. Work out no forecast of your own.",
  },
  cost: {
    id: "cost",
    text: "Ask what more room for the business's knowledge would cost. Say which part needs it, and what grows with it: equipment, software, people and training, each apart, and say plainly which of them do not. When a tool can no longer be reached, what it held may have to move into the business's own files. Say that clearing out may make it unnecessary, and that the month the cost starts is still to be named. Name no price.",
  },
  duties: {
    id: "duties",
    text: "Ask which duties the system that keeps the business's knowledge must still meet when it holds more. Say what kinds of information each part holds, who or what reaches it, and what it is relied on for, using only what is on record for it. Name no law of your own.",
  },
} as const;

const USED_UP = "-used", OWN = "our-own-files";
/** The measure of how full the business's own files are. */
export const OWN_FILES_USED = `${OWN}${USED_UP}`;
const inUse = (f: Facts): readonly Rec[] => all(f, Connection).filter((r) => r.value["status"] !== "revoked");
/** The parts that can fill up: each outside tool in use, or the business's own files when there is none. */
const parts = (f: Facts): readonly { readonly id: string; readonly tool: Rec | null }[] => (inUse(f).length ? inUse(f).map((tool) => ({ id: tool.id, tool })) : [{ id: OWN, tool: null }]);
const measureOf = (f: Facts, part: string): Rec | undefined => all(f, Metric).find((r) => r.id === `${part}${USED_UP}`);
/** The question every measure of a part answers. */
const ROOM_LEFT = "Will this part run out of room before we have acted?";
/** Whether a measure is one of a part that can fill up: it answers that question, or is named after a tool on record. A tool may have gone since. */
const ofAPart = (r: Rec, f: Facts): boolean => r.id === OWN_FILES_USED || r.value["information_need"] === ROOM_LEFT || all(f, Connection).some((c) => r.id === `${c.id}${USED_UP}`);
/** Whether a figure is of such a measure, by the measure on record, or by its name when no measure is on record. */
const countsAPart = (metric: string, f: Facts): boolean => { const m = all(f, Metric).find((r) => r.id === metric); return m ? ofAPart(m, f) : metric.endsWith(USED_UP); };
/** The tools a person agreed to watch. A no to the measure of a tool says that it holds no knowledge, or cannot fill up. */
const watched = (f: Facts): readonly Rec[] => inUse(f).filter((r) => measureOf(f, r.id) !== undefined);
/** The tools the ask for money rests on: the watched ones, and those that can no longer be reached. */
const touched = (f: Facts): readonly Rec[] => [...watched(f), ...all(f, Connection).filter((r) => r.value["status"] === "revoked")];

/** The counts of room used: percentages that were counted and not forecast, of a measure of a part that can fill up. The last two of each measure, the older one first. */
const counts = (f: Facts): readonly (readonly Rec[])[] => {
  const rs = all(f, MetricReading).filter((r) => countsAPart(text(r, "metric"), f) && (r.value["unit"] ?? "percent") === "percent" && (r.value["scenario"] ?? "actual") === "actual");
  return [...grouped(rs, (r) => text(r, "metric")).values()].map((of) => of.toSorted((a, b) => text(a, "as_of").localeCompare(text(b, "as_of"))).slice(-2));
};
const valueOf = (r: Rec | undefined): number => figure(r, "value") ?? 0;
const warningOf = (m: Rec | undefined): number | undefined => (m?.value["bands"] as { readonly warning?: number } | undefined)?.warning;
/** The share at which a person wants a warning for a measure: its own, or the lowest given for any part when it has none. */
const warning = (f: Facts, metric: string): number => warningOf(all(f, Metric).find((r) => r.id === metric)) ?? Math.min(...parts(f).map((p) => warningOf(measureOf(f, p.id)) ?? Infinity));
const full = (f: Facts) => counts(f).filter((of) => valueOf(of.at(-1)) >= warning(f, text(of.at(-1), "metric")));
const growing = (f: Facts) => counts(f).filter((of) => of.length > 1 && valueOf(of.at(-1)) > valueOf(of[0]));
const reached = (r: Rec): boolean => { const a = r.value["access"] as { readonly reads?: readonly unknown[]; readonly writes?: readonly unknown[] } | undefined; return Boolean(a?.reads?.length || a?.writes?.length || entries(r, "authoritative_for").length); };
const figures = (of: readonly (readonly Rec[])[]) => show(of.flat(), "metric", "value", "unit", "as_of");

const ROOM = "room-for-the-knowledge-system", USE = "use-of-the-knowledge-system", HELD = "information-in-the-knowledge-system";

export const a13_5_4_3 = activity({
  title: "Expand KM infrastructure to meet demand",
  entry: found(MetricReading, "a count of how much room of the knowledge system is used", (f) => counts(f)[0]),
  exit: leftBehind("each part of the knowledge system that can fill up says when it is nearly full and who acts, and room is made when it is", [
    {
      record: Metric, which: ofAPart, fields: ["id", "name", "information_need", "kind", "attribute", "unit", "measurement_function", "target", "bands", "response"],
      wrong: (r) => (r.id !== OWN_FILES_USED && r.value["entity"] === undefined ? "has no entity" : null),
    },
    { record: DecisionRecord, which: (r) => r.id.startsWith(ROOM), fields: ["id", "question", "candidates", "answer", "reasons", "decided_by", "decided_at", "status"], unless: "there is room enough" },
    { record: Request, which: requestsFor(Forecast, USE), fields: RAISED, unless: "use does not grow" },
    { record: Request, which: requestsFor(Budget, ROOM), fields: RAISED, unless: "there is room enough" },
    { record: Request, which: requestsFor(Obligation, HELD), fields: RAISED, unless: "no outside tool holds anything" },
  ], [Connection]),
  tasks: {
    "13.5.4.3.N1": leaving(task.worker.generate({
      title: "Define the measure of how full each part is", act: create(Metric), reads: [MetricReading], mayRead: [Connection], prompt: prompts.partName, fills: ["name"],
      each: (f) => parts(f).map(({ id: part, tool }) => { const id = `${part}${USED_UP}`; return { about: id, inputs: { part: tool ? show([tool], "title", "system", "access") : "the business's own files" }, fixed: {
        id, information_need: ROOM_LEFT, kind: "indicator", ...(tool ? { entity: tool.id } : {}), attribute: "share of its limit in use", unit: "percent",
        measurement_function: "what is in use on the day, over the most the part can carry under what is paid for",
      } }; }),
    }), ["target", "bands", "response"]),
    "13.5.4.3.N2": task.person({
      title: "Say when each part is nearly full and who acts", act: create(Metric), reads: [MetricReading], mayRead: [Connection],
      asks: { id: "nearlyFull", text: "For each part: how full may it be on an ordinary day, at what share do you want a warning, at what share must somebody act, and what is done first and by whom? Say no to a part that holds nothing you keep for people to look up." },
      only: (r, f) => parts(f).some((p) => r.id === `${p.id}${USED_UP}`) && r.value["bands"] === undefined, fill: ["target", "bands", "response"], confirm: {},
    }),
    "13.5.4.3.N3": leaving(task.worker.generate({
      title: "Write down the ways to make room", act: create(DecisionRecord, "id", { ids: [ROOM] }), reads: [MetricReading, Metric], mayRead: [Connection], prompt: prompts.makeRoom, fills: ["candidates"],
      each: (f) => { const id = `${ROOM}-${f.today.slice(0, 7)}`; return full(f).length ? [{ about: id, inputs: { room_used: figures(full(f)), outside_tools: show(touched(f), "title", "status") }, fixed: { id, question: "How do we make room for the growing use of the knowledge system?", status: "open" } }] : []; },
    }), ["answer", "reasons", "decided_by"]),
    "13.5.4.3.N4": task.person({
      title: "Choose how to make room", act: create(DecisionRecord, "id", { ids: [ROOM] }), reads: [MetricReading, Metric], mayRead: [Connection],
      only: stillToSay([ROOM], ["answer", "reasons", "decided_by"]), asks: { id: "whichRoom", text: "Which of these ways to make room do you choose, why this one and why now, and who made this decision?" },
      fill: ["answer", "reasons", "decided_by"], confirm: (_r, f) => ({ status: "decided", decided_at: f.today }),
      refuses: (r) => { const ids = entries(r, "candidates").map((c) => String(c["id"])); return ids.includes(text(r, "answer")) ? null : `the answer has to be one of ${ids.join(", ")}`; },
    }),
    "13.5.4.3.N5": request({
      title: "Ask how far use will grow", from: "13.5.4.3", wants: Forecast, subject: USE, reads: [MetricReading], prompt: prompts.growth,
      due: (f) => (growing(f).length ? [{ inputs: { room_used: figures(growing(f)) }, basis: basisOf(MetricReading, growing(f).flat()) }] : []),
    }),
    "13.5.4.3.N6": request({
      title: "Ask what more room would cost", from: "13.5.4.3", wants: Budget, subject: ROOM, reads: [MetricReading, Metric], mayRead: [Connection], prompt: prompts.cost,
      due: (f) => (full(f).length ? [{ inputs: { room_used: figures(full(f)), outside_tools: show(touched(f), "title", "status") }, basis: [...basisOf(Connection, touched(f)), ...basisOf(MetricReading, full(f).flat())] }] : []),
    }),
    "13.5.4.3.N7": request({
      title: "Ask which duties a bigger system must still meet", from: "13.5.4.3", wants: Obligation, subject: HELD, reads: [Metric], mayRead: [Connection], prompt: prompts.duties,
      due: (f) => { const rs = watched(f).filter(reached); return rs.length ? [{ inputs: { outside_tools: show(rs, "title", "authoritative_for", "access") }, basis: basisOf(Connection, rs) }] : []; },
    }),
  },
});
