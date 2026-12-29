# Only the founder moves a bug, and an agent's move waits for them

Who: a founder with an agent at work beside them. Code at `05b82de965`, on 2026-12-26. Every step went as it should.

## 1. I start my business

Layers: harness, records. As it should be.

```
$ node packages/naive/src/interfaces/cli/naive.ts new magnanimity --yes --skip-install
Creating a new software startup in <folder>/magnanimity, with Founder as its founder, wearing every hat.


Success! Created magnanimity at <folder>/magnanimity
Workspace: Naive workspace at <folder> (naive-workspace.json), clock in UTC
Git: initialized, with a first commit
Legal documents: none connected yet. Point Naive at them later with --source legal=google-drive:<folder> (or docusign, local-folder), and draft the founder agreement with the founding-agreement kit.

Inside that directory, you can run:

  npm run dev
    Opens the board at http://127.0.0.1:4331 and checks each record as you save it.

  npm run check
    Runs every check that applies to the venture.

  npm run build
    Checks every package and writes a release.

We suggest that you begin by typing:

  cd magnanimity
  npm run dev
(exit 0)
```

## 2. An agent files a bug, and it waits for me as a draft

Layers: harness, rules. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"b1","title":"TEST bug: the page does not load","severity":"P1","found_in":"0.1.0","status":"open"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts product/bugs/b1 write --input - --as products-agent
{
  "written": "_drafts/product__bugs__b1.json.draft",
  "draft": true,
  "gate": null,
  "provenance": "b6646186dc94d9d5c5c6bc79d19ff7c9df9343e1602779ce133ecfcd2004dafe",
  "note": "only a person moves a bug that way: written as a draft for a person to accept",
  "changed": {
    "record": {
      "type": "bug",
      "from": null,
      "to": null,
      "package": null
    },
    "packages": [
      {
        "package": "strategy",
        "title": "Strategy",
        "progress": {
          "from": 0.04,
          "to": 0.12
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "product",
        "title": "Product",
        "progress": {
          "from": 0,
          "to": 0.2
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "marketing",
        "title": "Marketing and sales",
        "progress": {
          "from": 0,
          "to": 0.08
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "finance",
        "title": "Finance",
        "progress": {
          "from": 0,
          "to": 0.17
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "engineering",
        "title": "Engineering",
        "progress": {
          "from": 0,
          "to": 0.14
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "cofounder",
        "title": "Cofounder and hire",
        "progress": {
          "from": 0.02,
          "to": 0.06
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "investor",
        "title": "Investor",
        "progress": {
          "from": 0.01,
          "to": 0.07
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      },
      {
        "package": "partner",
        "title": "Partner",
        "progress": {
          "from": 0.01,
          "to": 0.13
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      }
    ],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
  },
  "next": {
    "route": "product/bugs/b1",
    "action": "accept",
    "who": "a person",
    "command": "mentura accept product/bugs/b1 --venture magnanimity",
    "why": "the write is held as a draft until a person accepts it"
  }
}
(exit 0)
```

## 3. I look, and there is no bug

Layers: records. As it should be.

```
$ sh -c 'find magnanimity -path '\''*product/bugs/b1.json'\'' | wc -l'
0
(exit 0)
```

## 4. I file it myself

Layers: harness, records. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"b1","title":"TEST bug: the page does not load","severity":"P1","found_in":"0.1.0","status":"open"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts product/bugs/b1 write --input - --as person --by Founder
{
  "written": "product/bugs/b1.json",
  "draft": false,
  "gate": null,
  "provenance": "3c1a1949076a1948c76060e9f838d5593bceefdf758c38fe4d2b4f1e2c0d7b13",
  "note": "written",
  "changed": {
    "record": {
      "type": "bug",
      "from": null,
      "to": null,
      "package": null
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "bug",
        "from": "layer off",
        "to": "held"
      }
    ]
  },
  "next": {
    "route": "governance/decisions",
    "action": "decide",
    "who": "a person",
    "command": "mentura decide product-exists --venture magnanimity --by <your name>",
    "why": "Does a product already exist (in use, for sale, a prototype or a pilot), or is the venture still an idea?"
  }
}
(exit 0)
```

## 5. The agent says it is fixed, and that waits for me too

Layers: harness, rules. As it should be.

```
$ sh -c 'record=$1; shift; printf "%s" "$record" | "$@"' sh '{"id":"b1","title":"TEST bug: the page does not load","severity":"P1","found_in":"0.1.0","status":"fixed"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts product/bugs/b1 write --input - --as products-agent
{
  "written": "_drafts/product__bugs__b1.json.draft",
  "draft": true,
  "gate": null,
  "provenance": "1b735b7f8348a5d56ec2e3bf8051f0662041748569b65309862da5bf5ded3499",
  "note": "only a person moves a bug that way: written as a draft for a person to accept",
  "changed": {
    "record": {
      "type": "bug",
      "from": null,
      "to": null,
      "package": null
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
  },
  "next": {
    "route": "product/bugs/b1",
    "action": "accept",
    "who": "a person",
    "command": "mentura accept product/bugs/b1 --venture magnanimity",
    "why": "the write is held as a draft until a person accepts it"
  }
}
(exit 0)
```

## 6. I look again, and the bug is still open

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts bugs
not stable: 1 open P0/P1
  P1  b1  TEST bug: the page does not load  (found in 0.1.0, open)
open: P0 0, P1 1, P2 0, P3 0; 1 bug records
(exit 0)
```

## 7. I say yes to the agent's draft

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts accept product/bugs/b1 --by Founder
accepted: product/bugs/b1.json
(exit 0)
```

## 8. Now it is fixed

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts product/bugs/b1 read
{
  "id": "b1",
  "title": "TEST bug: the page does not load",
  "severity": "P1",
  "found_in": "0.1.0",
  "status": "fixed"
}
(exit 0)
```
