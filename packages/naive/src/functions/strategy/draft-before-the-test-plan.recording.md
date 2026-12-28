# Strategy documents are drafted at any time, and they go live once it is written down what would prove the idea wrong

Who: a founder with an idea and no test plan yet. Code at `c90c401d5d`, with changes not committed, on 2026-12-28. Every step went as it should.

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

## 2. I switch Strategy on

Layers: records. As it should be.

```
$ env -C magnanimity sed -i '1s/{/{ "departments": ["strategy"],/' venture.json

(exit 0)
```

## 3. My agent drafts the vision, and the draft waits

Layers: harness, records, rules. As it should be.

```
$ env -C magnanimity sh -c 'printf %s "$1" > record.json; shift; "$@"' sh '{"statement":"TEST vision"}' node packages/naive/src/interfaces/cli/naive.ts strategy/vision write --input record.json
{
  "written": "_drafts/strategy__vision.json.draft",
  "draft": true,
  "gate": "strategy-or-constitution",
  "provenance": "95941455bbd9a947d744a4c3691eb6934685bfe5dc946c06b5432d0187c740b4",
  "note": "vision is a strategy-or-constitution decision (escalate, owner founder): written as a draft for a person to accept",
  "gate_rule": "live-after",
  "changed": {
    "record": {
      "type": "vision",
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
    "route": "strategy/vision",
    "action": "accept",
    "who": "a person",
    "command": "mentura accept strategy/vision --venture magnanimity",
    "why": "the write is held as a draft until a person accepts it"
  }
}
(exit 0)
```

## 4. I say yes, and it tells me the test plan is missing

Layers: harness, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts accept strategy/vision --by founder --confirm strategy/vision
not accepted: strategy/vision may be drafted at any time, but it goes live only once there is a test plan, and the test plan is missing: no record is live at strategy/pre-registration: write it, and a person accepts it if the gate holds the draft (EE-700). Write the test plan first with naive prereg draft, or make it live anyway and say why: --override --by <you> --why <text>.
(exit 1)
```

## 5. I plan how to test the idea, and nothing holds me

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'printf %s "$1" > record.json; shift; "$@"' sh '{"venture":"magnanimity","assumptions":[]}' node packages/naive/src/interfaces/cli/naive.ts validation/plan write --input record.json --as person
{
  "written": "validation/plan.json",
  "draft": false,
  "gate": null,
  "provenance": "bbde60c61720e976c0f9362092dfc9a69dbdcfc1e9aa88a490609bf6a6a5fb33",
  "note": "written",
  "changed": {
    "record": {
      "type": "validation-plan",
      "from": "missing",
      "to": "confirmed",
      "package": "validation"
    },
    "packages": [
      {
        "package": "validation",
        "title": "Validation",
        "progress": {
          "from": 0,
          "to": 0.07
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
          "to": 0.03
        },
        "state": {
          "from": "building",
          "to": "building"
        }
      }
    ],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "validation-plan",
        "from": "layer off",
        "to": "held"
      }
    ]
  },
  "next": {
    "route": "evidence/[id]",
    "action": "write",
    "command": "mentura evidence/<id> write --venture magnanimity --input <file>",
    "why": "the next optional record in Validation that moves now"
  }
}
(exit 0)
```

## 6. I make the vision live anyway, and say why

Layers: harness, rules, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts accept strategy/vision --by founder --confirm strategy/vision --override --why 'TEST reason'
accepted: strategy/vision.json
(exit 0)
```

## 7. My reason is kept

Layers: records. As it should be.

```
$ sh -c 'grep -rh '\''TEST reason'\'' magnanimity --include=provenance.jsonl'
{"at":"2026-12-28T08:58:26.112Z","entity":"strategy/vision.json","route":"strategy/vision","activity":"accept","agent":{"kind":"person","via":"cli","id":"founder"},"derived_from":["_drafts/strategy__vision.json.draft"],"decision":"strategy-or-constitution","override":{"rule":"live-after","by":"founder","why":"TEST reason","missing":["record strategy/pre-registration"]},"sha256":"aea8cf9455040dc568d2163a997abd8eca8aed3e14e60e3bc40358374fa6e3ce","seq":12,"timeline_key":"554611a825977bd02d86c6fe4ed91209b0e40e22964e185fc2e4ef1768399fc8","events":[{"node":"record/strategy/vision.json","kind":"accept","payload":{"entity":"strategy/vision.json","sha256":"aea8cf9455040dc568d2163a997abd8eca8aed3e14e60e3bc40358374fa6e3ce","event_version":1}}],"prev":"bbde60c61720e976c0f9362092dfc9a69dbdcfc1e9aa88a490609bf6a6a5fb33","hash":"d2fad4f8a17ea9f3db932cf5f87b7c69d750766a1d4d2beffe598ae7028ba433"}
(exit 0)
```

## 8. My agent drafts the mission too

Layers: harness, records, rules. As it should be.

```
$ env -C magnanimity sh -c 'printf %s "$1" > record.json; shift; "$@"' sh '{"statement":"TEST mission"}' node packages/naive/src/interfaces/cli/naive.ts strategy/mission write --input record.json
{
  "written": "_drafts/strategy__mission.json.draft",
  "draft": true,
  "gate": "strategy-or-constitution",
  "provenance": "b7d3496f461698277293227c994ecff29008f218e6e5da0a66db0733bc993b66",
  "note": "mission is a strategy-or-constitution decision (escalate, owner founder): written as a draft for a person to accept",
  "gate_rule": "live-after",
  "changed": {
    "record": {
      "type": "mission",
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
    "route": "strategy/mission",
    "action": "accept",
    "who": "a person",
    "command": "mentura accept strategy/mission --venture magnanimity",
    "why": "the write is held as a draft until a person accepts it"
  }
}
(exit 0)
```

## 9. I write the test plan

Layers: harness, records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts prereg draft first --experiment customer-interview --by founder
drafted strategy/pre-registration/first from the customer-interview experiment: its measures are raised-unprompted, interviews-coded, each with no line and no date, which a person sets before registering it
(exit 0)
```

## 10. Now my yes to the mission is enough

Layers: harness, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts accept strategy/mission --by founder --confirm strategy/mission
accepted: strategy/mission.json
(exit 0)
```
