# company

Up: [the repository](../README.md)

## What this is

Our own business's settings for the tools the product ships, kept apart from the product (EE-358, EE-359). Today it holds one: the build kit release our CI runs.

## Where things are

| Path | Holds |
|---|---|
| [`daedalus.json`](./daedalus.json) | The released build kit version CI runs (`version`, the tag `daedalus-v<version>`), or null before the first release. Read by [`daedalus-health.yml`](../.github/workflows/daedalus-health.yml). |
| [`module.json`](./module.json) | This folder's place on the architecture graph: the company zone, realizing D14. |

## How it connects

- Read by: the health run workflow, which checks out the tagged release and runs it against main ([`packages/daedalus/src/testing`](../packages/daedalus/src/testing/README.md)).
- Written by: a pull request that upgrades the pin after [`daedalus-release.yml`](../.github/workflows/daedalus-release.yml) tags a new version.
