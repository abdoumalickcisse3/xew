# Architecture

L'organisation suit celle d'avicare-platform. Les bibliothèques sont celles de Xew : les raisons sont dans [decisions/001](decisions/001-structure.md).

## Backend

```
backend/
  common/common-api/        réponses d'erreur, outils web partagés
  common/common-security/   empreintes et secrets
  xew-app/                  l'application : un paquet par domaine
```

Un domaine (`event`, `identity`, `assistant`, `payment`, `notification`, `audit`) contient ce dont il a besoin parmi :

- `api` : la seule partie que les autres domaines peuvent utiliser. `ArchitectureTest` le vérifie.
- `controller`, `service`, `repository`, `domain`, `dto/request`, `dto/response`, `config`.

Le code et l'API sont en anglais, les textes et les commentaires en français. Les erreurs sortent au format RFC 9457 (`application/problem+json`). Une migration Flyway fusionnée ne se modifie jamais : on en ajoute une.

## Mobile

```
mobile/app/(auth)/          langue, numéro, code
mobile/app/(client)/        accueil, création, génération, aperçu…
mobile/src/<domaine>/       auth, event, assistant : la logique, avec ses essais dans __tests__
mobile/src/components/      ui, puis un dossier par domaine
mobile/src/{api,config,hooks,lib,theme}
```

Les écrans suivent le prototype Figma « Xew — Prototype ». Ceux qui ne sont pas encore codés mènent à `bientot`. Les aides vocales sont dans `mobile/assets/voice/`, une par langue (`wo-`, `fr-`).

## Web

```
web/src/app/(site)/         le site vitrine
web/src/app/(invitation)/   l'invitation d'une fête, son aperçu, ses photos
web/src/app/(payment)/      la page de paiement
web/src/components/         ui, site
web/src/templates/          les modèles d'invitation
```

Le back-office viendra dans `(admin)`. L'IA remplit une fiche, elle n'écrit jamais de code : une invitation sort d'un modèle dessiné à l'avance.

## Contrat

`shared/openapi.json` est écrit par le backend, et les types du site et de l'application en sortent. `shared/styles.json` garde les couleurs des styles. Après un changement de l'API : `make contract`.
