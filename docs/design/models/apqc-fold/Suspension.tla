---------------------------- MODULE Suspension ----------------------------
\* An initiative's suspension (PR #557 section 10, folded: two clock timers on the initiative kind).
\* Days are scaled: Notice = 2 stands for day 23, Suspend = 3 for day 30, Horizon bounds the clock.
\* Activity is a person's input or an outside source event that names the initiative.
\* FromTimeline = TRUE: the suspend guard reads "a notice was sent after the last activity" from the
\*   timeline (notice_at > last_activity), so every quiet stretch gets its own notice.
\* FromTimeline = FALSE: a `warned` flag that activity does not clear. That is the bug path.
\* Resume: only a person's act resumes. Opening the app or a payment arriving does not.
EXTENDS Integers
CONSTANTS Notice, Suspend, Horizon, FromTimeline
VARIABLES t, last, warned, noticeAt, st, resumedBy
vars == <<t, last, warned, noticeAt, st, resumedBy>>

Init == t = 0 /\ last = 0 /\ warned = FALSE /\ noticeAt = -1 /\ st = "active" /\ resumedBy = "none"

Tick == t < Horizon /\ t' = t + 1 /\ UNCHANGED <<last, warned, noticeAt, st, resumedBy>>
\* Activity resets the clock while active. While suspended it is logged and moves nothing.
Activity == /\ st = "active" /\ last' = t
            /\ warned' = IF FromTimeline THEN FALSE ELSE warned
            /\ UNCHANGED <<t, noticeAt, st, resumedBy>>
NoticedSinceActivity == IF FromTimeline THEN noticeAt >= last ELSE warned
\* The notice timer: the one notice before suspension.
Warn == /\ st = "active" /\ t - last >= Notice /\ ~NoticedSinceActivity
        /\ warned' = TRUE /\ noticeAt' = t /\ UNCHANGED <<t, last, st, resumedBy>>
\* The suspend timer.
Suspend_ == /\ st = "active" /\ t - last >= Suspend /\ NoticedSinceActivity
            /\ st' = "suspended" /\ UNCHANGED <<t, last, warned, noticeAt, resumedBy>>
\* A person resumes. The resume is itself activity.
Resume == /\ st = "suspended" /\ st' = "active" /\ resumedBy' = "person" /\ last' = t
          /\ warned' = IF FromTimeline THEN FALSE ELSE warned
          /\ UNCHANGED <<t, noticeAt>>
Done == t = Horizon /\ UNCHANGED vars

Next == Tick \/ Activity \/ Warn \/ Suspend_ \/ Resume \/ Done

\* Every suspension was warned after the last activity.
NoticeBeforeSuspend == st = "suspended" => noticeAt >= last
=============================================================================
