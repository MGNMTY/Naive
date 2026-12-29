// What was promised, what fell short of it, and what is owed for that. Pure, and worked out on every read.
//
// A promise is an approved service level of the offer, made to customers, in force on the day the work was due. One made to
// this customer stands in place of the one made to everybody.
import type { Facts, Rec } from "../../../../engine/program/program.ts";
import { Interaction } from "../../../../records/types/interaction.record.ts";
import { Invoice } from "../../../../records/types/invoice.record.ts";
import { ServiceEngagement } from "../../../../records/types/service-engagement.record.ts";
import { ServiceLevel } from "../../../../records/types/service-level.record.ts";
import { ServiceRun } from "../../../../records/types/service-run.record.ts";
import { all, ref, type AskFor, type Subject } from "../../raises.ts";
import { closedWithItsOrder, dayOf, runsIn } from "../5.3.3-operate-service-delivery-system/what-a-run-says.ts";

const values = <T>(rs: readonly Rec[]): readonly T[] => rs.map((r) => r.value as unknown as T);
export const engagementsIn = (f: Facts): readonly ServiceEngagement[] => values(all(f, ServiceEngagement));

/** The promises that held for a customer of an offer on a day. */
export const promisesFor = (f: Facts, offer: string | undefined, customer: string, day: string): readonly ServiceLevel[] => {
  const held = values<ServiceLevel>(all(f, ServiceLevel)).filter((l) => l.status === "approved" && (l.kind ?? "customer") === "customer" && l.offer !== undefined && l.offer === offer
    && (l.customer ?? customer) === customer && (l.effective_from ?? day) <= day && day <= (l.effective_to ?? day));
  const own = held.filter((l) => l.customer !== undefined);
  return own.length ? own : held;
};

const KINDS = { credit: "money back", repeat: "the work done again", extension: "more time", other: "something else" } as const;
/** What a promise says a miss is worth, or null when it states no remedy. Given a target, only what holds for that one. */
const remedyOf = (level: ServiceLevel, target?: string): string | null => {
  const each = level.targets.filter((t) => target === undefined || t.id === target).flatMap(({ measures, remedy: r }) => r ? [`${KINDS[r.kind]}${r.value === undefined ? "" : `, ${r.value} ${r.unit}`}, for "${measures}"`] : []);
  const says = [...each, ...(level.remedy ? [level.remedy] : [])];
  return says.length ? [...says, ...(level.exclusions?.length ? [`What does not count as a miss: ${level.exclusions.join(", ")}`] : [])].join(". ") : null;
};
/** One request for what these promises say is owed, or none when they state no remedy. */
const owed = (levels: readonly ServiceLevel[], subject: Subject, whose: string, basis: string, target?: string): readonly AskFor[] => {
  const say = levels.flatMap((l) => { const remedy = remedyOf(l, target); return remedy === null ? [] : [{ l, remedy }]; });
  return say.length ? [{ wants: Invoice, subject, about: `the remedy owed to ${whose}: ${say.map((s) => s.remedy).join(". ")}`, basis: [basis, ...say.map((s) => ref(ServiceLevel, s.l))] }] : [];
};

/** Every deliverable that came after the day it was due. */
const lateIn = (f: Facts) => engagementsIn(f).flatMap((e) => e.deliverables.flatMap((d) => d.due && d.delivered_on && d.delivered_on > d.due ? [{ e, d, due: d.due, came: d.delivered_on }] : []));
/** Every run a customer did not get. One closed with its order let nobody down. */
const missedIn = (f: Facts): readonly ServiceRun[] => runsIn(f).filter((r) => r.status === "missed" && !closedWithItsOrder(r));
const nameOf = (r: ServiceRun): string => `customer ${r.customer} for ${r.offer}, due at ${r.due} and missed`;

/** A deliverable of a job, as a request names it. Two hyphens, so job a-b with deliverable c is never job a with deliverable b-c. */
const partOf = (job: string, deliverable: string): string => `${job}--${deliverable}`;
/** The remedies that are owed. A run waits for its cause, because a customer who was not there is owed nothing. */
export const remediesWanted = (f: Facts): readonly AskFor[] => [
  ...lateIn(f).flatMap(({ e, d, due, came }) => owed(promisesFor(f, e.offer, e.client, due), { type: ServiceEngagement, id: partOf(e.id, d.id) }, `the customer of ${e.title} for ${d.description}, due on ${due} and delivered on ${came}`, ref(ServiceEngagement, e))),
  ...missedIn(f).flatMap((r) => {
    const s = r.shortfall;
    if (!s || s.caused_by === "customer") return [];
    // A person who named the promise it fell short of is taken at their word.
    const levels = promisesFor(f, r.offer, r.customer, dayOf(r.due)).filter((l) => s.service_level === undefined || l.id === s.service_level);
    return owed(levels, { type: ServiceRun, id: r.id }, nameOf(r), ref(ServiceRun, r), s.target);
  }),
];
/** The customers who have to be told, whether a remedy is owed or not. */
export const tellingsWanted = (f: Facts): readonly AskFor[] => [
  ...lateIn(f).map(({ e, d, due, came }) => ({ wants: Interaction, subject: { type: ServiceEngagement, id: partOf(e.id, d.id) }, about: `tell the customer of ${e.title} that ${d.description} was due on ${due} and came on ${came}`, basis: [ref(ServiceEngagement, e)] })),
  ...missedIn(f).map((r) => ({ wants: Interaction, subject: { type: ServiceRun, id: r.id }, about: `tell customer ${r.customer} that ${r.offer}, due at ${r.due}, was missed`, basis: [ref(ServiceRun, r)] })),
];

/** The deliverables whose lateness cannot be judged, and why. */
export const notJudged = (f: Facts): readonly string[] => engagementsIn(f).flatMap((e) => e.deliverables.flatMap((d) => {
  const at = `${ref(ServiceEngagement, e)}, deliverable ${d.id},`;
  return !d.due ? [`${at} has no due day`] : !d.delivered_on && ["delivered", "accepted", "rejected"].includes(d.status) ? [`${at} is ${d.status} and does not say on which day it was delivered`] : [];
}));
/** The missed runs whose remedy waits for a cause. */
export const causeless = (f: Facts): readonly string[] => missedIn(f).filter((r) => !r.shortfall).map((r) => `${ref(ServiceRun, r)} was missed and nobody has said why, so whether a remedy is owed is not known`);
