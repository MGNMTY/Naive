// What the platform is asked and what it says, in one shape: a signed envelope comes in, and JSON goes out, with a rule and a
// sentence when it is refused.
import { Cause, Effect, Option, Schema } from "effect";
import { Envelope, IdReused, OverLimit, SubjectMoved } from "../../../../kernel/src/ports/timeline.ts";
import { Refused } from "../../core/effect/errors.ts";
import { KeyInactive, Unsigned } from "./authority.ts";

export type RefusedBody = { readonly refused: string; readonly message: string };
/** The status of each rule that is not an act's own fault (422). */
const STATUS: Readonly<Record<string, number>> = {
  malformed: 400, "no-account": 401, unnamed: 401, unsigned: 401, "key-inactive": 401,
  authority: 403, approval: 403, "step-up": 403, "another-box": 403, "not-in-this-business": 403,
  "no-such-path": 404, "no-such-business": 404, "no-such-type": 404, "no-such-record": 404,
  stale: 409, "id-reused": 409, "has-space": 409, "no-space": 409, "someone-elses": 409, "too-many": 409, erased: 410, "no-length": 411, "too-large": 413, "not-now": 503,
};
const statusOf = (rule: string): number => STATUS[rule] ?? (rule.startsWith("identity-") ? 401 : 422);
export const answer = (body: object, status = 200): Response => Response.json(body, { status, headers: { "cache-control": "no-store" } });
export const refusal = (rule: string, message: string): Response => answer({ refused: rule, message } satisfies RefusedBody, statusOf(rule));
/** What anyone is told when something the platform stands on does not answer. The reason goes to the platform's own log. */
export const notNow = (): Response => refusal("not-now", "this cannot be answered now; send the same again");
export const noBusiness = (box: string): Response => refusal("no-such-business", `there is no business ${box}`);

/** A signed envelope as it came over the wire, and nothing beside it. */
export const readEnvelope = Schema.decodeUnknownOption(Schema.fromJsonString(Envelope), { onExcessProperty: "error" });
/** The path of a founding, and of the question whether a box is founded. The front takes a founding to the platform's own
 *  object and lets the question through to nobody (front.ts). */
export const FOUND = "found";

/** What a refusal tells whoever asked, or null for what is the platform's own trouble. */
const told = (e: unknown): Response | null =>
  e instanceof Refused ? refusal(e.rule, e.message)
    : e instanceof Unsigned ? refusal("unsigned", e.why)
      : e instanceof KeyInactive ? refusal("key-inactive", `${e.key} is not active, so what it signs does not count`)
        : e instanceof SubjectMoved ? refusal("stale", `${e.node} was read at ${e.seen} and is at ${e.now} now; read it again`)
          : e instanceof IdReused ? refusal("id-reused", `${e.id} is the id of another act`)
            : e instanceof OverLimit ? refusal("too-large", `an act holds ${e.limit} bytes at most, and this one has ${e.bytes}`) : null;
/** The answer to one request, whatever went wrong. The reason of the platform's own trouble goes to its log: it holds names of
 *  keys and records, never what one says. */
export const answered = <E>(object: string, work: Effect.Effect<Response, E>): Effect.Effect<Response> => work.pipe(Effect.catchCause((cause) => {
  const said = told(Option.getOrNull(Cause.findErrorOption(cause)));
  return said ? Effect.succeed(said) : Effect.as(Effect.logWarning("an object could not answer", object, Cause.pretty(cause)), notNow());
}));
