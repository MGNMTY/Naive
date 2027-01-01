# Last release model

Up: [the master design](../../../README.md)

Who judges a change to a rule of Daedalus (EE-797). The page is [testing and releases](../../testing-and-releases/README.md), and the code is [`last-release.ts`](../../../../../packages/daedalus/src/testing/last-release.ts).

| Config | Result |
|---|---|
| [`design.cfg`](design.cfg) | holds: no rule is loosened by mistake in silence, a change made on purpose lands, and no rule stays named once it needn't be |
| [`itself.cfg`](itself.cfg) | breaks: the changed rule judges its own change, and one loosened by mistake lands |
| [`nolist.cfg`](nolist.cfg) | breaks: a rule changed on purpose is refused by the release that doesn't know it, and nothing can name it |
| [`kept.cfg`](kept.cfg) | breaks: a rule stays named after it became strict again, so the release says nothing about it any more |

Run one with `node packages/daedalus/scripts/tla.ts docs/master/daedalus/models/last-release design.cfg`.

The model holds one rule, up to four changes to it and two releases. Two things it shows are limits of the design. A rule that became strict after the pinned release is guarded only from the next release on. While a rule is named, the release says nothing about it. The rule it holds is one about a repository: the release does not run those about Daedalus's own code or about Naive's product.

| Action | Code |
|---|---|
| `Land` | [the release's rules on the checkout](../../../../../packages/daedalus/src/testing/last-release.ts#L47-L67) |
| `Name`, `Upgrade` | [what a line of the list needs to count](../../../../../packages/daedalus/src/testing/last-release.ts#L34-L42) |
| `Loosen`, `TakeBack`, `Tighten` | outside the code: a builder |
| `Release` | outside the code: [the release workflow](../../../../../.github/workflows/daedalus-release.yml) |
