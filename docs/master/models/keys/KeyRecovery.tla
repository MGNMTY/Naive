---- MODULE KeyRecovery ----
\* A person's keys and their recovery (EE-342, Q1 and Q4).
\* A founder holds passkeys; every person-only act waits on one of them. The design:
\*  - setup enrols two passkeys and names one recovery person (a person, never Naive staff);
\*  - a new key is enrolled only by an act signed with a key that is active and still held;
\*  - recovery is started by the recovery person's signed act, waits Wait ticks, and the founder may cancel
\*    it from any key they still hold; only then does it enrol the new key.
\* Modes: "design"; "onekey" (one passkey, no recovery person: today); "nowait" (recovery completes at once);
\* "openenrol" (a key can be enrolled without a signed act, e.g. by a relayed claim).
EXTENDS Naturals
CONSTANTS Mode, Wait, MaxT
VARIABLES keys, lost, rec, started, honest, t, takeover, unsigned
vars == <<keys, lost, rec, started, honest, t, takeover, unsigned>>

Founder == {"k1", "k2", "k3"}          \* keys the founder controls; "atk" is a key someone else controls
Held == (keys \cap Founder) \ lost      \* keys the founder can still sign with
HasRecoveryPerson == Mode # "onekey"

Init == keys = (IF Mode = "onekey" THEN {"k1"} ELSE {"k1", "k2"})
  /\ lost = {} /\ rec = "none" /\ started = 0 /\ honest = TRUE /\ t = 0
  /\ takeover = FALSE /\ unsigned = FALSE

\* The founder loses a device (or it is wiped). The key stays registered but cannot sign.
Lose == \E k \in Held : lost' = lost \cup {k} /\ UNCHANGED <<keys, rec, started, honest, t, takeover, unsigned>>

\* The founder enrols a further key: an act signed with a key they still hold.
Enrol == Held # {} /\ "k3" \notin keys /\ keys' = keys \cup {"k3"}
  /\ UNCHANGED <<lost, rec, started, honest, t, takeover, unsigned>>

\* Someone enrols a key with no signed act (a harness claims the person approved). Refused by design.
UnsignedEnrol == Mode = "openenrol" /\ "atk" \notin keys /\ keys' = keys \cup {"atk"} /\ unsigned' = TRUE
  /\ UNCHANGED <<lost, rec, started, honest, t, takeover>>

\* The recovery person signs a recovery act. honest = FALSE models a recovery person who turned, or whose key was taken.
Start == HasRecoveryPerson /\ rec \in {"none", "cancelled"} /\ t < MaxT
  /\ \E h \in BOOLEAN : honest' = h
  /\ rec' = "waiting" /\ started' = t /\ UNCHANGED <<keys, lost, t, takeover, unsigned>>

\* The founder cancels from any key they still hold.
Cancel == rec = "waiting" /\ Held # {} /\ rec' = "cancelled" /\ UNCHANGED <<keys, lost, started, honest, t, takeover, unsigned>>

\* The wait ends (or, in "nowait", there is none) and the new key is enrolled for whoever started it.
\* takeover records a hostile recovery that the founder, still holding a key, had no full wait to cancel.
Complete == rec = "waiting" /\ (Mode = "nowait" \/ t >= started + Wait)
  /\ keys' = keys \cup {IF honest THEN "k3" ELSE "atk"}
  /\ takeover' = (takeover \/ (~honest /\ Held # {} /\ t < started + Wait))
  /\ rec' = "done" /\ UNCHANGED <<lost, started, honest, t, unsigned>>

Tick == t < MaxT /\ t' = t + 1 /\ UNCHANGED <<keys, lost, rec, started, honest, takeover, unsigned>>

Next == Lose \/ Enrol \/ UnsignedEnrol \/ Start \/ Cancel \/ Complete \/ Tick
Spec == Init /\ [][Next]_vars

\* Rules
NoLockout == Held = {} => HasRecoveryPerson          \* losing every key never leaves the box with no one able to act
NoTakeoverBehindFounder == ~takeover                  \* a hostile recovery always leaves the founder the full wait to cancel
EveryKeySigned == ~unsigned                           \* every key came from a signed act or a completed recovery
====
