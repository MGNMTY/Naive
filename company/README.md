# company

Up: [the repository](../README.md)

## What this is

Our own business: what this company runs and publishes, kept apart from the product (EE-354, EE-358, EE-359). Today it holds the roles that work on this repository, our settings for the tools the product ships, and our marketing site.

## Where things are

| Path | Holds |
|---|---|
| [`agents/`](./agents/README.md) | Naive's own roles, which work on this repository rather than on a business (EE-238), and the chief of staff agent that ships with it. |
| [`site/`](./site/AGENTS.md) | Naive's marketing site, its own npm project with its own lockfile and its own Vercel project. |
| [`daedalus.json`](./daedalus.json) | The released build kit version CI runs (`version`, the tag `daedalus-v<version>`), or null before the first release. Read by [`daedalus-health.yml`](../.github/workflows/daedalus-health.yml). |
| [`module.json`](./module.json) | This folder's place on the architecture graph: the company zone, realizing D14. |

## How it connects

- Read by: the health run workflow, which checks out the tagged release and runs it against main ([`packages/daedalus/src/testing`](../packages/daedalus/src/testing/README.md)). The roles in [`agents/`](./agents/README.md) are read by the [role library](../packages/naive/src/roles/README.md), which overlays itself with them for Naive.
- Written by: a pull request that upgrades the pin after [`daedalus-release.yml`](../.github/workflows/daedalus-release.yml) tags a new version.
- The site is its own npm project: it installs the repository root as `naive-framework` (`file:../..`) and the site job of [`test.yml`](../.github/workflows/test.yml) runs its tests from `company/site`.
