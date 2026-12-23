// How far the loop goes on its own for one program, from what a person set in naive.config.json (EE-183). Pure.
//
//   modeFor({ mode: "ask" }, "strategy/1.1.1")                     // { mode: "ask", from: "venture" }
//   modeOver(loops)("strategy/1.1.1", nodes)                       // the same, as the loop occurrence kind asks it

import { asProgram } from "./prerequisites.ts";
import type { CoveringBox } from "./due.ts";
import { MODES, type Mode, type ModeRule } from "./kinds/loop-occurrence.ts";

export { MODES };
export type LoopMode = Mode;
/** How often a start the harness refused is asked again, and how long the tick waits between asks. */
export type RetryConfig = { attempts: number; first: string; cap: string; factor: number };
/** `loops` in naive.config.json. */
export type LoopConfig = { mode?: LoopMode; functions?: Record<string, LoopMode>; workflows?: Record<string, LoopMode>; retry?: Partial<RetryConfig>; set_by?: { person: string; at: string } };
export type ModeFrom = "workflow" | "time-box" | "function" | "venture" | "default";
export const isMode = (m: unknown): m is LoopMode => typeof m === "string" && (MODES as readonly string[]).includes(m);

/** The mode for one workflow: workflow, then the open time box that covers it, then function, then venture, then manual. A time box's mode counts only with the person who set it. */
export function modeFor(cfg: LoopConfig | undefined, workflow: string, box: CoveringBox | null = null): { mode: LoopMode; from: ModeFrom } {
  const fn = workflow.split("/")[0];
  const w = cfg?.workflows?.[workflow], f = cfg?.functions?.[fn];
  if (isMode(w)) return { mode: w, from: "workflow" };
  if (box && isMode(box.loop_mode) && box.set_by) return { mode: box.loop_mode, from: "time-box" };
  if (isMode(f)) return { mode: f, from: "function" };
  if (isMode(cfg?.mode)) return { mode: cfg.mode, from: "venture" };
  return { mode: "manual", from: "default" };
}

/**
 * The mode of a program at the kernel's door. A mode past manual counts only with the person who set it. An open
 * campaign or sprint sets no mode here, because it has no node yet (not built).
 */
export const modeOver = (loops: LoopConfig | undefined): ModeRule => {
  const cfg = loops?.set_by?.person?.trim() ? { ...loops, workflows: Object.fromEntries(Object.entries(loops.workflows ?? {}).map(([k, m]) => [asProgram(k), m])) } : undefined;
  return (workflow) => modeFor(cfg, asProgram(workflow)).mode;
};
