// An assistant on the person's computer: a real MCP client that knows only the platform's address. It is turned away,
// finds the sign-in by itself, introduces itself, sends the person to the browser, and listens for them to come back.
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { Client, type OAuthClientInformationMixed, type OAuthDiscoveryState, type OAuthTokens, StreamableHTTPClientTransport, UnauthorizedError } from "@modelcontextprotocol/client";
import type { World } from "./person.ts";

export type Assistant = {
  /** Tries to connect. Gives the page the person must open, or nothing when it is let in at once. */
  readonly connects: () => Promise<string | undefined>;
  /** Waits for the person's browser to come back, and takes what it brings. */
  readonly isLetIn: () => Promise<void>;
  /** The error the person's "no" brings back. */
  readonly isTurnedAway: () => Promise<string | null>;
  /** Uses one tool: its answer, or the sentence it was refused with. */
  readonly uses: (tool: string, query?: Record<string, unknown>) => Promise<unknown>;
  readonly tools: () => Promise<readonly string[]>;
  readonly tokens: () => OAuthTokens | undefined;
  readonly callback: string;
  readonly quits: () => Promise<void>;
};

export const newAssistant = async (world: World, name: string, extra: Record<string, unknown> = {}): Promise<Assistant> => {
  let back: (params: URLSearchParams) => void;
  const came = new Promise<URLSearchParams>((r) => { back = r; });
  const server = createServer((request, response) => {
    const url = new URL(request.url!, "http://localhost");
    response.writeHead(200, { "content-type": "text/html" }).end("<h1>Connected</h1><p>You can go back to your assistant.</p>");
    if (url.pathname === "/callback") back(url.searchParams);
  });
  await new Promise<void>((r) => server.listen(0, "localhost", r));
  server.unref();
  const callback = `http://localhost:${(server.address() as AddressInfo).port}/callback`;

  let page: string | undefined;
  let information: OAuthClientInformationMixed | undefined;
  let tokens: OAuthTokens | undefined;
  let verifier = "";
  let discovered: OAuthDiscoveryState | undefined;
  const authProvider = {
    redirectUrl: callback,
    clientMetadata: { client_name: name, redirect_uris: [callback], grant_types: ["authorization_code", "refresh_token"], response_types: ["code"], token_endpoint_auth_method: "none", ...extra },
    clientInformation: () => information,
    saveClientInformation: (i: OAuthClientInformationMixed) => { information = i; },
    tokens: () => tokens,
    saveTokens: (t: OAuthTokens) => { tokens = t; },
    redirectToAuthorization: (url: URL) => { page = url.href; },
    saveCodeVerifier: (v: string) => { verifier = v; },
    codeVerifier: () => verifier,
    invalidateCredentials: () => { tokens = undefined; },
    saveDiscoveryState: (d: OAuthDiscoveryState) => { discovered = d; },
    discoveryState: () => discovered,
  };
  const address = new URL(`${world.platform.origin}/mcp`);
  const transport = () => new StreamableHTTPClientTransport(address, { authProvider });
  let client = new Client({ name, version: "1.0.0" });
  const connect = async (): Promise<string | undefined> => {
    page = undefined;
    client = new Client({ name, version: "1.0.0" });
    try { await client.connect(transport()); return undefined; } catch (e) { if (e instanceof UnauthorizedError || page) return page; throw e; }
  };
  return {
    callback,
    connects: connect,
    isLetIn: async () => { const params = await came; await transport().finishAuth(params); const again = await connect(); if (again) throw new Error("the assistant was sent to the browser again"); },
    isTurnedAway: async () => (await came).get("error"),
    uses: async (name, query = {}) => { const said = await client.callTool({ name, arguments: query }), text = (said.content as { text: string }[])[0]!.text; return said.isError ? text : JSON.parse(text); },
    tools: async () => (await client.listTools()).tools.map((t) => t.name).sort(),
    tokens: () => tokens,
    quits: async () => { await client.close().catch(() => undefined); server.close(); },
  };
};
