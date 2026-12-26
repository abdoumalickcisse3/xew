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
web/src/app/(form)/         /creer : le client remplit sa fiche ; /commandes : l'équipe Xew
web/src/components/         ui, site, form (`sheet.ts` tient les réponses et les règles, `Form.tsx` les écrans)
web/src/templates/          les modèles d'invitation : un dossier par modèle, plus shared/ pour ce qu'ils partagent
```

Le back-office viendra dans `(admin)`. L'IA remplit une fiche, elle n'écrit jamais de code : une invitation sort d'un modèle dessiné à l'avance.

### Ajouter un modèle de mariage

1. Un dossier `web/src/templates/<modele>/` avec le site (`<Modele>.tsx`), l'affiche (`poster.tsx`, qui sert aussi au PDF) et la vidéo (`video.tsx`). Ils lisent la fiche avec `invitationFacts` et ne contiennent jamais le nom, la date ou la photo de quelqu'un.
2. Une ligne dans `web/src/templates/index.ts`, qui relie le style au modèle.
3. Les sections communes de `shared/souvenirs/sections.tsx` (histoire, tenue, préparatifs, jour J, album), avec un objet `LOOK` : le titre du modèle et la sorte d'album. Ses couleurs vont en tête de `souvenirs.css`.
4. Le style dans `EventDetails.Style`, `AgentSheet`, `assistant/outils.json`, `assistant/consigne.md` et `shared/styles.json`, puis `make contract`.
5. Pour le formulaire : une ligne dans `MODELS` (`components/form/sheet.ts`) et une dans `scripts/posters-entry.ts`. Dans `kit.tsx`, une image toujours pareille passe par `picture(clé, …)`.

Essayer avec un à quatre moments, des prénoms longs, sans photo, et un mariage chrétien. Le décor d'une vidéo se filme une seule fois, sans rien du client (`assets/portes-bordeaux/decor.webm`) ; ffmpeg pose ensuite les prénoms, la date et la photo.

### Ajouter un modèle de baptême

Les modèles de baptême partagent le même site, la même affiche et la même vidéo (`web/src/templates/bapteme/`). Un modèle n'est donc qu'un thème : un fichier comme `calebasse.ts` (écriture, couleurs, place des prénoms sur la scène, objet à toucher, album) et ses images.

1. La scène, filmée sur 1080 × 2340 : `ferme.webp`, `ouvert.webp`, `ouverture.webm` et `.mp4`, `objet.webp` (cache la date), `reponse.webp` dans `public/templates/bapteme/<id>/` ; `affiche.jpg`, `feuille.jpg`, `decor.mp4` et `musique.m4a` dans `assets/bapteme/<id>/`.
2. Le thème dans `templates/index.ts` (`BAPTISMS`) et `scripts/posters-entry.ts`.
3. Le style, comme aux points 4 et 5 ci-dessus.

Essayer avec un prénom court, des jumeaux, un prénom gardé secret, une photo, et une famille chrétienne.

### Ajouter une fête

Chaque sorte de fête a ses modèles dans `PARTIES` (`templates/index.ts`), ses questions dans `BARS` (`components/form/Form.tsx`), ses étapes et ses modèles dans `USUAL` et `MODELS` (`components/form/sheet.ts`), et ses règles dans `EventRules`. Une fête sans modèle ne se propose pas.

### Les affiches du formulaire

Le client voit la vraie affiche se remplir pendant qu'il écrit. `scripts/posters.mjs` tourne avant `dev` et `build` : il dessine chaque modèle une fois, garde les images en petit et prépare le même code pour le navigateur dans `public/affiches/` (jamais dans git). Un modèle qui ne se dessine pas arrête la construction.

### Les albums

Chaque modèle a son objet, choisi par `LOOK.album` : cadres (`frames`), livre (`book`), enveloppe (`letters`), dépliant (`folding`), corde (`line`), médaillon (`lockets`), lanterne (`lanterns`), volets (`shutters`), rouleau (`scroll`), et pour un baptême calebasse (`calabash`), lune (`moon`) et voile (`veil`). `Album.tsx` tient ce qui est commun : chapitres, flèches, clavier, photo en grand, mosaïque. L'objet ne reçoit que les pages et la page ouverte.

## Contrat

`shared/openapi.json` est écrit par le backend, et les types du site et de l'application en sortent. `shared/styles.json` garde les couleurs des styles. Après un changement de l'API : `make contract`.
