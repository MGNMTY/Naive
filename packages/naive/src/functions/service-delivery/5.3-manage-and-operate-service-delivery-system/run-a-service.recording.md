# A founder puts a service live, runs it for a customer and hears of a promise that was broken

Who: a founder with one service to sell. Code at `bfbd884f11`, with changes not committed, on 2026-12-27. Every step went as it should.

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

## 2. I write down what I sell

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/offers/test-sessions '{"id":"test-sessions","name":"TEST sessions","outcome":"TEST the customer has had a session","includes":["TEST one session"],"price_model":"fixed","product":"test-session","runbook":"TEST steps on one page","status":"offered"}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/offers/test-sessions.json",
  "draft": false,
  "gate": null,
  "provenance": "0b9705a4c5dbaaead48fb094be4fc3ed435c5f47e910069ebb8cf114deab884c",
  "note": "written",
  "changed": {
    "record": {
      "type": "service-offer",
      "from": null,
      "to": null,
      "package": "service-delivery"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "service-offer",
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

## 3. I write down what I deliver it on

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/service-systems/test-system '{"id":"test-system","name":"TEST system","offer":"test-sessions","status":"planned","owner":"Founder","capacity":{"amount":2,"unit":"sessions","per":"week"},"parts":[{"id":"guide","kind":"role","role":"TEST guide","needed_for":["TEST one session"]}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/service-systems/test-system.json",
  "draft": false,
  "gate": null,
  "provenance": "1c1aad7e3ae2b6b702452d64d17a681a434805931229d877e6b3698b17097402",
  "note": "written",
  "changed": {
    "record": {
      "type": "service-system",
      "from": null,
      "to": null,
      "package": "service-delivery"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "service-system",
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

## 4. I start it up, and Naive asks me to try it before a customer meets it

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.2
Question s8y5b. Perform service delivery system startup (5.3.2), for service system "TEST system". Asked on 26 December 2026.

  Run the offer's own procedure once on a test case. Yes takes what you put in trial: the day (on), the test case and what should come out (tried), whether it did (passed), what was seen (evidence), and the part that failed, if one did (failed_part). No leaves it for later.

  Service system "TEST system"
    TEST system, for TEST sessions. its procedure is TEST steps on one page. no record shows these, so see that they are there: TEST guide

  With a yes you may fill in:
    trial (needed)

  naive process yes s8y5b --by <you> --set trial="..."
  naive process no s8y5b --by <you>   with --why "..." to keep your reason, and --until 2026-12-31 to be asked again that day
(exit 5)
```

## 5. I tried it and say it passed, with nothing to show for it, and that is not enough

Layers: rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes s8y5b --by Founder --set 'trial={"on":"2026-12-26","tried":"TEST one practice session","passed":true}'
Your yes was not taken: the trial has no evidence, so say what was seen. What you gave for trial is kept. You are asked again.

Question ejtwg. Perform service delivery system startup (5.3.2), for service system "TEST system". Asked on 26 December 2026.

  Run the offer's own procedure once on a test case. Yes takes what you put in trial: the day (on), the test case and what should come out (tried), whether it did (passed), what was seen (evidence), and the part that failed, if one did (failed_part). No leaves it for later.

  Service system "TEST system"
    TEST system, for TEST sessions. its procedure is TEST steps on one page. no record shows these, so see that they are there: TEST guide

  The last answer was not taken: the trial has no evidence, so say what was seen

  Founder gave trial, and a yes takes that too. To take it back, answer with --set trial= and nothing after the =.

  With a yes you may fill in:
    trial: change a part with trial.<part>=<value>, where the parts are on, tried, passed

  naive process yes ejtwg --by <you> --set trial="..."
  naive process no ejtwg --by <you>   with --why "..." to keep your reason, and --until 2026-12-31 to be asked again that day
(exit 5)
```

## 6. I say what was seen, and Naive asks whether to put it live

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes ejtwg --by Founder --set 'trial={"on":"2026-12-26","tried":"TEST one practice session","passed":true,"evidence":"TEST it was held"}'
Your yes is recorded, Founder.

Question nhq22. Perform service delivery system startup (5.3.2), for service system "TEST system". Asked on 26 December 2026.

  Put this system live? Yes serves customers on it from today and records your decision as a record of its own. No holds it, with your reason.

  Service system "TEST system"
    TEST system, for TEST sessions. tried on 2026-12-26: TEST one practice session. It passed: TEST it was held. no record shows these: TEST guide

  naive process yes nhq22 --by <you>
  naive process no nhq22 --by <you> --why "..."
(exit 5)
```

## 7. I put it live, and my decision is kept as a record of its own

Layers: harness, decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes nhq22 --by Founder
Your yes is recorded, Founder.
Done: Perform service delivery system startup (5.3.2).
  It wrote:
  - service system "TEST system" (service-delivery/service-systems/test-system)
  - decision record "Should TEST system go live?" (decisions/go-live-test-system)
(exit 0)
```

## 8. I look at the system, and it is live since today

Layers: records, state. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts service-delivery/service-systems/test-system read
{
  "id": "test-system",
  "name": "TEST system",
  "offer": "test-sessions",
  "status": "live",
  "owner": "Founder",
  "capacity": {
    "amount": 2,
    "unit": "sessions",
    "per": "week"
  },
  "parts": [
    {
      "id": "guide",
      "kind": "role",
      "role": "TEST guide",
      "needed_for": [
        "TEST one session"
      ]
    }
  ],
  "updated": "2026-12-26",
  "trial": {
    "on": "2026-12-26",
    "tried": "TEST one practice session",
    "passed": true,
    "evidence": "TEST it was held"
  },
  "live_since": "2026-12-26"
}
(exit 0)
```

## 9. A customer buys one session

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh sales/orders/test-order '{"id":"test-order","customer":"test-customer","status":"issued","issue_date":"2026-12-21","lines":[{"id":"one","product":"test-session","description":"TEST session","quantity":1}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "sales/orders/test-order.json",
  "draft": false,
  "gate": "legal-or-terms",
  "provenance": "d2fb5447b962ee6f7cb195a9396c08cedef4c8813434dd8203a8f0e5df22df27",
  "note": "written",
  "changed": {
    "record": {
      "type": "sales-order",
      "from": null,
      "to": null,
      "package": "sales"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "sales-order",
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

## 10. I run the service, which puts a question to me: the order does not say when

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.3
Nothing to do now: 5.3.3 runs once for each service run, and there is none yet.
(exit 0)
```

## 11. I say when it starts

Layers: decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts decide service-runs-test-order--one--1 --by Founder --answer 2026-12-24T09:00:00Z --confirm service-runs-test-order--one--1
{
  "decided": "service-runs-test-order--one--1",
  "wording": "own",
  "phase": "discovery",
  "provenance": "014bc989ea3ec3dd13527892f259a7306f0365c7628de7c99c8f1e4b5904327b",
  "unlocks": [],
  "reasons": 2,
  "cites": [
    "sales-order/test-order",
    "service-offer/test-sessions",
    "service-system/test-system"
  ]
}
(exit 0)
```

## 12. The session is planned, its day is over, and Naive asks me whether it was held

Layers: harness, work-catalogue. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.3
Question g5qe2. Operate service delivery system (5.3.3), for service run test-order--one--1. Asked on 26 December 2026.

  The day of this run is over. Was it delivered? Yes needs who did it, when it began and when it was over, and takes what shows it as evidence. No asks next whether it was missed or stopped part way.

  Service run test-order--one--1
    TEST sessions for test-customer, due at 2026-12-24T09:00:00Z, on order test-order.

  With a yes you may fill in:
    started_at (needed)
    ended_at (needed)
    performers
    supplier
    evidence
    steps_done
    confirmed_by
    confirmed_on
    note

  naive process yes g5qe2 --by <you> --set started_at="..." --set ended_at="..."
  naive process no g5qe2 --by <you>   with --why "..." to keep your reason, and --until 2026-12-31 to be asked again that day
(exit 5)
```

## 13. I say it was, by whom and from when to when

Layers: decisions. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes g5qe2 --by Founder --set started_at=2026-12-24T09:00:00Z --set ended_at=2026-12-24T10:00:00Z --set 'performers=["founder"]'
Your yes is recorded, Founder.
Done: Operate service delivery system (5.3.3).
  It wrote:
  - service run test-order--one--1 (service-delivery/service-runs/test-order--one--1)
(exit 0)
```

## 14. I look at the session, and it is done

Layers: records, state. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts service-delivery/service-runs/test-order--one--1 read
{
  "id": "test-order--one--1",
  "status": "done",
  "offer": "test-sessions",
  "system": "test-system",
  "customer": "test-customer",
  "sales_order": "test-order",
  "due": "2026-12-24T09:00:00Z",
  "started_at": "2026-12-24T09:00:00Z",
  "ended_at": "2026-12-24T10:00:00Z",
  "performers": [
    "founder"
  ]
}
(exit 0)
```

## 15. I write down a job whose report came two days late

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/engagements/test-job '{"id":"test-job","client":"test-customer","title":"TEST job","status":"active","deliverables":[{"id":"report","description":"TEST report","acceptance":"TEST it was read","due":"2026-12-01","status":"delivered","delivered_on":"2026-12-03"}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/engagements/test-job.json",
  "draft": false,
  "gate": null,
  "provenance": "ebeb091fe7b5c04bb518acf4846e5b1a93f04b5ccc7f6f50961a0e02b17a7116",
  "note": "written",
  "changed": {
    "record": {
      "type": "service-engagement",
      "from": null,
      "to": null,
      "package": "service-delivery"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "service-engagement",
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

## 16. Naive holds what I delivered against what I promised, and asks for the customer to be told

Layers: work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.4
Done: Assure service delivery system service (5.3.4).
  It wrote:
  - request wants-interaction--service-engagement--test-job-report (operations/requests/wants-interaction--service-engagement--test-job-report)
(exit 0)
```

## 17. I read what is asked for

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts operations/requests/wants-interaction--service-engagement--test-job-report read
{
  "id": "wants-interaction--service-engagement--test-job-report",
  "wants": "interaction",
  "about": "tell the customer of TEST job that TEST report was due on 2026-12-01 and came on 2026-12-03",
  "from": "5.3.4",
  "basis": [
    "service-engagement/test-job"
  ],
  "raised": "2026-12-26",
  "status": "requested"
}
(exit 0)
```

## 18. I run it again, and the customer is not asked for twice

Layers: rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.4
Done: Assure service delivery system service (5.3.4).
(exit 0)
```
