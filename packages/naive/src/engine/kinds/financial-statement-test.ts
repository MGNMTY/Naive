// Who may move a financial statement: the rules its contract states (docs/master/C2-9-finance-apqc-9-0/kinds/financial-statement.json), asked of the door.
//
//   node packages/naive/src/engine/kinds/financial-statement-test.ts

import contract from "../../../../../docs/master/C2-9-finance-apqc-9-0/kinds/financial-statement.json" with { type: "json" };
import { provesRule } from "./record-rules.ts";
import "../agents/workers.ts"; // the decoders a business loads

provesRule("PersonOnly", contract);
provesRule("AgentNeverMoves", contract);
