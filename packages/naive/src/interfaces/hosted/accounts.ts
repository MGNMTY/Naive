// Who is asking, before any box is reached: the account whose session a request carries. An account opens nothing inside a
// box, where every act and every read needs a key that box holds. It only keeps strangers from reaching one at all.
import { Context, Data, type Effect, type Option } from "effect";

/** The accounts did not answer. It is never read as "no such account". */
export class AccountsUnavailable extends Data.TaggedError("AccountsUnavailable")<{ readonly cause: unknown }> {}
export interface AccountsShape {
  /** The account signed in to by these headers, or none. */
  readonly who: (headers: Headers) => Effect.Effect<Option.Option<string>, AccountsUnavailable>;
}
export const Accounts = Context.Service<"naive/Accounts", AccountsShape>("naive/Accounts");
