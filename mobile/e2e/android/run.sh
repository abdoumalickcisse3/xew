#!/usr/bin/env bash
# Parcourt la vraie application Android sur un téléphone simulé, avec le backend de cette machine.
set -euo pipefail
flows=$(cd "$(dirname "$0")" && pwd)
export MAESTRO_CLI_NO_ANALYTICS=1
mkdir -p /tmp/ecrans && cd /tmp/ecrans

garder() {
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
code=$(grep -oE '\+221771234567 : [0-9]{4}' /tmp/backend.log | tail -1 | grep -oE '[0-9]{4}$')
maestro test -e C1="${code:0:1}" -e C2="${code:1:1}" -e C3="${code:2:1}" -e C4="${code:3:1}" "$flows/agent.yaml"
