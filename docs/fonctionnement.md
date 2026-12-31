# Fonctionnement

## Agent vocal

La personne parle directement avec Gemini Live depuis son téléphone. Le serveur garde la main :

- il donne un jeton d'une seule connexion, avec la consigne enfermée dedans (`backend/xew-app/src/main/resources/assistant/`) ;
- chaque action demandée par l'IA repasse par lui : il vérifie les dates, calcule ce qui manque et le prix, et garde l'accord du client ;
- une conversation coupée reprend à partir de la fiche.

Il faut `GEMINI_API_KEY`. Sans elle, l'agent est fermé et le dit. Les paroles ne sont pas enregistrées par Xew. Avec la formule gratuite de Google, elles peuvent être réutilisées par Google : ne pas l'ouvrir à de vrais clients.

## Formulaire sans IA

Sur `/creer`, le client répond écran par écran, choisit son modèle rempli avec ses prénoms, donne son numéro, relit et paie. Tout marche sans `GEMINI_API_KEY`.

- Avant le code WhatsApp, les réponses restent dans le navigateur du client. Le jeton de connexion est dans un cookie que la page ne peut pas lire.
- Le client peut aussi laisser un message vocal de 3 minutes. Aucune IA ne l'écoute : l'équipe le trouve dans `/commandes`, remplit la fiche à sa place, et le client reçoit le lien pour relire et payer. Au plus 5 messages par jour et par numéro ; le son est effacé 30 jours après.
- `/creer?fete=<id>` rouvre une fête là où elle en est. Sans connexion, la page demande d'abord le numéro.
- `/modeles/<STYLE>` montre un modèle comme le verra un invité (`?ceremonie=CHRISTIAN`, et `?prenom=secret` pour un baptême).

### Le prénom gardé secret

Pour un baptême, la famille peut garder le prénom secret. Le serveur ne l'envoie alors jamais au site : l'invitation dit « Un prénom sera donné », et le lien porte le nom des parents. Le jour venu, la famille écrit le prénom dans son espace et touche « Dévoiler le prénom » (`POST /events/{id}/reveal`) : le site, l'affiche, le PDF et la vidéo le montrent, sous le même lien.

### L'anniversaire

On dit qui fête (une personne ou deux, et l'âge, que l'on peut cacher) et qui invite : la personne elle-même, ses parents, ou ses proches qui préparent une surprise.

- Un âge caché n'est jamais envoyé au site : seul l'espace du client le garde.
- Une surprise prévient les invités de garder le secret et dit à quelle heure se cacher. Une fois la fête passée, le site ne parle plus de secret. Le numéro demandé est celui de la personne qui organise.
- En dessous de 13 ans, c'est une fête d'enfant : ses modèles viennent en premier, les parents savent s'ils restent et à quelle heure revenir, et la réponse demande combien d'enfants et combien d'adultes viennent.
- Si la famille le demande, la réponse accepte une allergie. Seul l'espace du client la montre.

## Commandes

`/commandes` s'ouvre avec `XEW_ADMIN_TOKEN`. On y écoute les messages vocaux et on confirme l'argent reçu. `XEW_TEAM_PHONE` reçoit un message WhatsApp à chaque commande.

## Paiement

Le client accepte un prix avec l'agent, puis paie sur le site, dans le vrai navigateur du téléphone (Wave ne s'ouvre pas dans une application). Le lien `/payer/…` suffit : un proche peut payer à sa place.

- Le montant est celui que le serveur a calculé et que le client a accepté. Si la formule change de prix, l'accord tombe.
- Seul l'opérateur dit qu'une fête est payée : le serveur va le lui demander, après son message, quand la personne touche « J'ai payé », et chaque minute pour les paiements restés ouverts.
- Une fête a un seul paiement ouvert à la fois. Changer d'opérateur ferme le premier.
- De l'argent reçu en double ou d'un autre montant passe en `REVIEW` dans `payment_attempts`, avec une ligne dans `audit_log`.
- Un client ne peut publier que ce qu'il a payé.

En attendant Wave Business, le client envoie l'argent avec Wave au numéro `XEW_TRANSFER_PHONE`, touche « J'ai envoyé l'argent », et l'équipe confirme dans `/commandes` après avoir regardé son propre Wave. Chaque commande a sa référence (`XEW-1001`). Rien n'est fabriqué avant « J'ai reçu l'argent ». Quand `XEW_TRANSFER_PHONE` est rempli, le formulaire propose toujours cet envoi : le vider le jour où Wave Business est branché.

Wave demande `XEW_WAVE_API_KEY` et `XEW_WAVE_WEBHOOK_SECRET`. Orange Money n'est pas encore branché : sa documentation technique s'ouvre avec un compte marchand. Un opérateur se branche avec une classe `PaymentProvider`.

`XEW_PAYMENT_SIMULATOR=true` remplace les deux par un faux opérateur. Le serveur refuse de démarrer avec lui sur un site en https.

## Lieu et photos

Après le paiement, le client donne la position du lieu (son téléphone, ou un lien Google Maps ou Yango), puis ses photos.

- Le serveur ne suit un lien court que chez Google. Si le lieu change ensuite, l'ancienne position tombe.
- `GEOAPIFY_API_KEY` montre la vraie carte (OpenStreetMap) dans l'application. La clé reste sur le serveur, qui demande l'image à Geoapify. Les mentions écrites sur l'image sont obligatoires : ne pas les couper. Sans elle, le cadre garde un plan dessiné.
- L'application réduit chaque photo avant de l'envoyer. Le serveur la redessine : ce qui est caché dedans, comme l'endroit où elle a été prise, disparaît.
- Les fichiers sont dans `XEW_PHOTO_DIR`, sur le disque du serveur. Une photo s'ouvre avec son adresse, impossible à deviner, comme l'invitation.
- `backup.sh` les copie hors du serveur seulement si `XEW_BACKUP_REMOTE` est rempli. Une photo effacée y reste 30 jours à part, dans `photos-effacees`, puis disparaît, comme les sauvegardes de la base.
- Le client efface sa fête lui-même (`DELETE /api/v1/events/{id}`) : fiche, photos, réponses et messages vocaux partent. Le paiement reste pour les comptes, sans nom ni numéro. Un paiement en cours de vérification bloque l'effacement. Après une restauration, effacer à nouveau les fêtes que le journal d'audit marque `EVENT_ERASED`.
- Sur le site, la cérémonie musulmane ou chrétienne demande un accord (`religionConsent`), car elle peut dire la religion. L'équipe peut remplir la fiche sans lui : le client le donne en relisant, avant de payer.

## Espace de la fête

Une fête en ligne s'ouvre sur son espace : le lien à partager, les affiches, les réponses des invités et l'album.

- Les réponses viennent du site. Il n'y a pas de liste d'invités à remplir : « Relancer » ouvre WhatsApp avec un message prêt, et la personne choisit à qui l'envoyer.
- L'album (avant, pendant, après) vient avec la formule « site et souvenirs ». Au plus 200 photos par fête. Avant la fête, le site montre les photos « avant » sous le titre « Les préparatifs » ; après, l'album entier.
- L'histoire (5 dates au plus) et la tenue conseillée (2 au plus) se remplissent depuis l'espace, même après la fête. Ce qui est vide n'apparaît pas.
- Les photos de l'album et celles de l'invitation sont dans la même table : `event_photos.moment` est vide pour l'invitation.
- Chaque photo est gardée en deux tailles. Les grilles demandent la petite (`?small=true`), la grande s'ouvre quand on la touche.

## Avant, le jour J, après

Le même lien change tout seul, à l'heure de Dakar. La journée finit à 5 h du matin, pour les fêtes qui durent.

- **Avant** (`BEFORE`) : l'invitation, l'histoire, le programme expliqué, la tenue, les préparatifs, la réponse.
- **Le jour J** (`DURING`, du moment principal au dernier jour) : ce qui se passe maintenant et ensuite, puis les photos et les mots des invités.
- **Après** (`AFTER`) : l'album en trois chapitres, les mots, et le téléchargement des photos en un fichier.

Les photos et les mots des invités sont réservés à la formule « site et souvenirs ». Ils restent ouverts jusqu'à 7 jours après la fête. Rien ne paraît avant que les mariés touchent « Garder » dans l'application. Un mot peut être dit : le son est gardé à côté des photos, 60 secondes au plus.

Pour voir une autre période dans l'aperçu : `/apercu/<jeton>?phase=DURING` ou `?phase=AFTER`.

## Sécurité

- Un client se connecte avec son numéro et un code de 4 chiffres : 5 essais par code, 5 codes par jour et par numéro.
- Le code part par WhatsApp avec Konekt (`XEW_LOGIN_SENDER=whatsapp`, `KONEKT_BASE_URL`, `KONEKT_API_SECRET`). S'il ne part pas, la personne le sait tout de suite et l'essai ne compte pas.
- Les codes et les jetons ne sont jamais dans la base, seulement leur empreinte.
- Sur le téléphone, le jeton est dans le trousseau chiffré du système.
- Un client ne voit que ses fêtes. Celle d'un autre répond « introuvable ».
- Les actions importantes sont gardées dans `audit_log`.
