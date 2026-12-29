// 3.4.2.10: which trade programs lack their lines, what the person who plans one is shown, and why an answer cannot stand.
// No record says how long anything takes, so nothing here works out or proposes a day.
import type { Facts, Rec } from "../../../../../engine/program/program.ts";
import { Campaign } from "../../../../../records/types/campaign.record.ts";
import { drafted } from "../../../what-a-run-reads.ts";
import { firstOf } from "../../what-is-wrong-with-a-draft.ts";
import { tradePrograms } from "../trade-programs.ts";

type Line = NonNullable<Campaign["schedule"]>[number];
const isDeadline = (l: Line): boolean => l.kind === "deadline";
/** A line that is done or called off stays as it is. */
const isSettled = (l: Line): boolean => l.done_on !== undefined || l.cancelled_on !== undefined;

/** The trade programs that say when they open. */
export const datedPrograms = (f: Facts): readonly Campaign[] => tradePrograms(f).filter((c) => c.starts !== undefined);

/** What is wrong with the days of a program's lines, by the program's own days, or null. */
const daysProblem = (c: Campaign): string | null => {
  const lines = c.schedule ?? [], opens = lines.filter((l) => !isDeadline(l) && l.cancelled_on === undefined && l.on === c.starts), longer = c.ends ? [] : opens.filter((l) => l.until);
  return firstOf([
    // A line with the right first day is not told that there is none, when only its last day is on no record.
    !opens.some((l) => l.until === c.ends) && (longer.length ? `the line ${longer.map((l) => l.id).join(" and ")} gives a last day, and no last day of the program is on record` : `no line says that the program is up from ${c.starts}${c.ends ? ` until ${c.ends}` : ""}`),
    ...lines.filter((l) => isDeadline(l) && !isSettled(l) && l.on > (c.starts ?? "")).map((l) => `${l.what ?? l.id} is due on ${l.on}, after the program opens on ${c.starts}`),
  ]);
};
/** Whether a campaign is a trade program with a first day whose lines are missing or fit other days. */
export const lacksLines = (r: Rec, f: Facts): boolean => { const c = datedPrograms(f).find((x) => x.id === r.id); return c !== undefined && daysProblem(c) !== null; };
/** What is still wrong with the lines of each trade program, said with its id. */
export const linesLeft = (f: Facts): readonly string[] => datedPrograms(f).flatMap((c) => { const wrong = daysProblem(c); return wrong === null ? [] : [`${c.id}: ${wrong}`]; });

/** Why the lines a person gave cannot stand, or null. */
export const linesProblem = (r: Rec): string | null => {
  const c = drafted(Campaign, r), before = r.asked ? drafted(Campaign, { id: r.id, value: r.asked }).schedule ?? [] : [], lines = c.schedule ?? [];
  return firstOf([
    daysProblem(c),
    ...lines.filter((l) => !isSettled(l)).map((l) => { const lacks = [...(l.what ? [] : ["what it is"]), ...(l.owner ? [] : ["who owns it"]), ...(l.occasion ? [] : ["which season it is timed to"])]; return lacks.length > 0 && `the line ${l.id} does not say ${lacks.join(" and ")}`; }),
    ...before.filter(isSettled).map((l) => !lines.some((x) => sameLine(x, l)) && `${l.what ?? l.id} is ${l.done_on ? "done" : "called off"}, so its line stays as it is`),
  ]);
};
const sameLine = (a: Line, b: Line): boolean => { const words = (l: Line): string => JSON.stringify(Object.entries(l).toSorted(([x], [y]) => (x < y ? -1 : 1))); return words(a) === words(b); };

/** What the person reads before they answer: the program as it is recorded, and the lines it has. */
export const programShown = (r: Rec): string => {
  const c = drafted(Campaign, r), lines = c.schedule ?? [];
  return [
    `${c.name} is up from ${c.starts}${c.ends ? ` until ${c.ends}` : ", with no last day on record"}.`,
    ...(c.owner ? [`${c.owner} answers for it.`] : []),
    ...(c.products?.length ? [`Products: ${c.products.join(", ")}.`] : []),
    ...(c.channels?.length ? [`Channels: ${c.channels.join(", ")}.`] : []),
    ...(c.trade_terms?.approval ? [`Approval: ${c.trade_terms.approval}.`] : []),
    ...(lines.length ? [`Lines so far: ${lines.map((l) => `${l.what ?? l.id} on ${l.on}${l.until ? ` until ${l.until}` : ""}${l.done_on ? `, done on ${l.done_on}` : l.cancelled_on ? `, called off on ${l.cancelled_on}` : ""}`).join("; ")}.`] : ["It has no lines yet."]),
  ].join(" ");
};
