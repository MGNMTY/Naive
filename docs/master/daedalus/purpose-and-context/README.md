# Purpose and context

Up: [Daedalus](../README.md)

## Who uses Daedalus

- Our own repositories. Each pins a released Daedalus and upgrades it in its own pull request ([EE-368](../../../decisions/EE-368.json)).
- A business on the Naive platform that builds software. It turns the build-method extension on per box ([EE-353](../../../decisions/EE-353.json)).
- Agents that build. The standard guides them and the checks hold them to it. An agent never decides whether work is good.

## What Daedalus is not

- A compiler or a build cache. Bazel, Buck2 and Pants do that work. Daedalus checks the build method: designs on main, the five-step pass, decisions, specs, claims and the roadmap.
- A second master design. It is one part of the one master design ([EE-359](../../../decisions/EE-359.json)).
- The extension SDK. That belongs to Naive's platform ([SDKs and variation points, section 6](../../A5-sdks-and-variation-points/README.md#6-the-extension-sdk)), and Daedalus uses it.

## The bootstrapping rule

The previous Daedalus release checks Daedalus's own design and code, as Rust builds each compiler with the last released one ([EE-368](../../../decisions/EE-368.json)). A change to a check therefore never approves itself. Today only the health run follows this rule. The checks on every pull request still run from the branch under test ([testing and releases](../testing-and-releases/README.md)).

## Names

- Daedalus names the build kit only. It no longer names the monorepo ([EE-359](../../../decisions/EE-359.json) narrowed [EE-358](../../../decisions/EE-358.json)).
- The monorepo has no code name yet ([EE-361](../../../decisions/EE-361.json)).
- Daedalus is not called "[information engineering](ref:martin-1989-information-engineering)", because that term already names James Martin's database method ([EE-392](../../../decisions/EE-392.json)).
