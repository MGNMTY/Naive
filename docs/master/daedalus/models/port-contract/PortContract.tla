---- MODULE PortContract ----
\* The one capability table of Daedalus's ports and the three bindings that render from it: the
\* `daedalus` CLI, the MCP server and the HTTP API. The design makes four claims. A capability is
\* written once and all three bindings gain it. The committed contract document never lags the table
\* on main. The kit's one writing capability is reachable from the CLI alone. And a capability a
\* consumer repository's pin still names is never taken away under it.
EXTENDS Naturals

CONSTANTS MaxVersion,     \* how many capabilities may be added
          Rendered,       \* every binding renders its surface from the table, never its own list
          ContractGate,   \* the change that moves the table publishes the contract in the same change
          WriteLocalOnly, \* a writing capability is offered by the CLI alone
          DeprecateFirst  \* a capability is removed only once no live pin still names it

Bindings == {"cli", "mcp", "http"}

VARIABLES catalog,      \* how many capabilities the table holds
          offered,      \* [Bindings -> Nat]  how many each binding offers
          published,    \* the version of the committed contract document
          pinned,       \* the contract version a consumer repository pins
          writeOffered  \* [Bindings -> BOOLEAN]  the binding offers the writing capability

vars == <<catalog, offered, published, pinned, writeOffered>>

Init == /\ catalog = 0
        /\ offered = [b \in Bindings |-> 0]
        /\ published = 0
        /\ pinned = 0
        /\ writeOffered = [b \in Bindings |-> FALSE]

\* A pull request adds a capability to the table. With Rendered on, every binding offers it at once,
\* because each binding is a rendering of the table. With it off, each binding keeps its own list and
\* the capability reaches a binding only when someone remembers to add it there.
AddCapability == /\ catalog < MaxVersion
                 /\ catalog' = catalog + 1
                 /\ offered' = IF Rendered THEN [b \in Bindings |-> catalog + 1] ELSE offered
                 /\ published' = IF ContractGate THEN catalog + 1 ELSE published
                 /\ UNCHANGED <<pinned, writeOffered>>

\* A capability is retired. With DeprecateFirst on, it goes only once no live pin still names it.
RemoveCapability == /\ catalog > 0
                    /\ (DeprecateFirst => pinned < catalog)
                    /\ catalog' = catalog - 1
                    /\ offered' = IF Rendered THEN [b \in Bindings |-> catalog - 1] ELSE offered
                    /\ published' = IF ContractGate THEN catalog - 1 ELSE published
                    /\ UNCHANGED <<pinned, writeOffered>>

\* Someone brings one binding's own list one step toward the table, by hand.
HandWrite(b) == /\ ~Rendered /\ offered[b] # catalog
                /\ offered' = [offered EXCEPT ![b] = IF offered[b] < catalog THEN offered[b] + 1 ELSE offered[b] - 1]
                /\ UNCHANGED <<catalog, published, pinned, writeOffered>>

\* A later change regenerates and commits the contract document.
Publish == /\ published # catalog
           /\ published' = catalog
           /\ UNCHANGED <<catalog, offered, pinned, writeOffered>>

\* A consumer repository moves its pin to the published contract.
Pin == /\ pinned # published
       /\ pinned' = published
       /\ UNCHANGED <<catalog, offered, published, writeOffered>>

\* A binding starts offering the one capability that writes files: lowering a shrink-only list.
OfferWrite(b) == /\ ~writeOffered[b] /\ catalog > 0
                 /\ (WriteLocalOnly => b = "cli")
                 /\ writeOffered' = [writeOffered EXCEPT ![b] = TRUE]
                 /\ UNCHANGED <<catalog, offered, published, pinned>>

\* The end state: every capability is in the table, in every binding, in the document and in the pin.
Done == /\ catalog = MaxVersion /\ published = catalog /\ pinned = catalog
        /\ \A b \in Bindings : offered[b] = catalog
        /\ UNCHANGED vars

Next == \/ AddCapability \/ RemoveCapability \/ Publish \/ Pin \/ Done
        \/ \E b \in Bindings : HandWrite(b) \/ OfferWrite(b)

\* ---- rules ----
TypeOK == /\ catalog <= MaxVersion /\ published <= MaxVersion /\ pinned <= MaxVersion
          /\ \A b \in Bindings : offered[b] <= MaxVersion

\* No binding offers less, or more, than the table holds: the three ports never drift apart.
NoDriftedBinding == \A b \in Bindings : offered[b] = catalog

\* The committed contract document is the table as it stands on main.
ContractMatches == published = catalog

\* The writing capability is never reachable over the wire: no agent's act lowers a list.
WriteNeverOverTheWire == \A b \in {"mcp", "http"} : ~writeOffered[b]

\* A capability a consumer's pin still names is still answered by the kit.
PinnedStillAnswered == pinned <= catalog
====
