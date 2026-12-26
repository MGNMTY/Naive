// The eval terms (EE-198). A held-out id that sits in an exemplar does not pass held-out-item.
// A label an agent set does not pass person-label. A null label does, and so does a person's label.
// Naive keeps no eval files, and the record type for a suite sends nobody to a folder here (EE-402).
//
//   node packages/naive/src/terms/evals-test.ts

import { globSync } from "node:fs";
import { readDataModel } from "../records/index.ts";
import { heldOutFacts, judgeHeldOut, judgePersonLabel, personLabelFacts } from "./evals.ts";

let failed = 0;
const expect = (name: string, ok: boolean, detail = ""): void => { console.log(`${ok ? "pass" : "FAIL"}  ${name}${ok ? "" : `  ${detail}`}`); if (!ok) failed++; };

{
  const held = judgeHeldOut(heldOutFacts("held-out", true, false));
  expect("a held-out id in an exemplar does not pass held-out-item", !held.pass && held.failed.includes("H2"), held.failed.join(","));
}
expect("a held-out id in a prompt fixture does not pass held-out-item", !judgeHeldOut(heldOutFacts("held-out", false, true)).pass);
expect("a held-out id in neither passes held-out-item", judgeHeldOut(heldOutFacts("held-out", false, false)).pass);
expect("an exemplar split does not pass held-out-item", !judgeHeldOut(heldOutFacts("exemplar", false, false)).pass);

{
  const agent = judgePersonLabel(personLabelFacts(true, "agent"));
  expect("a label an agent set does not pass person-label", !agent.pass && agent.failed.includes("P1"), agent.failed.join(","));
}
expect("a label with no author does not pass person-label", !judgePersonLabel(personLabelFacts(true, null)).pass);
expect("a null label passes person-label", judgePersonLabel(personLabelFacts(false, null)).pass);
expect("a label a person set passes person-label", judgePersonLabel(personLabelFacts(true, "person")).pass);

{
  const kept = globSync("packages/naive/{evals,test/evals}/**/*.json", { cwd: new URL("../../../..", import.meta.url).pathname });
  expect("Naive keeps no eval files", kept.length === 0, kept.join(", "));
  const suite = readDataModel().records.find((r) => r.id === "eval-suite");
  expect("the eval suite is still a record type, and names no folder of this repository", suite !== undefined && !suite.paths.some((path) => path.startsWith("packages/")), suite?.paths.join(", "));
}

console.log(failed ? `${failed} failed` : "eval terms: all pass");
process.exit(failed ? 1 : 0);
