#!/usr/bin/env bash
# Parcourt la vraie application Android sur un téléphone simulé, avec le backend de cette machine.
set -euo pipefail
cd "$(dirname "$0")"
mkdir -p /tmp/ecrans
trap 'adb logcat -d > /tmp/ecrans/logcat.txt || true' EXIT

curl -sf --retry 30 --retry-delay 2 --retry-all-errors -o /dev/null http://localhost:8080/actuator/health
adb install ../../android/app/build/outputs/apk/release/app-release.apk

maestro test numero.yaml
code=$(grep -oE '\+221771234567 : [0-9]{4}' /tmp/backend.log | tail -1 | grep -oE '[0-9]{4}$')
maestro test -e C1="${code:0:1}" -e C2="${code:1:1}" -e C3="${code:2:1}" -e C4="${code:3:1}" agent.yaml
