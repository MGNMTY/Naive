// What activity 11.1.1.4 writes. The specification waits for a person to agree it. Not built: the body refuses.

import { Effect } from "effect";
import { Policy } from "../../../../../records/types/policy.record.ts";
import { Request } from "../../../../../records/types/request.record.ts";
import { E11_1_1_4 } from "../../../handles.ts";
import { notBuilt, writing, type WhatItWrites } from "../../../what-an-activity-writes.ts";

export const tellTheRiskPolicy: WhatItWrites = {
  element: E11_1_1_4,
  does: "Asks for everybody the approved risk policy binds to be told what it asks of them, and for a dated record of who took it in.",
  writes: [writing(Request, "id", "wants", "about", "from", "basis", "raised", "status")],
  reads: [Policy, Request],
  inputs: {
    missing: "With no approved policy on risk it writes nothing and waits on one.",
    poor: "A policy still in draft or in review is not told to anybody, so it counts as missing.",
    changed: "A policy that replaces an approved one is asked for again under its own id. The earlier request stays as it is.",
    taken_back: "A retired policy with none in its place raises nothing. A request already open stays for a person to withdraw.",
  },
  work: () => Effect.fail(notBuilt(E11_1_1_4)),
};
