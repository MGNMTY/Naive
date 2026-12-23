// Every table and column of the accounts database, and what each may hold (D13). The database never holds an address
// anyone can read, a person's name, an organization's name, a role, a password, an outside service's token, a network
// address, a browser's name, or a key that can sign. The test (tests/tables-test.ts) fails on a table or column that is
// not here, so an upgrade of Better Auth cannot add one unseen, and it holds every value of a full run to its kind.

/**
 * What a column may hold.
 *   id         a random id, of a row here or of a passkey
 *   hash       a keyed or one-way hash
 *   stored     a random value that is useless alone: what the platform hands out carries a seal over it (seal.ts)
 *   public-key a key that checks and cannot sign
 *   time, number, yes-no
 *   word       one of a few words the code itself writes
 *   assistant  what an assistant said about itself when it connected: its name and where it is sent back to
 *   answer     what a passkey answered to one statement: proof of a touch, and useless without the key it was about
 *   statement  what a passkey is asked to say about another passkey: that one's public half, and since when
 *   challenge  one passkey question, gone when it is answered or after five minutes
 *   empty      a column Better Auth has and the platform never fills
 */
export type Kind = "id" | "hash" | "stored" | "public-key" | "time" | "number" | "yes-no" | "word" | "assistant" | "answer" | "statement" | "challenge" | "empty";

export const TABLES: Readonly<Record<string, Readonly<Record<string, Kind>>>> = {
  /** The account. `email` is a keyed hash in the shape of an address. */
  user: { id: "id", name: "empty", email: "hash", emailVerified: "yes-no", image: "empty", createdAt: "time", updatedAt: "time" },
  session: { id: "id", expiresAt: "time", token: "stored", createdAt: "time", updatedAt: "time", ipAddress: "empty", userAgent: "empty", userId: "id" },
  /** Better Auth's table for passwords and outside sign-ins. The platform has neither, so it stays empty. */
  account: { id: "empty", accountId: "empty", providerId: "empty", userId: "empty", accessToken: "empty", refreshToken: "empty", idToken: "empty", accessTokenExpiresAt: "empty", refreshTokenExpiresAt: "empty", scope: "empty", password: "empty", createdAt: "empty", updatedAt: "empty" },
  /** Mailed codes (hashed), passkey questions and an assistant's one-time codes, each under a hashed name. */
  verification: { id: "id", identifier: "hash", value: "challenge", expiresAt: "time", createdAt: "time", updatedAt: "time" },
  passkey: { id: "id", name: "word", publicKey: "public-key", userId: "id", credentialID: "id", counter: "number", deviceType: "word", backedUp: "yes-no", transports: "word", createdAt: "time", aaguid: "id" },
  /** A command line's request, while it waits, and what the passkey answered about its key until it is collected. */
  deviceCode: { id: "id", deviceCode: "stored", userCode: "stored", userId: "id", expiresAt: "time", status: "word", lastPolledAt: "time", pollingInterval: "number", clientId: "word", scope: "empty", passkey: "public-key", assertion: "answer", does: "word", about: "id", statement: "statement", touched: "id" },
  /** Better Auth keeps signing keys here by default. The platform's key is a secret of the Worker, so this stays empty. */
  jwks: { id: "empty", publicKey: "empty", privateKey: "empty", createdAt: "empty", expiresAt: "empty", alg: "empty", crv: "empty" },
  oauthClient: {
    id: "id", clientId: "id", clientSecret: "hash", clientDiscoveryId: "empty", disabled: "yes-no", skipConsent: "yes-no", enableEndSession: "yes-no", subjectType: "word", scopes: "word", clientCredentialsScopes: "word", userId: "id", createdAt: "time", updatedAt: "time",
    name: "assistant", uri: "empty", icon: "empty", contacts: "empty", tos: "empty", policy: "empty", softwareId: "empty", softwareVersion: "empty", softwareStatement: "empty", redirectUris: "assistant", postLogoutRedirectUris: "empty", backchannelLogoutUri: "empty", backchannelLogoutSessionRequired: "yes-no",
    tokenEndpointAuthMethod: "word", jwks: "empty", jwksUri: "empty", grantTypes: "word", responseTypes: "word", applicationType: "word", requirePKCE: "yes-no", dpopBoundAccessTokens: "yes-no", referenceId: "empty", metadata: "empty",
  },
  /** One row: the platform's own MCP address. */
  oauthResource: { id: "id", identifier: "word", name: "word", accessTokenTtl: "number", refreshTokenTtl: "number", signingAlgorithm: "word", signingKeyId: "empty", allowedScopes: "word", customClaims: "empty", dpopBoundAccessTokensRequired: "yes-no", disabled: "yes-no", createdAt: "time", updatedAt: "time", policyVersion: "number", metadata: "empty" },
  oauthClientResource: { id: "id", clientId: "id", resourceId: "word", metadata: "empty", createdAt: "time" },
  oauthRefreshToken: { id: "id", token: "hash", clientId: "id", sessionId: "id", userId: "id", referenceId: "empty", authorizationCodeId: "id", resources: "word", requestedUserInfoClaims: "empty", expiresAt: "time", createdAt: "time", revoked: "time", rotatedAt: "time", rotationReplayResponse: "empty", rotationReplayExpiresAt: "empty", authTime: "time", confirmation: "empty", scopes: "word" },
  /** Access tokens are signed and not stored, so this stays empty. */
  oauthAccessToken: { id: "empty", token: "empty", clientId: "empty", sessionId: "empty", userId: "empty", referenceId: "empty", authorizationCodeId: "empty", resources: "empty", requestedUserInfoClaims: "empty", refreshId: "empty", expiresAt: "empty", createdAt: "empty", revoked: "empty", confirmation: "empty", scopes: "empty" },
  /** A person's yes to an assistant, from the answer to the end of the same request: the question is asked every time. */
  oauthConsent: { id: "id", clientId: "id", userId: "id", referenceId: "empty", resources: "word", requestedUserInfoClaims: "empty", scopes: "word", createdAt: "time", updatedAt: "time" },
  oauthClientAssertion: { id: "empty", expiresAt: "empty" },
  /** The platform's own: what a passkey answered when its person let one assistant read, for the boxes to check. */
  letIn: { session: "id", client: "id", statement: "assistant", assertion: "answer" },
  /** The platform's own: every change of an account's passkeys since the first, for the boxes to check (passkeys.ts). */
  passkeyChange: { account: "id", n: "number", by: "public-key", statement: "statement", assertion: "answer" },
  /** The platform's own: which passkey let a session in. */
  letInBy: { session: "id", passkey: "id" },
  /** The platform's own: how many codes were asked for, by hashed address and by hashed place (limits.ts), and when the sweep ran. */
  codeCount: { who: "hash", until: "time", count: "number" },
};

export type Column = { readonly table: string; readonly column: string };

/** What a database has that the list does not, and what the list has that the database does not. */
export const differences = (database: readonly Column[]): readonly string[] => {
  const listed = new Set(Object.entries(TABLES).flatMap(([table, columns]) => Object.keys(columns).map((column) => `${table}.${column}`)));
  const found = new Set(database.map(({ table, column }) => `${table}.${column}`));
  return [
    ...[...found].filter((name) => !listed.has(name)).map((name) => `${name} is in the database and not in tables.ts: say what it may hold`),
    ...[...listed].filter((name) => !found.has(name)).map((name) => `${name} is in tables.ts and not in the database`),
  ];
};
