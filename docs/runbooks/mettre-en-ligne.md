# Mettre en ligne

_Vérifié : à chaque changement par GitHub (`production.yml`), avec les vraies images. Jamais encore sur le vrai serveur._

Sur le serveur, une seule fois : copier `infra/.env.prod.example` en `infra/.env` et le remplir, ajouter `infra/Caddyfile.example` à Caddy, puis programmer `infra/scripts/backup.sh` chaque nuit et `check-backup.sh` chaque semaine.

Pour vendre avec le formulaire, remplir `XEW_TRANSFER_PHONE` et `XEW_TRANSFER_NAME` (ce que le client voit pour payer) et `XEW_TEAM_PHONE` (prévenu à chaque commande). Garder la page `/commandes` en favori ; sa clé est `XEW_ADMIN_TOKEN`.

Les pages `/contact`, `/confidentialite` et `/conditions` lisent `XEW_CONTACT_PHONE`, `XEW_CONTACT_EMAIL` et `XEW_COMPANY`. Relire la page Confidentialité quand un service change (hébergeur, agent vocal, plan).

Ensuite, pour chaque version : `infra/deploy.sh <numéro du commit sur main>`. Le script sauvegarde la base, lance la version, attend qu'elle réponde et revient à la précédente si elle ne démarre pas.
