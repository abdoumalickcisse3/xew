# Xew

Raconte ta fête à la voix, Xew crée l'invitation : site, affiche, PDF et vidéo.

- `backend/` : Spring Boot 4.2, Java 25, PostgreSQL. Garde les fiches des fêtes, calcule ce qui manque et le tarif, reçoit les réponses des invités.
- `web/` : Next.js 16. Affiche l'invitation d'une fête à partir de sa fiche.

L'IA remplit une fiche, elle n'écrit jamais de code. Le site sort d'un modèle dessiné à l'avance, dans `web/src/templates/`.

## Organisation

Le backend suit la même organisation qu'avicare-platform : un paquet par domaine (`event`, puis `payment`, `identity`…), avec dedans `controller`, `service`, `repository`, `domain` et `dto`. Le commun est dans `common`.

- Le code et l'API sont en anglais, les textes et les commentaires en français.
- Les erreurs sortent au format RFC 9457 (`application/problem+json`).
- Une migration Flyway déjà fusionnée ne se modifie jamais : on en ajoute une.
- Une branche et une demande de relecture par sujet, avec des messages du type `feat(event): …`.

## Lancer sur son ordinateur

Il faut Java 25, Maven, Node.js 22 et Docker.

```bash
docker compose up -d
export XEW_ADMIN_TOKEN=un-long-jeton-choisi-par-toi   # 24 caractères au moins
(cd backend && mvn spring-boot:run)                    # premier terminal
(cd web && npm install && npm run dev)                 # deuxième terminal
./scripts/create-sample-event.sh                       # crée une fête inventée et donne son adresse
```

## Tests

```bash
docker compose exec postgres createdb -U xew xew_test   # une seule fois
(cd backend && mvn test)
(cd web && npm run types && npm test)
(cd web && npm run e2e)                                # le backend et le site doivent tourner
```

## Ce dépôt est public

N'y mets jamais de clé, de mot de passe, de photo ni d'information d'un client.

Tous droits réservés, Milk4Code.
