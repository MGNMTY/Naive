// The goals of a system as sub-alphas of Essence (EE-805). STUB: the types are here, the function bodies are empty and filled in a later commit.
import { createHash } from "node:crypto";
import { Schema } from "effect";
import type { Alpha } from "../../../statechart/src/alpha.ts";

export const Yes = Schema.Struct({ by: Schema.String, said: Schema.String, to: Schema.String });
export type Yes = typeof Yes.Type;
export const Target = Schema.Union([Schema.Struct({ atLeast: Schema.Number }), Schema.Struct({ atMost: Schema.Number })]);
export type Target = typeof Target.Type;
export const Reading = Schema.Struct({ on: Schema.String, value: Schema.Number, from: Schema.String, for: Schema.String });
export type Reading = typeof Reading.Type;
export const Objective = Schema.Struct({
  id: Schema.String, words: Schema.String, measure: Schema.String,
  target: Schema.optional(Target), by: Schema.optional(Schema.String), yes: Schema.optional(Yes),
  readings: Schema.Array(Reading),
});
export type Objective = typeof Objective.Type;
export const Goal = Schema.Struct({ id: Schema.String, words: Schema.String, yes: Schema.optional(Yes), objectives: Schema.Array(Objective) });
export type Goal = typeof Goal.Type;
export const Goals = Schema.Struct({ vision: Schema.optional(Schema.Struct({ words: Schema.String, yes: Schema.optional(Yes) })), goals: Schema.Array(Goal) });
export type Goals = typeof Goals.Type;
export const Part = Schema.Struct({ name: Schema.String, serves: Schema.optional(Schema.Struct({ goal: Schema.String, to: Schema.String })) });
export type Part = typeof Part.Type;

export const digest = (x: unknown): string => "";
export const ofObjective = (o: Objective): string => "";
export const agreedAs = (g: Goal, o: Objective): string => "";

export interface GoalFacts { readonly goal: Goal; readonly parts: readonly Part[]; readonly today: string }

export const GOAL: Alpha<GoalFacts> = { name: "Goal", states: [] };
export const goalState = (f: GoalFacts): string | null => null;

export const ANSWERS: readonly { thing: string; state: string; item: string; needs: string; vision?: true }[] = [];

export const answered = (g: Goals, parts: readonly Part[], today: string): { thing: string; state: string; item: string; why: string | null }[] => [];

export const next = (g: Goals, parts: readonly Part[], today: string): string => "";

export const lines = (g: Goals, parts: readonly Part[], today: string): string[] => [];

export const keyOf = (thing: string, state: string, item: string): string => "";
