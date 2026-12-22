# Une personne ne reçoit pas son code

_Vérifié : par les essais automatiques, avec un faux Konekt. Jamais encore avec le vrai._

1. L'application dit que le service est indisponible : Konekt n'a pas accepté le message. Regarder `docker logs xew-backend-1` : la ligne donne la raison, jamais le numéro ni le code.
2. Vérifier dans `infra/.env` : `XEW_LOGIN_SENDER=whatsapp`, `KONEKT_BASE_URL` et `KONEKT_API_SECRET`, puis relancer la version en ligne avec `infra/deploy.sh`.
3. L'application avance mais rien n'arrive : vérifier que le numéro a WhatsApp, et que le téléphone relié à Konekt est toujours connecté.
4. Après 5 codes dans la journée, la personne attend le lendemain.
