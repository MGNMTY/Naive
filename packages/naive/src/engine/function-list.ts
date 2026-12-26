// The 13 functions every business has (EE-090), as the catalog lists them: id, name, value chain place and priors.
// The file keeps its old name, functions/departments.json. A department is how one business groups functions, and that
// part stays in ./departments.ts, so a module that only needs the functions reads them here.

import catalog from "../functions/departments.json" with { type: "json" };
import type { DepartmentCatalog } from "../records/types/records.d.ts";

/** Every function, in the catalog's order. */
export const functionList = (): DepartmentCatalog["departments"] => (catalog as DepartmentCatalog).departments;
