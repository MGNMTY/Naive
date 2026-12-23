# The monorepo

This repository holds everything the company builds: its products, Daedalus, the build kit we build them with, and our own business. It is one repository on purpose. Every product runs on the same stateful graph and the same Lean toolchain, and every change passes the same checks.

The monorepo's own name and the company's name are not chosen yet. The repository is still called `Naive` after its first product (EE-361).

The repository is public for viewing only (EE-349); see the license at the end of this page.

## The three zones

Every top-level folder belongs to one zone, and the placement check fails on a folder that belongs to none (EE-354).

```mermaid
flowchart LR
  subgraph P[packages/: the products]
    N[naive: the venture in a box]
    CV[create-venture: the generator]
    D[daedalus: the build kit]
    EC[kernel: the shared kernel's driven ports]
    H[hosted: the platform that Naive runs]
  end
  subgraph C[company/: our own business]
    AG[agents: the roles that work here]
    SITE[site: the marketing site]
  end
  subgraph T[tools/: what we build with]
    R[repos: vendored source, read-only]
  end
  N --> EC
  H --> EC
  H --> N
  D --> EC
  CV --> N
  D -. checks .-> N
```

| Zone | Folder | Holds |
|---|---|---|
| Product | [`packages/`](./packages/README.md) | What we ship. |
| Company | [`company/`](./company/README.md) | What our own business runs and publishes. |
| Tools | [`tools/`](./tools/README.md) | What the products are built with, and never ship. |

What may sit at the root outside the zones is a fixed list that may only shrink ([`packages/daedalus/src/root.json`](./packages/daedalus/src/root.json)). The top-level folders the manifest allows:

<!-- generated:repo-top-level-folders start -->
| Top-level folder |
|---|
| `.claude/` |
| `.claude-plugin/` |
| `.github/` |
| `company/` |
| `docs/` |
| `packages/` |
| `scripts/` |
| `tools/` |
<!-- generated:repo-top-level-folders end -->

## The products

Daedalus writes this table from [`daedalus.manifest.json`](./daedalus.manifest.json), and CI fails when it drifts (EE-491).

<!-- generated:repo-packages start -->
| Package | Path | Description |
|---|---|---|
| `create-venture` | `packages/create-venture` | CLI scaffolder for creating a new Naive venture. |
| `daedalus` | `packages/daedalus` | Daedalus, the build kit: the architecture graph, configuration management, monorepo management, preflight, claims and the checks every package is built under (EE-359, EE-491). |
| `hosted` | `packages/hosted` | The Naive platform's Worker (D13, EE-363): accounts, the passkey page, sign-in for assistants, an MCP endpoint, and the boxes of people and organizations behind them (EE-344). Run on one machine, not deployed. |
| `kernel` | `packages/kernel` | The shared kernel every product runs on (EE-497, EE-511): its driven ports for errors, files, processes, tracing and running an effect, used by packages/daedalus and packages/naive. |
| `naive-framework` | `.` (`packages/naive`) | Naive, a venture in a box: one live model of a business as code, every part a stateful object on one graph, driven by one timeline. |
| `naive-site` | `company/site` | Our marketing site (Next.js and Nextra), in the company zone. |
<!-- generated:repo-packages end -->

Coming in, not built: Polity's formal verification of law and ethics, starting with SPCT, and NTS. Their plan is on the master roadmap under the monorepo product.

## Our own business

| Folder | Holds |
|---|---|
| [`company/agents/`](./company/agents/README.md) | The roles that work on this repository. |
| [`company/site/`](./company/site/) | The marketing site, its own npm project. |

Our business's own records are not here. They live in the private Dogfood repository.

## The design and the plan

- [`docs/master/README.md`](./docs/master/README.md): the master design, Naive's views and Daedalus's views, and the status of each.
- [`docs/master/roadmap/README.md`](./docs/master/roadmap/README.md): the master roadmap, one plan for every product (EE-418).
- `docs/decisions/`: the decision log, one `EE-<NNN>.json` per decision.
- [`docs/debt/README.md`](./docs/debt/README.md): the debt ledger, one owner per line.
- [`AGENTS.md`](./AGENTS.md): the map an agent reads first, with the rules.

## Work on the repository

Node 22.19 or later (EE-158).

```text
npm install
node scripts/quick-check.ts
```

`npm install` builds `dist/`, the compiled Naive package. `node scripts/quick-check.ts` runs only the checks a change touches, and `node test.ts` runs every one.

The root `package.json` is still Naive's installable package, `naive-framework`, because a git dependency installs the repository root. Giving the root its own workspace manifest and moving Naive's package into `packages/naive/` is not built.

The root also holds Naive's Claude Code plugin marketplace for a clone, `.claude-plugin/marketplace.json`. Everyone else installs it with `/plugin marketplace add tchjhnsn/naive-plugins` ([Naive's README](./packages/naive/README.md) has the steps).

## License

Everything here is proprietary and all rights are reserved (EE-349). The repository is public for viewing only: see [LICENSE](./LICENSE) for what that allows, which is viewing and forking within GitHub and nothing else. Earlier versions of Naive were published under the MIT License; that license does not cover this version or later ones.
