// What the silent activities of 13.8.5 "Prepare data" are to write.
// A specification for a person to agree (../../specified.ts). No element or program reads it yet.

import type { Specifications, Unspecified } from "../../specified.ts";

export const writes: Specifications = {
};

export const unspecified: readonly Unspecified[] = [
  { activity: "13.8.5", why: "It waits for prepared-data-set, which would hold the sets it was made from, each step taken, the rows kept and dropped, how odd values were treated and where the file is. The two contents that have a holder each wait for a field: the unit of a value in venture-data-model, and the record a check ran on in evidence." },
];
