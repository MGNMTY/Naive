// Work that goes on after the answer was given: a letter whose sending would say something, and the sweep. On Workers a
// request must say so, or its work ends with its answer.
import { Context, type Effect } from "effect";

export class Later extends Context.Service<Later, (work: Effect.Effect<unknown, unknown>) => Effect.Effect<void>>()("hosted/Later") {}
