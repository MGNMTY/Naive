# The OpenShell commands on NVIDIA's pages

Lines copied word for word from the four pages for version 0.1.11, under `https://docs.nvidia.com/openshell/v0.1.11/how-it-works/`.
[`openshell-pages-test.ts`](./openshell-pages-test.ts) holds each command and flag of the stand-in, [`openshell-for-tests.ts`](../../engine/agents/openshell-for-tests.ts), to these lines.
A pull request that changes either file, or that test, opens the four pages and looks for each line in them.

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

Words of the six commands the bridge used to send, which none of the four pages holds:

```text
sandbox create --worker
policy apply
openshell provider attach
rule approve <hash> --sandbox
rule reject <hash> --sandbox
config get automatic-approval
```
