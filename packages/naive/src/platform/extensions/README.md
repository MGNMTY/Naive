# extensions

Up: [the Naive platform's code](../README.md)

## What this is

The extension SDK (EE-353, [A5 section 6](../../../../../docs/master/A5-sdks-and-variation-points/README.md#6-the-extension-sdk), [D14](../../../../../docs/master/D14-the-build-method-in-effect/README.md)). An extension is reviewed, versioned code that adds node kinds, record types, checks, programs, connector needs and variation points to the Naive platform. It is bundled into the Naive platform's build, and a person switches it on for their business through the `extension-install` kind. It adds and never loosens: the door, signed acts and person-only decisions are not variation points.

Only an enabled install lets the door admit an extension's events, so while it is upgrading they wait until the release system marks the migration run.

Everything an extension adds is named `<extension>:<id>`. A node id is `<kind>/<key>` and keys hold `/`, so the separator is `:`.

## Where things are

| Path | Holds |
|---|---|
| [`extension.ts`](./extension.ts) | `Extension.make`, the Effect Schema of a definition (id, version, Naive platform range, realizes, kinds, record types, checks, programs, connectors, variation points, migrations, and the words its kinds use), `qualify`, `extensionOf`, `idsOf` and `productOf`, the words and kinds a business's kind registry takes from an extension it enables |
| [`rules.ts`](./rules.ts) | Rules E1 to E4 as pure functions, and `migrateState`, where a node lands after an upgrade |
| [`extension-test.ts`](./extension-test.ts) | The acceptance test: each rule broken on a copy, and the nomigrate bug path of [models/extension](../../../../../docs/master/daedalus/models/extension/README.md) replayed |

The rules:
- **E1.** No id collides with the core or another extension, and each is the extension's own `<extension>:<id>`. A kind and the record type it stores may share a name, as the core's do.
- **E2.** Every element it realizes is in the PCF tree.
- **E3.** No kind lets anyone but a person fire an event that a core kind gives to a person alone, matched by event name.
- **E4.** Every state a later version drops has a migration to a state that version knows, and no kind is dropped.

## Run and test

- `node packages/daedalus/scripts/check-extensions.ts` (the build kit's entry, which provides Daedalus through the `Bundled` port, EE-420; `node packages/naive/src/engine/kinds/extension-install-check.ts` runs the same check over the bundle in scope, empty with no layer): runs E1 to E4 over every bundled extension against the core's kinds, record types, PCF elements (read from `packages/naive/src/functions/pcf.json`, since the functions unit sits after the engine's) and person-only acts, and prints `extensions: <n> bundled, <m> broken rules`. It lives beside the install kind because it reads the kinds, which sit above this layer.
- `node packages/naive/src/platform/extensions/extension-test.ts`. `node test.ts` runs both.

The bundled extensions and their last released versions are listed in [`packages/daedalus/scripts/check-extensions.ts`](../../../../daedalus/scripts/check-extensions.ts), not here: an extension imports this SDK, and this layer imports only core, records and store. Daedalus, the build-method extension ([`packages/daedalus`](../../../../daedalus/README.md)), is the one bundled extension; none is released yet.

## How it connects

- Called by: [the door](../graph/admit.ts), whose enabled gate reads `extensionOf`, and [the install kind](../../engine/kinds/extension-install.ts).
- Calls: [the state rules' kinds](../../../../statechart/src/machine.ts) and [words](../../../../statechart/src/word.ts).
- Records: none. An extension is code; an install is a node.

## Not built

- E2 checks that a realized element exists, and B5's membership test does not run inside it (not built).
- The router path that stores an install as a record is not built, so an install's acts are judged by `installAdmission` alone.
