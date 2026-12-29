// 3.2.7.2 "Acquire members to customer loyalty program": for each program people can join, one campaign that invites them.
// A worker says whom it goes to, where, in what words, until when and how many members it should bring. Code gives the
// name, the first day, who answers for it and what it may cost, and drops what no record can stand behind. Those stay code's
// until a person starts the campaign, so a sum or an owner somebody types in before that day is replaced.
//
// Until a person starts the campaign it is brought up to date on every run, because it does not say which promise it was
// drawn from. One a person started or called off stays as it is. A new one is drafted beside it when the program has
// another name or opens on a later day than that campaign did.
import { create, modify, own, placeOf, type FieldOf } from "../../../../../engine/program/acts.ts";
import { ofOwn, task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { addDays, daysBetween } from "../../../../../platform/clock.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { LoyaltyProgram } from "../../../../../records/types/loyalty-program.record.ts";
import { Segment } from "../../../../../records/types/segment.record.ts";
import { all, stillNeeds } from "../../../what-a-run-reads.ts";

const isOver = (p: LoyaltyProgram, today: string): boolean => p.status === "cancelled" || p.status === "completed" || (p.ends !== undefined && p.ends < today);
const canBeJoined = (p: LoyaltyProgram): boolean => p.status === "active" && p.starts !== undefined;
const programs = (f: Facts): readonly LoyaltyProgram[] => all(f, LoyaltyProgram).filter((p) => !isOver(p, f.today));
/** The groups that may be asked and the channels that may carry it. */
const groups = (f: Facts): readonly Segment[] => all(f, Segment).filter((s) => s.status === "active" && s.priority !== "out-of-scope");
const places = (f: Facts): readonly Channel[] => all(f, Channel).filter((c) => c.status === "active");

/** One campaign a program is owed: the one that has not started, or a new one. */
type Drive = { readonly program: LoyaltyProgram; readonly id: string; readonly draft: Campaign | undefined; readonly settled: Pick<Campaign, "name" | "kind" | "status" | "owner"> & { readonly starts: string } };
const drivesOf = (f: Facts): readonly Drive[] => programs(f).filter(canBeJoined).flatMap((p): readonly Drive[] => {
  const start = `join-${p.id}-`, mine = all(f, Campaign).filter((c) => c.id.startsWith(start) && /^\d{4}-\d{2}-\d{2}$/.test(c.id.slice(start.length))), draft = mine.find((c) => c.status === "proposed");
  const name = `Join the ${p.name}`, begins = p.starts!, starts = begins > f.today ? begins : f.today;
  // A program that opened before a campaign did is the one that campaign invites to.
  const answered = mine.some((c) => c.name === name && c.starts !== undefined && begins <= c.starts), id = draft?.id ?? `${start}${f.today}`;
  if (!draft && (answered || mine.some((c) => c.id === id))) return [];
  return [{ program: p, id, draft, settled: { name, kind: "promotion", status: "proposed", starts, ...(p.owner ? { owner: p.owner } : {}) } }];
});

/** How many months, or years, a run of days makes, each counted by its own length: all of June is one month. */
const periods = (from: string, to: string, keep: 7 | 4): number => {
  let sum = 0;
  for (let day = from; day <= to;) {
    const first = `${day.slice(0, keep)}${keep === 7 ? "-01" : "-01-01"}`, next = keep === 7 ? `${addDays(first, 31).slice(0, 7)}-01` : `${Number(day.slice(0, 4)) + 1}-01-01`, end = next <= to ? next : addDays(to, 1);
    sum += daysBetween(day, end) / daysBetween(first, next);
    day = end;
  }
  return sum;
};
/** What the channels cost for the days of the drive, or undefined when a cost is unknown or hangs on what is sold or sent. */
const costOf = (used: readonly Channel[], from: string, to: string): Campaign["budget"] => {
  const currency = used[0]?.cost?.currency;
  if (currency === undefined || used.some((c) => c.cost?.currency !== currency || (c.cost_basis !== "per-month" && c.cost_basis !== "per-year"))) return undefined;
  return { value: Math.round(used.reduce((sum, c) => sum + c.cost!.value * periods(from, to, c.cost_basis === "per-month" ? 7 : 4), 0) * 100) / 100, currency };
};

type Told = Pick<Partial<Campaign>, "audience" | "channels" | "offer" | "ends" | "targets">;
/** What a worker said, less what no record can stand behind: a group or a channel there is none of, and a number with no count under it. */
const toldOf = (v: Told, f: Facts): Told => {
  const group = groups(f).length ? v.audience : undefined, used = places(f).length ? v.channels : undefined, counted = groups(f).find((s) => s.id === group)?.size?.buyers;
  return { ...(group === undefined ? {} : { audience: group }), ...(used === undefined ? {} : { channels: used }), offer: v.offer, ends: v.ends, ...(counted ? { targets: v.targets } : {}) };
};
const usedBy = (v: Told, f: Facts): readonly Channel[] => places(f).filter((c) => (v.channels ?? []).includes(c.id));
const whole = (d: Drive, v: Told, f: Facts): Campaign => {
  const told = toldOf(v, f), budget = told.ends === undefined ? undefined : costOf(usedBy(told, f), d.settled.starts, told.ends);
  return { id: d.id, ...d.settled, ...told, ...(budget ? { budget } : {}) } as Campaign;
};

/** What is wrong with what a worker said of one drive, or null. */
const misfit = (d: Drive, v: Told, f: Facts): string | null => {
  const { starts } = d.settled, told = toldOf(v, f), group = groups(f).find((s) => s.id === told.audience), last = d.program.ends;
  if (!told.offer) return "it does not say why to join";
  if (groups(f).length && !group) return `it goes to ${v.audience ?? "nobody"}, which is no group the business serves now`;
  if (places(f).length && !told.channels?.length) return "it says nowhere where people are asked";
  const lost = told.channels?.find((x) => !places(f).some((c) => c.id === x));
  if (lost !== undefined) return `it goes out on ${lost}, which is no channel in use`;
  if (told.ends === undefined || told.ends < starts || (last !== undefined && told.ends > last)) return `it ends on ${told.ends ?? "no day"}, and it starts on ${starts}${last === undefined ? "" : ` and the program ends on ${last}`}`;
  const count = group?.size?.buyers;
  if (count && !told.targets?.length) return "it does not say how many members it should bring in";
  for (const t of told.targets ?? []) {
    if (!(t.target > 0) || t.target > (count ?? 0)) return `it is to bring in ${t.target}, and ${told.audience} holds ${count}`;
    if (t.by === undefined || t.by < starts || t.by > told.ends) return `${t.id} is due by ${t.by ?? "no day"}, and the campaign runs from ${starts} to ${told.ends}`;
  }
  return null;
};
const REDRAWN = ["name", "audience", "channels", "offer", "owner", "starts", "ends", "targets", "budget"] as const satisfies readonly FieldOf<Campaign>[];
/** What is wrong with a drive as it is kept, or null. */
const unfit = (d: Drive, f: Facts): string | null => {
  if (!d.draft) return "it is not drafted yet";
  const due = whole(d, d.draft, f), off = REDRAWN.find((k) => JSON.stringify(due[k]) !== JSON.stringify(d.draft![k]));
  return misfit(d, d.draft, f) ?? (off === undefined ? null : `its ${off} does not follow from the records any more`);
};

const why = (p: LoyaltyProgram): string =>
  [...(p.status === "on-hold" ? ["is on hold"] : p.status !== "active" ? ["is not approved yet"] : []), ...(p.starts === undefined ? ["has no first day"] : [])].join(" and ");
const unready = (f: Facts): readonly string[] => programs(f).filter((p) => !canBeJoined(p)).map((p) => `${p.id} (a loyalty program) ${why(p)}, so whoever designs it has to say when it can start`);

export const open: Guard = {
  says: "a loyalty program is approved and has a first day",
  reads: [placeOf(LoyaltyProgram)],
  lacks: (f) => stillNeeds("a loyalty program is approved and has a first day", unready(f)),
  holds: (f) => programs(f).some(canBeJoined),
};
const names = { ids: ["join-"] } as const;
export const invited: Check = ofOwn("3.2.7", {
  says: "each program that can be joined has a campaign that invites people, and one nobody has started follows from the records as they are",
  reads: [LoyaltyProgram, Campaign, Segment, Channel].map(placeOf),
  check: (f) => {
    const wrong = drivesOf(f).flatMap((d) => { const w = unfit(d, f); return w === null ? [] : [`${d.id}: ${w}`]; }), asked = unready(f).join("; ");
    return wrong.length ? { ok: false, why: wrong.join("; ") } : { ok: true, why: "every program that can be joined has its invitation", ...(asked ? { lowers: asked } : {}) };
  },
}, own(Campaign, names.ids));

const RULES = "audience is the id of one group shown in groups, the one to ask first: whoever is in it has to be able to join by who_can_join. channels holds the ids of the channels shown where those people can be asked. offer is why to join now, in words a buyer will read, and it promises nothing beyond what earns and redeems say. ends is the last day of the drive: long enough for people to hear of it, and a whole month unless something speaks for another length. targets holds one entry on how many members to bring in: a short id, the measure in words, target as a number that is honest for the size of that group and never above it, unit people, and by, a day no later than ends. Leave audience out when no group is shown, channels when no channel is shown, and targets when the group has no count.";
export const prompts = {
  draw: { id: "draftJoinDrive", text: `Draft a campaign that invites people to join this loyalty program. ${RULES}` },
  again: { id: "redrawJoinDrive", text: `This campaign invites people to join a loyalty program, and nobody has started it yet. Bring it up to date with what is shown. now holds it as it is. Keep word for word every part that still fits, and change only what does not. When the first day moved, move ends and by with it. When the size of the group changed, set the number to reach again. ${RULES}` },
} as const;

const told = ["audience", "channels", "offer", "ends", "targets"] as const satisfies readonly FieldOf<Campaign>[];
const shown = (d: Drive, f: Facts) => {
  const { id, name, who_can_join, earns, redeems, tiers, terms, ends } = d.program;
  return {
    program: { id, name, who_can_join, earns, redeems, tiers, terms, ends }, first_day: d.settled.starts,
    groups: groups(f).map((s) => ({ id: s.id, name: s.name, definition: s.definition, size: s.size })),
    channels: places(f).map((c) => ({ id: c.id, name: c.name, kind: c.kind, medium: c.medium, purpose: c.purpose, reaches: c.reaches })),
  };
};
const driveOf = (f: Facts, id: string): Drive | undefined => drivesOf(f).find((d) => d.id === id);
const refuse = (r: Rec, f: Facts): string | null => { const d = driveOf(f, r.id); return d ? misfit(d, r.value as Told, f) : `${r.id} invites to no program that can be joined`; };
/** The draft with what code gives, and without a field that nothing stands behind any more. */
const finish = (r: Rec, f: Facts): Rec => {
  const d = driveOf(f, r.id);
  if (!d) return r;
  const kept = Object.entries(r.value).filter(([k]) => !(REDRAWN as readonly string[]).includes(k)), due = Object.entries(whole(d, r.value as Told, f)).filter(([, v]) => v !== undefined);
  return { ...r, value: { ...Object.fromEntries(kept), ...Object.fromEntries(due) } };
};

/** The two tasks: bring a campaign nobody has started up to date, and draft one for a program that has none. */
export const joinTasks = {
  "3.2.7.2.N1": task.worker.generate({
    title: "Bring an invitation nobody has started up to date with the program", act: modify(Campaign, REDRAWN, names), reads: [LoyaltyProgram], mayRead: [Segment, Channel],
    fills: ["id", ...told], prompt: prompts.again, refuse, finish,
    // A second try of the same run asks only about the ones the check refused.
    each: (f) => drivesOf(f).filter((d) => d.draft && ((f.tried?.get("3.2.7.2") ?? 1) === 1 || unfit(d, f) !== null)).map((d) => ({ about: d.id, inputs: { ...shown(d, f), now: Object.fromEntries(told.map((k) => [k, d.draft![k]])) } })),
  }),
  "3.2.7.2.N2": task.worker.generate({
    title: "Draft a campaign that invites people to join", act: create(Campaign, "id", names), reads: [LoyaltyProgram], mayRead: [Segment, Channel],
    fills: ["id", ...told], prompt: prompts.draw, refuse, finish,
    each: (f) => drivesOf(f).filter((d) => !d.draft).map((d) => ({ about: d.id, inputs: shown(d, f), fixed: d.settled })),
  }),
};
