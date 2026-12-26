// A meeting an activity of 9.2 calls to hear the people who know the customer. Code calls it, with the agenda and who is
// asked, and a person writes down what was said: who said it, when, and about which thing. Code reads the rest off that:
// the last thing said about an item is the step agreed, and whoever said it takes the step. A closed meeting stands.

import { create, modify } from "../../../engine/program/acts.ts";
import { task, type ComputeTask, type Facts, type PersonTask, type Prompt, type Rec } from "../../../engine/program/program.ts";
import type { RecordHandle } from "../../../records/record-type.ts";
import { Meeting } from "../../../records/types/meeting.record.ts";
import { asKept, one, type Kept } from "../records-of-a-run.ts";

type Item = Pick<Meeting["agenda"][number], "id" | "title" | "decisions">;
type Minute = NonNullable<Meeting["minutes"]>[number];
/** A meeting to hold: what code settles of it before anybody speaks. */
export type Plan = Pick<Meeting, "id" | "title" | "goal" | "outcome_expected"> & { readonly items: readonly Item[] };
/** The meetings one activity calls, how their ids begin, and what the things on their agenda are called. */
export interface Calling {
  readonly plans: (_f: Facts) => readonly Plan[];
  readonly ids: string;
  readonly things: string;
  readonly asks: Prompt;
  readonly reads: readonly RecordHandle[];
  readonly mayRead: readonly RecordHandle[];
}

const ATTENDS: readonly string[] = ["marketing-and-sales-agent", "service-delivery-agent", "finance-agent"];
const planned = ({ items, ...p }: Plan): Meeting => ({
  ...p, called_by: "finance-agent", status: "planned", attendees: ATTENDS.map((id) => ({ id, kind: "agent" as const })), agenda: items.map((i) => ({ ...i, status: "pending" as const })),
});
/** Whether a meeting was called and not held yet, so its agenda may still change. */
const isPlanned = (m: Kept<Meeting> | undefined): m is Kept<Meeting> => m?.value.status === "planned";
const agendaMoved = (p: Plan, m: Meeting): boolean => JSON.stringify(m.agenda.map((i) => [i.id, i.title, i.decisions ?? []])) !== JSON.stringify(p.items.map((i) => [i.id, i.title, i.decisions ?? []]));

/** What was said about one thing in a meeting that is over, in order. */
export const saidOn = (m: Kept<Meeting> | undefined, item: string): readonly Minute[] =>
  m?.value.status === "closed" ? (m.value.minutes ?? []).filter((n) => n.item === item).toSorted((a, b) => a.at.localeCompare(b.at)) : [];

/** What the minutes come to: the step and its owner on each item, who was there, when it was, and whether it did its job. */
const closing = (m: Meeting, things: string): Partial<Meeting> => {
  const said = (m.minutes ?? []).toSorted((a, b) => a.at.localeCompare(b.at));
  const agenda = m.agenda.map((i): Meeting["agenda"][number] => { const last = said.findLast((n) => n.item === i.id); return last ? { ...i, status: "done", owner: last.by, result: last.text } : { ...i, status: "skipped" }; });
  const done = agenda.filter((i) => i.status === "done").length, first = said[0], end = said.at(-1);
  return {
    status: "closed", agenda, attendees: [...new Set(said.map((n) => n.by))].map((id) => ({ id, kind: "person" as const })), ...(first ? { opened_at: first.at } : {}), ...(end ? { closed_at: end.at } : {}),
    outcome: { reached: done === agenda.length ? "yes" : done ? "partly" : "no", summary: `${done} of ${agenda.length} ${things} ${done === 1 ? "has" : "have"} a next step and an owner` },
  };
};
/** The task that calls each meeting nobody has called yet. */
export const callTask = (c: Calling, title: string): ComputeTask => task.code.compute({
  title, act: create(Meeting, "id", { ids: [c.ids] }), reads: c.reads, mayRead: [...c.mayRead, Meeting],
  compute: (f): readonly Rec[] => c.plans(f).filter((p) => !one(f, Meeting, p.id)).map((p) => ({ id: p.id, value: { ...planned(p) } })),
});
/** The task that keeps the agenda of a meeting nobody has held yet in step with the records. */
export const agendaTask = (c: Calling, title: string): ComputeTask => task.code.compute({
  title, act: modify(Meeting, ["agenda"], { ids: [c.ids] }), reads: c.reads, mayRead: [...c.mayRead, Meeting],
  compute: (f): readonly Rec[] => c.plans(f).flatMap((p) => { const m = one(f, Meeting, p.id); return isPlanned(m) && agendaMoved(p, m.value) ? [{ id: p.id, value: { ...m.value, agenda: planned(p).agenda } }] : []; }),
});
/** The task that asks a person what was said, and closes the meeting on their answer. */
export const heldTask = (c: Calling, title: string): PersonTask => task.person({
  title, act: modify(Meeting, ["minutes", "status", "opened_at", "closed_at", "agenda", "attendees", "outcome"], { ids: [c.ids] }), reads: c.reads, mayRead: [...c.mayRead, Meeting], asks: c.asks,
  fill: ["minutes"], only: (r, f) => c.plans(f).some((p) => p.id === r.id) && r.value["status"] === "planned",
  shows: (r) => asKept(Meeting, r)?.value.agenda.map((i) => `${i.id}: ${i.title}`).join("\n") ?? r.id,
  refuses: (r) => {
    const m = asKept(Meeting, r)?.value, items = new Set(m?.agenda.map((i) => i.id));
    if (!m) return "each thing said needs when it was said, who said it, which item it was about and the words";
    const lost = (m.minutes ?? []).filter((n) => n.item === undefined || !items.has(n.item));
    return !m.minutes?.length ? "nothing is written down yet that was said" : lost.length ? `the item must be one of ${[...items].join(", ")}, and these are not: ${lost.map((n) => n.item ?? "no item").join(", ")}` : null;
  },
  confirm: (r) => { const m = asKept(Meeting, r)?.value; return m ? { ...closing(m, c.things) } : {}; },
});
/** What is still to do about the meetings: one not called, not held, or with an agenda that moved. */
export const unheld = (c: Calling, f: Facts): readonly string[] => c.plans(f).flatMap((p) => {
  const m = one(f, Meeting, p.id);
  return !m ? [`the meeting ${p.id} is not called yet`] : isPlanned(m) ? [`a person has to say what was said in the meeting ${p.id}`] : [];
});
