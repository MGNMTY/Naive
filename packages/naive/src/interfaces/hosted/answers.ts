// What the platform says to a request, in one shape: JSON, with a rule and a sentence when it is refused. Pure.

export type RefusedBody = { readonly refused: string; readonly message: string };
/** The status of each rule that is not an act's own fault (422). */
const STATUS: Readonly<Record<string, number>> = {
  malformed: 400, "no-account": 401, unnamed: 401, unsigned: 401, "key-inactive": 401,
  authority: 403, "another-box": 403, "not-in-this-business": 403,
  "no-such-path": 404, "no-such-business": 404, "no-such-type": 404, "no-such-record": 404,
  stale: 409, "id-reused": 409, erased: 410, "no-length": 411, "too-large": 413, "not-now": 503,
};
const statusOf = (rule: string): number => STATUS[rule] ?? (rule.startsWith("identity-") ? 401 : 422);
export const answer = (body: object, status = 200): Response => Response.json(body, { status, headers: { "cache-control": "no-store" } });
export const refusal = (rule: string, message: string): Response => answer({ refused: rule, message } satisfies RefusedBody, statusOf(rule));
/** What anyone is told when something the platform stands on does not answer. The reason goes to the platform's own log. */
export const notNow = (): Response => refusal("not-now", "this cannot be answered now; send the same again");
export const noBusiness = (box: string): Response => refusal("no-such-business", `there is no business ${box}`);
