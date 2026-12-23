// Runs the cases of the hosted box inside Cloudflare's own runtime on this machine, and then the key store's.
//
//   node packages/naive/src/interfaces/hosted/tests/run-workerd.ts <a folder where wrangler is installed> [<words of a case>]
import { hostedCases } from "./cases.ts";
import { kernelCases, workerdLab } from "./workerd-lab.ts";

const [tools, only = ""] = process.argv.slice(2);
if (tools === undefined) throw new Error("name a folder where wrangler is installed");
let failed = 0;
if (only === "") for (const [what, said] of Object.entries(await kernelCases(tools))) {
  if (said !== "pass") failed++;
  console.log(`${said === "pass" ? "pass  " : "FAIL  "}keys: ${what}${said === "pass" ? "" : `\n${said}`}`);
}
const lab = await workerdLab(tools);
for (const [what, run] of hostedCases(lab)) {
  if (!what.includes(only)) continue;
  const from = Date.now(), wrong = await run().then(() => null, (e: unknown) => e);
  if (wrong !== null) failed++;
  console.log(`${wrong === null ? "pass" : "FAIL"}  ${what} (${Date.now() - from} ms)`);
  if (wrong !== null) console.log(String(wrong instanceof Error ? wrong.stack : wrong).slice(0, 1500));
}
await lab.close();
console.log(failed === 0 ? "every case passes in workerd" : `${failed} fail`);
process.exit(failed === 0 ? 0 : 1);
