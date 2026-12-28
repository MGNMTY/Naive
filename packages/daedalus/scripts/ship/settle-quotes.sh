#!/usr/bin/env bash
# Settles a verifier verdict that waits for the quotes (EE-661): bash settle-quotes.sh <head sha>
#
# Two workflows call it, each after writing its own status: verifier-agent.yml when only quotes are left, and verifier.yml
# when a second Claude has compared them. Writing first and reading second means the later of the two always sees the other
# (docs/master/daedalus/models/quotes). It touches the `verifier` status only when the verifier itself left the quotes open.
set -euo pipefail
head=$1
waits="verifier agent: PASS once the quotes check passes"
passed="verifier agent: PASS, and the quotes match"
failed="verifier agent: the quotes do not match"
# GitHub lists the newest status first.
newest() { gh api "repos/${GITHUB_REPOSITORY}/commits/${head}/statuses?per_page=100" --jq "[.[] | select(.context == \"$1\")][0].$2 // \"\""; }
post() { gh api "repos/${GITHUB_REPOSITORY}/statuses/${head}" -f state="$1" -f context=verifier -f description="$2" >/dev/null; }

case "$(newest verifier description)" in
  "$waits" | "$passed" | "$failed") ;;
  *) echo "settle-quotes: the verifier has not left the quotes open on $head"; exit 0 ;;
esac
settled=
while quotes=$(newest quotes state); [ "$quotes" != "$settled" ]; do
  case "$quotes" in
    success) post success "$passed" ;;
    *) post failure "$failed" ;;
  esac
  settled=$quotes
done
echo "settle-quotes: ${settled:-waiting for the quotes check}"
