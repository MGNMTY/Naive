// 3.2.6.1 "Develop customer communication calendar": the lines of each campaign, one for each message or act. The calendar
// is every campaign's lines read in date order, so it is stored nowhere.
//
//   dated      the entry guard: a campaign with a first day and a channel
//   drawLines  the worker task that writes the lines, one campaign at a time
//   fitted     the exit check: every such campaign has lines inside its days and on its channels
//
// A trade program is left alone, whatever its id: 3.4.2.10 asks whoever plans it what must be ready. A line that is done
// or called off, and a deadline somebody put on the campaign, stays word for word. Every run looks at the other lines
// again, because the campaign does not say which days or which plan they were drawn for.
import { modify, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { MarketingPlan } from "../../../../../records/types/marketing-plan.record.ts";
import { all, stillNeeds } from "../../../what-a-run-reads.ts";

type Line = NonNullable<Campaign["schedule"]>[number];

/** The campaigns whose lines are drawn up here: no trade program, none that is over, was called off or ended before today. */
const planned = (f: Facts): readonly Campaign[] => all(f, Campaign).filter((c) =>
  c.kind !== "trade-program" && c.status !== "cancelled" && c.status !== "completed" && !(c.ends !== undefined && c.ends < f.today));
const isDated = (c: Campaign): boolean => c.starts !== undefined && (c.channels ?? []).length > 0;
const undated = (f: Facts): readonly Campaign[] => planned(f).filter((c) => !isDated(c));

/** A line nobody draws up again: it is done, it was called off, or it is a deadline and no message or act. */
const stays = (l: Line): boolean => l.done_on !== undefined || l.cancelled_on !== undefined || l.kind === "deadline";
const linesOf = (v: Readonly<Record<string, unknown>>): readonly Line[] => (v as Partial<Campaign>).schedule ?? [];

/** What is wrong with the lines of one campaign, or null. */
const misfit = (c: Campaign, lines: readonly Line[]): string | null => {
  const due = lines.filter((l) => !stays(l)), channels = c.channels ?? [], last = c.ends;
  if (!lines.length) return "it has no line";
  for (const l of due) {
    if (!l.what) return `${l.id} does not say what it is`;
    if (l.channel === undefined || !channels.includes(l.channel)) return `${l.id} goes out on ${l.channel ?? "no channel"}, and the campaign uses ${channels.join(", ")}`;
    if (l.on < (c.starts ?? "") || (last !== undefined && (l.until ?? l.on) > last)) return `${l.id} is on ${l.on}${l.until ? ` until ${l.until}` : ""}, and the campaign runs from ${c.starts} to ${last ?? "a day not set yet"}`;
  }
  const idle = channels.filter((x) => !lines.some((l) => l.channel === x));
  return idle.length ? `nothing goes out on ${idle.join(", ")}` : null;
};
const unfit = (f: Facts): readonly Campaign[] => planned(f).filter((c) => isDated(c) && misfit(c, c.schedule ?? []) !== null);

const undatedNames = (f: Facts): readonly string[] => undated(f).map((c) => `${c.id} (a campaign) has no ${[...(c.starts === undefined ? ["first day"] : []), ...((c.channels ?? []).length ? [] : ["channel"])].join(" and no ")}, so ${c.owner ?? "whoever plans it"} has to give it`);

export const dated: Guard = {
  says: "a campaign that is no trade program and is not over has a first day and a channel",
  reads: [placeOf(Campaign)],
  lacks: (f) => stillNeeds("a campaign that is no trade program and is not over has a first day and a channel", undatedNames(f)),
  holds: (f) => planned(f).some(isDated),
};

export const fitted: Check = {
  says: "each campaign has a line for every channel it uses, on a day it runs",
  reads: [placeOf(Campaign)],
  check: (f) => {
    const wrong = unfit(f), asked = undatedNames(f).join("; ");
    if (wrong.length) return { ok: false, why: wrong.map((c) => `${c.id}: ${misfit(c, c.schedule ?? [])}`).join("; ") };
    return { ok: true, why: "every campaign with its days and channels has its lines", ...(asked ? { lowers: asked } : {}) };
  },
};

/** The fields of a line a worker may give. That it is ready, done or called off is for the people who do it to say. */
const lineOf = (l: Line, c: Campaign): Line => {
  const owner = l.owner ?? c.owner, was = c.schedule?.find((x) => x.id === l.id);
  return {
    id: l.id, kind: "activity", on: l.on, ...(l.until ? { until: l.until } : {}), ...(l.channel ? { channel: l.channel } : {}), ...(l.what ? { what: l.what } : {}),
    ...(l.place ? { place: l.place } : {}), ...(l.occasion ? { occasion: l.occasion } : {}), ...(l.wave ? { wave: l.wave } : {}), ...(owner ? { owner } : {}),
    ...(was?.message ? { message: was.message } : {}), ...(was?.materials ? { materials: was.materials } : {}), ...(was?.ready_on && was.on === l.on ? { ready_on: was.ready_on } : {}),
  };
};
const campaignOf = (f: Facts, id: string): Campaign | undefined => planned(f).find((c) => c.id === id);
/** The lines of a draft beside the ones that stay, in date order. */
const whole = (d: Rec, c: Campaign): readonly Line[] => {
  const kept = (c.schedule ?? []).filter(stays);
  return [...kept, ...linesOf(d.value).filter((l) => !kept.some((k) => k.id === l.id)).map((l) => lineOf(l, c))].toSorted((a, b) => a.on < b.on ? -1 : a.on > b.on ? 1 : 0);
};

export const prompts = {
  drawLines: {
    id: "drawLines",
    text: "Draw up what goes out in this campaign, day by day. Write in schedule one line for each message or act: a short id of its own, the day it goes out (on), the channel that carries it, what it is in one short phrase, and owner only when somebody other than the campaign's owner prepares it. Use only days from the campaign's first day to its last, both included, and only the channels it names, each at least once. Put a message on the day on which it does the most for the campaign: say so in occasion when a season or a holiday is the reason. When a plan's period is given, keep the lines inside it where the campaign's days allow. now holds the lines the campaign has. Keep every one that still fits word for word and under its own id, and change only what no longer fits. Leave out the lines under stays: they are done, were called off or are deadlines. Write no line for something nobody asked for, such as a new offer.",
  },
} as const;

export const drawLines = task.worker.generate({
  title: "Put each message and act of a campaign on a day and a channel",
  act: modify(Campaign, ["schedule"]),
  reads: [Campaign],
  mayRead: [MarketingPlan],
  fills: ["id", "schedule"],
  prompt: prompts.drawLines,
  // A second try of the same run asks only about the campaigns the check refused.
  each: (f) => ((f.tried?.get("3.2.6.1") ?? 1) > 1 ? unfit(f) : planned(f).filter(isDated)).map((c) => {
    const { schedule = [], ...campaign } = c, plan = all(f, MarketingPlan).find((p) => p.status === "approved" && (p.campaigns ?? []).includes(c.id));
    return { about: c.id, inputs: { campaign, now: schedule.filter((l) => !stays(l)), stays: schedule.filter(stays), ...(plan ? { plan: { id: plan.id, period: plan.period } } : {}) } };
  }),
  refuse: (d, f) => { const c = campaignOf(f, d.id); return c ? misfit(c, whole(d, c)) : `${d.id} is no campaign that needs lines`; },
  finish: (d, f) => { const c = campaignOf(f, d.id); return c ? { ...d, value: { ...d.value, schedule: whole(d, c) } } : d; },
});
