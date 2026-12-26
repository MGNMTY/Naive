// 3.2.4.5 "Identify required channel capabilities": on each channel, the most it can carry today by what its tool says,
// and a request for a tool where it needs more than that or has none. A worker reads the tool's note and words the
// request. Code settles which channels need a tool, sends back a figure that no record holds, and works the shortfall out
// on every read: it is stored nowhere.
//
// A place where people meet needs no tool unless it names one. A capacity that rests on anything but a tool, such as a
// count or a partner's word, was put there by somebody else and stays as it is. A request a person answered stays too, and
// a new one goes beside it only when the channel has to do more than that one asked for.
import { create, modify, placeOf } from "../../../../../engine/program/acts.ts";
import { task, type Check, type Facts, type Guard, type Rec } from "../../../../../engine/program/program.ts";
import { Channel } from "../../../../../records/types/channel.record.ts";
import { Connection } from "../../../../../records/types/connection.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { all, numbersIn, says } from "../../what-the-records-say.ts";

const AT = "3.2.4.5", IDS = "wants-connection-";
/** The forms in which people meet the business in person. */
const IN_PERSON: readonly string[] = ["shop", "flagship-shop", "small-shop", "shop-in-shop", "kiosk", "pop-up", "market-stall", "showroom", "mobile-unit"];

/** One channel in use, the tool that runs it, what it has to reach, and what has to be known before it can be sized. */
type Used = {
  readonly channel: Channel; readonly tool: Connection | undefined; readonly aims: readonly string[];
  /** The numbers its aims name, the largest first, and the ones its tool's note names. */
  readonly needs: readonly number[]; readonly offers: readonly number[];
  readonly wantsTool: boolean; readonly unknown: string | null;
};
const used = (f: Facts): readonly Used[] => all(f, Channel).filter((c) => c.status !== "retired" && c.status !== "proposed").map((channel): Used => {
  // A connection that was only declared, or was cut off, runs nothing.
  const tool = all(f, Connection).find((x) => x.id === channel.connection && (x.status === "connected" || x.status === "failing")), aims = (channel.objectives ?? []).map((o) => o.statement);
  const named = channel.connection !== undefined, form = channel.format?.kind, offers = numbersIn(tool?.note ?? ""), wantsTool = named || (form !== undefined && !IN_PERSON.includes(form));
  const unknown = !named && form === undefined ? `${channel.id} (a channel) names neither a tool nor the form it takes, so ${channel.owner ?? "whoever sets its aims"} is asked`
    : wantsTool && !aims.length ? `${channel.id} (a channel) does not say what it must achieve, so ${channel.owner ?? "whoever sets its aims"} is asked`
      : tool && (tool.status === "failing" || !offers.length) ? `${tool.id} (a connection) ${tool.status === "failing" ? "is failing" : "does not say how much it can carry"}, so whoever runs it is asked` : null;
  return { channel, tool, aims, needs: [...new Set(aims.flatMap((a) => numbersIn(a)))].toSorted((a, b) => b - a), offers, wantsTool, unknown };
});
const sized = (f: Facts): readonly Used[] => used(f).filter((u) => u.wantsTool && u.unknown === null);

/** Whether the capacity on a channel is this activity's: there is none, or it rests on a tool. */
const isOurs = (u: Used, f: Facts): boolean => { const by = u.channel.capacity?.evidence; return !u.channel.capacity || by === u.channel.connection || all(f, Connection).some((x) => x.id === by); };
const misread = (u: Used, capacity: Channel["capacity"]): string | null => {
  if (!u.tool || !capacity) return "it does not say the most the channel can carry";
  if (capacity.evidence !== undefined && capacity.evidence !== u.tool.id) return `it rests on ${capacity.evidence}, and the channel runs on ${u.tool.id}`;
  const figures = [capacity.maximum, capacity.expandable_to, capacity.lead_time_days].filter((n) => n !== undefined), lost = figures.find((n) => !u.offers.includes(n));
  return lost === undefined ? null : `${lost} is no figure in what ${u.tool.id} says`;
};
const toSize = (f: Facts): readonly { readonly u: Used; readonly why: string }[] => sized(f).flatMap((u) => { const why = u.tool && isOurs(u, f) ? misread(u, u.channel.capacity) : null; return why === null ? [] : [{ u, why }]; });
/** The channels whose capacity rests on a tool they no longer have. */
const toClear = (f: Facts): readonly Used[] => used(f).filter((u) => u.channel.capacity !== undefined && u.channel.capacity.evidence !== undefined && !u.tool && isOurs(u, f));

/** The most a channel can carry: by the capacity read from its tool, or by the smallest figure the tool names when somebody else wrote it. */
const ceiling = (u: Used, f: Facts): number | undefined => !u.tool ? undefined : isOurs(u, f) ? u.channel.capacity?.maximum : Math.min(...u.offers);
/** What the channel has to reach and its tool cannot, the largest first. */
const beyond = (u: Used, f: Facts): readonly number[] => { const most = ceiling(u, f); return u.tool && most === undefined ? [] : u.needs.filter((n) => most === undefined || n > most); };
const isShort = (u: Used, f: Facts): boolean => !u.tool || beyond(u, f).length > 0;

/** One request a channel is owed: the one nobody has answered, or a new one, with the day at the end of its id when an answered one has the name. */
type Ask = { readonly u: Used; readonly id: string; readonly waits: Request | undefined };
const askedFor = (r: Request, u: Used): number => numbersIn(r.about, [u.channel.name])[0] ?? 0;
const asks = (f: Facts): readonly Ask[] => sized(f).filter((u) => isShort(u, f)).flatMap((u): readonly Ask[] => {
  const first = `${IDS}${u.channel.id}`, mine = all(f, Request).filter((r) => r.id === first || (r.id.startsWith(`${first}-`) && /^\d{4}-\d{2}-\d{2}$/.test(r.id.slice(first.length + 1)))), waits = mine.find((r) => r.status === "requested"), id = waits?.id ?? (mine.length ? `${first}-${f.today}` : first);
  const answered = mine.filter((r) => r.status !== "requested"), more = answered.every((r) => (beyond(u, f)[0] ?? 0) > askedFor(r, u));
  return waits || (more && !mine.some((r) => r.id === id)) ? [{ u, id, waits }] : [];
});
const basisOf = (u: Used): readonly string[] => [`${Channel.id}/${u.channel.id}`, ...(u.tool ? [`${Connection.id}/${u.tool.id}`] : [])];
const misworded = (u: Used, about: string, f: Facts): string | null => {
  const said = numbersIn(about, [u.channel.name]), over = beyond(u, f), most = ceiling(u, f), nowhere = said.find((n) => !u.needs.includes(n) && !u.offers.includes(n));
  if (!says(about, u.channel.name)) return `it does not name ${u.channel.name}`;
  if (nowhere !== undefined) return `it says ${nowhere}, which neither the channel's aims nor its tool names`;
  if (over.length ? !over.includes(said[0] ?? NaN) : !u.aims.some((a) => says(about, a))) return over.length ? `the first number in it has to be what the channel must reach: ${over.join(" or ")}` : `it does not quote what the channel must achieve: "${u.aims.join('", "')}"`;
  if (u.tool && (isOurs(u, f) ? !said.includes(most ?? NaN) : !said.some((n) => u.offers.includes(n) && n < said[0]!))) return `it does not say how much ${u.tool.id} carries today`;
  return null;
};
const stale = (a: Ask, f: Facts): string | null => a.waits?.from === AT ? misworded(a.u, a.waits.about, f) ?? (JSON.stringify(a.waits.basis) === JSON.stringify(basisOf(a.u)) ? null : "it rests on another tool than the channel has") : null;

const namesUnknown = (f: Facts): string => used(f).flatMap((u) => u.unknown === null ? [] : [u.unknown]).join("; ");
export const sizable: Guard = {
  says: "a channel in use says what it must achieve and what runs it, and its tool says how much it can carry",
  reads: [Channel, Connection].map(placeOf),
  lacks: (f) => namesUnknown(f) || "a channel in use",
  holds: (f) => sized(f).length > 0 || (used(f).length > 0 && used(f).every((u) => u.unknown === null)),
};
export const toolsAsked: Check = {
  says: "each channel carries what its tool says it can, and a tool is asked for wherever a channel has none or needs more",
  reads: [Channel, Connection, Request].map(placeOf),
  check: (f) => {
    const why = [
      ...toClear(f).map((u) => `${u.channel.id} still has the capacity of a tool it no longer has`), ...toSize(f).map(({ u, why: w }) => `${u.channel.id}: ${w}`),
      // With a tool there, whether a number in an aim is one to carry at all is the worker's to say.
      ...asks(f).flatMap((a) => a.waits ? (stale(a, f) === null ? [] : [`${a.id}: ${stale(a, f)}`]) : !a.u.tool || f.undrafted?.has(`${AT}.N4`) ? [`no tool is asked for ${a.u.channel.id} yet`] : []),
    ], unknown = namesUnknown(f);
    return why.length ? { ok: false, why: why.join("; ") } : { ok: true, why: "every channel that can be sized is sized, and every tool it lacks is asked for", ...(unknown ? { lowers: unknown } : {}) };
  },
};

const WORDING = "about says in two short sentences what the tool must be able to do for this channel, by the channel's name, and what the present one does. Its first number is what the channel must reach, out of must_reach. When must_reach is empty, quote what the channel must achieve in the words of its aims. Then say how much the present tool carries today and what it could grow to, as its note says, or that the channel has none. Use no other number, and name no tool to buy.";
export const prompts = {
  size: { id: "readChannelCapacity", text: "Read in tool_says how much the tool that runs this channel can carry, and write it in capacity: unit is what is counted, in the word the note uses, per is the period, maximum the most it can put through in one period as it stands, limited_by the one thing that holds it there, expandable_to the most it could reach and lead_time_days the days that takes, with how saying what would have to be done. Leave out what the note does not say. Take every figure from the note as it is written, and work none out." },
  again: { id: "redrawToolRequest", text: `Nobody has answered this request for a tool yet, and a record behind it changed: no_longer_holds says what no longer holds. Word it again from what is shown. now holds it as it is. Keep word for word what still holds. ${WORDING}` },
  ask: { id: "askForChannelTool", text: `This channel has no tool to run it, or has to do more than its tool can. Ask for one that can. When it has a tool and no number in must_reach is something the tool has to carry, such as a year or a share, answer with an empty array. ${WORDING}` },
} as const;

const shown = (u: Used, f: Facts) => ({
  channel: { id: u.channel.id, name: u.channel.name, medium: u.channel.medium, format: u.channel.format, aims: u.aims }, must_reach: beyond(u, f),
  tool_today: u.tool ? { says: u.tool.note, carries: ceiling(u, f) } : "none",
});
const names = { ids: [IDS] } as const;
const refuse = (r: Rec, f: Facts): string | null => { const a = asks(f).find((x) => x.id === r.id); return a ? misworded(a.u, (r.value as Partial<Request>).about ?? "", f) : `${r.id} asks for a tool that no channel needs`; };

export const toolTasks = {
  [`${AT}.N1`]: task.code.compute({
    title: "Take off a capacity that rests on a tool the channel no longer has", act: modify(Channel, ["capacity"]), reads: [Channel], mayRead: [Connection],
    compute: (f) => toClear(f).map((u) => ({ id: u.channel.id, value: Object.fromEntries(Object.entries(u.channel).filter(([k]) => k !== "capacity")) })),
  }),
  [`${AT}.N2`]: task.worker.generate({
    title: "Read from its tool how much a channel can carry", act: modify(Channel, ["capacity"]), reads: [Channel, Connection], fills: ["id", "capacity"], prompt: prompts.size,
    each: (f) => toSize(f).map(({ u, why }) => ({ about: u.channel.id, inputs: { channel: { id: u.channel.id, name: u.channel.name, medium: u.channel.medium }, tool_says: u.tool!.note, ...(u.channel.capacity ? { now: u.channel.capacity, no_longer_holds: why } : {}) } })),
    refuse: (r, f) => { const u = sized(f).find((x) => x.channel.id === r.id); return u ? misread(u, (r.value as Partial<Channel>).capacity) : `${r.id} is no channel whose tool says what it carries`; },
    finish: (r, f) => { const u = sized(f).find((x) => x.channel.id === r.id), capacity = (r.value as Partial<Channel>).capacity; return u?.tool && capacity ? { ...r, value: { ...r.value, capacity: { ...capacity, evidence: u.tool.id } } } : r; },
  }),
  [`${AT}.N3`]: task.worker.generate({
    title: "Word an unanswered request again from the records as they are now", act: { ...modify(Request, ["about", "basis"], names), raisedHere: true }, reads: [Channel, Request], mayRead: [Connection], fills: ["id", "about"], prompt: prompts.again, refuse,
    each: (f) => asks(f).flatMap((a) => a.waits && stale(a, f) !== null ? [{ about: a.id, inputs: { ...shown(a.u, f), now: a.waits.about, no_longer_holds: stale(a, f) }, fixed: { basis: basisOf(a.u) } }] : []),
  }),
  [`${AT}.N4`]: task.worker.generate({
    title: "Ask for the tool a channel lacks", act: create(Request, "id", names), reads: [Channel], mayRead: [Connection, Request], fills: ["id", "about"], prompt: prompts.ask, refuse,
    each: (f) => asks(f).filter((a) => !a.waits).map((a) => ({ about: a.id, inputs: shown(a.u, f), fixed: { wants: Connection.id, from: AT, basis: basisOf(a.u), raised: f.today, status: "requested" } })),
  }),
};
