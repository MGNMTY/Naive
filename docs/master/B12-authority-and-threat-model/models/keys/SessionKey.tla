---- MODULE SessionKey ----
\* A person's session key (EE-342, Q4 as revised 2026-12-15 21:07Z).
\* At sign-in a passkey assertion approves a session key: non-extractable, bound to the device, with an expiry (about 12h).
\* By default the person's acts, decisions included, are signed with the session key. A step-up a person sets for a role,
\* a holding limit or a kind of decision asks a fresh passkey assertion instead.
\* Mode "revoke": recovery, ending the holding and signing out revoke the session key in the same act.
\* Mode "stale":  they do not; the door only checks the session key's own expiry.
EXTENDS Naturals
CONSTANTS Mode, TTL, MaxT
VARIABLES session, exp, holding, recovered, stepUp, t, bad
vars == <<session, exp, holding, recovered, stepUp, t, bad>>

Init == session = "none" /\ exp = 0 /\ holding = "active" /\ recovered = FALSE /\ stepUp = FALSE
  /\ t = 0 /\ bad = FALSE

\* Sign-in: a passkey assertion (user present) approves a new session key.
SignIn == holding = "active" /\ ~recovered /\ session # "live" /\ t < MaxT
  /\ session' = "live" /\ exp' = t + TTL /\ UNCHANGED <<holding, recovered, stepUp, t, bad>>

Revoke == IF Mode = "revoke" THEN session' = "revoked" ELSE UNCHANGED session

\* Ending the person's role holding, or a completed recovery (a new key for the founder; the old device may be stolen).
EndHolding == holding = "active" /\ holding' = "ended" /\ Revoke /\ UNCHANGED <<exp, recovered, stepUp, t, bad>>
Recover == ~recovered /\ recovered' = TRUE /\ Revoke /\ UNCHANGED <<exp, holding, stepUp, t, bad>>

\* A person sets a step-up for this kind of decision (it then needs a fresh passkey assertion).
SetStepUp == ~stepUp /\ stepUp' = TRUE /\ UNCHANGED <<session, exp, holding, recovered, t, bad>>

\* An act signed with the session key. The door admits it while the key is live and unexpired and no step-up covers it.
\* bad: admitted although the holding ended or a recovery happened.
SessionAct == session = "live" /\ t < exp /\ ~stepUp
  /\ bad' = (bad \/ holding = "ended" \/ recovered) /\ UNCHANGED <<session, exp, holding, recovered, stepUp, t>>

\* A covered act with a fresh passkey assertion: needs the holding and the passkey, never the session key alone.
StepUpAct == stepUp /\ holding = "active" /\ ~recovered /\ UNCHANGED vars

Tick == t < MaxT /\ t' = t + 1 /\ UNCHANGED <<session, exp, holding, recovered, stepUp, bad>>

Next == SignIn \/ EndHolding \/ Recover \/ SetStepUp \/ SessionAct \/ StepUpAct \/ Tick
Spec == Init /\ [][Next]_vars

NoActAfterRevoke == ~bad          \* no session-key act is admitted after the holding ends or a recovery completes
====
