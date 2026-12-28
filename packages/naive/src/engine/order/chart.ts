// Reads a BPMN chart, the order of the work inside one process (EE-550), and refuses every part Naive does not run.
//
//   BPMN 2.0 XML -> readChart -> BadChart with everything that is wrong at once, or a Chart that walk.ts can run
//
// It reads: one start and any number of ends, service and user tasks, the exclusive, parallel and event-based gateways, a
// wait for a message or for a time, and a message, a time or an error on the edge of a task, which ends the task. The ways
// out of a parallel gateway come together again in one place. Anything else is named by its id and refused, so a chart
// that is read is a chart that runs.
import { createHash } from "node:crypto";
import { BpmnModdle } from "bpmn-moddle";
import { Data, Effect } from "effect";

/** What a choice asks: does this word, which a step gave back, say this? */
export interface Condition { readonly field: string; readonly is: string }
/** An arrow. `when` is null on an arrow that asks nothing. */
export interface Flow { readonly id: string; readonly to: string; readonly when: Condition | null }
/** Something that can happen while a task is open, and where the run goes when it does. `ms` is 0 unless it is a time. */
export interface Edge { readonly id: string; readonly on: "message" | "time" | "error"; readonly ms: number; readonly to: string }
export type Kind = "start" | "end" | "service" | "user" | "choice" | "parallel" | "first-of" | "message" | "time";
/** One place in a chart. `into` is how many arrows come in, and `otherwise` the arrow a choice takes when no condition fits. */
export interface Place {
  readonly id: string;
  readonly name: string;
  readonly kind: Kind;
  readonly out: readonly Flow[];
  readonly into: number;
  readonly otherwise: string | null;
  readonly ms: number;
  readonly edges: readonly Edge[];
}
export interface Chart { readonly id: string; readonly start: string; readonly places: ReadonlyMap<string, Place> }

/** A chart Naive does not run, with every reason, each beginning with the id of the part it is about. */
export class BadChart extends Data.TaggedError("BadChart")<{ readonly problems: readonly string[]; readonly message: string }> {}
/** A run asks for a version of its chart that this release no longer carries. */
export class ChartGone extends Data.TaggedError("ChartGone")<{ readonly version: string; readonly message: string }> {}

/** One element of the file, as the BPMN reader gives it. */
/** What the reader gives for a whole file. */
interface Read { readonly rootElement: Part; readonly warnings: readonly { readonly message: string }[] }
interface Part { readonly $type: string; readonly id: string; readonly name?: string; readonly [field: string]: unknown }

const KINDS: Readonly<Record<string, Kind>> = {
  "bpmn:StartEvent": "start", "bpmn:EndEvent": "end", "bpmn:ServiceTask": "service", "bpmn:UserTask": "user",
  "bpmn:ExclusiveGateway": "choice", "bpmn:ParallelGateway": "parallel", "bpmn:EventBasedGateway": "first-of",
};
/** The fields a part may carry. Any other one says something this reader would otherwise pass over in silence. */
const KNOWN: ReadonlySet<string> = new Set([
  "$type", "id", "name", "documentation", "incoming", "outgoing", "default", "sourceRef", "targetRef", "conditionExpression",
  "attachedToRef", "boundaryEventRefs", "cancelActivity", "eventDefinitions", "eventGatewayType", "gatewayDirection", "implementation",
]);
/** The fields of what an event waits for. A message goes by the id of its event, and an error on the edge of a task is any error. */
const AWAITS: ReadonlySet<string> = new Set(["$type", "id", "timeDuration"]);
const GATEWAYS: ReadonlySet<Kind> = new Set(["choice", "parallel", "first-of"]);

const refuse = (problems: readonly string[]): BadChart => new BadChart({ problems, message: `Naive does not run this chart:\n${problems.map((p) => `  ${p}`).join("\n")}` });
const partsIn = (value: unknown): readonly Part[] => (Array.isArray(value) ? (value as readonly Part[]) : []);
/** The fields of a part that are not `known`, with those that point at another part, which the BPMN reader hides from `Object.keys`. */
const strange = (part: Part, known: ReadonlySet<string>): string[] => Object.getOwnPropertyNames(part).filter((f) => f !== "$attrs" && f !== "$parent" && !known.has(f));
const idOf = (value: unknown): string | undefined => (value as Part | undefined)?.id;
const textOf = (value: unknown): string | undefined => {
  const text = (value as { readonly body?: unknown } | undefined)?.body;
  return text === undefined ? undefined : String(text);
};

/** An ISO 8601 duration in weeks, days, hours, minutes and seconds, or null. Months and years have no fixed length. Pure. */
export function durationMs(text: string): number | null {
  const m = /^P(?:(\d+)W)?(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+(?:\.\d+)?)S)?)?$/.exec(text.trim());
  if (!m || m.slice(1).every((x) => x === undefined)) return null;
  return [604_800_000, 86_400_000, 3_600_000, 60_000, 1000].reduce((sum, unit, i) => sum + Number(m[i + 1] ?? 0) * unit, 0);
}

/** The one thing an event waits for, or null when it has none, several, or one Naive does not run. Pure. */
function awaited(part: Part): Pick<Edge, "on" | "ms"> | null {
  const [event, ...more] = partsIn(part["eventDefinitions"]);
  if (!event || more.length > 0) return null;
  if (event.$type === "bpmn:MessageEventDefinition") return { on: "message", ms: 0 };
  if (event.$type === "bpmn:ErrorEventDefinition") return { on: "error", ms: 0 };
  const ms = event.$type === "bpmn:TimerEventDefinition" ? durationMs(textOf(event["timeDuration"]) ?? "") : null;
  return ms === null ? null : { on: "time", ms };
}

/** The places of one process, and what could not be read. Pure. */
function placesOf(parts: readonly Part[]): { readonly places: Map<string, Place>; readonly problems: string[] } {
  const problems: string[] = [], places = new Map<string, Place>(), into = new Map<string, number>(), edges = new Map<string, Edge[]>();
  const arrows = parts.filter((p) => p.$type === "bpmn:SequenceFlow");
  const leaving = (part: Part): Flow[] => arrows.filter((a) => idOf(a["sourceRef"]) === part.id).flatMap((a) => {
    const to = idOf(a["targetRef"]), text = textOf(a["conditionExpression"]), asks = /^\s*(\w+)\s*=\s*"([^"]*)"\s*$/.exec(text ?? "");
    if (to === undefined) { problems.push(`${a.id}: it leads nowhere`); return []; }
    if (text !== undefined && !asks) problems.push(`${a.id}: a condition is written field = "word"`);
    into.set(to, (into.get(to) ?? 0) + 1);
    return [{ id: a.id, to, when: asks ? { field: asks[1]!, is: asks[2]! } : null }];
  });

  for (const part of parts) {
    for (const field of [...strange(part, KNOWN), ...partsIn(part["eventDefinitions"]).flatMap((e) => strange(e, AWAITS))]) problems.push(`${part.id}: Naive does not run "${field}"`);
    if (part.$type === "bpmn:SequenceFlow") {
      if (idOf(part["sourceRef"]) === undefined) problems.push(`${part.id}: it comes from nowhere`);
      continue;
    }
    const out = leaving(part), event = awaited(part);
    if (part.$type === "bpmn:BoundaryEvent") {
      const task = idOf(part["attachedToRef"]), [way, ...others] = out;
      if (!event || task === undefined || part["cancelActivity"] === false || !way || others.length > 0) {
        problems.push(`${part.id}: on the edge of a task Naive runs one message, time or error, which ends the task and leads to one place`);
      } else edges.set(task, [...(edges.get(task) ?? []), { id: part.id, ...event, to: way.to }]);
      continue;
    }
    const catches = part.$type === "bpmn:IntermediateCatchEvent";
    const kind = catches ? (event && event.on !== "error" ? event.on : undefined) : KINDS[part.$type];
    if (kind === undefined || (!catches && partsIn(part["eventDefinitions"]).length > 0)) {
      problems.push(`${part.id}: Naive does not run this kind of ${part.$type.replace("bpmn:", "")}`);
      continue;
    }
    places.set(part.id, { id: part.id, name: part.name ?? part.id, kind, out, into: 0, otherwise: idOf(part["default"]) ?? null, ms: event?.ms ?? 0, edges: [] });
  }
  for (const p of places.values()) places.set(p.id, { ...p, into: into.get(p.id) ?? 0, edges: edges.get(p.id) ?? [] });
  return { places, problems };
}

/** What is wrong with one place, by itself and with those it leads to. Pure. */
function problemsAt(chart: Chart, p: Place, steps: ReadonlySet<string> | undefined): string[] {
  const out: string[] = [], say = (problem: string): void => { out.push(`${p.id}: ${problem}`); };
  const right = p.kind === "end" ? p.out.length === 0 : GATEWAYS.has(p.kind) ? p.out.length > 0 : p.out.length === 1;
  if (!right) say(`${p.out.length} arrows leave it`);
  if (p.edges.length > 0 && p.kind !== "service" && p.kind !== "user") say("only a task has something on its edge");
  if (p.kind === "user" && p.edges.some((e) => e.on === "error")) say("a person's task has no error");
  if (p.edges.filter((e) => e.on === "error").length > 1) say("a task has one error at most");
  if (p.kind === "choice" && p.out.length > 1 && (p.otherwise === null || p.out.some((f) => (f.when === null) !== (f.id === p.otherwise)))) {
    say("every way out needs a condition, but one, which is the default");
  }
  if ((p.kind !== "choice" || p.out.length === 1) && p.out.some((f) => f.when)) say("only a choice between ways has a condition");
  if (p.kind === "first-of" && (p.out.length < 2 || p.out.some((f) => !waits(chart.places.get(f.to))))) say("it waits for two or more messages or times, each its own");
  if (p.kind === "service" && steps && !steps.has(p.id)) say("no program knows this step");
  if (p.kind === "parallel" && p.out.length > 1 && joinOf(chart, p) === null) say("its ways do not all come together in one place");
  return out;
}
const waits = (p: Place | undefined): boolean => (p?.kind === "message" || p?.kind === "time") && p.into === 1;

const nextOf = (p: Place): string[] => [...p.out.map((f) => f.to), ...p.edges.map((e) => e.to)];

/** The places nothing leads to, and those from which no end can be reached. Pure. */
function lost(chart: Chart): string[] {
  const all = [...chart.places.values()], reached = new Set([chart.start]), ending = new Set(all.filter((p) => p.kind === "end").map((p) => p.id));
  for (const id of reached) for (const to of nextOf(chart.places.get(id)!)) reached.add(to); // a set takes what is added while it is walked
  for (let before = -1; before !== ending.size;) {
    before = ending.size;
    for (const p of all) if (nextOf(p).some((to) => ending.has(to))) ending.add(p.id);
  }
  return [
    ...all.filter((p) => !reached.has(p.id)).map((p) => `${p.id}: nothing leads to it`),
    ...all.filter((p) => !ending.has(p.id)).map((p) => `${p.id}: from here it never ends`),
  ];
}

/**
 * Where the ways out of a parallel gateway meet again: the one join that every path of every way reaches, whole pairs inside
 * it passed over. Null when there is none, so a run never waits for a way that cannot come. `open` holds the splits this one is
 * inside: a way that goes back to one of them would begin its other ways a second time, so it never joins. Pure.
 */
export function joinOf(chart: Chart, split: Place, open: ReadonlySet<string> = new Set()): string | null {
  const joins = new Set<string>(), within = new Set([...open, split.id]);
  const meets = (id: string, seen: ReadonlySet<string>): boolean => {
    if (within.has(id)) return false;
    if (seen.has(id)) return true; // a circle inside one way
    const p = chart.places.get(id);
    if (!p || p.kind === "end") return false;
    if (p.kind === "parallel" && p.into > 1) { joins.add(id); return true; }
    const on = new Set([...seen, id]);
    if (p.kind === "parallel" && p.out.length > 1) {
      const inner = joinOf(chart, p, within);
      return inner !== null && chart.places.get(inner)!.out.every((f) => meets(f.to, new Set([...on, inner])));
    }
    return nextOf(p).every((to) => meets(to, on));
  };
  if (!split.out.every((f) => meets(f.to, new Set()))) return null;
  const [join, ...others] = [...joins];
  return join !== undefined && others.length === 0 && chart.places.get(join)!.into === split.out.length ? join : null;
}

/** Reads a chart. `steps` are the service tasks a program knows; without them, no step is asked for. */
export const readChart = Effect.fn("order.readChart")(function* (xml: string, steps?: ReadonlySet<string>) {
  const file = yield* Effect.tryPromise({
    try: () => new BpmnModdle().fromXML(xml) as Promise<Read>,
    catch: (e) => refuse([`the file: it is not BPMN (${e instanceof Error ? e.message.split("\n")[0] : String(e)})`]),
  });
  const unread = file.warnings.map((w) => `the file: ${w.message.split("\n")[0]}`);
  const [process, ...more] = partsIn(file.rootElement["rootElements"]).filter((r) => r.$type === "bpmn:Process");
  if (!process || more.length > 0) return yield* refuse([...unread, `the file: a chart holds one process, and this one holds ${process ? more.length + 1 : 0}`]);

  const { places, problems } = placesOf(partsIn(process["flowElements"])), starts = [...places.values()].filter((p) => p.kind === "start");
  if (starts.length !== 1) problems.push(`${process.id}: a chart has one start, and this one has ${starts.length}`);
  const chart: Chart = { id: process.id, start: starts[0]?.id ?? "", places };
  for (const p of places.values()) problems.push(...problemsAt(chart, p, steps));
  // Whether every place is reached can only be asked of a chart whose places could all be read.
  if (problems.length === 0) problems.push(...lost(chart));
  return unread.length + problems.length > 0 ? yield* refuse([...unread, ...problems]) : chart;
});

/** The name of one version of a chart: what its parts do, without their titles and the picture. A run keeps the one it began with. Pure. */
export const versionOf = (chart: Chart): string => createHash("sha256")
  .update(JSON.stringify([...chart.places.values()].map((p) => ({ ...p, name: "" })).toSorted((a, b) => (a.id < b.id ? -1 : 1))))
  .digest("hex").slice(0, 12);

/** The chart a run began with, among the versions this release carries. */
export const chartOf = (carried: readonly Chart[], version: string): Effect.Effect<Chart, ChartGone> => {
  const chart = carried.find((c) => versionOf(c) === version);
  return chart ? Effect.succeed(chart) : Effect.fail(new ChartGone({ version, message: `this release carries no chart of version ${version}, so the run that began with it does not go on` }));
};
