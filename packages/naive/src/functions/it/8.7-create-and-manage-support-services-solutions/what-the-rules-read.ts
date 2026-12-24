import { Effect } from "effect";
import type { IoError } from "../../../core/effect/errors.ts";
import type { SupportCase } from "../../../records/types/records.d.ts";
import { recordsIn } from "../what-the-rules-read.ts";

/** Every support case the business holds. */
export const casesOf = (dir: string): Effect.Effect<SupportCase[], IoError, "kernel/Files"> =>
  Effect.map(recordsIn<SupportCase>(dir, "support/cases"), (all) => all.map((c) => c.record));
