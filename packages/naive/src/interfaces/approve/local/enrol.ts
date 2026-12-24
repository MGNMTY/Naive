// Adding a test person's passkey, on one machine only. The real server has none of this: there a passkey is added where people
// sign up (EE-363), by somebody who proved who they are.
import { passkey } from "@better-auth/passkey";
import { betterAuth } from "better-auth";
import { Effect, type Redacted } from "effect";
import { HttpRouter, HttpServerRequest, HttpServerResponse } from "effect/http";
import { CannotRun } from "../../../core/effect/errors.ts";
import type { Site } from "../question.ts";
import { passkeySettings, poolOf, settings } from "../sign-in.ts";

const PATH = "/local/auth";
const page = (script: string) => `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Add a test passkey</title><link rel="stylesheet" href="/approve.css"><header>Naive, on this machine only</header><main><h1>Add a passkey for this test person</h1><p id="said">It is a real passkey for localhost. Delete it when you are done.</p><button id="add" class="yes">Add a passkey</button></main><script>${script}</script>`;
const SCRIPT = `document.getElementById("add").onclick = async () => {
  const said = document.getElementById("said");
  try {
    const options = await (await fetch("${PATH}/passkey/generate-register-options?context=" + encodeURIComponent(location.pathname.split("/").pop()))).json();
    const made = await navigator.credentials.create({ publicKey: PublicKeyCredential.parseCreationOptionsFromJSON(options) });
    const kept = await fetch("${PATH}/passkey/verify-registration", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ response: made.toJSON() }) });
    said.textContent = kept.ok ? "Added." : "That did not work.";
  } catch (e) { said.textContent = "That did not work: " + e.message; }
};`;

export const EnrolRoutes = (site: Site, owner: Redacted.Redacted<string>, secret: Redacted.Redacted<string>) => HttpRouter.addAll(Effect.gen(function* () {
  const auth = betterAuth({ ...settings(site, secret, yield* poolOf(owner)), basePath: PATH, advanced: { cookiePrefix: "naive-local", useSecureCookies: false }, plugins: [passkey({
    ...passkeySettings(site),
    registration: { requireSession: false, resolveUser: ({ context }) => Promise.resolve({ id: context ?? "", name: `Test passkey of ${context}` }) },
  })] });
  return [
    HttpRouter.route("GET", "/local/passkey/:person", Effect.succeed(HttpServerResponse.text(page(SCRIPT), { contentType: "text/html; charset=utf-8" }))),
    HttpRouter.route("*", `${PATH}/*`, Effect.gen(function* () {
      const request = yield* HttpServerRequest.toWeb(yield* HttpServerRequest.HttpServerRequest);
      return HttpServerResponse.fromWeb(yield* Effect.tryPromise({ try: () => auth.handler(request), catch: (cause) => new CannotRun({ message: "the passkey could not be added", cause }) }));
    }).pipe(Effect.orDie)),
  ];
}));
