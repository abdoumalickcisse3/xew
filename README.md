# Xew

Raconte ta fête à la voix, Xew crée l'invitation : site, affiche, PDF et vidéo.

- `backend/` : Spring Boot 4.2, Java 25, PostgreSQL. Garde les fêtes, calcule ce qui manque et le prix, reçoit les réponses des invités.
- `mobile/` : l'application des clients, en React Native (Expo).
- `web/` : Next.js 16. Le site vitrine, l'invitation d'une fête et la page de paiement. Le back-office y viendra.
- `shared/` : le contrat entre tous, écrit par le backend.
- `infra/` : la base pour développer, et tout ce qui tourne sur le serveur.
- `docs/` : [l'architecture, le fonctionnement et les décisions](docs/INDEX.md).

Même organisation qu'avicare-platform. Pour changer quelque chose : [CONTRIBUTING.md](CONTRIBUTING.md).

## Lancer sur son ordinateur

Il faut Java 25, Maven, Node.js 22, Docker, et ffmpeg pour les vidéos d'annonce (`XEW_FFMPEG` peut donner son chemin).

```bash
export XEW_ADMIN_TOKEN=un-long-jeton-choisi-par-toi   # 24 caractères au moins
export XEW_SECRET=une-longue-phrase-choisie-par-toi   # 32 caractères au moins
export XEW_LOGIN_SENDER=console                       # le code de connexion s'écrit dans le journal
export XEW_PAYMENT_SIMULATOR=true                     # un faux Wave et un faux Orange Money, sans argent
make up
make backend-run      # premier terminal
make web-dev          # deuxième terminal
make mobile-android   # troisième terminal, ou make mobile-ios sur un Mac
make sample           # crée une fête inventée et donne son adresse
```

`make help` donne toutes les commandes.

L'application utilise le micro : elle a besoin d'une vraie construction (`make mobile-android` ou `make mobile-ios`), Expo Go ne suffit pas. Sur un vrai téléphone relié au même Wi-Fi, elle trouve seule l'ordinateur, à condition de lancer le backend avec `XEW_BIND_ADDRESS=0.0.0.0`. `npm run web` montre les écrans dans un navigateur, pour travailler vite ; cette version n'est pas publiée.

## Ce dépôt est public

N'y mets jamais de clé, de mot de passe, de photo ni d'information d'un client.

Tous droits réservés, Milk4Code.
