// Signing in to Naive's page with Better Auth and a passkey (EE-363), on Postgres. A person who is signed in reads
// what waits for them and answers it. The sign-in ends after 12 hours, after
// an hour without use (./page.sql, `live`), and when they sign out.
//
// A person's first passkey is added with a link that their own key asked for (./first-passkey.ts), once, within 15 minutes, or
// at the end of signing up (./sign-up.ts). There the business begins at the moment the passkey is proved.
//
// Not built: a second passkey, and a way back when the only one is lost.
import { createHash } from "node:crypto";
import { passkey } from "@better-auth/passkey";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { APIError } from "better-auth/api";
import { Context, Effect, FiberSet, Layer, Redacted } from "effect";
import pg from "pg";
import { CannotRun, Refused } from "../../core/effect/errors.ts";
import type { Site } from "./statement.ts";

export const AUTH_PATH = "/api/auth";
/** Everything of Better Auth that can be reached from outside. */
export const OPEN: ReadonlySet<string> = new Set(["/passkey/generate-authenticate-options", "/passkey/verify-authentication", "/passkey/verify-registration", "/sign-out"].map((p) => `${AUTH_PATH}${p}`));
const SIGNED_IN_HOURS = 12;
const down = (cause: unknown) => new CannotRun({ message: "signing in did not work just now", cause });

/** Lets somebody in who signed up, by the secret that proved their address, and gives who they are. */
export type LetIn = (_secret: string) => Effect.Effect<string, CannotRun | Refused>;
/** Better Auth takes promises, so what it calls runs here and ends with the server. */
type Run = <A, E>(_work: Effect.Effect<A, E>) => Promise<A>;
const settings = (site: Site, secret: Redacted.Redacted, database: pg.Pool, letIn: LetIn, run: Run) => {
  const sha256 = (s: string): string => createHash("sha256").update(s).digest("hex");
  const refused = (message = "LINK_ENDED"): APIError => new APIError("FORBIDDEN", { code: "LINK_ENDED", message });
  type Person = { readonly id: string; readonly name: string };
  const one = (query: string, context: string) => Effect.tryPromise({ try: () => database.query<Person>(query, [context]).then(({ rows }) => rows[0]), catch: down });
  /** The person a link is for, or somebody who is signing up, while it is good. */
  const personOf = Effect.fn("page.personOf")(function* (context: string) {
    const linked = yield* one('select u.id, u.name from first_link l join "user" u on u.id = l.person where l.token_sha256 = $1 and l.until > clock_timestamp()', sha256(context));
    return linked ?? (yield* one("select id, name from comer($1)", context)) ?? (yield* Effect.fail(refused()));
  });
  /** Adding the passkey uses the link up, or lets the person in. */
  const usedBy = Effect.fn("page.usedBy")(function* (context: string) {
    const linked = yield* one("delete from first_link where token_sha256 = $1 and until > clock_timestamp() returning person as id, person as name", sha256(context));
    return { userId: linked?.id ?? (yield* letIn(context).pipe(Effect.catchTag("Refused", (e) => Effect.fail(refused(e.message))))) };
  });
  return {
    appName: "Naive", baseURL: site.origin, basePath: AUTH_PATH, secret: Redacted.value(secret), database, trustedOrigins: [site.origin],
    telemetry: { enabled: false }, logger: { disabled: true },
    advanced: { cookiePrefix: "naive-page", useSecureCookies: site.origin.startsWith("https:"), ipAddress: { disableIpTracking: true }, defaultCookieAttributes: { sameSite: "strict", httpOnly: true } },
    session: { expiresIn: SIGNED_IN_HOURS * 3600, disableSessionRefresh: true },
    verification: { storeIdentifier: "hashed" },
    plugins: [passkey({
      rpID: site.domain, rpName: "Naive", origin: site.origin,
      // Required, not preferred: the passkey is the only proof, so the device must check that it is the person.
      authenticatorSelection: { residentKey: "required", userVerification: "required" },
      registration: {
        requireSession: false,
        resolveUser: ({ context }) => run(personOf(context ?? "")),
        afterVerification: ({ context }) => run(usedBy(context ?? "")),
      },
    })],
  } satisfies BetterAuthOptions;
};

export type SignInShape = {
  /** The token of the sign-in a browser holds, and whose it is, or null. */
  readonly who: (_cookie: string) => Effect.Effect<{ readonly person: string; readonly token: string } | null, CannotRun>;
  /** What a browser needs to make the passkey of the person a link is for, and the cookie that goes with it. */
  readonly first: (_secret: string) => Effect.Effect<{ readonly options: unknown; readonly cookies: readonly string[] }, CannotRun | Refused>;
  readonly handle: (_request: Request) => Effect.Effect<Response, CannotRun>;
};
export const SignIn = Context.Service<"naive/PageSignIn", SignInShape>("naive/PageSignIn");
const ended = new Refused({ rule: "link-ended", message: "This link was used already, or its 15 minutes are over. Ask for a new one in your terminal." });

export const SignInLive = (site: Site, secret: Redacted.Redacted, url: Redacted.Redacted, letIn: LetIn) => Layer.effect(SignIn, Effect.gen(function* () {
  if (Redacted.value(secret).length < 32) return yield* new CannotRun({ message: "NAIVE_SIGN_IN_SECRET needs 32 characters or more" });
  const pool = yield* Effect.acquireRelease(Effect.sync(() => new pg.Pool({ connectionString: Redacted.value(url), options: "-c search_path=sign_in", max: 4 })), (p) => Effect.promise(() => p.end()));
  const auth = betterAuth(settings(site, secret, pool, letIn, yield* FiberSet.makeRuntimePromise()));
  return {
    who: (cookie) => Effect.tryPromise({ try: () => auth.api.getSession({ headers: new Headers({ cookie }) }), catch: down }).pipe(
      Effect.flatMap((s) => s === null ? Effect.succeed(null) : Effect.tryPromise({ try: () => pool.query<{ used: boolean | null }>("select used($1) as used", [s.session.token]), catch: down }).pipe(
        Effect.map(({ rows: [row] }) => row?.used ? { person: s.user.id, token: s.session.token } : null)))),
    first: (context) => Effect.tryPromise({ try: () => auth.api.generatePasskeyRegistrationOptions({ query: { context }, headers: new Headers(), returnHeaders: true }), catch: (e) => e instanceof APIError && e.body?.code === "LINK_ENDED" ? ended : down(e) }).pipe(
      Effect.map((made) => ({ options: made.response, cookies: made.headers.getSetCookie() }))),
    handle: (request) => Effect.tryPromise({ try: () => auth.handler(request), catch: down }),
  };
}));
