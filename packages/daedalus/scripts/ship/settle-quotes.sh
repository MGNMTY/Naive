#!/usr/bin/env bash
# Settles a verifier verdict that waits for the quotes (EE-661): bash settle-quotes.sh <head sha>
#
# Two workflows call it, each after writing its own status: verifier-agent.yml when only quotes are left, and verifier.yml
# when a second Claude has compared them. Writing first and reading second means the later of the two can see the other
# (docs/master/daedalus/models/quotes). GitHub's list shows a write a moment late, to the job that wrote it as well, so one
# look is not enough: it ends only when six looks in a row, 25 seconds on GitHub's machines, found nothing to change.
# It touches the `verifier` status only when the verifier itself left the quotes open.
set -euo pipefail
head=$1
waits="verifier agent: PASS once the quotes check passes"
passed="verifier agent: PASS, and the quotes match"
failed="verifier agent: the quotes do not match"
pause=0
[ "${GITHUB_ACTIONS:-}" != true ] || pause=5
# GitHub lists the newest status first. Line 1 is the verifier's description and line 2 the state of the quotes, from one read.
look() { gh api "repos/${GITHUB_REPOSITORY}/commits/${head}/statuses?per_page=100" --jq '([.[] | select(.context == "verifier")][0].description // ""), ([.[] | select(.context == "quotes")][0].state // "")'; }
post() { gh api "repos/${GITHUB_REPOSITORY}/statuses/${head}" -f state="$1" -f context=verifier -f description="$2" >/dev/null; }

quiet=0
while [ "$quiet" -lt 6 ]; do
  [ "$quiet" -eq 0 ] || [ "$pause" -eq 0 ] || sleep "$pause"
  seen=$(look)
  verdict=$(printf '%s\n' "$seen" | sed -n 1p)
  quotes=$(printf '%s\n' "$seen" | sed -n 2p)
  end="$verdict"
  case "$verdict" in
    "$waits" | "$passed" | "$failed")
      case "$quotes" in
        "") ;;
        success) end=$passed ;;
        *) end=$failed ;;
      esac ;;
  esac
  if [ "$end" = "$verdict" ]; then
    quiet=$((quiet + 1))
  else
    if [ "$end" = "$passed" ]; then post success "$end"; else post failure "$end"; fi
    quiet=1
  fi
done
echo "settle-quotes: ended on verifier \"${verdict:-none}\" and quotes \"${quotes:-none}\""
