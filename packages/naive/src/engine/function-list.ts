// The 13 functions every business has (EE-090), as the catalog lists them: id, name, value chain place and priors.
// The file keeps its old name, functions/departments.json. A department is how one business groups functions, and that
// part stays in ./departments.ts, so a module that only needs the functions reads them here.

import { load } from "../records/routes/routes.ts";
import type { DepartmentCatalog } from "../records/types/records.d.ts";

const root = new URL("../../../..", import.meta.url).pathname;

/** Every function, in the catalog's order. */
export const functionList = (): DepartmentCatalog["departments"] => load<DepartmentCatalog>(`${root}packages/naive/src/functions/departments.json`).departments;
