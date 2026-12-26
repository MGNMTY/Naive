// What 8.1.7's own activities add to what a person agreed they write (./what-it-writes.ts): which records the work calls
// for, what the model is asked, and what a person is asked. ../../as-specified.ts makes the activities from the two.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Artifact } from "../../../../records/types/artifact.record.ts";
import { CorrectiveAction } from "../../../../records/types/corrective-action.record.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Incident } from "../../../../records/types/incident.record.ts";
import { MetricReading } from "../../../../records/types/metric-reading.record.ts";
import { Service } from "../../../../records/types/service.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRequest } from "../../../../records/types/service-request.record.ts";
import type { How, Item, Read } from "../../as-specified.ts";
import { E8_1_7_2, E8_1_7_4 } from "../../handles.ts";
import { specOf } from "../../spec-of.ts";
import type { Writing } from "../../writing.ts";
import { builtFrom, every, inUse, isInside, said, saysOr, servicesOf, stands } from "../which-records.ts";
import { writing } from "./what-it-writes.ts";

const HOUR = 3_600_000;
const NUMBERS = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
/**
 * How long a promised time to answer gives, or null when its words name no time code can read. A promise in days runs to
 * the end of its last day, and one in working hours may run over a night. `weekdays`: Saturdays and Sundays don't count.
 */
export const promised = (words: string): { readonly hours: number; readonly weekdays: boolean } | null => {
  const m = /\b(\d+(?:\.\d+)?|an?|one|two|three|four|five|six|seven|eight|nine|ten)\s+(working |business )?(minute|hour|day|week)s?\b/i.exec(words);
  if (!m) return /\bsame (working |business )?day\b/i.test(words) ? { hours: 24, weekdays: false } : null;
  const word = m[1]!.toLowerCase(), n = /^an?$/.test(word) ? 1 : NUMBERS.includes(word) ? NUMBERS.indexOf(word) : Number(word), unit = m[3]!.toLowerCase(), weekdays = m[2] !== undefined;
  if (unit === "day" || unit === "week") return { hours: ((unit === "day" ? n : n * (weekdays ? 5 : 7)) + 1) * 24, weekdays };
  const hours = unit === "hour" ? n : n / 60;
  return { hours: weekdays ? hours + 16 * Math.ceil(hours / 8) : hours, weekdays };
};
const hoursFrom = (start: number, end: number, weekdays: boolean): number => {
  if (!weekdays) return (end - start) / HOUR;
  let n = 0;
  for (let at = start; at < end; at += HOUR) if (![0, 6].includes(new Date(at).getUTCDay())) n++;
  return n;
};
/** Whether a request was met too late, or is still open past its time. Where code can't read the promise, a finished request is put before a person with both its dates. */
export const late = (r: Rec, service: Rec, today: string): boolean => {
  const asked = said(r, "requested_at")[0], met = said(r, "fulfilled_at")[0], promise = said(service, "request_time")[0];
  if (asked === undefined || promise === undefined) return false;
  const time = promised(promise);
  return time === null ? met !== undefined : hoursFrom(Date.parse(asked), Date.parse(met ?? today), time.weekdays) > time.hours;
};

const DAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
/** The time zone a service states, or UTC where it states none there is. */
const zoneOf = (service: Rec): string => {
  const zone = said(service, "operating_schedule.timezone")[0] ?? "UTC";
  try { return new Intl.DateTimeFormat("en-GB", { timeZone: zone }).resolvedOptions().timeZone; } catch { return "UTC"; }
};
/** Whether a moment is in the hours a service is kept up. A service that states no hours keeps none out. */
const inHours = (service: Rec, at: number): boolean => {
  const days = said(service, "operating_schedule.days[]"), from = said(service, "operating_schedule.from")[0] ?? "00:00", to = said(service, "operating_schedule.to")[0] ?? "24:00";
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: zoneOf(service), weekday: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date(at)).map((p) => [p.type, p.value]));
  const time = `${parts["hour"]}:${parts["minute"]}`, day = String(parts["weekday"]).toLowerCase(), before = DAYS[(DAYS.indexOf(day) + 6) % 7]!;
  if (from < to) return (!days.length || days.includes(day)) && time >= from && time < to;
  // Hours that run past midnight belong to the day they began on.
  return time >= from ? !days.length || days.includes(day) : time < to && (!days.length || days.includes(before));
};
const isOpen = (r: Rec): boolean => said(r, "status").some((s) => s === "open" || s === "in-progress");
/** Whether a failure touched the hours a service is kept up. Hours come round each week, so no more than a week is looked at. */
export const hurt = (incident: Rec, service: Rec, today: string): boolean => {
  const start = Date.parse(said(incident, "started_at")[0] ?? said(incident, "reported_at")[0] ?? today), end = Date.parse(said(incident, "resolved_at")[0] ?? (isOpen(incident) ? today : new Date(start).toISOString()));
  for (let at = start; at <= Math.min(Math.max(start, end), start + 168 * HOUR); at += HOUR / 4) if (inHours(service, at)) return true;
  return false;
};

/** What the founder can choose for a miss. The first one asks for a plan to fix it. */
const CHOICES = ["Fix the cause", "Live with it", "Change what people are told to expect"] as const;
const missId = (s: Rec): string => `miss-of-${s.id}`;

type Missed = { readonly service: Rec; readonly promises: readonly Rec[]; readonly failures: readonly Rec[]; readonly slow: readonly Rec[] };
/** Each service that fell short of what its users were told, with the promise, the failures and the late answers behind it. */
const missed = (read: Read, f: Facts): readonly Missed[] => {
  const services = read(Service).filter(inUse);
  return services.flatMap((service): readonly Missed[] => {
    const promises = read(ServiceLevel).filter((p) => isInside(p) && servicesOf(p, services).includes(service));
    // With no promise, no hours and no time to answer in, nothing was said, so nothing was missed.
    if (!promises.length && !["operating_schedule.days[]", "operating_schedule.from", "request_time"].some((p) => said(service, p).length)) return [];
    const harm = (r: Rec): number => said(r, "impact").length ? 0 : 1;
    const failures = read(Incident).filter((i) => stands(i) && !said(i, "duplicate_of").length && said(i, "services[]").includes(service.id) && hurt(i, service, f.today)).toSorted((a, b) => harm(a) - harm(b));
    const slow = read(ServiceRequest).filter((r) => stands(r) && said(r, "service").includes(service.id) && late(r, service, f.today));
    return failures.length || slow.length ? [{ service, promises, failures, slow }] : [];
  });
};
const restsOn = (m: Missed): Item["from"] => [[Service, [m.service]], [ServiceLevel, m.promises], [Incident, m.failures], [ServiceRequest, m.slow]];

export const misses: readonly [Writing, How] = [specOf(writing, E8_1_7_2), {
  title: "Triage SLA compliance issues",
  parts: {
    [DecisionRecord.id]: {
      named: ["miss-of-"],
      prompt: "A service fell short of what its users were told to expect. Ask what to do about it, and name the service, what was promised and what people got. In the reasons, say who was hurt and how badly, what caused it and whether it happened before. If a promise is worded so that nobody can tell whether it was missed, say so. Do not answer the question.",
      items: (read, f) => missed(read, f).map((m) => ({ about: missId(m.service), from: restsOn(m), settled: { options: CHOICES } })),
      question: `This service did not do what people were told to expect. What do you want to do: ${CHOICES[0].toLowerCase()}, ${CHOICES[1].toLowerCase()}, or ${CHOICES[2].toLowerCase()}? And by when does this have to be settled?`,
      yes: () => ({ status: "decided" }),
    },
    [CorrectiveAction.id]: {
      prompt: "The founder chose to fix the cause of this miss. Ask for a plan that does it: what let the service fall short, what will be done so that it does not happen again, and who does each step by which day. Name a condition as the cause and never a person.",
      items: (read, f) => missed(read, f).filter((m) => every(f, DecisionRecord).some((d) => d.id === missId(m.service) && said(d, "status").includes("decided") && said(d, "answer").some((x) => /^fix\b/i.test(x)))).map((m) => ({ about: missId(m.service), from: restsOn(m) })),
    },
  },
}];

/** The last month that is over, as a report covers a month nothing more can be added to. */
export const monthBefore = (day: string): string => { const [y, m] = day.split("-").map(Number) as [number, number]; return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`; };

/** The figures of what came out, and not of what was planned or expected. */
const results = (read: Read): readonly Rec[] => read(MetricReading).filter((r) => saysOr(r, "scenario", "actual"));
/** The month to report on: the last one that is over in which something was measured or failed, or simply the last one where nothing ever was. */
export const reported = (read: Read, f: Facts): string => {
  const last = monthBefore(f.today), days = [...results(read).flatMap((r) => said(r, "as_of")), ...read(Incident).filter(stands).flatMap((i) => said(i, "reported_at"))];
  return days.map((d) => d.slice(0, 7)).filter((m) => m <= last).toSorted().at(-1) ?? last;
};

export const reports: readonly [Writing, How] = [specOf(writing, E8_1_7_4), {
  title: "Synthesize and distribute IT performance information",
  parts: {
    [Artifact.id]: {
      named: ["it-report-"],
      prompt: "Prepare the report on how the services did in the month its id names, and name that month in the title. Set each result beside the line that was promised, or say that no level was agreed. List a failure whose cause is not known as unknown, and where no failure was recorded, say that this is not the same as none. Do not use a figure from another month.",
      items: (read, f) => {
        const month = reported(read, f), within = (r: Rec, path: string): boolean => said(r, path).some((d) => d.startsWith(month));
        // A service that has ended since still ran in that month, so it stays in the report.
        const services = read(Service).filter((s) => !said(s, "status").includes("proposed"));
        const from: Item["from"] = [[Service, services], [ServiceLevel, read(ServiceLevel).filter(isInside)], [MetricReading, results(read).filter((r) => within(r, "as_of"))], [Incident, read(Incident).filter((i) => stands(i) && within(i, "reported_at"))]];
        return services.length ? [{ about: `it-report-${month}`, from, settled: { function: "it", built_from: builtFrom(from) } }] : [];
      },
      question: "Have you read this report, who should get it, and may it be handed out?",
    },
  },
}];
