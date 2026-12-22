# Contribuer

- Une branche et une demande de relecture par sujet. Rien ne va directement sur `main`.
- Messages : `feat(event): …`, `fix(mobile): …`, `refactor`, `docs`, `test`, `ci`, `chore`.
- Ce dépôt est public : jamais de clé, de mot de passe, de photo ni d'information d'un client.
- Une migration fusionnée ne se modifie jamais.

## Tests

```bash
make test-db                                            # une seule fois
make backend-test web-test mobile-test
(cd web && npm run e2e)                                 # le backend et le site doivent tourner
(cd mobile && npm run export && XEW_LOGS='cat journal-du-backend.log' npm run e2e)
```

Le test de connexion lit le code dans le journal du backend : `XEW_LOGS` est la commande qui l'affiche.

À chaque changement de `mobile/`, GitHub fabrique la vraie application Android, l'ouvre dans un téléphone simulé, va jusqu'au micro, puis donne une position et envoie une photo (`mobile/e2e/android/`). Les captures sont jointes au résultat.

Quand l'API change :

```bash
make contract
```
