#!/bin/sh
# Usage: cf-run <time_limit_seconds> <command...>
#
# Runs ONE test case inside the sandbox container, as the unprivileged user `nobody`.
# stdin is passed straight through to the program.
#
# - `timeout -s KILL` enforces the wall-clock limit (SIGKILL cannot be caught or ignored).
# - GNU `time` records wall time, user CPU, system CPU, peak RSS (KB) and exit status.
# - After the program ends we append that record to stderr behind a marker line, so the
#   host gets output + measurements back from a single `docker exec`.
# - Finally `kill -9 -1` kills every process `nobody` still owns (e.g. children a fork bomb
#   left behind). The container's keep-alive process runs as root, so it survives, and the
#   next test case starts from a clean process table.
limit="$1"; shift
/usr/bin/time -q -f '%e %U %S %M' -o /tmp/.cf_meta \
  timeout -s KILL "$limit" "$@"
status=$?
printf '\n__CF_META__ %s %s\n' "$status" "$(tail -n 1 /tmp/.cf_meta 2>/dev/null)" >&2
kill -9 -1 2>/dev/null
exit 0
