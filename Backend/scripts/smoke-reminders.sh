#!/usr/bin/env bash
# Email duty reminder checks. Needs the API at $BASE_URL in Development with an EMPTY Email:Host (emails go to $OUTBOX),
# and SQL Server at $SQL_SERVER (database $DB, Windows login, sqlcmd on PATH). Uses POST /api/reminders/simulate as a time machine.
set -u
BASE_URL="${BASE_URL:-http://localhost:5081}"
DB="${DB:-edas_test}"
SQL_SERVER="${SQL_SERVER:-localhost\SQLEXPRESS}"
OUTBOX="${OUTBOX:-$(dirname "$0")/../Edas.Api/outbox}"
CONTROLLER="$(dirname "$0")/../Edas.Api/Controllers/RemindersController.cs"
RUN=$(date +%s)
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

# call METHOD PATH [TOKEN] [JSON_BODY] -> sets CODE and BODY
call() {
  local args=(-s -w $'\n%{http_code}' -X "$1" "$BASE_URL$2" -H "Content-Type: application/json")
  [ -n "${3:-}" ] && args+=(-H "Authorization: Bearer $3")
  [ -n "${4:-}" ] && args+=(-d "$4")
  local out; out=$(curl "${args[@]}")
  CODE="${out##*$'\n'}"
  BODY="${out%$'\n'*}"
  ALL_BODIES="$ALL_BODIES$BODY"$'\n'
}
token() { call POST /api/auth/login "" "{\"email\":\"$1\",\"password\":\"$2\"}"; json 'd["accessToken"]'; }
simulate() { call POST /api/reminders/simulate "$ADMIN" "{\"nowLocal\":\"${DAY}T$1:00\"}"; }
result() { json "f'{d[\"sent\"]}/{d[\"skipped\"]}/{d[\"failed\"]}'"; }
files() { ls "$OUTBOX"/*.txt 2>/dev/null | sort; }
new_files() { comm -13 <(echo "$1") <(files); }
staff_on() { sql "SELECT a.StaffId FROM Assignments a WHERE a.RosterVersionId=$1 AND a.SlotId=$2 ORDER BY a.StaffId"; }
email_of() { sql "SELECT Email FROM Staff WHERE Id=$1"; }
name_of() { sql "SELECT Name FROM Staff WHERE Id=$1"; }
mail_to() { [ -n "$2" ] && grep -l "^To: .*<$(email_of "$1")>" $2 2>/dev/null; }

ADMIN=$(token admin@edas.test Admin@123)
FACULTY=$(token ali@edas.test Faculty@123)
DAY=$("$PY" -c "import datetime; print(datetime.date(2031, 1, 1) + datetime.timedelta(days=$RUN % 700))")
LONG_DATE=$("$PY" -c "import datetime; d = datetime.date.fromisoformat('$DAY'); print(d.strftime('%a ') + str(d.day) + d.strftime(' %b %Y'))")
# A duty about 3 hours from now in Karachi (UTC+5), moved to 01:00 the next day if it would cross midnight.
read -r SOON_DAY SOON_START SOON_END <<< "$("$PY" -c "
import datetime as t
s = t.datetime.now(t.timezone.utc).replace(tzinfo=None) + t.timedelta(hours=8)
if (s + t.timedelta(minutes=30)).date() != s.date(): s = (s + t.timedelta(days=1)).replace(hour=1, minute=0)
print(s.strftime('%Y-%m-%d %H:%M'), (s + t.timedelta(minutes=30)).strftime('%H:%M'))")"
PAST_DAY="2020-01-$(printf '%02d' $((RUN % 28 + 1)))"

echo "== Setup: day $DAY, five new sessions (09-12, 14-16, 17-18, one about 3 hours from now, one in the past)"
COURSE=$(sql "SELECT TOP 1 Id FROM Courses ORDER BY Id")
COURSE_CODE=$(sql "SELECT Code FROM Courses WHERE Id=$COURSE"); COURSE_TITLE=$(sql "SELECT Title FROM Courses WHERE Id=$COURSE")
ROOM=$(sql "SELECT TOP 1 Id FROM Rooms ORDER BY Id"); ROOM_NAME=$(sql "SELECT Name FROM Rooms WHERE Id=$ROOM")
session() {
  call POST /api/sessions "$ADMIN" "{\"courseId\":$COURSE,\"date\":\"$1\",\"startTime\":\"$2:00\",\"endTime\":\"$3:00\"}"; local id; id=$(json 'd["id"]')
  call POST /api/slots "$ADMIN" "{\"examSessionId\":$id,\"roomId\":$ROOM,\"required\":$4}"; json 'd["id"]'
}
SLOT1=$(session "$DAY" 09:00 12:00 2)
SLOT2=$(session "$DAY" 14:00 16:00 1)
SLOT3=$(session "$DAY" 17:00 18:00 1)
SLOT4=$(session "$SOON_DAY" "$SOON_START" "$SOON_END" 1)
SLOT5=$(session "$PAST_DAY" 09:00 10:00 1)
check "five sessions and slots created" '[ -n "$SLOT1" ] && [ -n "$SLOT2" ] && [ -n "$SLOT3" ] && [ -n "$SLOT4" ] && [ -n "$SLOT5" ]'

echo "== Draft only"
call POST /api/rosters/generate "$ADMIN"; DRAFT=$(json 'd["draftId"]')
check "the draft assigns two teachers to the 09:00 duty" '[ "$(staff_on "$DRAFT" "$SLOT1" | wc -l)" = 2 ]'
BEFORE=$(files)
simulate 08:15
check "a draft roster sends no reminders" '[ "$CODE" = 200 ] && [ "$(result)" = 0/0/0 ] && [ -z "$(new_files "$BEFORE")" ]'

echo "== Published: T-45, repeat, T-30"
call POST "/api/rosters/$DRAFT/publish" "$ADMIN"; PUBLISHED=$DRAFT
read -r T1 T2 <<< "$(staff_on "$PUBLISHED" "$SLOT1" | tr '\n' ' ')"
BEFORE=$(files); simulate 08:15; NEW=$(new_files "$BEFORE")
check "45 minutes before: exactly one email per assigned teacher" '[ "$(result)" = 2/0/0 ] && [ "$(echo "$NEW" | wc -l)" = 2 ] && [ -n "$(mail_to "$T1" "$NEW")" ] && [ -n "$(mail_to "$T2" "$NEW")" ]'
M1=$(mail_to "$T1" "$NEW")
check "the email has course code and title, room, date and times" 'grep -qF "$COURSE_CODE $COURSE_TITLE" "$M1" && grep -qF "Room: $ROOM_NAME" "$M1" && grep -qF "$LONG_DATE" "$M1" && grep -qF "9:00 AM - 12:00 PM" "$M1" && grep -qF "Duty length: 3 hours" "$M1"'
check "the email names the co-invigilator and states the real minutes left" 'grep -qF "Also on duty in this room: $(name_of "$T2")" "$M1" && grep -qF "Starts in about 45 minutes" "$M1" && ! grep -q "final reminder" "$M1"'
check "the email contains no other address than the recipient" '[ "$(grep -o "[^ <]*@[^ >]*" "$M1" | sort -u)" = "$(email_of "$T1")" ]'
BEFORE=$(files); simulate 08:15
check "simulating the same time again sends nothing (idempotent)" '[ "$(result)" = 0/0/0 ] && [ -z "$(new_files "$BEFORE")" ]'
BEFORE=$(files); simulate 08:30; NEW=$(new_files "$BEFORE")
check "30 minutes before: a second email with the final-reminder wording" '[ "$(result)" = 2/0/0 ] && [ "$(echo "$NEW" | wc -l)" = 2 ] && grep -q "This is your final reminder" $NEW </dev/null'

echo "== Catch-up and started duties"
BEFORE=$(files); simulate 13:40
check "20 minutes left on a fresh duty: one email and one Skipped row" '[ "$(result)" = 1/1/0 ] && [ "$(new_files "$BEFORE" | wc -l)" = 1 ] && [ "$(sql "SELECT CONCAT(OffsetMinutes, Status, LastError) FROM DutyReminders WHERE SlotId=$SLOT2 AND Status=\"Skipped\"")" = 45Skippedsuperseded ]'
BEFORE=$(files); simulate 09:10
check "a duty that already started gets nothing" '[ "$(json "d[\"planned\"]")" = 0 ] && [ -z "$(new_files "$BEFORE")" ]'

echo "== Replacement after publishing"
OLD=$(staff_on "$PUBLISHED" "$SLOT3")
ASSIGNMENT=$(sql "SELECT Id FROM Assignments WHERE RosterVersionId=$PUBLISHED AND SlotId=$SLOT3")
for CANDIDATE in $(sql "SELECT Id FROM Staff WHERE Role='Faculty' AND Id<>$OLD ORDER BY Id"); do
  call PUT "/api/rosters/$PUBLISHED/assignments/$ASSIGNMENT" "$ADMIN" "{\"newStaffId\":$CANDIDATE}"
  [ "$CODE" = 200 ] && NEW_STAFF=$CANDIDATE && break
done
check "the replacement created the next published version" '[ -n "${NEW_STAFF:-}" ] && [ "$(staff_on "$(json "d[\"rosterVersionId\"]")" "$SLOT3")" = "$NEW_STAFF" ]'
NEW_STAFF=${NEW_STAFF:-0}
BEFORE=$(files); simulate 16:30; NEW=$(new_files "$BEFORE")
check "30 minutes before: the NEW teacher gets the email and the OLD one does not" '[ -n "$(mail_to "$NEW_STAFF" "$NEW")" ] && [ -z "$(mail_to "$OLD" "$NEW")" ] && [ "$(sql "SELECT COUNT(*) FROM DutyReminders WHERE SlotId=$SLOT3 AND StaffId=$OLD")" = 0 ]'

echo "== Authorization and environment"
CODES=""
for E in "GET /api/reminders" "GET /api/reminders/summary" "POST /api/reminders/1/retry" "POST /api/reminders/test" "POST /api/reminders/simulate"; do
  set -- $E; call "$1" "$2" "$FACULTY" '{"nowLocal":"2031-01-01T08:00:00"}'; CODES="$CODES$CODE "
done
check "a Faculty token gets 403 on every reminder endpoint" '[ "$CODES" = "403 403 403 403 403 " ]'
check "simulate returns 404 outside Development (code path)" 'grep -q "env.IsDevelopment() ? await reminders.Simulate(.*) : NotFound()" "$CONTROLLER"'

echo "== Test email and rate limit"
BEFORE=$(files); STORED=$(sql "SELECT COUNT(*) FROM DutyReminders")
for _ in 1 2 3; do call POST /api/reminders/test "$ADMIN"; TEST_CODES="${TEST_CODES:-}$CODE "; done
NEW=$(new_files "$BEFORE")
call POST /api/reminders/test "$ADMIN"
ADMIN_NAME=$(name_of "$(sql "SELECT Id FROM Staff WHERE Email='admin@edas.test'")")
check "three test emails go only to the caller, the 4th within a minute is 429" '[ "$TEST_CODES" = "200 200 200 " ] && [ "$(echo "$NEW" | wc -l)" = 3 ] && [ "$(grep -h "^To:" $NEW </dev/null | sort -u)" = "To: $ADMIN_NAME <admin@edas.test>" ] && [ "$CODE" = 429 ]'
check "test emails are not stored" '[ "$(sql "SELECT COUNT(*) FROM DutyReminders")" = "$STORED" ]'

echo "== List and summary"
TOTAL=$(sql "SELECT COUNT(*) FROM DutyReminders")
call GET "/api/reminders?pageSize=5" "$ADMIN"
check "GET /reminders pages newest first with the full total" '[ "$(json "d[\"total\"]")" = "$TOTAL" ] && [ "$(json "len(d[\"items\"])")" = $((TOTAL < 5 ? TOTAL : 5)) ] && [ "$(json "d[\"items\"][0][\"id\"]")" = "$(sql "SELECT MAX(Id) FROM DutyReminders")" ]'
call GET "/api/reminders?status=Skipped&date=$DAY" "$ADMIN"
check "filters by status and date (the superseded 45-minute rows of the 14:00 and 17:00 duties)" '[ "$(json "d[\"total\"]")" = 2 ] && [ "$(json "sorted({i[\"offsetMinutes\"] for i in d[\"items\"]})")" = "[45]" ]'
TODAY="COALESCE(LastAttemptAt, CreatedAt) >= DATEADD(hour, -5, CAST(CAST(DATEADD(hour, 5, SYSUTCDATETIME()) AS date) AS datetime2))"
call GET /api/reminders/summary "$ADMIN"
check "summary counts match the table" '[ "$(json "d[\"sentToday\"]")" = "$(sql "SELECT COUNT(*) FROM DutyReminders WHERE Status=\"Sent\" AND $TODAY")" ] && [ "$(json "d[\"skippedToday\"]")" = "$(sql "SELECT COUNT(*) FROM DutyReminders WHERE Status=\"Skipped\" AND $TODAY")" ] && [ "$(json "d[\"failedToday\"]")" = "$(sql "SELECT COUNT(*) FROM DutyReminders WHERE Status=\"Failed\" AND $TODAY")" ]'
check "the duty in about 3 hours counts as two reminders due in the next 24 hours" '[ "$(json "d[\"dueNext24Hours\"]")" -ge 2 ]'

echo "== Retry"
ROW=$(sql "SELECT Id FROM DutyReminders WHERE SlotId=$SLOT1 AND StaffId=$T1 AND OffsetMinutes=45")
sql "UPDATE DutyReminders SET Status='Failed', SentAt=NULL, AttemptCount=3, LastAttemptAt=SYSUTCDATETIME(), LastError='SmtpCommandException: simulated' WHERE Id=$ROW"
call POST "/api/reminders/$ROW/retry" "$ADMIN"
check "retry of a Failed row resets it (204)" '[ "$CODE" = 204 ] && [ "$(sql "SELECT AttemptCount FROM DutyReminders WHERE Id=$ROW")" = 0 ]'
BEFORE=$(files); simulate 08:20
check "the next run sends the retried reminder" '[ "$(result)" = 1/0/0 ] && [ "$(sql "SELECT CONCAT(Status, AttemptCount) FROM DutyReminders WHERE Id=$ROW")" = Sent1 ] && [ -n "$(mail_to "$T1" "$(new_files "$BEFORE")")" ]'
call POST "/api/reminders/$ROW/retry" "$ADMIN"
check "retry of a row that is not Failed returns 422" '[ "$CODE" = 422 ]'
sql "INSERT INTO DutyReminders (SlotId, StaffId, OffsetMinutes, Status, AttemptCount, DueAt, CreatedAt, LastAttemptAt, LastError) VALUES ($SLOT5, $T1, 30, 'Failed', 3, '$PAST_DAY 03:30', SYSUTCDATETIME(), SYSUTCDATETIME(), 'simulated')"
call POST "/api/reminders/$(sql "SELECT Id FROM DutyReminders WHERE SlotId=$SLOT5")/retry" "$ADMIN"
check "retry on a duty that already started returns 422 with a reason" '[ "$CODE" = 422 ] && json "d[\"reason\"]" | grep -q "already started"'

echo "== Leaks"
check "no response contains a stack trace or a credential" '! grep -qE "   at |StackTrace|Password=" <<< "$ALL_BODIES"'
check "no outbox file contains a stack trace or a credential" '! cat $(files) | grep -qE "   at |Exception|Password=|Bearer "'

echo
if [ "$FAILS" -eq 0 ]; then echo "ALL REMINDER CHECKS PASSED"; else echo "$FAILS REMINDER CHECK(S) FAILED"; exit 1; fi
