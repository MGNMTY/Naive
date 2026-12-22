// Naive's tagged errors (EE-125): the kernel's (EE-511), and the one error that is Naive's own, a failed deploy.
import { Data } from "effect";
import { isKernelError, type KernelError } from "../../../../kernel/src/ports/errors.ts";

export * from "../../../../kernel/src/ports/errors.ts";

/** A deploy host did not take the bytes, or could not be read back (`naive publish`, the Deployer service). */
export class DeployFailed extends Data.TaggedError("DeployFailed")<{ readonly channel: string; readonly message: string; readonly cause?: unknown }> {}

export type NaiveError = KernelError | DeployFailed;

/**
 * Whether a thrown value is one of Naive's tagged errors. An edge that lifts a Promise back into an Effect reads it,
 * so a rejection that came from a Naive Effect becomes a failure again and anything else stays a defect.
 */
export const isNaiveError = (e: unknown): e is NaiveError =>
  isKernelError(e) || (typeof e === "object" && e !== null && "_tag" in e && (e as { _tag: unknown })._tag === "DeployFailed");
