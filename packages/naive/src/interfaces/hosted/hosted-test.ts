// The smallest hosted box, sent what a founder's browser would send, in this process. run-workerd.ts sends the same to the
// same code inside Cloudflare's own runtime.
import { after, test } from "node:test";
import { hostedCases } from "./tests/cases.ts";
import { nodeLab } from "./tests/node-lab.ts";

const lab = nodeLab();
after(() => lab.close());
for (const [what, run] of hostedCases(lab)) test(`a hosted box: ${what}`, run);
