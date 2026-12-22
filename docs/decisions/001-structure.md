# 001. Reprendre la structure d'avicare-platform

22 décembre 2026.

Xew est rangé comme avicare-platform : mêmes dossiers à la racine, backend en modules Maven, un paquet par domaine, écrans par groupes, essais à côté du code, mêmes commandes `make`. Passer d'un projet à l'autre ne demande rien à réapprendre.

Ce qui reste différent, exprès :

- Pas de Redux ni de Material UI : l'application et le site ont peu d'état partagé, et des écrans dessinés à la main.
- Pas de Redis : rien ne l'utilise encore.
- Les types de l'API sont générés, pas écrits à la main.
- Le jeton de connexion est dans le trousseau chiffré du téléphone.
