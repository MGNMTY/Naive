// Charts for order-test.ts: small ones written in a line, charts put together by chance with what they should do, and the
// same chart run on bpmn-engine, which other people wrote.
import { EventEmitter } from "node:events";
import { Engine } from "bpmn-engine";
import type { Facts } from "./walk.ts";

const NAMESPACES = 'xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"';
/** A chart file around the parts of one process. */
export const file = (parts: string): string => `<definitions ${NAMESPACES} id="d" targetNamespace="x"><process id="p" isExecutable="true">${parts}</process></definitions>`;
/** An arrow, with a condition when it has one. */
export const arrow = (from: string, to: string, when = ""): string =>
  `<sequenceFlow id="${from}-${to}" sourceRef="${from}" targetRef="${to}">${when && `<conditionExpression xsi:type="tFormalExpression">${when}</conditionExpression>`}</sequenceFlow>`;
/** Several arrows, written `a > b`, separated by spaces around each `>` and commas between them. */
export const arrows = (text: string): string => text.split(",").map((one) => { const [from = "", to = ""] = one.split(">").map((w) => w.trim()); return arrow(from, to); }).join("");
export const service = (id: string): string => `<serviceTask id="${id}"/>`;
export const START = '<startEvent id="start"/>', END = '<endEvent id="end"/>';

/** What each service task gives back, by its id and how often it was done. */
export type Gives = Readonly<Record<string, (_visit: number) => Facts>>;
export interface Drawn { readonly xml: string; readonly gives: Gives; readonly does: readonly string[] }

/** A piece of a chart with one way in and one way out, and what doing it would do. */
interface Piece { readonly first: string; readonly last: string; readonly play: () => void }

/**
 * A chart put together by chance from single steps, rows, choices, ways side by side and circles, up to `deepest` inside
 * each other. `does` is what it has to do, worked out from how it was put together and by no engine.
 */
export function byChance(seed: number, deepest: number): Drawn {
  let state = seed, made = 0, xml = "";
  const pick = (n: number): number => { state = (state * 1103515245 + 12345) % 2147483648; return Math.floor((state / 2147483648) * n); };
  const name = (letter: string): string => `${letter}${++made}`;
  const gives: Record<string, (_visit: number) => Facts> = {}, does: string[] = [], done = new Map<string, number>(), known: Record<string, string> = {};

  const step = (give: (_visit: number) => Facts = () => ({})): Piece => {
    const id = name("t");
    xml += service(id);
    gives[id] = give;
    return { first: id, last: id, play: () => { const visit = (done.get(id) ?? 0) + 1; done.set(id, visit); does.push(id); Object.assign(known, give(visit)); } };
  };
  const row = (deep: number): Piece => {
    const a = piece(deep), b = piece(deep);
    xml += arrow(a.last, b.first);
    return { first: a.first, last: b.last, play: () => { a.play(); b.play(); } };
  };
  const choice = (deep: number): Piece => {
    const word = name("w"), said = String(pick(3)), asks = step(() => ({ [word]: said })), split = name("x"), join = name("x"), a = piece(deep), b = piece(deep);
    xml += `<exclusiveGateway id="${split}" default="${split}-${b.first}"/><exclusiveGateway id="${join}"/>`
      + arrow(asks.last, split) + arrow(split, a.first, `${word} = "0"`) + arrow(split, b.first) + arrow(a.last, join) + arrow(b.last, join);
    return { first: asks.first, last: join, play: () => { asks.play(); (known[word] === "0" ? a : b).play(); } };
  };
  const sideBySide = (deep: number): Piece => {
    const split = name("a"), join = name("a"), ways = Array.from({ length: 2 + pick(2) }, () => piece(deep));
    xml += `<parallelGateway id="${split}"/><parallelGateway id="${join}"/>${ways.map((w) => arrow(split, w.first) + arrow(w.last, join)).join("")}`;
    return { first: split, last: join, play: () => { for (const w of ways) w.play(); } };
  };
  const circle = (deep: number): Piece => {
    const word = name("w"), times = 1 + pick(3), begin = name("x"), inside = piece(deep), asks = step((visit) => ({ [word]: visit % times === 0 ? "out" : "again" })), turn = name("x"), out = name("x");
    xml += `<exclusiveGateway id="${begin}"/><exclusiveGateway id="${turn}" default="${turn}-${begin}"/><exclusiveGateway id="${out}"/>`
      + arrow(begin, inside.first) + arrow(inside.last, asks.first) + arrow(asks.last, turn) + arrow(turn, begin) + arrow(turn, out, `${word} = "out"`);
    return { first: begin, last: out, play: () => { do { inside.play(); asks.play(); } while (known[word] !== "out"); } };
  };
  const piece = (deep: number): Piece => {
    const make = deep === 0 ? undefined : [undefined, row, choice, sideBySide, circle][pick(5)];
    return make ? make(deep - 1) : step();
  };

  const whole = piece(deepest);
  whole.play();
  return { xml: file(`${START}${arrow("start", whole.first)}${xml}${arrow(whole.last, "end")}${END}`), gives, does };
}

interface Behaving { readonly type: string; readonly id: string; readonly behaviour: Record<string, unknown> }
interface Waiting { readonly id: string; readonly signal: () => void }

/** Runs a chart on bpmn-engine, and gives back each place it finished, in order. `answers` are the messages, given when they are waited for. */
export async function onBpmnEngine(xml: string, gives: Gives, answers: Readonly<Record<string, Facts>> = {}): Promise<readonly string[]> {
  const facts: Record<string, string> = {}, passed: string[] = [], done = new Map<string, number>();
  const visit = (id: string): number => { const n = (done.get(id) ?? 0) + 1; done.set(id, n); return n; };
  const options = {
    name: "the same chart", source: xml,
    expressions: { resolveExpression: (text: unknown) => { const m = /^\s*(\w+)\s*=\s*"([^"]*)"\s*$/.exec(String(text)); return m ? facts[m[1]!] === m[2] : text; } },
    extensions: {
      steps: (task: Behaving) => {
        if (task.type !== "bpmn:ServiceTask") return;
        task.behaviour["Service"] = function Service() {
          return { execute: (_message: unknown, back: (_error: unknown, _given?: unknown) => void) => { Object.assign(facts, gives[task.id]!(visit(task.id))); back(null, true); } };
        };
      },
    },
  };
  const listener = new EventEmitter();
  listener.on("activity.end", (place: { readonly id: string }) => { passed.push(place.id); });
  listener.on("activity.wait", (place: Waiting) => { const said = answers[place.id]; if (said) { Object.assign(facts, said); place.signal(); } });
  const engine = new Engine(options as unknown as ConstructorParameters<typeof Engine>[0]);
  await new Promise<void>((resolve, reject) => { void engine.execute({ listener } as unknown as Parameters<typeof engine.execute>[0], (error: unknown) => { if (error) reject(error as Error); else resolve(); }); });
  return passed;
}
