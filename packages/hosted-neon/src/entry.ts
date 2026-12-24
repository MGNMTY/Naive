// The file Neon starts. No job touches the outside world yet, so none is listed.
import { Layer } from "effect";
import { serve } from "./function.ts";

const here = serve({ jobs: Layer.empty });
process.once("SIGINT", () => void here.stop().finally(() => process.exit(0)));

export default { fetch: here.fetch };
