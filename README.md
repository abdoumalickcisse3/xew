# Xew

Raconte ta fête à la voix, Xew crée l'invitation : site, affiche, PDF et vidéo.

- `api/` : Spring Boot 4.2, Java 25, PostgreSQL. Garde les fiches des fêtes, calcule ce qui manque et le tarif, reçoit les réponses des invités.
- `web/` : Next.js 16. Affiche l'invitation d'une fête à partir de sa fiche.

L'IA remplit une fiche, elle n'écrit jamais de code. Le site sort d'un modèle dessiné à l'avance, dans `web/src/modeles/`.

## Lancer sur son ordinateur

Il faut Java 25, Maven, Node.js 22 et Docker.

```bash
docker compose up -d
export XEW_JETON_ADMIN=un-long-jeton-choisi-par-toi   # 24 caractères au moins
(cd api && mvn spring-boot:run)                        # premier terminal
(cd web && npm install && npm run dev)                 # deuxième terminal
./exemple.sh                                           # crée une fête inventée et donne son adresse
```

## Tests

```bash
docker compose exec postgres createdb -U xew xew_test   # une seule fois
(cd api && mvn test)
(cd web && npm run types && npm test)
(cd web && npm run e2e)                                # l'API et le site doivent tourner
```

## Ce dépôt est public

N'y mets jamais de clé, de mot de passe, de photo ni d'information d'un client.

Tous droits réservés, Milk4Code.
