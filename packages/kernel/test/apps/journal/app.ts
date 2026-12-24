// The journal as it is handed over. Its programs are NTS's own, in Python, so it brings the kernel none.
import { app } from "../../../src/index.ts";
import { NTS } from "./kinds.ts";

export const journal = app({ products: [NTS] });
