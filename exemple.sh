#!/usr/bin/env bash
# Crée et publie une fête inventée, puis affiche l'adresse de son invitation.
set -euo pipefail
API=${XEW_API_URL:-http://localhost:8080} WEB=${XEW_WEB_URL:-http://localhost:3000}
appel() { curl -sS --fail-with-body -X POST "$API/api/evenements$1" -H "Authorization: Bearer $XEW_JETON_ADMIN" -H 'Content-Type: application/json' -d "${2:-}"; }
jour() { node -p "new Date(Date.now() + $1 * 864e5).toISOString().slice(0, 10)"; }
reponse=$(appel '' "{
  \"type\": \"MARIAGE\", \"religion\": \"${1:-MUSULMAN}\", \"noms\": [\"Khady Sarr\", \"Ibrahima Ba\"],
  \"moments\": [
    {\"nom\": \"Henné\", \"principal\": false, \"date\": \"$(jour 59)\", \"heure\": \"19:00\", \"lieu\": \"Liberté 6, Dakar\"},
    {\"nom\": \"Mariage\", \"principal\": true, \"date\": \"$(jour 60)\", \"heure\": \"17:00\", \"lieu\": \"Sacré-Cœur, Dakar\", \"repere\": \"en face de la pharmacie\"},
    {\"nom\": \"Réception\", \"principal\": false, \"date\": \"$(jour 60)\", \"heure\": \"20:00\", \"lieu\": \"Les Almadies, Dakar\"}
  ],
  \"livrables\": [\"SITE\"], \"souvenirs\": [\"AVANT\", \"PENDANT\", \"APRES\"],
  \"position\": {\"lat\": 14.7215, \"lon\": -17.4634}
}")
champ() { node -p "JSON.parse(process.argv[1]).evenement.$1" "$reponse"; }
appel "/$(champ id)/publication" >/dev/null
echo "$WEB/i/$(champ slug)"
