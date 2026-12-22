#!/usr/bin/env bash
# Sauvegarde la base et vérifie que le fichier se relit, puis copie tout hors du serveur, photos comprises. À lancer chaque nuit, en root :
#   15 2 * * * /opt/xew/infra/scripts/backup.sh >> /var/log/xew-backup.log 2>&1
set -euo pipefail
cd "$(dirname "$0")/.."
umask 077
dossier=${XEW_BACKUP_DIR:-$PWD/backups}
mkdir -p "$dossier"
fichier="$dossier/xew-$(date -u +%Y%m%d-%H%M%S)${1:+-$1}.dump"
trap 'rm -f "$fichier.partiel"' EXIT
base() { docker exec -i xew-postgres-1 "$@"; }

base pg_dump -U xew -Fc xew >"$fichier.partiel"
base pg_restore --list <"$fichier.partiel" | grep -q 'TABLE DATA public events' || { echo "Sauvegarde illisible" >&2; exit 1; }
mv "$fichier.partiel" "$fichier"
echo "$(date -u +%FT%TZ) $fichier ($(du -h "$fichier" | cut -f1))"

# On ne nettoie qu'après une sauvegarde réussie.
find "$dossier" -maxdepth 1 -name 'xew-*.dump' -mtime +14 -delete

distant=${XEW_BACKUP_REMOTE:-$(sed -n 's/^XEW_BACKUP_REMOTE=//p' .env 2>/dev/null || true)}
if [[ $distant ]]; then
  rclone copy "$fichier" "$distant"
  # Une photo ne change jamais : seules les nouvelles partent.
  rclone copy --immutable --include '*.jpg' "$(docker volume inspect -f '{{.Mountpoint}}' xew_photos)" "${distant%/}/photos"
else
  echo "Attention : aucune copie hors du serveur (XEW_BACKUP_REMOTE est vide)" >&2
fi
