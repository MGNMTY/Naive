---- MODULE ConnectorKey ----
\* A connector (a bank feed, CI) signs observations with a key. Keys rotate: a successor is issued and
\* made active before the old key retires, so the connector is never without a key. A key can be stolen at
\* some time before anyone knows; revocation names the time it was compromised from, which may be earlier
\* than the revocation itself. Lines are never deleted (append-only): every line the key signed at or after
\* that time is marked suspect, and the connector's reconcile program reads the originals again.
\* OVERLAP = FALSE: the old key retires before the successor is active.
\* MARK = FALSE: revocation stops new lines but leaves earlier lines from the thief unmarked.
EXTENDS Naturals, Sequences, FiniteSets
CONSTANTS OVERLAP, MARK, MaxT
Keys == {"k1", "k2"}
VARIABLES t, key, stolenAt, log, suspect, compFrom
vars == <<t, key, stolenAt, log, suspect, compFrom>>

Init == t = 0 /\ key = [k \in Keys |-> IF k = "k1" THEN "active" ELSE "none"]
  /\ stolenAt = [k \in Keys |-> 0] /\ log = <<>> /\ suspect = {} /\ compFrom = [k \in Keys |-> 0]

Tick == t < MaxT /\ t' = t + 1 /\ UNCHANGED <<key, stolenAt, log, suspect, compFrom>>

\* The connector or a thief signs; the door admits only a key active at the line's time.
Sign(k, thief) == key[k] = "active" /\ (thief => stolenAt[k] > 0) /\ Len(log) < 4
  /\ log' = Append(log, [k |-> k, at |-> t, thief |-> thief])
  /\ UNCHANGED <<t, key, stolenAt, suspect, compFrom>>

Steal(k) == key[k] = "active" /\ stolenAt[k] = 0 /\ t > 0
  /\ stolenAt' = [stolenAt EXCEPT ![k] = t] /\ UNCHANGED <<t, key, log, suspect, compFrom>>

Issue == key["k2"] = "none" /\ key' = [key EXCEPT !["k2"] = "issued"] /\ UNCHANGED <<t, stolenAt, log, suspect, compFrom>>
Activate == key["k2"] = "issued" /\ key' = [key EXCEPT !["k2"] = "active"] /\ UNCHANGED <<t, stolenAt, log, suspect, compFrom>>
Retire == key["k1"] = "active" /\ (OVERLAP => key["k2"] = "active")
  /\ key' = [key EXCEPT !["k1"] = "retired"] /\ UNCHANGED <<t, stolenAt, log, suspect, compFrom>>

\* Someone learns of the theft and revokes, naming when it began.
Revoke(k) == stolenAt[k] > 0 /\ key[k] = "active"
  /\ key' = [key EXCEPT ![k] = "revoked"] /\ compFrom' = [compFrom EXCEPT ![k] = stolenAt[k]]
  /\ suspect' = (IF MARK THEN suspect \cup {i \in 1..Len(log) : log[i].k = k /\ log[i].at >= stolenAt[k]} ELSE suspect)
  /\ UNCHANGED <<t, stolenAt, log>>

\* No live key: the connector is stopped, its observations are refused, and its node carries a cause
\* until a person issues a new key. A stopped connector is an end state, not a deadlock.
Stopped == \A k \in Keys : key[k] \in {"none", "retired", "revoked"} /\ UNCHANGED vars

Next == Stopped \/ Tick \/ Issue \/ Activate \/ Retire
  \/ \E k \in Keys : Steal(k) \/ Revoke(k) \/ Sign(k, FALSE) \/ Sign(k, TRUE)

\* Rule 1: once a key is revoked, every line a thief signed with it is marked suspect.
ThiefMarked == \A i \in 1..Len(log) : (log[i].thief /\ key[log[i].k] = "revoked") => i \in suspect
\* Rule 2: the connector is never without a key until it is revoked or replaced (no gap in rotation).
NoGap == (key["k1"] = "retired") => key["k2"] = "active" \/ key["k2"] = "revoked"
====
