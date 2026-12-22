#!/usr/bin/env bash
# Restaure la dernière sauvegarde dans une base à part, compte ce qu'elle contient, puis efface cette base.
# Une sauvegarde qu'on n'a jamais restaurée n'en est pas une. À lancer chaque semaine.
set -euo pipefail
cd "$(dirname "$0")/.."
dossier=${XEW_BACKUP_DIR:-$PWD/backups}
fichier=${1:-$(find "$dossier" -maxdepth 1 -name 'xew-*.dump' | sort | tail -1)}
[[ -f $fichier ]] || { echo "Aucune sauvegarde dans $dossier" >&2; exit 1; }
base() { docker exec -i xew-postgres-1 "$@"; }
trap 'base dropdb -U xew --if-exists xew_verification' EXIT

base dropdb -U xew --if-exists xew_verification
base createdb -U xew xew_verification
base pg_restore -U xew -d xew_verification --exit-on-error --no-owner <"$fichier"
base psql -U xew -d xew_verification -At -c "SELECT format('%s : %s fêtes, %s comptes, %s réponses', '$(basename "$fichier")', (SELECT count(*) FROM events), (SELECT count(*) FROM users), (SELECT count(*) FROM guest_replies))"
