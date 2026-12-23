// The platform's own MCP endpoint, with one tool. An assistant that connects here is the same person as on the command
// line, and nothing is typed: the passkey is touched once and the token carries the account's id.
import { requireMcpAuth } from "@better-auth/mcp";
import { createMcpHandler, McpServer } from "@modelcontextprotocol/server";
import { Effect, Option } from "effect";
import { AccountId } from "../../../naive/src/interfaces/sign-up/contract.ts";
import { Accounts, Platform } from "./accounts.ts";
import { FounderSpace } from "./founder-space.ts";
import { MCP_PATH } from "./settings.ts";

/** What the one tool answers. */
const whoAmI = Effect.fn("hosted/mcp.whoAmI")(function* (account: AccountId) {
  const founder = yield* (yield* FounderSpace).read(account);
  return { account, ...founder.facts, ...(founder.organization ? { organization: founder.organization.name } : {}) };
});

/**
 * Answers one MCP request. The token is checked by Better Auth (signature, issuer, audience, expiry, scope), and then
 * the session it came from is looked up, because a signed token alone would outlive a sign-out by up to 15 minutes.
 */
export const answerMcp = Effect.fn("hosted/mcp")(function* (request: Request) {
  const { auth, site } = yield* Platform;
  const accounts = yield* Accounts;
  const run = Effect.runPromiseWith(yield* Effect.context<FounderSpace>());
  const resource = `${site.origin}${MCP_PATH}`;
  const signedOut = () => new Response(JSON.stringify({ jsonrpc: "2.0", id: null, error: { code: -32000, message: "signed out" } }), {
    status: 401,
    headers: { "content-type": "application/json", "www-authenticate": `Bearer error="invalid_token", error_description="signed out", resource_metadata="${site.origin}/.well-known/oauth-protected-resource${MCP_PATH}"` },
  });
  const guarded = requireMcpAuth(auth, (inner, claims) => {
    const account = Option.liftPredicate((sub: unknown): sub is string => typeof sub === "string" && sub !== "")(claims.sub);
    const sid = claims["sid"];
    if (Option.isNone(account) || typeof sid !== "string") return signedOut();
    return run(accounts.stands(sid, account.value).pipe(Effect.orElseSucceed(() => false))).then((stands) => {
      if (!stands) return signedOut();
      const handler = createMcpHandler(() => {
        const server = new McpServer({ name: "naive", version: "1.0.0" });
        server.registerTool("who_am_i", { description: "Says who is signed in to Naive here: the account id, and the person's name and organization when they gave them.", annotations: { readOnlyHint: true } }, () =>
          run(whoAmI(AccountId.make(account.value)).pipe(
            Effect.map((me) => ({ content: [{ type: "text" as const, text: JSON.stringify(me) }] })),
            Effect.orElseSucceed(() => ({ isError: true, content: [{ type: "text" as const, text: "Naive could not reach your space just now." }] })),
          )));
        return server;
      });
      return handler.fetch(inner);
    });
  }, { resource, requiredScopes: ["me:read"] });
  return yield* Effect.promise(() => guarded(request));
});
