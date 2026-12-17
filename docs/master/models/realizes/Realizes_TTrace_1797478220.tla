---- MODULE Realizes_TTrace_1797478220 ----
EXTENDS Sequences, Realizes, TLCExt, Toolbox, Naturals, TLC

_expression ==
    LET Realizes_TEExpression == INSTANCE Realizes_TEExpression
    IN Realizes_TEExpression!expression
----

_trace ==
    LET Realizes_TETrace == INSTANCE Realizes_TETrace
    IN Realizes_TETrace!trace
----

_inv ==
    ~(
        TLCGet("level") = Len(_TETrace)
        /\
        view = ("live")
        /\
        ver = (1)
        /\
        pin = (1)
        /\
        built = (0)
    )
----

_init ==
    /\ pin = _TETrace[1].pin
    /\ view = _TETrace[1].view
    /\ ver = _TETrace[1].ver
    /\ built = _TETrace[1].built
----

_next ==
    /\ \E i,j \in DOMAIN _TETrace:
        /\ \/ /\ j = i + 1
              /\ i = TLCGet("level")
        /\ pin  = _TETrace[i].pin
        /\ pin' = _TETrace[j].pin
        /\ view  = _TETrace[i].view
        /\ view' = _TETrace[j].view
        /\ ver  = _TETrace[i].ver
        /\ ver' = _TETrace[j].ver
        /\ built  = _TETrace[i].built
        /\ built' = _TETrace[j].built

\* Uncomment the ASSUME below to write the states of the error trace
\* to the given file in Json format. Note that you can pass any tuple
\* to `JsonSerialize`. For example, a sub-sequence of _TETrace.
    \* ASSUME
    \*     LET J == INSTANCE Json
    \*         IN J!JsonSerialize("Realizes_TTrace_1797478220.json", _TETrace)

=============================================================================

 Note that you can extract this module `Realizes_TEExpression`
  to a dedicated file to reuse `expression` (the module in the 
  dedicated `Realizes_TEExpression.tla` file takes precedence 
  over the module `Realizes_TEExpression` below).

---- MODULE Realizes_TEExpression ----
EXTENDS Sequences, Realizes, TLCExt, Toolbox, Naturals, TLC

expression == 
    [
        \* To hide variables of the `Realizes` spec from the error trace,
        \* remove the variables below.  The trace will be written in the order
        \* of the fields of this record.
        pin |-> pin
        ,view |-> view
        ,ver |-> ver
        ,built |-> built
        
        \* Put additional constant-, state-, and action-level expressions here:
        \* ,_stateNumber |-> _TEPosition
        \* ,_pinUnchanged |-> pin = pin'
        
        \* Format the `pin` variable as Json value.
        \* ,_pinJson |->
        \*     LET J == INSTANCE Json
        \*     IN J!ToJson(pin)
        
        \* Lastly, you may build expressions over arbitrary sets of states by
        \* leveraging the _TETrace operator.  For example, this is how to
        \* count the number of times a spec variable changed up to the current
        \* state in the trace.
        \* ,_pinModCount |->
        \*     LET F[s \in DOMAIN _TETrace] ==
        \*         IF s = 1 THEN 0
        \*         ELSE IF _TETrace[s].pin # _TETrace[s-1].pin
        \*             THEN 1 + F[s-1] ELSE F[s-1]
        \*     IN F[_TEPosition - 1]
    ]

=============================================================================



Parsing and semantic processing can take forever if the trace below is long.
 In this case, it is advised to uncomment the module below to deserialize the
 trace from a generated binary file.

\*
\*---- MODULE Realizes_TETrace ----
\*EXTENDS IOUtils, Realizes, TLC
\*
\*trace == IODeserialize("Realizes_TTrace_1797478220.bin", TRUE)
\*
\*=============================================================================
\*

---- MODULE Realizes_TETrace ----
EXTENDS Realizes, TLC

trace == 
    <<
    ([view |-> "live",ver |-> 0,pin |-> 0,built |-> 0]),
    ([view |-> "live",ver |-> 1,pin |-> 0,built |-> 0]),
    ([view |-> "live",ver |-> 1,pin |-> 1,built |-> 0])
    >>
----


=============================================================================

---- CONFIG Realizes_TTrace_1797478220 ----
CONSTANTS
    OrphanStages = { "absent" , "gone" }
    AutoLink = TRUE

INVARIANT
    _inv

CHECK_DEADLOCK
    \* CHECK_DEADLOCK off because of PROPERTY or INVARIANT above.
    FALSE

INIT
    _init

NEXT
    _next

CONSTANT
    _TETrace <- _trace

ALIAS
    _expression
=============================================================================
\* Generated on Thu Dec 17 03:30:20 UTC 2026