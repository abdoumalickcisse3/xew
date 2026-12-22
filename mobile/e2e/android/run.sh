#!/usr/bin/env bash
# Parcourt la vraie application Android sur un téléphone simulé, avec le backend de cette machine.
set -euo pipefail
flows=$(cd "$(dirname "$0")" && pwd)
export MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p /tmp/ecrans && cd /tmp/ecrans

garder() {
  adb exec-out uiautomator dump /dev/tty > ecran.xml || true
  grep -oE '(text|content-desc)="[^"]+"' ecran.xml | head -40 || true
  adb exec-out screencap -p > fin.png || true
  adb logcat -d > logcat.txt || true
  # Selon sa version, Maestro range les captures ici ou dans son propre dossier.
  find ~/.maestro/tests -name '*.png' -exec cp -n {} . \; || true
  grep -E 'ReactNativeJS|AndroidRuntime|FATAL' logcat.txt | tail -40 || true
}
trap garder EXIT

curl -sf --retry 30 --retry-delay 2 --retry-all-errors -o /dev/null http://localhost:8080/actuator/health
# Un téléphone simulé trop lent affiche « Pixel Launcher isn't responding » par-dessus Xew.
adb shell settings put global hide_error_dialogs 1
adb install "$flows/../../android/app/build/outputs/apk/release/app-release.apk"

maestro test "$flows/numero.yaml"
code=$(grep -oE '\+221771234567 : [0-9]{4}' /tmp/backend.log | tail -1 | grep -oE '[0-9]{4}$')
maestro test -e C1="${code:0:1}" -e C2="${code:1:1}" -e C3="${code:2:1}" -e C4="${code:3:1}" "$flows/agent.yaml"

# La personne a une fête déjà payée. Lui redemander un code serait refusé : l'administration crée la fête, puis la lui donne.
fete=$(curl -sS --fail-with-body http://localhost:8080/api/v1/events -H "Authorization: Bearer $XEW_ADMIN_TOKEN" -H 'Content-Type: application/json' -d "{
  \"type\": \"WEDDING\", \"religion\": \"MUSLIM\", \"names\": [\"Khady Sarr\", \"Ibrahima Ba\"], \"deliverables\": [\"SITE\"],
  \"moments\": [{\"name\": \"Mariage\", \"main\": true, \"date\": \"$(date -d '+90 days' +%F)\", \"time\": \"17:00\", \"place\": \"Yoff\"}]
}" | jq -r .id)
PGPASSWORD=xew psql -h localhost -U xew -d xew -v ON_ERROR_STOP=1 -qc "UPDATE events SET accepted_xof = 60000, paid_xof = 60000, owner_id = (SELECT id FROM users WHERE phone = '+221771234567') WHERE id = '$fete'"

adb push "$flows/../images/couple.jpg" /sdcard/Pictures/couple.jpg
adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/couple.jpg
# Le téléphone est à Yoff, et le redit : une position donnée une seule fois se perd.
while adb emu geo fix -17.4731 14.7547 > /dev/null; do sleep 2; done &
position=$!
trap 'kill $position 2> /dev/null; garder' EXIT
maestro test "$flows/lieu-photos.yaml"
