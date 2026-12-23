// The platform on one machine: the live Worker, with the founders' spaces in memory, because the object that will hold
// them is not built. This entry is never deployed.
import { FounderSpaceInMemory, type FounderSpaces } from "../src/accounts/founder-space.ts";
import { platform } from "../src/worker.ts";

const spaces: FounderSpaces = new Map();
export default platform(FounderSpaceInMemory(spaces));
