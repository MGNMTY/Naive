# company

Up: [the repository](../README.md)

## What this is

Our own business, kept apart from the product (EE-358, EE-359, EE-354): the roles that work on this repository, and our settings for the tools the product ships, today the build kit release our CI runs.

## Where things are

| Path | Holds |
|---|---|
| [`agents/`](./agents/README.md) | Naive's own roles, which work on this repository rather than on a business (EE-238), and the chief of staff agent that ships with it. |
| [`daedalus.json`](./daedalus.json) | The released build kit version CI runs (`version`, the tag `daedalus-v<version>`), or null before the first release. Read by [`daedalus-health.yml`](../.github/workflows/daedalus-health.yml). |
| [`module.json`](./module.json) | This folder's place on the architecture graph: the company zone, realizing D14. |

## How it connects

- Read by: the health run workflow, which checks out the tagged release and runs it against main ([`packages/daedalus/src/testing`](../packages/daedalus/src/testing/README.md)). The roles in [`agents/`](./agents/README.md) are read by the [role library](../packages/naive/src/roles/README.md), which overlays itself with them for Naive.
- Written by: a pull request that upgrades the pin after [`daedalus-release.yml`](../.github/workflows/daedalus-release.yml) tags a new version.
