# Xew

Raconte ta fête à la voix, Xew crée l'invitation : site, affiche, PDF et vidéo.

- `backend/` : Spring Boot 4.2, Java 25, PostgreSQL. Garde les fiches des fêtes, calcule ce qui manque et le tarif, reçoit les réponses des invités.
- `mobile/` : l'application des clients, en React Native (Expo).
- `web/` : Next.js 16. L'invitation d'une fête (`src/app/i`), affichée à partir de sa fiche, et la page de paiement (`src/app/payer`). Le site vitrine et le back-office y viendront.
- `shared/openapi.json` : le contrat entre tous, écrit par le backend. Les types du site et de l'application en sortent.
- `infra/` : tout ce qui tourne sur le serveur.

L'IA remplit une fiche, elle n'écrit jamais de code. Le site sort d'un modèle dessiné à l'avance, dans `web/src/templates/`.

## Organisation

Le backend suit la même organisation qu'avicare-platform : un paquet par domaine (`event`, puis `payment`, `identity`…), avec dedans `controller`, `service`, `repository`, `domain` et `dto`. Le commun est dans `common`.

- Le code et l'API sont en anglais, les textes et les commentaires en français.
- Les erreurs sortent au format RFC 9457 (`application/problem+json`).
- Un domaine n'utilise d'un autre que ce qui est à la racine de son paquet. Un test le vérifie.
- Une migration Flyway déjà fusionnée ne se modifie jamais : on en ajoute une.
- Une branche et une demande de relecture par sujet, avec des messages du type `feat(event): …`.

## Lancer sur son ordinateur

Il faut Java 25, Maven, Node.js 22 et Docker.

```bash
docker compose up -d
export XEW_ADMIN_TOKEN=un-long-jeton-choisi-par-toi   # 24 caractères au moins
export XEW_SECRET=une-longue-phrase-choisie-par-toi   # 32 caractères au moins
export XEW_LOGIN_SENDER=console                       # le code de connexion s'écrit dans le journal
export XEW_PAYMENT_SIMULATOR=true                      # un faux Wave et un faux Orange Money, sans argent
(cd backend && mvn spring-boot:run)                    # premier terminal
(cd web && npm install && npm run dev)                 # deuxième terminal
(cd mobile && npm install && npm run android)          # troisième terminal, ou npm run ios sur un Mac
./scripts/create-sample-event.sh                       # crée une fête inventée et donne son adresse
```

L'application utilise le micro : elle a besoin d'une vraie construction (`npm run android` ou `npm run ios`), Expo Go ne suffit pas. Sur un vrai téléphone relié au même Wi-Fi, elle trouve seule l'ordinateur, à condition de lancer le backend avec `XEW_BIND_ADDRESS=0.0.0.0`. `npm run web` montre les écrans dans un navigateur, pour travailler vite ; cette version n'est pas publiée.

## Tests

```bash
docker compose exec postgres createdb -U xew xew_test   # une seule fois
(cd backend && mvn verify)
(cd web && npm run types && npm test)
(cd mobile && npm run types && npm test)
(cd web && npm run e2e)                                 # le backend et le site doivent tourner
(cd mobile && npm run export && XEW_LOGS='cat journal-du-backend.log' npm run e2e)
```

Le test de connexion lit le code dans le journal du backend : `XEW_LOGS` est la commande qui l'affiche.

À chaque changement de `mobile/`, GitHub fabrique la vraie application Android, l'ouvre dans un téléphone simulé, va jusqu'au micro, puis donne une position et envoie une photo (`mobile/e2e/android/`). Les captures sont jointes au résultat.

Quand l'API change :

```bash
(cd backend && mvn test -Dtest=ApiContractTest -DargLine=-Dxew.contract.write=true)
(cd web && npm run contract)
(cd mobile && npm run contract)
```

## Écrans

Les écrans suivent le prototype Figma « Xew — Prototype », avec ses mesures et ses couleurs, dans `mobile/src/app`. Ceux qui ne sont pas encore codés mènent à `bientot`.

Les aides vocales sont dans `mobile/assets/voice/`, une par langue (`wo-`, `fr-`).

## Agent vocal

La personne parle directement avec Gemini Live depuis son téléphone. Le serveur garde la main :

- il donne un jeton d'une seule connexion, avec la consigne enfermée dedans (`backend/src/main/resources/assistant/`) ;
- chaque action demandée par l'IA repasse par lui : il vérifie les dates, calcule ce qui manque et le prix, et garde l'accord du client ;
- une conversation coupée reprend à partir de la fiche.

Il faut `GEMINI_API_KEY`. Sans elle, l'agent est fermé et le dit. Les paroles ne sont pas enregistrées par Xew. Avec la formule gratuite de Google, elles peuvent être réutilisées par Google : ne pas l'ouvrir à de vrais clients.

## Paiement

Le client accepte un prix avec l'agent, puis paie sur le site, dans le vrai navigateur du téléphone (Wave ne s'ouvre pas dans une application). Le lien `/payer/…` suffit : un proche peut payer à sa place.

- Le montant est celui que le serveur a calculé et que le client a accepté. Si la formule change de prix, l'accord tombe.
- Seul l'opérateur dit qu'une fête est payée : le serveur va le lui demander, après son message, quand la personne touche « J'ai payé », et chaque minute pour les paiements restés ouverts.
- Une fête a un seul paiement ouvert à la fois. Changer d'opérateur ferme le premier.
- De l'argent reçu en double ou d'un autre montant passe en `REVIEW` dans `payment_attempts`, avec une ligne dans `audit_log`.
- Un client ne peut publier que ce qu'il a payé.

Wave demande `XEW_WAVE_API_KEY` et `XEW_WAVE_WEBHOOK_SECRET`. Orange Money n'est pas encore branché : sa documentation technique s'ouvre avec un compte marchand. Un opérateur se branche avec une classe `PaymentProvider`.

`XEW_PAYMENT_SIMULATOR=true` remplace les deux par un faux opérateur. Le serveur refuse de démarrer avec lui sur un site en https.

## Lieu et photos

Après le paiement, le client donne la position du lieu (son téléphone, ou un lien Google Maps ou Yango), puis ses photos.

- Le serveur ne suit un lien court que chez Google. Si le lieu change ensuite, l'ancienne position tombe.
- `GEOAPIFY_API_KEY` montre la vraie carte (OpenStreetMap) dans l'application. La clé reste sur le serveur, qui demande l'image à Geoapify. Les mentions écrites sur l'image sont obligatoires : ne pas les couper. Sans elle, le cadre garde un plan dessiné.
- L'application réduit chaque photo avant de l'envoyer. Le serveur la redessine : ce qui est caché dedans, comme l'endroit où elle a été prise, disparaît.
- Les fichiers sont dans `XEW_PHOTO_DIR`, sur le disque du serveur. Une photo s'ouvre avec son adresse, impossible à deviner, comme l'invitation.
- `backup.sh` les copie hors du serveur seulement si `XEW_BACKUP_REMOTE` est rempli. Une photo enlevée par le client reste dans cette copie.

## Sécurité

- Un client se connecte avec son numéro et un code de 4 chiffres : 5 essais par code, 5 codes par jour et par numéro.
- Les codes et les jetons ne sont jamais dans la base, seulement leur empreinte.
- Sur le téléphone, le jeton est dans le trousseau chiffré du système.
- Un client ne voit que ses fêtes. Celle d'un autre répond « introuvable ».
- Les actions importantes sont gardées dans `audit_log`.

## Mettre en ligne

Sur le serveur, une seule fois : copier `infra/.env.example` en `infra/.env` et le remplir, ajouter `infra/Caddyfile.example` à Caddy, puis programmer `infra/scripts/backup.sh` chaque nuit et `check-backup.sh` chaque semaine.

Ensuite, pour chaque version : `infra/deploy.sh <numéro du commit sur main>`. Le script sauvegarde la base, lance la version, attend qu'elle réponde et revient à la précédente si elle ne démarre pas.

## Ce dépôt est public

N'y mets jamais de clé, de mot de passe, de photo ni d'information d'un client.

Tous droits réservés, Milk4Code.
