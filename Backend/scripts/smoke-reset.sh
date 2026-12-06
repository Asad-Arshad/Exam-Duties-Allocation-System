#!/usr/bin/env bash
# Forgot/reset password checks. Needs the API at $BASE_URL in Development with no SMTP host (emails go to $OUTBOX),
# SQL Server at $SQL_SERVER (database $DB, Windows login, sqlcmd on PATH), and optionally the API console output saved in $API_LOG.
set -u
BASE_URL="${BASE_URL:-http://localhost:5081}"
DB="${DB:-edas_test}"
SQL_SERVER="${SQL_SERVER:-localhost\SQLEXPRESS}"
OUTBOX="${OUTBOX:-$(dirname "$0")/../Edas.Api/outbox}"
API_LOG="${API_LOG:-}"
RUN=$(date +%s)
EMAIL="reset-$RUN@edas.test"
NEW_PASSWORD="Renewed$RUN"
FAILS=0
CODE=""
BODY=""
ALL_BODIES=""

check() { if eval "$2"; then echo "PASS $1"; else echo "FAIL $1 (code=$CODE body=${BODY:0:200})"; FAILS=$((FAILS + 1)); fi; }
# The query goes through a file (Windows mangles quotes in arguments); QUOTED_IDENTIFIER OFF makes "..." a string, as in MySQL.
sql() {
  local f; f=$(mktemp); printf 'SET NOCOUNT ON; SET QUOTED_IDENTIFIER OFF;\n%s\n' "$1" > "$f"
  sqlcmd -S "$SQL_SERVER" -E -d "$DB" -h -1 -W -s $'\t' -i "$(cygpath -w "$f" 2>/dev/null || echo "$f")" 2>/dev/null | tr -d '\r'; rm -f "$f"
}
PY=$(python3 -c "" >/dev/null 2>&1 && echo python3 || echo python)
json() { "$PY" -c "import json,sys; d=json.loads(sys.argv[1]); print($1)" "$BODY"; }

# call METHOD PATH [JSON_BODY] -> sets CODE and BODY
call() {
  local args=(-s -w $'\n%{http_code}' -X "$1" "$BASE_URL$2" -H "Content-Type: application/json")
  [ -n "${3:-}" ] && args+=(-d "$3")
  local out; out=$(curl "${args[@]}")
  CODE="${out##*$'\n'}"
  BODY="${out%$'\n'*}"
  ALL_BODIES="$ALL_BODIES$BODY"$'\n'
}

forgot() { call POST /api/auth/forgot-password "{\"email\":\"$1\"}"; }
validate() { call GET "/api/auth/reset-password/validate?token=$1"; }
reset() { call POST /api/auth/reset-password "{\"token\":\"$1\",\"newPassword\":\"$2\"}"; }
login() { call POST /api/auth/login "{\"email\":\"$EMAIL\",\"password\":\"$1\"}"; }
# Emails for this run's user with the given subject, oldest first (file names start with a UTC timestamp).
mails() { grep -l "^To: .*<$EMAIL>" "$OUTBOX"/*.txt 2>/dev/null | xargs -r grep -l "^Subject: $1" | sort; }
# The background queue sends a moment after the response, so wait for the Nth email.
wait_mails() { for _ in $(seq 1 50); do [ "$(mails "$1" | wc -l)" -ge "$2" ] && return 0; sleep 0.2; done; return 1; }
latest_token() { grep -o 'reset-password?token=[A-Za-z0-9_-]*' "$(mails "Reset your" | tail -1)" | head -1 | cut -d= -f2; }
stored_hash() { sql "SELECT TokenHash FROM PasswordResetTokens WHERE TokenHash = CONVERT(varchar(64), HASHBYTES('SHA2_256', '$1'), 2)"; }

echo "== Setup: a Faculty user whose password is Admin@123 (reuses the admin's hash)"
sql "INSERT INTO Staff (Name, Email, PasswordHash, Role, MaxDuties) SELECT 'Reset Smoke', '$EMAIL', PasswordHash, 'Faculty', 0 FROM Staff WHERE Email = 'admin@edas.test'"
STAFF=$(sql "SELECT Id FROM Staff WHERE Email = '$EMAIL'")
login "Admin@123"
OLD_REFRESH=$(json 'd["refreshToken"]')
check "user signs in with the old password" '[ "$CODE" = 200 ] && [ -n "$OLD_REFRESH" ]'

echo "== Request a link"
forgot "unknown-$RUN@edas.test"; UNKNOWN_CODE=$CODE; UNKNOWN_BODY=$BODY
forgot "$EMAIL"
check "unknown and known emails get the identical 200 response" '[ "$UNKNOWN_CODE" = 200 ] && [ "$CODE" = 200 ] && [ "$UNKNOWN_BODY" = "$BODY" ]'
check "a known email creates exactly one token row" '[ "$(sql "SELECT COUNT(*) FROM PasswordResetTokens WHERE StaffId=$STAFF")" = 1 ]'
wait_mails "Reset your" 1
check "a known email creates exactly one outbox file" '[ "$(mails "Reset your" | wc -l)" = 1 ]'
T1=$(latest_token)
check "the stored value is the SHA-256 hash, never the token" '[ -n "$T1" ] && [ -n "$(stored_hash "$T1")" ] && [ "$(sql "SELECT COUNT(*) FROM PasswordResetTokens WHERE TokenHash = '"'"'$T1'"'"'")" = 0 ]'
validate "$T1"
check "the emailed token validates (200)" '[ "$CODE" = 200 ] && [ "$(json "d[\"valid\"]")" = True ]'

echo "== Reset"
reset "$T1" "weak"
check "a weak password is rejected (400)" '[ "$CODE" = 400 ]'
validate "$T1"
check "the token stays usable after a rejected password" '[ "$CODE" = 200 ]'
forgot "$EMAIL"
wait_mails "Reset your" 2
T2=$(latest_token)
validate "$T1"
check "requesting a second link invalidates the first (400)" '[ "$T2" != "$T1" ] && [ "$CODE" = 400 ] && [ "$(json "d[\"title\"]")" = "This link is invalid or has expired." ]'
reset "$T2" "$NEW_PASSWORD"
check "a valid reset returns 200" '[ "$CODE" = 200 ]'
login "Admin@123"
check "the old password no longer works (401)" '[ "$CODE" = 401 ]'
login "$NEW_PASSWORD"
check "the new password works (200)" '[ "$CODE" = 200 ]'
call POST /api/auth/refresh "{\"refreshToken\":\"$OLD_REFRESH\"}"
check "the old refresh token is rejected (sessions revoked)" '[ "$CODE" = 401 ]'
reset "$T2" "Another$RUN"
check "reusing the token returns 400" '[ "$CODE" = 400 ]'
wait_mails "Your EDAS password was changed" 1
check "a password-changed confirmation email is sent" '[ "$(mails "Your EDAS password was changed" | wc -l)" = 1 ]'

echo "== Expiry and rate limit"
forgot "$EMAIL"
wait_mails "Reset your" 3
T3=$(latest_token)
sql "UPDATE PasswordResetTokens SET CreatedAt = DATEADD(hour, -2, SYSUTCDATETIME()), ExpiresAt = DATEADD(hour, -1, SYSUTCDATETIME()) WHERE TokenHash = CONVERT(varchar(64), HASHBYTES('SHA2_256', '$T3'), 2)"
validate "$T3"
check "an expired token does not validate (400)" '[ "$CODE" = 400 ]'
reset "$T3" "Expired$RUN"
check "an expired token cannot reset (400)" '[ "$CODE" = 400 ]'
forgot "$(echo "$EMAIL" | tr a-z A-Z)"
check "the 4th request for the same email (any case) returns 429" '[ "$CODE" = 429 ] && [ "$(json "d[\"status\"]")" = 429 ]'

echo "== Leaks"
SECRETS=("$NEW_PASSWORD" "Admin@123" $(sql "SELECT PasswordHash FROM Staff WHERE Id=$STAFF") $(sql "SELECT TokenHash FROM PasswordResetTokens WHERE StaffId=$STAFF"))
leaks() { for s in "${SECRETS[@]}"; do grep -qF -- "$s" <<< "$1" && return 0; done; return 1; }
check "no response body contains a password or a stored hash" '! leaks "$ALL_BODIES"'
if [ -n "$API_LOG" ]; then
  check "no API log line contains a password or a stored hash" '! leaks "$(cat "$API_LOG")"'
fi

echo
if [ "$FAILS" -eq 0 ]; then echo "ALL RESET CHECKS PASSED"; else echo "$FAILS RESET CHECK(S) FAILED"; exit 1; fi
