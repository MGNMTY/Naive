// Who may move a bug: the rules its contract states (docs/master/C2-2-products-apqc-2-0/kinds/bug.json), asked of the door.
//
//   node packages/naive/src/engine/kinds/bug-test.ts

import contract from "../../../../../docs/master/C2-2-products-apqc-2-0/kinds/bug.json" with { type: "json" };
import { provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

provesRule("PersonOnly", contract);
provesRule("AgentNeverMoves", contract);
provesRule("SystemOnly", contract);
