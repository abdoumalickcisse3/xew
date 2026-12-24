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
web/src/templates/          les modèles d'invitation : un dossier par modèle, plus shared/ pour ce qu'ils partagent
```

Le back-office viendra dans `(admin)`. L'IA remplit une fiche, elle n'écrit jamais de code : une invitation sort d'un modèle dessiné à l'avance.

### Ajouter un modèle de mariage

1. Un dossier `web/src/templates/<modele>/` avec le site (`<Modele>.tsx`), l'affiche (`poster.tsx`, qui sert aussi au PDF) et la vidéo (`video.tsx`). Ils lisent la fiche avec `invitationFacts` et ne contiennent jamais le nom, la date ou la photo de quelqu'un.
2. Une ligne dans `web/src/templates/index.ts`, qui relie le style au modèle.
3. Les sections communes de `shared/souvenirs/sections.tsx` (histoire, tenue, préparatifs, jour J, album), avec un objet `LOOK` : le titre du modèle et la sorte d'album. Ses couleurs vont en tête de `souvenirs.css`.
4. Le style dans `EventDetails.Style`, `AgentSheet`, `assistant/outils.json`, `assistant/consigne.md` et `shared/styles.json`, puis `make contract`.

Essayer avec un à quatre moments, des prénoms longs, sans photo, et un mariage chrétien. Le décor d'une vidéo se filme une seule fois, sans rien du client (`assets/portes-bordeaux/decor.webm`) ; ffmpeg pose ensuite les prénoms, la date et la photo.

### Les albums

Chaque modèle a son objet, choisi par `LOOK.album` : cadres (`frames`), livre (`book`), enveloppe (`letters`), dépliant (`folding`), corde (`line`), médaillon (`lockets`), lanterne (`lanterns`), volets (`shutters`), rouleau (`scroll`). `Album.tsx` tient ce qui est commun : chapitres, flèches, clavier, photo en grand, mosaïque. L'objet ne reçoit que les pages et la page ouverte.

## Contrat

`shared/openapi.json` est écrit par le backend, et les types du site et de l'application en sortent. `shared/styles.json` garde les couleurs des styles. Après un changement de l'API : `make contract`.
