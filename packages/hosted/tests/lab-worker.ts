// The platform the tests run: the Worker that would be deployed, over boxes a test can look inside, cut off, end at a step and
// ask directly, as a front that lies would (packages/naive/src/interfaces/hosted/tests/lab-worker.ts). One more thing can be
// cut off here, the mail. And a test says from which network a request comes, in the header lab-from. A request that does not
// say comes from a network of its own, so that people in one test file are not one crowded office.
import { labOver } from "../../naive/src/interfaces/hosted/tests/lab-worker.ts";
import worker, { type Env, type AfterAnswer } from "../src/worker.ts";

export { Box } from "../../naive/src/interfaces/hosted/tests/lab-worker.ts";

/** What the mail service answers instead of taking a letter, by the names Cloudflare gives it. */
let refuses = "";
const network = (): string => `2001:db8:${[...crypto.getRandomValues(new Uint16Array(6))].map((n) => n.toString(16)).join(":")}`;
const from = (request: Request): Request => {
  const headers = new Headers(request.headers);
  headers.set("cf-connecting-ip", request.headers.get("lab-from") ?? network());
  headers.delete("lab-from");
  return new Request(request, { headers });
};
const lab = labOver<Env>({
  fetch: (request, env, later) => worker.fetch(from(request), refuses === "" ? env : { ...env, EMAIL: { send: ({ to }) => Promise.reject(Object.assign(new Error(`${to} was not written to`), { code: refuses })) } }, later),
});
export default {
  async fetch(request: Request, env: Parameters<typeof lab.fetch>[1], later: AfterAnswer): Promise<Response> {
    if (new URL(request.url).pathname !== "/lab-mail") return lab.fetch(request, env, later);
    refuses = await request.text();
    return new Response();
  },
};
