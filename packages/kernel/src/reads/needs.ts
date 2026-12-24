/** What stops while a service outside the kernel is down: read off the kinds and the nodes, and kept nowhere (EE-497). */
import type { MachineTable } from "../machine/machine.ts";

/**
 * Whether a node with these states active may still take an event, by the rows of its kind alone. A guard may yet
 * refuse it, and a move into a state counts every state inside it, so this says too much before it says too little. Pure.
 */
export const mayStill = ({ states, moves }: Pick<MachineTable, "states" | "moves">, active: readonly string[], event: string): boolean => {
  const shape = new Map(states.map(({ s, nested }) => [s, nested]));
  const up = (s: string | undefined): readonly string[] => (s === undefined ? [] : [s, ...up(shape.get(s)?.parent)]);
  const inside = (s: string) => states.flatMap((t) => (up(t.s).includes(s) ? [t.s] : []));
  const reached = new Set(active);
  // A set visits what is added to it on the way.
  for (const s of reached) for (const { from, on, to } of moves) {
    if (from !== s) continue;
    if (on === event) return true;
    // Coming into one region of a parallel state from outside that region may start the others.
    if (to !== "same") up(to).forEach((x, i, path) => (i === 0 || (shape.get(x)?.type === "parallel" && !up(from).includes(path[i - 1]!)) ? inside(x) : [x]).forEach((y) => reached.add(y)));
  }
  return false;
};
