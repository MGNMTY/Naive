# importers

Up: [packages/naive](../README.md)

## What this is

The commands that bring outside reference data into the business model and write the modules and record files derived from it. They are product code, not repository tooling, so step 8 of the build method moved them out of `scripts/` into the product zone (EE-354, EE-361). Each one is run by hand when a new release of its source appears, or with `--check` by `node test.ts` to hold the committed file to what the command writes. The sources themselves (APQC's articles, an O*NET release, the Census workbook, a SciNet checkout, an SPDX release) are never kept in this repository.

[`module.json`](./module.json) names the views this module realizes: [B1](../../../docs/master/B1-levels-0-to-6/README.md) for APQC's level tree, [B14](../../../docs/master/B14-operators/README.md) for the roles the O*NET reference and the PCF links serve, [B15](../../../docs/master/B15-programs/README.md) for the programs, and [D2](../../../docs/master/D2-element-and-record-type-modules-in-effect/README.md) for the element and record type modules.

## Where things are

| Path | Holds |
|---|---|
| [`import-pcf.ts`](./import-pcf.ts) | APQC's Process Classification Framework 8.0 into `functions/pcf.json` (EE-165) |
| [`import-onet.ts`](./import-onet.ts) | One O*NET release into `functions/onet.json`: occupations, detailed work activities and their links (EE-232) |
| [`import-naics.ts`](./import-naics.ts) | The Census NAICS codes workbook into `functions/naics.json` (EE-278) |
| [`import-scinet.ts`](./import-scinet.ts) | SciNet's task statements into `functions/activities.json` as activities (EE-167) |
| [`import-spdx.ts`](./import-spdx.ts) | One SPDX License List release's identifiers into `functions/spdx-licenses.json` (EE-264) |
| [`pcf-roles.ts`](./pcf-roles.ts) | `functions/pcf-roles.json` from the `pcf` field of every role, so roles and PCF elements link both ways (EE-232) |
| [`generate-pcf-elements.ts`](./generate-pcf-elements.ts) | One `element.ts` per element, in the element's own folder (EE-336, EE-337), with APQC's name and definition as two comment lines above each element (EE-483); each function's `handles.ts` and `elements.ts`, one handle per element; `functions/metamodel/apqc-names.ts`, APQC's name by element id; and, printed from the slots with no model, our name and definition as two comment lines above each rewritten element and `functions/metamodel/our-definitions.ts`, every rewritten element's name and definition by id (EE-483) |
| [`generate-programs.ts`](./generate-programs.ts) | One program module per level 3 process, the indexes, `programs-graph.json` and `programs-facts.json` (EE-340), where a program carries the role its element's mechanism names once one is declared (`mechanismRole`, EE-487) |
| [`record-catalog.ts`](./record-catalog.ts) | Every file a catalog record type needs: schema, generator, data-model entry, route, priors and package entry |
| [`record-kinds.ts`](./record-kinds.ts) | `engine/kinds/blocks.ts` and `checks/graph-coverage.json` from the record schemas' `transitions` blocks (EE-300, EE-305) |
| [`person-moves.ts`](./person-moves.ts) | `src/store/postgres/person-moves.json`, which moves of a record are a person's, from the kinds, which fields say a person did something, from the schemas (`x-person-act`), and which record types wait to go live, from `src/engine/live-after.ts` |
| [`record-type-modules.ts`](./record-type-modules.ts) | One module per record type, `records/types/<id>.record.ts`, from the data model, each exporting the handle an element imports to name the record type (EE-483), with `sourceRole` when the data model declares the type's `source_role` (EE-390) |
| [`reference-methods.ts`](./reference-methods.ts) | The research method of every reference, from its id or its kind (EE-233) |
| [`run-program.ts`](./run-program.ts) | Runs one level 3 process's program on a business and prints its trace (EE-340), for the loop. A person uses `naive process` ([interfaces](../src/interfaces/README.md#naive-process)); both start a run through [`start.ts`](../src/engine/program/start.ts) |
| [`placed-test.ts`](./placed-test.ts) | That this module holds them all and `scripts/` holds none of them |

The generated files themselves are source once written: an element module, a program module and a generated schema are filled and changed by pull request, never by hand-editing the generator's output.

## Run and test

Each command's own header says what it reads and what it writes. A generator takes `--check`, which writes nothing and exits 1 when a committed file differs from a fresh run, and most importers take `--root <dir>` so a test can work on a copy of the repository.

- `node packages/naive/importers/generate-programs.ts --check`: every level 3 process has its module and the indexes are as the generator writes them.
- `node packages/naive/importers/generate-pcf-elements.ts --check`: every group and process module exists, the indexes match, and our printed names and definitions are what the slots print.
- `node packages/naive/importers/pcf-roles.ts --check`: `functions/pcf-roles.json` is what the role library generates.
- `node packages/naive/importers/record-kinds.ts --check`: the committed blocks and coverage keys match a fresh run.
- `node packages/naive/importers/person-moves.ts --check`: the person's moves and marked fields the Postgres tables hold match the kinds and the schemas.
- `node packages/naive/importers/record-catalog.ts --check`: no generated catalog file is stale.
- `node packages/naive/importers/record-type-modules.ts --check`: every record type has its module, none is stale and none is left over.
- `node packages/naive/importers/run-program.ts <business dir> <process id>`: runs the program and prints its trace.

`node test.ts` runs the seven `--check` steps above, and the tests beside the importers: `import-pcf-test.ts`, `import-onet-test.ts`, `import-naics-test.ts`, `import-scinet-test.ts`, `import-spdx-test.ts`, `record-kinds-test.ts`, `record-type-modules-test.ts`, `record-type-modules-source-role-test.ts`, `reference-methods-test.ts`, `run-program-test.ts` and `placed-test.ts`. Each importer's test writes a small release of its own shape and never downloads anything.

## How it connects

- Calls: the generators in [`engine/generators/`](../src/engine/generators/), the metamodel in [`functions/metamodel/`](../src/functions/metamodel/), the record resolver in [`records/`](../src/records/README.md), the kinds in [`engine/kinds/`](../src/engine/kinds/README.md), and for a run the program engine in [`engine/program/`](../src/engine/program/README.md) and the router.
- Called by: the loop ([`engine/loop.ts`](../src/engine/README.md)) starts a due program by running `run-program.ts` in its own process. Nothing else imports this module: each file is a command.
- Writes records only through the router, which `run-program.ts` loads; the other commands write repository files, not records.
