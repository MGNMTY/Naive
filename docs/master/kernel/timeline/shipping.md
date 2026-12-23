# The timeline: shipping in detail

Up: [The timeline](README.md)

Detail of [how a line is shipped, and taken back](README.md#how-a-line-is-shipped-and-taken-back), kept here so the view stays short. Written on 2026-12-23 from what building it showed. Torian has not verified it.

Gap table: covered by [the view's table](README.md#gap-table).

## What a sender hears

| When | The sender hears |
|---|---|
| the line is stored outside the host | the line, which is final |
| the storage outside has not answered in 10 seconds | `Kept`: the act is on the timeline and not confirmed yet; send it again. It names no sequence, because a host that is put back may give that sequence to another act |
| the act is refused, and the reason tells of lines (`SubjectMoved`, `IdReused`, `DraftAnswered`) | the refusal, once those lines are stored outside. Until then `NotShipped`, because a refusal that names a line tells of it |
| 100 lines wait to be shipped | `NotShipped`, and the act is not taken. An act that is already on the timeline is still answered |
| the act names a large file no line named before, and the storage outside does not answer | the act is not kept: whether the file is still there cannot be asked |
| the host has stopped | `HostStopped`, with the sequence and why |

The 10 seconds hold for each call to the storage outside, and for one sender's whole wait.

## Waking

A host lists the names outside from the last line it noted as shipped, and reads each line from there on. It holds nothing it has not compared.

1. The line it noted must still be there. **A noted line that is gone outside stops the host**: somebody was told of it, and the copy that was to protect it is missing.
2. The names must follow without a gap. With a read by sequence alone, a gap would look like the end.
3. The lines must chain, and must be the host's own where it has them. Anything else stops it.
4. Lines are taken back in pages of 16, and each page is kept. So a host that is far behind and is cut off goes on from there at the next try. One call to a Worker has 30 seconds of computing and 10,000 calls to other services unless set higher ([limits](https://developers.cloudflare.com/workers/platform/limits/), read 2026-12-23).

**While the storage outside is down, a host that wakes serves nobody, reads included.** It cannot know whether it lacks a line that somebody was told about. A host that was already awake goes on: reads to the last shipped line, and new acts until 100 wait.

## The alarm

A line that waits must be shipped even if nobody calls again. So the host asks for its alarm before it appends, not after: a crash between the two then costs an alarm that finds nothing to do, and never a line that waits unseen. Cloudflare tries a failed alarm again up to 6 times and then drops it ([alarms](https://developers.cloudflare.com/durable-objects/api/alarms/), read 2026-12-23). So the handler catches the failure itself and sets the alarm again.

## A write that lands late

A write to the storage outside can get no answer and still land, seconds or minutes later. That is harmless while the host still has the line: it finds the name taken, compares, and it is its own.

It matters when the host was put back in between. Trigger: an operator puts the database back. Actors: the host, the storage outside.

| # | What happens | Node and state |
|---|---|---|
| 1 | Line 43, `asset/press-3` proposed, is written outside and gets no answer. Its sender hears `Kept` | `asset/press-3`: proposed |
| 2 | The host is put back to line 42. It finds nothing after line 42 outside, and serves | `asset/press-3`: absent |
| 3 | Another act takes line 43, `vendor/v-9` proposed | `vendor/v-9`: proposed |
| 4 | The first write lands. The name of line 43 is now taken | unchanged |
| 5 | The host ships its line 43, finds the name taken by another line, and **stops**. A person is called | the host: stopped at 43, `another` |

End state: neither sender was told that its act landed, so nothing anyone was told is untrue. A person decides which line 43 stands. How they choose, and the act that starts the host again, are not designed.

In [models/store-box](../models/store-box/StoreBox.tla), `late.cfg` holds with 11,626 distinct states. Two shortcuts break it. If a write replaces what is there, a late one erases a line its sender was told about (`overwrites.cfg`, 13 states). If the host takes a taken name for its own line without comparing, it tells a sender of a line that is stored nowhere (`nocompare.cfg`, 12 states).

The other answer was to let the host give its line the next free sequence and go on. It would leave a line in the history that no host ever admitted at that place, so the design stops instead.
