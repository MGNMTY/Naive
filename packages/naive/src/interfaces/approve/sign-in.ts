// Signing in to the approval page, with Better Auth and a passkey (EE-363). Signing in only lets a person read what waits for
// them. Each yes or no asks the passkey again (./approvals.ts), so a stolen sign-in decides nothing.
// It can sign in and out, and nothing else: a passkey is added where people sign up, never here, because whoever stole a sign-in
// could otherwise add a passkey of their own.
import { passkey } from "@better-auth/passkey";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { Context, Effect, Layer, Redacted } from "effect";
import pg from "pg";
import { CannotRun } from "../../core/effect/errors.ts";
import type { Site } from "./question.ts";

export const AUTH_PATH = "/api/auth";
/** Everything of Better Auth that can be reached from outside. */
export const OPEN: ReadonlySet<string> = new Set(["/passkey/generate-authenticate-options", "/passkey/verify-authentication", "/sign-out"].map((p) => `${AUTH_PATH}${p}`));
const SIGNED_IN_DAYS = 7;

export const settings = (site: Site, secret: Redacted.Redacted<string>, database: BetterAuthOptions["database"]) => ({
  appName: "Naive", baseURL: site.origin, basePath: AUTH_PATH, secret: Redacted.value(secret), database, trustedOrigins: [site.origin],
  telemetry: { enabled: false }, logger: { disabled: true },
  advanced: { cookiePrefix: "naive-approve", useSecureCookies: site.origin.startsWith("https:"), ipAddress: { disableIpTracking: true }, defaultCookieAttributes: { sameSite: "strict", httpOnly: true } },
  session: { expiresIn: SIGNED_IN_DAYS * 86_400, disableSessionRefresh: true },
  verification: { storeIdentifier: "hashed" },
} satisfies BetterAuthOptions);
/** The passkeys' own settings, which the place that adds them must share. */
export const passkeySettings = (site: Site) => ({ rpID: site.domain, rpName: "Naive", origin: site.origin, authenticatorSelection: { residentKey: "required", userVerification: "required" } } as const);
export const poolOf = (url: Redacted.Redacted<string>) => Effect.acquireRelease(
  Effect.sync(() => new pg.Pool({ connectionString: Redacted.value(url), options: "-c search_path=sign_in", max: 4 })), (pool) => Effect.promise(() => pool.end()));

export type SignInShape = {
  /** The person a browser is signed in as, or null. */
  readonly who: (_cookie: string) => Effect.Effect<string | null, CannotRun>;
  readonly handle: (_request: Request) => Effect.Effect<Response, CannotRun>;
};
export const SignIn = Context.Service<"naive/SignIn", SignInShape>("naive/SignIn");
const down = (cause: unknown) => new CannotRun({ message: "signing in did not work just now", cause });

export const SignInLive = (site: Site, secret: Redacted.Redacted<string>, url: Redacted.Redacted<string>) => Layer.effect(SignIn, Effect.gen(function* () {
  const auth = betterAuth({ ...settings(site, secret, yield* poolOf(url)), plugins: [passkey(passkeySettings(site))] });
  return {
    who: (cookie) => Effect.tryPromise({ try: () => auth.api.getSession({ headers: new Headers({ cookie }) }), catch: down }).pipe(Effect.map((s) => s?.user.id ?? null)),
    handle: (request) => Effect.tryPromise({ try: () => auth.handler(request), catch: down }),
  };
}));
