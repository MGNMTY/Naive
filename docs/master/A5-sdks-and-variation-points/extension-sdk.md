# The extension SDK

Up: [A5 SDKs, variation points and connectors by industry](README.md)

Moved word for word from section 6 of [A5 SDKs, variation points and connectors by industry](README.md) to keep the view README under 32 KB.

Specified 2026-12-17. Torian decided the four choices below on cards between 00:17Z and 00:18Z. Built 2026-12-17 (EE-353): `Extension.make`, rules E1 to E4, the `extension-install` kind and the door's enabled gate, in [`platform/extensions/`](../../../packages/naive/src/platform/extensions/README.md). Daedalus, the build-method extension, is the one bundled extension ([`packages/daedalus`](../../../packages/daedalus/README.md)).

An extension is reviewed, versioned code that adds capabilities to the Naive platform, which a business switches on for its own box. Its first user is the build-method extension ([C2.8](../C2-8-it-apqc-8-0/README.md#10-the-build-method-extension), [D14](../D14-the-build-method-in-effect/README.md)).

Three rules keep it inside the product's guarantees:

1. **It adds, it never loosens.** An extension may add node kinds, element modules, checks, record types and connector requirements. It may never touch what section 2 says is never a variation point: the door, signed acts, person-only decisions, the funds check, ownership, the level 1 boundary and the gate.
2. **Switched on per box, by a person.** Enabling, upgrading, disabling and retiring are configuration acts through the door, audited and reversible up to retirement.
3. **The core never imports an extension.** An extension imports only the metamodel and the SDK. The Naive platform loads it through the kind registry. The core declares a port, the `Bundled` service in the extension SDK, and reads the bundled extensions only through it; the composition root (the build kit's own entry and its tests) provides the bundle (EE-420).

**The four decisions:**

1. **Bundled, then enabled per box.** An extension is reviewed code compiled into the Naive platform's build: a package in the monorepo, or a reviewed outside package pinned by version. A person enables it for their box. Code uploaded at run time and run in a sandbox waits for a third-party marketplace. This fits the Cloudflare hosting of D13, where loading code by a computed path breaks in a Worker.
2. **Namespaced ids.** Everything an extension adds is named `<extension>:<id>`, so it can never collide with the core or another extension. The separator is `:` because a node id is `<kind>/<key>` and keys already hold `/`.
3. **Disable keeps data read-only.** A disabled extension's nodes and records stay readable, and no event of its kinds is admitted. Re-enabling resumes them where they stopped. Deletion happens only on retirement, after a final export.
4. **The text is split** across this section (the SDK), D14 (its Effect binding) and C2.8 (the build-method extension).

**What an extension declares:** its id, version (Semantic Versioning), the Naive platform versions it runs on, the APQC elements whose code it carries, its node kinds, record types, checks, programs, connector needs, variation points and migrations. The binding is in D14.

**Four rules checked when the Naive platform is built:**

- **E1.** No id collides with the core or another extension.
- **E2.** Every element it realizes passes the membership test ([B5](../B5-needs-amendments-and-the-membership-test/README.md)).
- **E3.** No kind lets a worker fire an event the element contract gives to a person.
- **E4.** Every state a later version removes has a migration.

**The install lifecycle**, one node per box and extension:

```mermaid
stateDiagram-v2
  [*] --> available: the Naive platform version bundles it
  available --> enabled: a person enables it
  enabled --> upgrading: a person picks a newer version
  upgrading --> enabled: the migration runs in the same act
  enabled --> disabled: a person disables it
  disabled --> enabled: a person re-enables it
  disabled --> retired: a person retires it, after a final export
  retired --> [*]
```

**Standards:** Semantic Versioning (adopted). The OSGi bundle lifecycle (OSGi Core R8, chapter 4) is mapped: installed, resolved, active, stopped and uninstalled map onto available, enabled, disabled and retired. Considered, not adopted: the VS Code extension manifest (its shape, a declared engine range plus declared contributions), the WebAssembly Component Model and Cloudflare `Workers for Platforms`, both for a future third-party marketplace.
