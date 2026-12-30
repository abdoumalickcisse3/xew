#!/usr/bin/env bash
# Crée et publie une fête inventée, puis affiche l'adresse de son invitation.
# Usage : create-sample-event.sh [MUSLIM|CHRISTIAN|OTHER] [style, par exemple PORTES_BORDEAUX ou TROUSSEAU_BRODE] [secret]
set -euo pipefail
API=${XEW_API_URL:-http://localhost:8080} WEB=${XEW_WEB_URL:-http://localhost:3000}
appel() { curl -sS --fail-with-body -X POST "$API/api/v1/events$1" -H "Authorization: Bearer $XEW_ADMIN_TOKEN" -H 'Content-Type: application/json' -d "${2:-}"; }
jour() { node -p "new Date(Date.now() + $1 * 864e5).toISOString().slice(0, 10)"; }
# Un style de baptême donne un baptême. « secret » en troisième mot : le prénom n'est pas encore dit.
case "${2:-}" in
  TROUSSEAU_BRODE|MAINS_FAMILLE|LETTRE_DENTELLE|GRAND_NOEUD|NUAGES_RELIEF|PORTRAIT_FLEURI|BRODERIE_BAZIN)
    prenoms='"Mariama"' secret=false
    [ "${3:-}" = secret ] && prenoms='' secret=true
    fete="\"type\": \"BAPTISM\", \"names\": [$prenoms],
  \"baby\": {\"gender\": \"GIRL\", \"parents\": [\"Awa Diop\", \"Modou Fall\"], \"sponsors\": [\"Aïssatou Ndiaye\"], \"secret\": $secret},
  \"moments\": [
    {\"name\": \"Cérémonie du prénom\", \"main\": true, \"date\": \"$(jour 7)\", \"time\": \"10:00\", \"place\": \"Sacré-Cœur, Dakar\", \"landmark\": \"en face de la pharmacie\"},
    {\"name\": \"Déjeuner\", \"main\": false, \"date\": \"$(jour 7)\", \"time\": \"14:00\", \"place\": \"Sacré-Cœur, Dakar\"},
    {\"name\": \"Après-midi des femmes\", \"main\": false, \"date\": \"$(jour 7)\", \"time\": \"17:00\", \"place\": \"Sacré-Cœur, Dakar\"}
  ]," ;;
  *)
    fete="\"type\": \"WEDDING\", \"names\": [\"Khady Sarr\", \"Ibrahima Ba\"],
  \"moments\": [
    {\"name\": \"Henné\", \"main\": false, \"date\": \"$(jour 59)\", \"time\": \"19:00\", \"place\": \"Liberté 6, Dakar\"},
    {\"name\": \"Mariage\", \"main\": true, \"date\": \"$(jour 60)\", \"time\": \"17:00\", \"place\": \"Sacré-Cœur, Dakar\", \"landmark\": \"en face de la pharmacie\"},
    {\"name\": \"Réception\", \"main\": false, \"date\": \"$(jour 60)\", \"time\": \"20:00\", \"place\": \"Les Almadies, Dakar\"}
  ]," ;;
esac
reponse=$(appel '' "{
  \"religion\": \"${1:-MUSLIM}\", $fete
  \"deliverables\": [\"SITE\"], \"memories\": [\"BEFORE\", \"DURING\", \"AFTER\"],
  \"location\": {\"lat\": 14.7215, \"lon\": -17.4634}, \"style\": \"${2:-BISMILLAH_OR}\"
}")
champ() { node -p "JSON.parse(process.argv[1]).$1" "$reponse"; }
appel "/$(champ id)/publish" >/dev/null
echo "$WEB/i/$(champ slug)"
