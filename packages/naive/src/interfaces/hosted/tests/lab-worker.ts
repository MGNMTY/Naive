// The Worker run-workerd.ts starts: the front and the boxes that would be deployed, with the lab's own paths beside them.
import type { DurableStorage } from "../../../../../kernel/src/ports/sql.ts";
import type { BoxEnv, ObjectState } from "../box-object.ts";
import { frontOver } from "../front.ts";
import { cutOf, cutOff, LabBox, labAccounts } from "./lab-box.ts";

interface State extends ObjectState {
  readonly storage: ObjectState["storage"] & DurableStorage & { readonly deleteAll: () => Promise<void>; readonly deleteAlarm: () => Promise<void> };
  readonly abort: (why: string) => void;
}
/** workerd on a laptop says "Jurisdiction restrictions are not implemented", so here a region is only part of a box's id. */
type Here = ReturnType<BoxEnv["BOXES"]["jurisdiction"]>;
const here = <E extends { readonly BOXES: Here }>(real: E) => ({ ...real, BOXES: { jurisdiction: (_region: string) => real.BOXES } });
/** A request a test puts before an object itself. */
type Behind = { readonly method: string; readonly path: string; readonly headers: Record<string, string>; readonly body?: string };

export class Box extends LabBox {
  readonly state: State;
  constructor(state: State, env: Omit<BoxEnv, "BOXES"> & { readonly BOXES: Here }) { super(state, here(env), () => state.abort("ended by the lab")); this.state = state; }
  override fetch(request: Request): Promise<Response> { return new URL(request.url).pathname.startsWith("/lab/") ? this.lab(request) : super.fetch(request); }
  async lab(request: Request): Promise<Response> {
    const box = this.state.id.name ?? "", { storage } = this.state;
    if (request.method === "POST") {
      const what = JSON.parse(await request.text());
      if ("behind" in what) { const { method, path, headers, body }: Behind = what.behind; return super.fetch(new Request(`http://localhost${path}`, { method, headers, ...(body === undefined ? {} : { body }) })); }
      cutOff(box, what);
      if ("empty" in what) { await storage.deleteAlarm(); await storage.deleteAll(); }
      if ("end" in what || "empty" in what) this.end();
      return Response.json({});
    }
    const rows = (text: string) => storage.sql.exec(text).toArray();
    const names = rows("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE '\\_cf\\_%' ESCAPE '\\'").map((r) => String(r["name"]));
    return Response.json({ life: this.life, endAt: cutOf(box).endAt, alarm: (await storage.getAlarm()) !== null, tables: Object.fromEntries(names.map((n) => [n, rows(`SELECT * FROM ${n}`)])) });
  }
}

type Listed = { readonly keys?: readonly { readonly name: string }[] };
type Given<E extends BoxEnv> = Omit<E, "BOXES"> & { readonly BOXES: Here } & { readonly KEYS: { list(o: { prefix: string }): Promise<Listed> } };
/** What Workers give beside the request: a way to go on after the answer. */
type Later = { readonly waitUntil: (work: Promise<unknown>) => void };
/** A front, with the lab's own paths beside it. */
export const labOver = <E extends BoxEnv>(front: { readonly fetch: (request: Request, env: E, later: Later) => Promise<Response> }) => ({
  async fetch(request: Request, real: Given<E>, later: Later): Promise<Response> {
    const env = here(real);
    const [, lab, box = ""] = new URL(request.url).pathname.split("/");
    if (lab !== "lab") return front.fetch(request, env as unknown as E, later);
    const there = env.BOXES.jurisdiction(box.slice(0, 2)), answer = await there.get(there.idFromName(box)).fetch(request).then((r) => r.text().then((text) => new Response(text, r)), () => Response.json({}));
    if (request.method === "POST") return answer;
    const prefix = `boxes/${box}/`, objects: Record<string, string> = {}, keys: Record<string, string> = {}, bucket = box.startsWith("us") ? env.LINES_US : env.LINES_EU;
    for (let cursor: string | undefined, more = true; more;) {
      const page = await bucket.list({ prefix, limit: 1000, ...(cursor === undefined ? {} : { cursor }) });
      for (const { key } of page.objects) objects[key] = await (await bucket.get(key))!.text();
      more = page.truncated && (cursor = page.cursor) !== undefined;
    }
    for (const { name } of (await env.KEYS.list({ prefix })).keys ?? []) keys[name] = (await env.KEYS.get(name)) ?? "";
    return Response.json({ ...await answer.json() as object, objects, keys });
  },
});
export default labOver(frontOver(labAccounts));
