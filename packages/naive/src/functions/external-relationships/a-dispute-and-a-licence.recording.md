# A founder is asked what a dispute and an ending licence call for, once, and in the founder's own words after that

Who: a test founder with one dispute and one licence. Code at `4569948130`, on 2026-12-28. Every step went as it should.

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

## 2. I add the function that looks after the people outside

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts add external-relationships --venture .
added External relationships: operations/departments/external-relationships
(exit 0)
```

## 3. With no dispute on record nothing is asked of me

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 12.4.7
Stopped: Resolve disputes and litigations (12.4.7) cannot go further yet.
  It needs this first: a dispute or lawsuit is open, and what it could cost is stated.
  Held back: Resolve disputes and litigations.
(exit 4)
```

## 4. I write the dispute down

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"matter-1","name":"Test dispute","matter_type":"dispute","exposure":{"value":9000,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts relationships/matters/matter-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/matters/matter-1.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "60b75a8d41bb691d33cace3dfd2ed1f8ab7d4d15558f2a46cd4738edaecb5fea",
  "note": "written",
  "changed": {
    "record": {
      "type": "legal-matter",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "legal-matter",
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

## 5. I write the licence down as a draft

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"licence-1","title":"Test licence","counterparty":"test-party","contract_type":"licence","our_role":"licensor","ends":"2027-03-31","status":"draft"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts relationships/contracts/licence-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/contracts/licence-1.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "1b929a6b1dc2381e2078d4d8ceed4748d59671df4d1b2bf43e2b0d3d915bb93c",
  "note": "written",
  "changed": {
    "record": {
      "type": "contract",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "contract",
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

## 6. The licence is signed

Layers: harness, records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"licence-1","title":"Test licence","counterparty":"test-party","contract_type":"licence","our_role":"licensor","ends":"2027-03-31","status":"issued"}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts relationships/contracts/licence-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/contracts/licence-1.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "65c696a85b70e054eca015dec7b7aa4102f104e203357fa7619b8126fc98cf4b",
  "note": "written",
  "changed": {
    "record": {
      "type": "contract",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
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

## 7. The dispute's process asks how it is resolved

Layers: work-catalogue, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 12.4.7
Done: Resolve disputes and litigations (12.4.7).
  It wrote:
  - decision record "How is Test dispute resolved?" (decisions/resolve-matter-1)
(exit 0)
```

## 8. The process for rights asks for the licence that ends this month

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 12.4.6
Protect intellectual property (12.4.6) did what it can do for now.
  Done: "Administer licensing terms": the records call for wants-contract--2027-03-31--contract--licence-1, and each is there.
  It needs this first: a right in force falls due for renewal within 90 days.
  Held back: Manage copyrights, patents, and trademarks.
  It needs this first: a right in force states no limits on its use.
  Held back: Maintain intellectual property rights and restrictions.
  It needs this first: an option not yet taken up can be taken up for 90 days or less.
  Held back: Administer options.
(exit 4)
```

## 9. The request says what it is for, and by when

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts operations/requests/wants-contract--2027-03-31--contract--licence-1 read
{
  "id": "wants-contract--2027-03-31--contract--licence-1",
  "wants": "contract",
  "about": "Renew Test licence or let it end on 2027-03-31",
  "from": "12.4.6.3",
  "basis": [
    "relationships/contracts/licence-1"
  ],
  "raised": "2027-03-01",
  "status": "requested"
}
(exit 0)
```

## 10. I add a fourth way out to the question

Layers: harness, decisions. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"resolve-matter-1","question":"How is Test dispute resolved?","options":["settle","defend","do nothing","sell the name"],"status":"open","reasons":[{"kind":"context","claim":"It could cost 9000 USD","citations":[{"ref":"relationships/matters/matter-1"}]}]}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions/resolve-matter-1 write --input ../input.json --as person --by Founder
{
  "written": "decisions/resolve-matter-1.decision.json",
  "draft": false,
  "gate": null,
  "provenance": "8742d76ab63a8faa64c7f487f5d1cea13f7ba96a6f71e4caded8bece7cf8428f",
  "note": "written",
  "changed": {
    "record": {
      "type": "decision-record",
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
    "route": "governance/decisions",
    "action": "decide",
    "who": "a person",
    "command": "mentura decide product-exists --venture magnanimity --by <your name>",
    "why": "Does a product already exist (in use, for sale, a prototype or a pilot), or is the venture still an idea?"
  }
}
(exit 0)
```

## 11. The other side asks for more, and I write that down

Layers: records. As it should be.

```
$ sh -c 'printf %s "$1" > input.json; shift; exec "$@"' sh '{"id":"matter-1","name":"Test dispute","matter_type":"dispute","exposure":{"value":12000,"currency":"USD"}}' env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts relationships/matters/matter-1 write --input ../input.json --as person --by Founder
{
  "written": "relationships/matters/matter-1.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "defd4306e33852cd93ce1199a8a5572f7cbca5ca585d58cae14dab016936c3d5",
  "note": "written",
  "changed": {
    "record": {
      "type": "legal-matter",
      "from": null,
      "to": null,
      "package": "relationships"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": []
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

## 12. The process runs again

Layers: work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 12.4.7
Done: Resolve disputes and litigations (12.4.7).
  It wrote:
  - decision record "How is Test dispute resolved?" (decisions/resolve-matter-1)
(exit 0)
```

## 13. The question has the new sum, and still has my way out

Layers: decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions/resolve-matter-1 read
{
  "id": "resolve-matter-1",
  "question": "How is Test dispute resolved?",
  "options": [
    "settle",
    "defend",
    "do nothing",
    "sell the name"
  ],
  "status": "open",
  "reasons": [
    {
      "kind": "context",
      "claim": "It could cost 12000 USD",
      "citations": [
        {
          "ref": "relationships/matters/matter-1"
        }
      ]
    }
  ]
}
(exit 0)
```

## 14. I decide

Layers: identity, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decide resolve-matter-1 --answer settle --by Founder --confirm resolve-matter-1 --why 'Test reason'
{
  "decided": "resolve-matter-1",
  "wording": "own",
  "phase": "discovery",
  "provenance": "f4467b331ee281a8a3cbaf9e71cc05ea27b5adbec85096f8fd4d675d5383e310",
  "unlocks": [],
  "reasons": 1,
  "cites": [
    "relationships/matters/matter-1"
  ]
}
(exit 0)
```

## 15. The process runs once more

Layers: work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 12.4.7
Stopped: Resolve disputes and litigations (12.4.7) cannot go further yet.
  It needs this first: a dispute or lawsuit is open, and what it could cost is stated.
  Held back: Resolve disputes and litigations.
(exit 4)
```

## 16. My answer stands as I gave it

Layers: decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decisions/resolve-matter-1 read
{
  "id": "resolve-matter-1",
  "question": "How is Test dispute resolved?",
  "options": [
    "settle",
    "defend",
    "do nothing",
    "sell the name"
  ],
  "status": "decided",
  "reasons": [
    {
      "kind": "context",
      "claim": "It could cost 12000 USD",
      "citations": [
        {
          "ref": "relationships/matters/matter-1"
        }
      ]
    }
  ],
  "answer": "settle",
  "provenance": {
    "drafted_by": {
      "kind": "person",
      "id": "Founder"
    },
    "approved_by": "Founder",
    "approved_at": "2027-03-01T00:00:00Z",
    "phase": "discovery",
    "wording": "own",
    "via": "cli",
    "reasons": [
      {
        "kind": "context",
        "claim": "It could cost 12000 USD",
        "citations": [
          {
            "ref": "relationships/matters/matter-1"
          }
        ]
      }
    ]
  }
}
(exit 0)
```
