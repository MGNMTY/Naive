// Better Auth's settings for the Naive platform (EE-363, D13). Everything that keeps the design's promises is here:
// no password, no outside sign-in, no organization plugin, no network address, no browser name, no readable address,
// no working secret in the database, and no key that can sign in the database.
//
// `tables.ts` lists every table and column these settings make, and its test fails when one appears that is not listed.
import { createPublicKey } from "node:crypto";
import { mcp } from "@better-auth/mcp";
import { passkey } from "@better-auth/passkey";
import { betterAuth, type BetterAuthOptions } from "better-auth";
import { APIError } from "better-auth/api";
import { deviceAuthorization, emailOTP, jwt } from "better-auth/plugins";
import { Redacted, Schema } from "effect";
import { CODE_MINUTES, CODE_TRIES, LINK_MINUTES, SESSION_DAYS } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { mac } from "./seal.ts";

/** The one client that may use the device grant: Naive's own command line. */
export const COMMAND_LINE = "naive-command-line";
/** The name of an account's first passkey. The database allows one row of this name per account (migrations/0002). */
export const FIRST_PASSKEY = "first";
/** The name of each later one, and of one that was made on the page and that nobody at the command line said yes to yet. */
export const FURTHER_PASSKEY = "further";
export const WAITING_PASSKEY = "waiting";
/** What an assistant may ask for. `offline_access` lets it stay connected without asking again. */
export const SCOPES = ["me:read", "offline_access"] as const;
export const API_PATH = "/api/auth";
export const PASSKEY_PAGE = "/passkey";
export const ALLOW_PAGE = "/allow";
export const MCP_PATH = "/mcp";

/** Where this platform is. The passkey domain ties every passkey to itself: changing it later strands them all. */
export type Site = { readonly origin: string; readonly passkeyDomain: string };
export type Keys = {
  /** Better Auth's secret, and the key of the seals. */
  readonly accounts: Redacted.Redacted<string>;
  /** The key of the address hash. Changing it makes every account unfindable by its address. */
  readonly address: Redacted.Redacted<string>;
  /** The private key, as a JSON Web Key with a `kid`, that signs an assistant's access tokens. */
  readonly signing: Redacted.Redacted<string>;
};

const SigningKey = Schema.fromJsonString(Schema.Struct({ kty: Schema.Literal("OKP"), crv: Schema.Literal("Ed25519"), x: Schema.String, d: Schema.String, kid: Schema.NonEmptyString }));

/** The keyring Better Auth reads instead of its `jwks` table, so no key that can sign is ever in the database. */
const keyring = (signing: Redacted.Redacted<string>) => {
  const { d, ...pub } = Schema.decodeUnknownSync(SigningKey)(Redacted.value(signing));
  return [{ id: pub.kid, alg: "EdDSA" as const, crv: "Ed25519" as const, publicKey: JSON.stringify(pub), privateKey: JSON.stringify({ ...pub, d }), createdAt: new Date(0) }];
};

/** The public half of the key that signs an assistant's tokens, base64 of its SPKI DER bytes, for what a passkey approves. */
export const tokenKeyOf = (signing: Redacted.Redacted<string>): string => {
  const { kty, crv, x } = Schema.decodeUnknownSync(SigningKey)(Redacted.value(signing));
  return createPublicKey({ key: { kty, crv, x }, format: "jwk" }).export({ format: "der", type: "spki" }).toString("base64");
};

const refused = (code: string): APIError => new APIError("FORBIDDEN", { code, message: code });

/** The rows Better Auth's adapter gives back for the two models a new passkey is judged on. */
type Rows = { readonly findOne: <T>(q: { model: string; where: { field: string; value: string }[] }) => Promise<T | null>; readonly findMany: <T>(q: { model: string; where: { field: string; value: string }[] }) => Promise<T[]> };
export type DeviceRow = { readonly userId: string | null; readonly userCode: string; readonly status: string; readonly expiresAt: Date | string };

/** What a page adds a passkey for: the first one, for somebody who only read a mail, or one more, for somebody signed in. */
export const addingFor = (does: "signs-in" | "adds", userCode: string): string => `${does}/${userCode}`;

/** The account a new passkey is for, while its request stands. A mailed code adds the first one and never another. */
const accountFor = (rows: Rows, adding: string | null | undefined): Promise<string> => {
  const [does, userCode = ""] = (adding ?? "").split("/");
  return rows.findOne<DeviceRow>({ model: "deviceCode", where: [{ field: "userCode", value: userCode }] }).then((row) => {
    if (!row?.userId || row.status !== "pending" || new Date(row.expiresAt).getTime() <= Date.now()) throw refused("LINK_ENDED");
    const account = row.userId;
    return rows.findMany<{ name: string }>({ model: "passkey", where: [{ field: "userId", value: account }] }).then((all) => {
      if (does !== "adds" && all.some((p) => p.name !== WAITING_PASSKEY)) throw refused("HAS_PASSKEY");
      return account;
    });
  });
};

export const settings = (site: Site, keys: Keys, database: BetterAuthOptions["database"]) => {
  const secret = Redacted.value(keys.accounts);
  return {
    appName: "Naive",
    baseURL: site.origin,
    basePath: API_PATH,
    secret,
    database,
    trustedOrigins: [site.origin],
    telemetry: { enabled: false },
    logger: { disabled: true },
    // The platform limits what it opens itself (limits.ts); Better Auth's own limiter would key on the network address.
    rateLimit: { enabled: false },
    advanced: { cookiePrefix: "naive", useSecureCookies: site.origin.startsWith("https:"), ipAddress: { disableIpTracking: true } },
    session: { expiresIn: SESSION_DAYS * 86_400, disableSessionRefresh: true },
    verification: { storeInDatabase: true, storeIdentifier: "hashed" },
    disabledPaths: ["/token"],
    plugins: [
      emailOTP({
        otpLength: 6,
        expiresIn: CODE_MINUTES * 60,
        allowedAttempts: CODE_TRIES,
        // Better Auth's own "hashed" is a plain hash, and a plain hash of six digits is undone by trying a million.
        storeOTP: { hash: (code: string) => mac(keys.accounts, `naive/code/${code}`) },
        sendVerificationOTP: () => Promise.reject(refused("CODES_ARE_SENT_BY_THE_PLATFORM")),
      }),
      passkey({
        rpID: site.passkeyDomain,
        rpName: "Naive",
        origin: site.origin,
        // Required, not preferred: the passkey is the only proof, so the device must check that it is the person.
        authenticatorSelection: { residentKey: "required", userVerification: "required" },
        registration: {
          requireSession: false,
          resolveUser: ({ ctx, context }) => accountFor(ctx.context.adapter, context).then((id) => ({ id, name: `Naive account, made ${new Date().toISOString().slice(0, 10)}` })),
          afterVerification: ({ ctx, context }) => accountFor(ctx.context.adapter, context).then((userId) => ({ userId, name: WAITING_PASSKEY })),
        },
      }),
      deviceAuthorization({ verificationUri: PASSKEY_PAGE, expiresIn: `${LINK_MINUTES}m`, interval: "1s", validateClient: (id) => id === COMMAND_LINE }),
      jwt({
        disableSettingJwtHeader: true,
        jwks: { keyPairConfig: { alg: "EdDSA", crv: "Ed25519" }, disablePrivateKeyEncryption: true },
        adapter: { getJwks: () => Promise.resolve(keyring(keys.signing)) },
      }),
      mcp({
        loginPage: PASSKEY_PAGE,
        consentPage: ALLOW_PAGE,
        resource: `${site.origin}${MCP_PATH}`,
        scopes: [...SCOPES],
        accessTokenExpiresIn: 900,
        refreshTokenReuseInterval: 0,
        // An assistant introduces itself (RFC 7591). Client ID Metadata Documents, which MCP prefers since 2026-07-28,
        // need a fetch on Workers that pins addresses, and are not built.
        allowDynamicClientRegistration: true,
        allowUnauthenticatedClientRegistration: true,
        clientRegistrationDefaultApplicationType: "infer",
        clientRegistrationDefaultScopes: [...SCOPES],
      }),
    ],
  } satisfies BetterAuthOptions;
};

export const makeAuth = (site: Site, keys: Keys, database: BetterAuthOptions["database"]) => betterAuth(settings(site, keys, database));
export type Auth = ReturnType<typeof makeAuth>;
