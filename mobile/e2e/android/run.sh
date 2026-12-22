#!/usr/bin/env bash
# Parcourt la vraie application Android sur un téléphone simulé, avec le backend de cette machine.
set -euo pipefail
flows=$(cd "$(dirname "$0")" && pwd)
export MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p /tmp/ecrans && cd /tmp/ecrans

garder() {
  adb exec-out uiautomator dump /dev/tty > ecran.xml || true
  adb exec-out screencap -p > fin.png || true
  adb logcat -d > logcat.txt || true
  # Selon sa version, Maestro range les captures ici ou dans son propre dossier.
  find ~/.maestro/tests -name '*.png' -exec cp -n {} . \; || true
  grep -E 'ReactNativeJS|AndroidRuntime|FATAL' logcat.txt | tail -40 || true
}
trap garder EXIT

curl -sf --retry 30 --retry-delay 2 --retry-all-errors -o /dev/null http://localhost:8080/actuator/health
adb install "$flows/../../android/app/build/outputs/apk/release/app-release.apk"

maestro test "$flows/numero.yaml"
dernier_code() { grep -oE '\+221771234567 : [0-9]{4}' /tmp/backend.log | tail -1 | grep -oE '[0-9]{4}$'; }
code=$(dernier_code)
maestro test -e C1="${code:0:1}" -e C2="${code:1:1}" -e C3="${code:2:1}" -e C4="${code:3:1}" "$flows/agent.yaml"

# La même personne, connectée aussi depuis ici, a une fête déjà payée.
api() { curl -sS --fail-with-body -X POST "http://localhost:8080/api/v1$1" -H 'Content-Type: application/json' "${@:3}" -d "$2"; }
api /auth/codes '{"phone":"+221771234567","language":"WO"}' > /dev/null
jeton=$(api /auth/sessions "{\"phone\":\"+221771234567\",\"code\":\"$(dernier_code)\",\"language\":\"WO\"}" | jq -r .token)
fete=$(api /events "{\"type\":\"WEDDING\",\"religion\":\"MUSLIM\",\"names\":[\"Khady Sarr\",\"Ibrahima Ba\"],\"moments\":[{\"name\":\"Mariage\",\"main\":true,\"date\":\"$(date -d '+90 days' +%F)\",\"time\":\"17:00\",\"place\":\"Yoff\"}],\"deliverables\":[\"SITE\"]}" -H "Authorization: Bearer $jeton" | jq -r .id)
PGPASSWORD=xew psql -h localhost -U xew -d xew -qc "UPDATE events SET accepted_xof = 60000, paid_xof = 60000 WHERE id = '$fete'"

adb push "$flows/../images/couple.jpg" /sdcard/Pictures/couple.jpg
adb shell am broadcast -a android.intent.action.MEDIA_SCANNER_SCAN_FILE -d file:///sdcard/Pictures/couple.jpg
# Le téléphone est à Yoff, et le redit : une position donnée une seule fois se perd.
while adb emu geo fix -17.4731 14.7547 > /dev/null; do sleep 2; done &
position=$!
trap 'kill $position 2> /dev/null; garder' EXIT
maestro test "$flows/lieu-photos.yaml"
