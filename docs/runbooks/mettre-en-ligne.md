# Mettre en ligne

_Vérifié : à chaque changement par GitHub (`production.yml`), avec les vraies images. Jamais encore sur le vrai serveur._

Sur le serveur, une seule fois : copier `infra/.env.prod.example` en `infra/.env` et le remplir, ajouter `infra/Caddyfile.example` à Caddy, puis programmer `infra/scripts/backup.sh` chaque nuit et `check-backup.sh` chaque semaine.

Ensuite, pour chaque version : `infra/deploy.sh <numéro du commit sur main>`. Le script sauvegarde la base, lance la version, attend qu'elle réponde et revient à la précédente si elle ne démarre pas.
