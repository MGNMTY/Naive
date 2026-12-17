---------------------------- MODULE AiShare ----------------------------
\* One channel's publication under the business's AI publication policy.
\* The AI share of the bytes is a derivation (code counts characters from
\* entry classes). The policy sets a cap and a second-approver threshold.
EXTENDS Naturals, FiniteSets

CONSTANTS Persons, MaxAi, MaxVer,
          RecountOnEdit,   \* TRUE: an edit after the request drops it (rebuilt)
          RecheckOnDeploy, \* TRUE: the deploy re-reads the policy in force
          DistinctApprovers \* TRUE: approvals are a set of distinct persons

NoCap == 99

VARIABLES ai,        \* agent-written characters in the current bytes
          ver,       \* version of the current bytes
          cap,       \* policy: most AI characters allowed (NoCap = none)
          review,    \* policy: above this many AI characters, two approvers
          pver,      \* policy version
          pub,       \* publication state
          reqVer, reqPol, approvals, nApprovals,
          liveAi, liveCap, liveReview, liveApprovers, detector

vars == <<ai, ver, cap, review, pver, pub, reqVer, reqPol, approvals,
          nApprovals, liveAi, liveCap, liveReview, liveApprovers, detector>>

Needed(a, r) == IF a > r THEN 2 ELSE 1
Count == IF DistinctApprovers THEN Cardinality(approvals) ELSE nApprovals

Init == /\ ai = 0 /\ ver = 0 /\ cap = NoCap /\ review = NoCap /\ pver = 0
        /\ pub = "unpublished" /\ reqVer = 0 /\ reqPol = 0
        /\ approvals = {} /\ nApprovals = 0
        /\ liveAi = 0 /\ liveCap = NoCap /\ liveReview = NoCap
        /\ liveApprovers = 0 /\ detector = "low"

\* A bound record changes: an agent draft is accepted, or a person rewrites.
Edit(delta) ==
  /\ ver < MaxVer
  /\ ai + delta \in 0..MaxAi
  /\ ai' = ai + delta /\ ver' = ver + 1
  /\ IF RecountOnEdit /\ pub \in {"requested", "deploying"}
       THEN /\ pub' = IF liveApprovers > 0 THEN "stale" ELSE "unpublished"
            /\ approvals' = {} /\ nApprovals' = 0
       ELSE UNCHANGED <<pub, approvals, nApprovals>>
  /\ UNCHANGED <<cap, review, pver, reqVer, reqPol, liveAi, liveCap, liveReview, liveApprovers, detector>>

AgentDraftAccepted == Edit(1)
PersonRewrites    == /\ ai > 0 /\ Edit(0 - 1)

\* A person signs a new policy version (a person-only act).
SetPolicy(c, r) ==
  /\ pver < MaxVer /\ <<c, r>> /= <<cap, review>>
  /\ cap' = c /\ review' = r /\ pver' = pver + 1
  /\ UNCHANGED <<ai, ver, pub, reqVer, reqPol, approvals, nApprovals, liveAi, liveCap, liveReview, liveApprovers, detector>>

\* A person asks to publish these exact bytes. Code refuses over the cap.
Request(p) ==
  /\ pub \in {"unpublished", "stale", "live"}
  /\ ai <= cap
  /\ pub' = "requested" /\ reqVer' = ver /\ reqPol' = pver
  /\ approvals' = {} /\ nApprovals' = 0
  /\ UNCHANGED <<ai, ver, cap, review, pver, liveAi, liveCap, liveReview, liveApprovers, detector>>

\* A person decides the public-commitment decision. The detector is not read.
Decide(p) ==
  /\ pub = "requested"
  /\ IF DistinctApprovers THEN p \notin approvals ELSE nApprovals < 2
  /\ approvals' = approvals \cup {p} /\ nApprovals' = nApprovals + 1
  /\ LET n == IF DistinctApprovers THEN Cardinality(approvals') ELSE nApprovals'
     IN pub' = IF n >= Needed(ai, review) /\ (RecountOnEdit => reqVer = ver) /\ reqPol = pver
                 THEN "deploying" ELSE "requested"
  /\ UNCHANGED <<ai, ver, cap, review, pver, reqVer, reqPol, liveAi, liveCap, liveReview, liveApprovers, detector>>

\* The publisher deploys. With the recheck, a policy signed since the
\* request sends it back for a new decision.
Deploy ==
  /\ pub = "deploying"
  /\ IF RecheckOnDeploy /\ (reqPol /= pver \/ ai > cap \/ Count < Needed(ai, review) \/ (RecountOnEdit /\ reqVer /= ver))
       THEN /\ pub' = "requested" /\ reqPol' = pver /\ approvals' = {} /\ nApprovals' = 0
            /\ UNCHANGED <<liveAi, liveCap, liveReview, liveApprovers>>
       ELSE /\ pub' = "live" /\ liveAi' = ai /\ liveCap' = cap /\ liveReview' = review
            /\ liveApprovers' = Cardinality(approvals)
            /\ UNCHANGED <<reqPol, approvals, nApprovals>>
  /\ UNCHANGED <<ai, ver, cap, review, pver, reqVer, detector>>

\* An outside-text detector answers. Its score is shown, never read by a guard.
Detect == /\ detector' = IF detector = "low" THEN "high" ELSE "low"
          /\ UNCHANGED <<ai, ver, cap, review, pver, pub, reqVer, reqPol, approvals, nApprovals, liveAi, liveCap, liveReview, liveApprovers>>

Done == UNCHANGED vars

Next == \/ AgentDraftAccepted \/ PersonRewrites
        \/ \E c \in {NoCap, 1}, r \in {NoCap, 0} : SetPolicy(c, r)
        \/ \E p \in Persons : Request(p) \/ Decide(p)
        \/ Deploy \/ Detect \/ Done

Spec == Init /\ [][Next]_vars

\* Nothing live has more AI-written characters than the cap in force when it deployed.
LiveWithinCap == pub = "live" => liveAi <= liveCap
\* Above the review line, two distinct people decided the live bytes (counted as a set).
EnoughApprovers == pub = "live" => liveApprovers >= Needed(liveAi, liveReview)
TypeOK == pub \in {"unpublished", "requested", "deploying", "live", "stale"}
=============================================================================
