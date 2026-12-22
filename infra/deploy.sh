#!/usr/bin/env bash
# Met en ligne une version de Xew : ./deploy.sh <version>. Revient seul à la précédente si elle ne démarre pas.
set -euo pipefail
cd "$(dirname "$0")"
nouvelle=${1:?"Indique la version à mettre en ligne"}
[[ $nouvelle =~ ^[0-9a-zA-Z._-]+$ ]] || { echo "Version invalide" >&2; exit 1; }
[[ -f .env ]] || { echo "Il manque infra/.env, à créer depuis .env.prod.example" >&2; exit 1; }
export COMPOSE_FILE=${COMPOSE_FILE:-docker-compose.prod.yml}
exec 9>.deploy.lock
flock -n 9 || { echo "Un déploiement est déjà en cours" >&2; exit 1; }

precedente=$(cat .version 2>/dev/null || true)
lancer() { XEW_VERSION=$1 docker compose up -d --wait --wait-timeout 180 --remove-orphans; }

[[ ${XEW_SKIP_PULL:-} ]] || XEW_VERSION=$nouvelle docker compose pull --quiet
if [[ $precedente ]]; then
  # Une migration de base ne se défait pas : on garde une copie juste avant.
  ./scripts/backup.sh avant-deploiement
fi

if lancer "$nouvelle"; then
  echo "$nouvelle" >.version
  echo "Version $nouvelle en ligne"
  exit 0
fi

echo "La version $nouvelle ne démarre pas" >&2
XEW_VERSION=$nouvelle docker compose logs --tail 60 backend web >&2 || true
if [[ $precedente ]]; then
  lancer "$precedente"
  echo "Retour à la version $precedente. La base garde les migrations déjà passées." >&2
fi
exit 1
