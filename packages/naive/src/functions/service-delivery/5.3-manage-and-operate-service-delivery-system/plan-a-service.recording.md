# A founder is told by a real model what a service is delivered on, corrects it once and agrees it

Who: a founder with a service to sell and one laptop. Code at `c728b758a0`, on 2026-12-26. Every step went as it should.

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
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh service-delivery/offers/test-interviews '{"id":"test-interviews","name":"TEST interviews","outcome":"TEST The customer knows what ten of their own users find hard","price_model":"fixed","status":"offered","includes":["TEST ten recorded video calls with the customer'\''s users","TEST a written report of what they said","TEST one live presentation of the report"],"equipment":[{"what":"TEST laptop with a camera"}]}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "service-delivery/offers/test-interviews.json",
  "draft": false,
  "gate": null,
  "provenance": "d156a652339147eb7451ecf40cddebc491e471eda3699e8ad5de30762da8473a",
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

## 3. I write down the laptop I have

Layers: harness, records. As it should be.

```
$ env -C magnanimity sh -c 'at="$1"; what="$2"; shift 2; printf %s "$what" | "$@" "$at" write --input /dev/stdin --as person --by Founder' sh assets/register/test-laptop '{"id":"test-laptop","name":"TEST laptop with a camera","category":"computer","holds_data":true,"custodian":null,"acquired":"2026-01-10","cost":100,"currency":"USD","ownership":"owned","status":"in-use"}' node packages/naive/src/interfaces/cli/naive.ts
{
  "written": "assets/register/test-laptop.json",
  "draft": false,
  "gate": null,
  "provenance": "0958632972146cc5c0d258cc0397aa20ede096ff22c25177612e363a1f39414e",
  "note": "written",
  "changed": {
    "record": {
      "type": "fixed-asset",
      "from": null,
      "to": null,
      "package": "assets"
    },
    "packages": [],
    "moves_now": [],
    "unlocked": [],
    "need_now": [
      {
        "record": "fixed-asset",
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

## 4. I ask what it takes to deliver it, and a model writes a plan that covers everything I promise and uses my laptop

Layers: harness, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process 5.3.1
Question vbs28. Perform service delivery system planning (5.3.1), for service offer "TEST interviews". Asked on 26 December 2026.

  Is this what your service is delivered on? If it is, say yes, and say who answers for it (`owner`) and the most you can serve (`capacity`), such as 10 cleans a week. If something is missing, wrong or not needed, say no and what to change in your own words, and it is written again.

  Service system "TEST interviews delivery"
    What TEST interviews promises:
    1. TEST ten recorded video calls with the customer's users
    2. TEST a written report of what they said
    3. TEST one live presentation of the report
    4. TEST laptop with a camera
    What it is delivered on:
    - test laptop (you have TEST laptop with a camera, computer, on record as test-laptop), for every promise.
    - A video call account that can record calls and share the screen (you do not have it, so it will be asked for), for promises 1 and 3.
    - User researcher (a person's work), for promises 1, 2 and 3.
    - Ten of the customer's users who agree to a recorded video call, and a way to reach them. The offer does not say the customer brings them. (nobody is asked for this, so whoever answers for it sees to it), for promise 1.
    Nobody answers for the whole yet.
    How much it can carry is not said yet.

  With a yes you may fill in:
    owner (needed)
    capacity (needed)
    parts, 4 now (test-laptop, video-call-account, user-researcher, user-participants): change a part of one with parts.test-laptop.<part>=<value>, or take one out with parts.test-laptop=

  naive process yes vbs28 --by <you> --set owner="..." --set capacity="..."
  naive process no vbs28 --by <you> --why "..."
(exit 5)
```

## 5. I send it back: somebody else has to read the report first. The model writes it again and I am told why I am asked again

Layers: decisions, work-catalogue, rules. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process no vbs28 --by Founder --why 'Nobody checks the report. Add a second person, in a role of their own, who reads every report before the customer gets it'
Your no is recorded, Founder.

Question dg87z. Perform service delivery system planning (5.3.1), for service offer "TEST interviews". Asked on 26 December 2026.

  Is this what your service is delivered on? If it is, say yes, and say who answers for it (`owner`) and the most you can serve (`capacity`), such as 10 cleans a week. If something is missing, wrong or not needed, say no and what to change in your own words, and it is written again.

  Service system "TEST interviews delivery"
    Why you are asked again: You said no to the last plan: Nobody checks the report. Add a second person, in a role of their own, who reads every report before the customer gets it.
    What TEST interviews promises:
    1. TEST ten recorded video calls with the customer's users
    2. TEST a written report of what they said
    3. TEST one live presentation of the report
    4. TEST laptop with a camera
    What it is delivered on:
    - test laptop (you have TEST laptop with a camera, computer, on record as test-laptop), for every promise.
    - A video call account that can record calls and share the screen (you do not have it, so it will be asked for), for promises 1 and 3.
    - User researcher (a person's work), for promises 1, 2 and 3.
    - Report reviewer (a person's work), for promises 2 and 3.
    - Ten of the customer's users who agree to a recorded video call, and a way to reach them. The offer does not say the customer brings them. (nobody is asked for this, so whoever answers for it sees to it), for promise 1.
    Nobody answers for the whole yet.
    How much it can carry is not said yet.

  With a yes you may fill in:
    owner (needed)
    capacity (needed)
    parts, 5 now (test-laptop, video-call-account, user-researcher, report-reviewer, user-participants): change a part of one with parts.test-laptop.<part>=<value>, or take one out with parts.test-laptop=

  naive process yes dg87z --by <you> --set owner="..." --set capacity="..."
  naive process no dg87z --by <you> --why "..."
(exit 5)
```

## 6. I agree it, and say who answers for it and how much it can carry

Layers: decisions, state. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts process yes dg87z --by Founder --set owner=Founder --set 'capacity={"amount":2,"unit":"TEST customers","per":"month"}'
Your yes is recorded, Founder.
Done: Perform service delivery system planning (5.3.1).
  It leaves this open:
  - "Ask for what the plan is missing": A video call account that can record calls and share the screen was asked for and is not here yet; no record holds Ten of the customer's users who agree to a recorded video call, and a way to reach them. The offer does not say the customer brings them., so Founder has to see to it; the demand is not worked out yet, so nobody has held what the plan can carry against it
  It wrote:
  - service system "TEST interviews delivery" (service-delivery/service-systems/test-interviews-system)
  - request wants-connection-test-interviews-video-call-account (operations/requests/wants-connection-test-interviews-video-call-account)
(exit 0)
```

## 7. I read the plan, and it is agreed

Layers: records, state. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts service-delivery/service-systems/test-interviews-system read
{
  "parts": [
    {
      "id": "test-laptop",
      "needed_for": [
        "TEST laptop with a camera",
        "TEST ten recorded video calls with the customer's users",
        "TEST a written report of what they said",
        "TEST one live presentation of the report"
      ],
      "kind": "fixed-asset",
      "fixed_asset": "test-laptop"
    },
    {
      "id": "video-call-account",
      "needed_for": [
        "TEST ten recorded video calls with the customer's users",
        "TEST one live presentation of the report"
      ],
      "kind": "connection",
      "other": "A video call account that can record calls and share the screen"
    },
    {
      "id": "user-researcher",
      "needed_for": [
        "TEST ten recorded video calls with the customer's users",
        "TEST a written report of what they said",
        "TEST one live presentation of the report"
      ],
      "kind": "role",
      "role": "User researcher"
    },
    {
      "id": "report-reviewer",
      "needed_for": [
        "TEST a written report of what they said",
        "TEST one live presentation of the report"
      ],
      "kind": "role",
      "role": "Report reviewer"
    },
    {
      "id": "user-participants",
      "needed_for": [
        "TEST ten recorded video calls with the customer's users"
      ],
      "kind": "other",
      "other": "Ten of the customer's users who agree to a recorded video call, and a way to reach them. The offer does not say the customer brings them."
    }
  ],
  "id": "test-interviews-system",
  "name": "TEST interviews delivery",
  "offer": "test-interviews",
  "status": "planned",
  "considered": [
    "fixed-asset/test-laptop"
  ],
  "turned_down": "Nobody checks the report. Add a second person, in a role of their own, who reads every report before the customer gets it",
  "changed": "You said no to the last plan: Nobody checks the report. Add a second person, in a role of their own, who reads every report before the customer gets it.",
  "owner": "Founder",
  "capacity": {
    "amount": 2,
    "unit": "TEST customers",
    "per": "month"
  }
}
(exit 0)
```

## 8. I look at what Naive asked for because I do not have it

Layers: records. As it should be.

```
$ env -C magnanimity node packages/naive/src/interfaces/cli/naive.ts operations/requests read
{
  "wants-connection-test-interviews-video-call-account": {
    "id": "wants-connection-test-interviews-video-call-account",
    "wants": "connection",
    "about": "A video call account that can record calls and share the screen. TEST interviews needs it for: TEST ten recorded video calls with the customer's users; TEST one live presentation of the report",
    "from": "5.3.1",
    "basis": [
      "service-offer/test-interviews",
      "service-system/test-interviews-system"
    ],
    "raised": "2026-12-26",
    "status": "requested"
  }
}
(exit 0)
```
