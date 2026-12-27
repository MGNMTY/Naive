---- MODULE CatchUp ----
\* The catch-up gate: two pull requests that touch one topic while both are open.
\* A pull request's gate result is computed on a push and kept until its next push.
\* CHECK = "each-push" recomputes it on every push (the design); "open-only" computes it once, when the pull request opens.
\* OWES  = "either" holds both pull requests until one of them has answered the other, and that answer serves both (the design);
\*         "newer-only" makes only the later-opened one answer.
EXTENDS Naturals
CONSTANTS CHECK, OWES
VARIABLES state, touches, answered, green, sawMerged, overlapped
vars == <<state, touches, answered, green, sawMerged, overlapped>>

PRs == {1, 2}
Other(p) == 3 - p

\* What the gate asks of p, given who touches the topic (t) and the pull request states (s).
Needs(p, t, s) == t[p] /\ s[Other(p)] = "open" /\ t[Other(p)] /\ (OWES = "either" \/ p > Other(p))
Gate(p, t, s, a) == Needs(p, t, s) => (Other(p) \in a[p] \/ (OWES = "either" /\ p \in a[Other(p)]))
Both(t, s) == s[1] = "open" /\ s[2] = "open" /\ t[1] /\ t[2]

Init == state = [p \in PRs |-> "none"] /\ touches = [p \in PRs |-> FALSE] /\ answered = [p \in PRs |-> {}]
        /\ green = [p \in PRs |-> FALSE] /\ sawMerged = [p \in PRs |-> FALSE] /\ overlapped = FALSE

\* A push sets what the head touches (a pull request never stops touching its topic here) and may add an answer or take one back.
Pushed(p, s, t, a, check) ==
  /\ state' = s /\ touches' = t /\ answered' = a
  /\ green' = IF check THEN [green EXCEPT ![p] = Gate(p, t, s, a)] ELSE green
  /\ sawMerged' = IF check THEN [sawMerged EXCEPT ![p] = (s[Other(p)] = "merged")] ELSE sawMerged
  /\ overlapped' = (overlapped \/ Both(t, s))

Open(p) ==
  /\ state[p] = "none" /\ (p = 2 => state[1] # "none")
  /\ \E now \in BOOLEAN :
       Pushed(p, [state EXCEPT ![p] = "open"], [touches EXCEPT ![p] = now], answered, TRUE)

Push(p) ==
  /\ state[p] = "open"
  /\ \E now \in {touches[p], TRUE}, says \in {"adds", "keeps", "drops"} :
       Pushed(p, state, [touches EXCEPT ![p] = now],
              CASE says = "adds" /\ state[Other(p)] = "open" -> [answered EXCEPT ![p] = {Other(p)}]
                [] says = "drops" -> [answered EXCEPT ![p] = {}]
                [] OTHER -> answered,
              CHECK = "each-push")

Merge(p) == state[p] = "open" /\ green[p] /\ state' = [state EXCEPT ![p] = "merged"]
            /\ UNCHANGED <<touches, answered, green, sawMerged, overlapped>>
Done == state[1] = "merged" /\ state[2] = "merged" /\ UNCHANGED vars

Next == (\E p \in PRs : Open(p) \/ Push(p) \/ Merge(p)) \/ Done

\* Two pull requests that touched one topic while both were open never both merge blind:
\* one answered the other, or the later one's gate last ran with the earlier one already on main.
NoBlindPair == (state[1] = "merged" /\ state[2] = "merged" /\ overlapped)
               => (2 \in answered[1] \/ 1 \in answered[2] \/ sawMerged[1] \/ sawMerged[2])
TypeOK == state \in [PRs -> {"none", "open", "merged"}] /\ touches \in [PRs -> BOOLEAN]
====
