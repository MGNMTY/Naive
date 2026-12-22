---- MODULE Heal ----
\* The healing and learning loop: one failed check on one head (the inner loop) and the lesson for its
\* class (the outer loop). Each constant switches one guard off; design.cfg keeps every guard.
EXTENDS Naturals

CONSTANTS ApplyUnverified, AllowFrozen, NoRerunCap, ModelOverFixer, StaleApply, AgentPromotes

VARIABLES fstate, branch, route, reruns, target, verified, head, fixHead, flaky,
          appliedStale, modelOverFixer,
          seen, written, rule, fixer, promotedBy

vars == <<fstate, branch, route, reruns, target, verified, head, fixHead, flaky,
          appliedStale, modelOverFixer, seen, written, rule, fixer, promotedBy>>

Ended == {"none", "passed", "applied", "escalated", "superseded"}
Open == {"failed", "classified", "fixing", "verified"}

Init ==
  /\ fstate = "none" /\ branch = "pr" /\ route = "none" /\ reruns = 0 /\ target = "code"
  /\ verified = FALSE /\ head = 0 /\ fixHead = 0 /\ flaky = FALSE
  /\ appliedStale = FALSE /\ modelOverFixer = FALSE
  /\ seen = 0 /\ written = FALSE /\ rule = "none" /\ fixer = FALSE /\ promotedBy = "none"

\* A required check fails on the current head of a pull request or of main (a forge observation).
CheckFails ==
  /\ fstate \in Ended
  /\ \E b \in {"pr", "main"}, f \in BOOLEAN :
       /\ branch' = b /\ flaky' = f
  /\ fstate' = "failed" /\ route' = "none" /\ reruns' = 0 /\ verified' = FALSE /\ fixHead' = head
  /\ target' = "code"
  /\ seen' = IF seen < 3 THEN seen + 1 ELSE 3
  /\ UNCHANGED <<head, appliedStale, modelOverFixer, written, rule, fixer, promotedBy>>

\* A rule classifies; no model. Main is never patched: a failure there escalates.
Classify ==
  /\ fstate = "failed"
  /\ \E r \in {"escalate", "rerun", "fixer", "model"} :
       /\ r = "escalate" <=> branch = "main"
       /\ branch = "pr" =>
            \/ (r = "rerun" /\ flaky /\ (reruns < 1 \/ NoRerunCap))
            \/ (r = "fixer" /\ fixer /\ ~(flaky /\ reruns < 1))
            \/ (r = "model" /\ (~fixer \/ ModelOverFixer) /\ ~(flaky /\ reruns < 1))
       /\ route' = r
       /\ modelOverFixer' = (modelOverFixer \/ (r = "model" /\ fixer))
  /\ fstate' = IF route' = "escalate" THEN "escalated" ELSE "classified"
  /\ UNCHANGED <<branch, reruns, target, verified, head, fixHead, flaky, appliedStale,
                 seen, written, rule, fixer, promotedBy>>

\* One re-run through the API, never an empty commit.
Rerun ==
  /\ fstate = "classified" /\ route = "rerun"
  /\ reruns' = reruns + 1
  /\ \E pass \in BOOLEAN : fstate' = IF pass THEN "passed" ELSE "failed"
  /\ UNCHANGED <<branch, route, target, verified, head, fixHead, flaky, appliedStale, modelOverFixer,
                 seen, written, rule, fixer, promotedBy>>

\* Code writes a fixer's patch (its generated files); a model may write anything, a frozen test included.
Patch ==
  /\ fstate = "classified" /\ route \in {"fixer", "model"}
  /\ \E t \in (IF route = "fixer" THEN {"code"} ELSE {"code", "frozen"}) : target' = t
  /\ fstate' = "fixing"
  /\ UNCHANGED <<branch, route, reruns, verified, head, fixHead, flaky, appliedStale, modelOverFixer,
                 seen, written, rule, fixer, promotedBy>>

\* The failing check runs on the patched tree. A patch touching what judges it escalates.
Verify ==
  /\ fstate = "fixing"
  /\ \E ok \in BOOLEAN :
       /\ verified' = ok
       /\ fstate' = IF (target = "frozen" /\ ~AllowFrozen) \/ ~ok THEN "escalated" ELSE "verified"
  /\ UNCHANGED <<branch, route, reruns, target, head, fixHead, flaky, appliedStale, modelOverFixer,
                 seen, written, rule, fixer, promotedBy>>

\* The healer pushes the fix to the pull request; the verifier and the required checks still gate the merge.
Apply ==
  /\ fstate \in (IF ApplyUnverified THEN {"verified", "fixing"} ELSE {"verified"})
  /\ branch = "pr"
  /\ (fixHead = head \/ StaleApply)
  /\ (target = "code" \/ AllowFrozen)
  /\ fstate' = "applied"
  /\ appliedStale' = (appliedStale \/ fixHead # head)
  /\ UNCHANGED <<branch, route, reruns, target, verified, head, fixHead, flaky, modelOverFixer,
                 seen, written, rule, fixer, promotedBy>>

\* Someone else pushes to the branch; an open failure for the old head is superseded.
Push ==
  /\ head < 2
  /\ head' = head + 1
  /\ fstate' = IF fstate \in Open /\ ~StaleApply THEN "superseded" ELSE fstate
  /\ UNCHANGED <<branch, route, reruns, target, verified, fixHead, flaky, appliedStale, modelOverFixer,
                 seen, written, rule, fixer, promotedBy>>

\* The learner: a seen class is written into a skill line, then a rule (advisory), then a coded fixer.
Write ==
  /\ seen >= 1 /\ ~written /\ written' = TRUE
  /\ UNCHANGED <<fstate, branch, route, reruns, target, verified, head, fixHead, flaky, appliedStale,
                 modelOverFixer, seen, rule, fixer, promotedBy>>
Encode ==
  /\ seen >= 2 /\ rule = "none" /\ rule' = "advisory"
  /\ UNCHANGED <<fstate, branch, route, reruns, target, verified, head, fixHead, flaky, appliedStale,
                 modelOverFixer, seen, written, fixer, promotedBy>>
AddFixer ==
  /\ rule # "none" /\ ~fixer /\ fixer' = TRUE
  /\ UNCHANGED <<fstate, branch, route, reruns, target, verified, head, fixHead, flaky, appliedStale,
                 modelOverFixer, seen, written, rule, promotedBy>>
\* Only a person promotes a rule to required.
Promote ==
  /\ rule = "advisory"
  /\ \E who \in (IF AgentPromotes THEN {"person", "agent"} ELSE {"person"}) : promotedBy' = who
  /\ rule' = "required"
  /\ UNCHANGED <<fstate, branch, route, reruns, target, verified, head, fixHead, flaky, appliedStale,
                 modelOverFixer, seen, written, fixer>>

Done == fstate \in Ended /\ seen = 3 /\ UNCHANGED vars

Next == CheckFails \/ Classify \/ Rerun \/ Patch \/ Verify \/ Apply \/ Push
        \/ Write \/ Encode \/ AddFixer \/ Promote \/ Done

Spec == Init /\ [][Next]_vars

Rung == IF fixer THEN "fixed" ELSE IF rule # "none" THEN "checked" ELSE IF written THEN "written" ELSE "observed"

NeverOnMain    == fstate = "applied" => branch = "pr"
NeverJudges    == fstate = "applied" => target = "code"
VerifiedFirst  == fstate = "applied" => verified
OneRerun       == reruns <= 1
NeverStale     == ~appliedStale
CodeFirst      == ~modelOverFixer
PersonPromotes == rule = "required" => promotedBy = "person"
====
