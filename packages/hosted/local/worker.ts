// The platform on one machine: the Worker and the boxes that would be deployed. Cloudflare's runtime has no regions on one
// machine ("Jurisdiction restrictions are not implemented"), so here a region is only the first letters of a box's id.
import { BoxObject, type BoxEnv, type ObjectState, type Objects } from "../../naive/src/interfaces/hosted/box-object.ts";
import worker, { type Env, type AfterAnswer } from "../src/worker.ts";

type Region = ReturnType<Objects["jurisdiction"]>;
export type Here<E extends BoxEnv> = Omit<E, "BOXES"> & { readonly BOXES: Region };
const oneRegion = <E extends BoxEnv>(env: Here<E>): E => ({ ...env, BOXES: { jurisdiction: (_region: string) => env.BOXES } }) as unknown as E;

export class Box extends BoxObject { constructor(state: ObjectState, env: Here<BoxEnv>) { super(state, oneRegion(env)); } }
export default { fetch: (request: Request, env: Here<Env>, later: AfterAnswer): Promise<Response> => worker.fetch(request, oneRegion(env), later) };
