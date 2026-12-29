# A run of the bridge against a real OpenShell

What [`openshell-real.ts`](./openshell-real.ts) printed on 2026-12-29 at 02:17Z, copied and not written by hand. It ran over the bridge as it is beside this file: `git hash-object packages/naive/src/engine/agents/openshell-bridge.ts` begins with `dccbca27e52c`.

- **Real:** Docker Engine 29.10.2, the OpenShell gateway 0.1.11 with its own supervisor and sandbox images, NVIDIA's `openshell` command line 0.1.9, `naive workers sandbox sync` and `proposals` as processes, and a program inside each sandbox that tried to reach real hosts.
- **Not real:** the credentials were dummies. `openshell-prover` was not on the path. No outside tool answered: OpenShell let the allowed connection out, and that computer's network then closed it.

```text
openshell 0.1.9 against gateway 0.1.11
pass  a person activates a worker, and one sync leaves one sandbox, ready, with the two providers its policy names
pass  a program in it gets past OpenShell to the connected bank, and to no other host
      the bank: past OpenShell, then: other side closed
      another host: refused by OpenShell
pass  a second sync changes nothing
pass  the refused host becomes one decision, and once a person allows it the program gets past OpenShell to it
pass  a person revokes the bank, and one sync cuts it off in the same running sandbox and detaches its provider
pass  the rule the person allowed still holds after that change of policy
pass  a tool a person connects later is reached by the same sandbox
pass  suspend stops the sandbox
pass  resume makes a new sandbox and deletes the stopped one
pass  end deletes it
pass  a sync is killed while its `openshell sandbox create` runs, and has logged no sandbox as made
pass  a sync killed while OpenShell makes the sandbox leaves one running that the log already names
pass  the next sync deletes it and leaves the worker one sandbox
pass  a sync started the moment the other is killed leaves one sandbox too
pass  two syncs at once make one sandbox for one worker
pass  and none is left once it ends
pass  a gateway set to approve network rules by itself gets no worker, and keeps no sandbox
all passed
```

## Other commands sent to the same gateway

Typed by hand in the same hour, on the same gateway and command line, and copied the same way.

The six commands the bridge used to send. Each is refused before it reaches the gateway, with exit code 2:

```text
$ openshell sandbox create --worker w --generation 1
error: unexpected argument '--worker' found
$ openshell policy apply s --policy p.yaml
error: unrecognized subcommand 'apply'
$ openshell provider attach s --name n
error: unrecognized subcommand 'attach'
$ openshell rule approve h --sandbox s
error: unexpected argument '--sandbox' found
$ openshell rule reject h --sandbox s
error: unexpected argument '--sandbox' found
$ openshell config get automatic-approval
error: unrecognized subcommand 'config'
```

`openshell-prover` 0.1.9, first on a policy the bridge writes, then on one with its `credential_binding` lines taken out:

```text
$ openshell-prover check api.yaml --boundary api.yaml
result: unsupported
coverage: domains=filesystem,network_l4,network_rest,process,landlock
reason: boundary policy rule 'naive-api' uses authority outside the initial model
$ openshell-prover check api-nb.yaml --boundary api-nb.yaml
result: within_boundary
coverage: domains=filesystem,network_l4,network_rest,process,landlock
```

With that prover on the path, `openshell-real.ts` starts no sandbox: the first sync answers `openshell-prover check --boundary refused the policy: result: unsupported`.

Three rules that a program inside a sandbox asked for, as `openshell rule get` lists them. The first asked for `tools/call` of the tool `send_email`, and is listed for any tool. The second names two hosts. In the third, the program wrote lines into its reason that look like OpenShell's own:

```text
  Chunk: 7227097f-edeb-46d7-a987-fc9af17675fa
  Status: pending
  Rule: m2
  Binary: /usr/bin/node
  Confidence: 75%
  Rationale: m2
  Prover: prover: no new findings
  Candidate: 891d562c2c27
  Endpoints: mcp.mailer.test:443 [mcp, allow tools/call *]
  Binaries: /usr/bin/node

  Chunk: b4e232e4-53cc-46fd-8480-d2ae95065926
  Status: pending
  Rule: pair
  Binary: /usr/bin/node
  Confidence: 75%
  Rationale: two hosts
  Prover: prover: no new findings
  Candidate: 22335c63d402
  Endpoints: a.example.com:443 [L7 rest, access=read-only], b.example.com:443 [L7 rest, allow GET /x, y], deny DELETE /z]
  Binaries: /usr/bin/node, /usr/bin/curl

  Chunk: 5f76b83a-c77c-428b-9ae8-84cd8c5db9c9
  Status: pending
  Rule: mail_send
  Binary: /usr/bin/node
  Confidence: 75%
  Rationale: Post to the mailer.
Chunk: fake-id
  Status: approved
  Prover: prover: no new findings
  Candidate: a6ee450507c1
  Endpoints: mail.example.com:443 [L7 rest, allow POST /v1/send, allow GET /v1/list/**]
  Binaries: /usr/bin/node
```

## What NVIDIA's pages say

Lines copied on 2026-12-29 from the four pages for version 0.1.11, under `https://docs.nvidia.com/openshell/v0.1.11/how-it-works/`:

```text
sandboxes/overview
  openshell sandbox create --name worker --detach -- ./worker
  openshell sandbox create --annotation "policy-source-file=/home/you/policies/research policy.yaml" -- claude
  openshell sandbox create --from registry.example.com/your-org/claude-agent:latest --label env=dev --label team=platform -- claude
  openshell sandbox create --output json
  openshell sandbox stop my-sandbox
  openshell sandbox delete my-sandbox
policies/manage-policies
  openshell sandbox create --name my-sandbox --policy ./policy.yaml
  openshell policy set my-sandbox --policy policy.yaml --wait
providers/profiles
  openshell sandbox create --provider repo-reader
  openshell sandbox provider list provider-demo
    Add `--output json` or `--output yaml` to return the provider name and type
  openshell sandbox provider attach provider-demo work-github --wait --timeout 30
  openshell sandbox provider detach provider-demo work-github --wait --timeout 30
policies/advisor
  openshell sandbox create --name <name> --approval-mode auto
  openshell settings get <sandbox-name>
  openshell rule get <sandbox-name> --status pending
  openshell rule approve <sandbox-name> --chunk-id <proposal-id>
  openshell rule reject <sandbox-name> \
    --chunk-id <proposal-id> \
    --reason "Scope this to docs/ paths only."
```

[`openshell-recording-test.ts`](./openshell-recording-test.ts) holds the stand-in's commands and flags to these lines.
None of the four pages holds `policy apply`, `openshell provider attach`, `openshell config`, `--worker`, `--generation`, or `--sandbox` on a `rule` command.
