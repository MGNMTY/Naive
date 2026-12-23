---- MODULE Keepers ----
\* One node of a kind whose data names its keepers. Ada keeps it once she starts it, or Mal does once he does. Bot is an
\* agent and keeps nothing. A write may change what the node says, or assert that it depends on another node, which
\* shows harm on it. An agent's write waits as a draft, and a person accepts or declines it. The rule: what stands was
\* said, asserted or turned down by its keeper alone.
\* MODE "design": every change and assertion is asked of the keepers, and so is the answer to a draft of one.
\* MODE "open": any person changes what it says, as the door lets them with no keepers.
\* MODE "edges": only what it says is asked, and an asserted edge is not.
\* MODE "early": an edge is asked of the keepers of a node that is there, and lands on one nobody started yet.
\* MODE "decline": the accept of a draft is asked, and the decline is not.
CONSTANT MODE
VARIABLES keeper, said, edge, draft, declined
vars == <<keeper, said, edge, draft, declined>>
People == {"ada", "mal"}
Init == keeper = "none" /\ said = "none" /\ edge = "none" /\ draft = "none" /\ declined = "none"
Keeps(p) == p = keeper
Start(p) == keeper = "none" /\ keeper' = p /\ said' = p /\ UNCHANGED <<edge, draft, declined>>
MayEdit(p) == keeper # "none" /\ (Keeps(p) \/ MODE = "open")
MayAssert(p) == \/ Keeps(p)
                \/ MODE = "edges" /\ keeper # "none"
                \/ MODE = "early" /\ keeper = "none"
Edit(p) == MayEdit(p) /\ said' = p /\ UNCHANGED <<keeper, edge, draft, declined>>
Assert(p) == MayAssert(p) /\ edge' = p /\ UNCHANGED <<keeper, said, draft, declined>>
Draft(what) == keeper # "none" /\ draft = "none" /\ draft' = what /\ UNCHANGED <<keeper, said, edge, declined>>
\* An accept is a new act of whoever signs it, judged as if they had written it themselves.
Accept(p) == /\ \/ draft = "edit" /\ MayEdit(p) /\ said' = p /\ UNCHANGED edge
                \/ draft = "edge" /\ MayAssert(p) /\ edge' = p /\ UNCHANGED said
             /\ draft' = "none" /\ UNCHANGED <<keeper, declined>>
Decline(p) == draft # "none" /\ (Keeps(p) \/ MODE = "decline") /\ draft' = "none" /\ declined' = p /\ UNCHANGED <<keeper, said, edge>>
Next == \/ \E p \in People : Start(p) \/ Edit(p) \/ Assert(p) \/ Accept(p) \/ Decline(p)
        \/ \E w \in {"edit", "edge"} : Draft(w)
        \/ UNCHANGED vars
OnlyKeepersSay == said \in {"none", keeper}
OnlyKeepersRelate == edge \in {"none", keeper}
OnlyKeepersDecline == declined \in {"none", keeper}
====
