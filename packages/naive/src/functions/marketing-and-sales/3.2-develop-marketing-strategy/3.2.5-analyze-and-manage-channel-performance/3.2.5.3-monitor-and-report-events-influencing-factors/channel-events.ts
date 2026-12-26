// 3.2.5.3 "Monitor and report events influencing factors": the dated list each channel keeps of the events that may have
// moved its results, with which way each pushed and how much it is judged to have mattered.
//
// Code finds the events, their days, whether each was ours, the metric and whether that metric moved around them. An
// exchange that names the channel is an event in its own words. A campaign that ran on it is one in a line a worker writes.
// The worker judges the push of an event the metric moved around, and nothing else. An entry made here has the id of its
// campaign or exchange both as its own id and as its evidence. Any other entry was put there by hand and is not touched,
// and no entry is ever dropped, not even when the record behind it is gone.
import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Interaction } from "../../../../../records/types/interaction.record.ts";
import { MetricReading } from "../../../../../records/types/metric-reading.record.ts";
import { all } from "../../../what-a-run-reads.ts";
import { says } from "../../../what-a-text-says.ts";
import { realReadings } from "../real-readings.ts";

type Entry = NonNullable<Channel["influences"]>[number];
/** What code knows of one event. `what` is there when the record says it in its own words. */
type Event = Pick<Entry, "id" | "happened_on" | "until" | "origin"> & { readonly what?: string; readonly campaign?: string; readonly calledOff?: true };
/** How the metric moved around an event: up, down, not at all, or not known yet. */
type Move = "up" | "down" | "none" | "unknown";

/** What a line on a campaign that was called off after it was listed has to say, so that code can see that it does. */
const CALLED_OFF = "called off";

const live = (f: Facts): readonly Channel[] => all(f, Channel).filter((c) => c.status !== "retired");
const isOurs = (e: Entry): boolean => e.evidence === e.id;

const eventsOf = (f: Facts, c: Channel): readonly Event[] => {
  const listed = new Set((c.influences ?? []).filter(isOurs).map((e) => e.id));
  const campaigns = all(f, Campaign).filter((x) => (x.channels ?? []).includes(c.id) && x.starts !== undefined && x.starts <= f.today && (x.status === "cancelled" ? listed.has(x.id) : (x.status ?? "proposed") !== "proposed"))
    .map((x): Event => ({ id: x.id, happened_on: x.starts!, ...(x.ends ? { until: x.ends } : {}), origin: "ours", campaign: x.name, ...(x.status === "cancelled" ? { calledOff: true } : {}) }));
  const exchanges = all(f, Interaction).filter((x) => x.channel === c.id && x.happened_at.slice(0, 10) <= f.today)
    .map((x): Event => ({ id: x.id, happened_on: x.happened_at.slice(0, 10), origin: x.direction === "outbound" ? "ours" : "outside", what: x.outcome ?? x.about }));
  const byHand = new Set((c.influences ?? []).filter((e) => !isOurs(e)).map((e) => e.id));
  return [...campaigns, ...exchanges].filter((e) => !byHand.has(e.id)).toSorted((a, b) => a.happened_on < b.happened_on ? -1 : a.happened_on > b.happened_on ? 1 : 0);
};

/** The metric an event is set beside: the one its entry names already, or the first an aim of the channel names now. */
const metricFor = (c: Channel, e: Event): string | undefined => { const was = entryOf(c, e.id); return was ? was.metric : (c.objectives ?? []).find((o) => o.metric !== undefined)?.metric; };
const entryOf = (c: Channel, id: string): Entry | undefined => (c.influences ?? []).find((x) => isOurs(x) && x.id === id);
/** The readings on either side of an event: the last before it began, and the first from then on. */
const moveAround = (f: Facts, c: Channel, e: Event): Move => {
  const readings = realReadings(f, metricFor(c, e)), before = readings.findLast((r) => r.as_of < e.happened_on), after = readings.find((r) => r.as_of >= e.happened_on);
  return e.calledOff || !before || !after ? "unknown" : after.value > before.value ? "up" : after.value < before.value ? "down" : "none";
};

/** What an entry gets wrong about its event as the records are now, or null. */
const misfit = (f: Facts, c: Channel, e: Event, x: Entry): string | null => {
  const move = moveAround(f, c, e);
  if (x.happened_on !== e.happened_on || x.until !== e.until || x.origin !== e.origin) return `${e.id} does not have the days or the origin of its record`;
  if (e.what !== undefined && x.what !== e.what) return `${e.id} does not say what its exchange says`;
  if (e.campaign !== undefined && !says(x.what, e.campaign)) return `the line on ${e.id} does not name the campaign "${e.campaign}"`;
  if (e.calledOff && !says(x.what, CALLED_OFF)) return `the line on ${e.id} does not say that the campaign was ${CALLED_OFF}`;
  if (move === "unknown") return x.weight === "not-judged" ? null : `${e.id} is judged, and there is no reading on both sides of it to judge it by`;
  if (move === "none") return x.weight === "none" && x.direction === "unclear" ? null : `${e.id} is said to have moved ${x.metric}, which did not move`;
  if (x.weight === undefined || x.weight === "not-judged" || x.direction === undefined) return `${e.id} is not judged, and ${x.metric} went ${move} around it`;
  return x.weight === "none" || x.direction === move ? null : `${e.id} is said to explain why ${x.metric} moved, and it pushed ${x.direction} while ${x.metric} went ${move}`;
};
/** The events of a channel that have no entry yet, or one that no longer fits. */
const owed = (f: Facts, c: Channel): readonly Event[] => eventsOf(f, c).filter((e) => { const x = entryOf(c, e.id); return !x || misfit(f, c, e, x) !== null; });

/** The readings a worker is shown: those of the metrics the owed events are set beside, and where no aim names one, the latest of each metric there is, as background and with nothing to judge by them. */
const shownReadings = (f: Facts, c: Channel) => {
  const beside = new Set(owed(f, c).flatMap((e) => metricFor(c, e) ?? []));
  return (beside.size ? [...beside].flatMap((m) => realReadings(f, m)) : [...new Set(all(f, MetricReading).map((r) => r.metric))].flatMap((m) => realReadings(f, m).slice(-2))).map(({ metric, as_of, value }) => ({ metric, as_of, value }));
};

const channelOf = (f: Facts, id: string): Channel | undefined => live(f).find((c) => c.id === id);
const drawnOf = (d: Rec): readonly Entry[] => (d.value as Partial<Channel>).influences ?? [];
/** One entry: what code knows of the event, and from the worker only the line on a campaign and the judgment, where there is one to make. */
const entry = (f: Facts, c: Channel, e: Event, said: Entry | undefined): Entry => {
  const move = moveAround(f, c, e), metric = metricFor(c, e), judged = move === "up" || move === "down";
  return {
    id: e.id, happened_on: e.happened_on, ...(e.until ? { until: e.until } : {}), what: e.what ?? said?.what ?? "", origin: e.origin, ...(metric ? { metric } : {}),
    ...(judged ? { ...(said?.direction ? { direction: said.direction } : {}), ...(said?.weight ? { weight: said.weight } : {}) } : { direction: "unclear", weight: move === "none" ? "none" : "not-judged" }), evidence: e.id,
  };
};
/** The list with the owed events brought up to date in place, and the new ones after it in date order. */
const whole = (f: Facts, c: Channel, d: Rec): readonly Entry[] => {
  const due = new Map(owed(f, c).map((e) => [e.id, entry(f, c, e, drawnOf(d).find((x) => x.id === e.id))])), was = c.influences ?? [];
  return [...was.map((x) => isOurs(x) ? due.get(x.id) ?? x : x), ...[...due.values()].filter((x) => !was.some((y) => y.id === x.id))];
};

export const inUse: Guard = { says: "a channel is in use", reads: [placeOf(Channel)], lacks: () => "a channel in use, with results to explain", holds: (f) => live(f).length > 0 };

export const eventsListed: Check = {
  says: "each channel in use lists every event that may have moved its results, judged where there are readings to judge it by",
  reads: [Channel, Interaction, Campaign, MetricReading].map(placeOf),
  check: (f) => {
    const wrong = live(f).flatMap((c) => owed(f, c).map((e) => { const x = entryOf(c, e.id); return `${c.id}: ${x ? misfit(f, c, e, x) : `${e.id} is not on the list`}`; }));
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: "every event is on its channel's list" };
  },
};

export const prompts = {
  judgeEvents: {
    id: "judgeEvents",
    text: `Say of each event in owed what it did to this channel's results. Write influences with one entry for each of them and no other, under the id it has here, with its happened_on, what and origin as shown. Where what is missing, the event is a campaign: write one line that says what took place on this channel, with the campaign's name in it. When the event is marked calledOff, that line says that the campaign was ${CALLED_OFF}. Where moved says up or down, judge the event: weight is main when it is the main cause of that move, part when it explains some of it, and none when it had no effect; direction is the way it pushed, and an event that explains the move pushed the way the metric went. Judge only by what the event was, when it happened, the readings around it and the other events near it. Where moved says none or unknown, leave direction and weight out.`,
  },
} as const;

export const listEvents = task.worker.generate({
  title: "List the events that may have moved a channel's results, and judge each",
  act: modify(Channel, ["influences"]),
  reads: [Channel],
  mayRead: [Interaction, Campaign, MetricReading],
  fills: ["id", "influences"],
  prompt: prompts.judgeEvents,
  each: (f) => live(f).filter((c) => owed(f, c).length > 0).map((c) => ({
    about: c.id,
    inputs: {
      channel: { id: c.id, name: c.name, objectives: c.objectives },
      owed: owed(f, c).map((e) => ({ ...e, metric: metricFor(c, e), moved: moveAround(f, c, e) })),
      campaigns: all(f, Campaign).filter((x) => (x.channels ?? []).includes(c.id)).map(({ id, name, kind, status, starts, ends, channels, offer }) => ({ id, name, kind, status, starts, ends, channels, offer })),
      exchanges: all(f, Interaction).filter((x) => x.channel === c.id).map(({ id, happened_at, kind, about, channel, outcome }) => ({ id, happened_at, kind, about, channel, outcome })),
      listed: c.influences ?? [],
      readings: shownReadings(f, c),
    },
  })),
  refuse: (d, f) => {
    const c = channelOf(f, d.id);
    if (!c) return `${d.id} is no channel in use`;
    const list = whole(f, c, d);
    return owed(f, c).map((e) => { const x = list.find((y) => y.id === e.id && isOurs(y)); return x?.what ? misfit(f, c, e, x) : `${e.id} has no line that says what happened`; }).find((x) => x !== null) ?? null;
  },
  finish: (d, f) => { const c = channelOf(f, d.id); return c ? { ...d, value: { ...d.value, influences: whole(f, c, d) } } : d; },
});
