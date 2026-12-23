// The platform the tests run: the Worker that would be deployed, over boxes a test can look inside, cut off, end at a step and
// ask directly, as a front that lies would (packages/naive/src/interfaces/hosted/tests/lab-worker.ts). One more thing can be
// cut off here, the mail.
import { labOver } from "../../naive/src/interfaces/hosted/tests/lab-worker.ts";
import worker, { type Env } from "../src/worker.ts";

export { Box } from "../../naive/src/interfaces/hosted/tests/lab-worker.ts";

/** What the mail service answers instead of taking a letter, by the names Cloudflare gives it. */
let refuses = "";
const lab = labOver<Env>({
  fetch: (request, env) => worker.fetch(request, refuses === "" ? env : { ...env, EMAIL: { send: ({ to }) => Promise.reject(Object.assign(new Error(`${to} was not written to`), { code: refuses })) } }),
});
export default {
  async fetch(request: Request, env: Parameters<typeof lab.fetch>[1]): Promise<Response> {
    if (new URL(request.url).pathname !== "/lab-mail") return lab.fetch(request, env);
    refuses = await request.text();
    return new Response();
  },
};
