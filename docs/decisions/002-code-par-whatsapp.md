# 002. Envoyer le code de connexion par WhatsApp

22 décembre 2026.

Le code part par WhatsApp avec Konekt, comme dans avicare-platform, à la place d'un SMS. L'adresse de la passerelle et sa clé ne sont pas dans ce dépôt, qui est public.

Limite : une personne sans WhatsApp ne peut pas se connecter. Un envoi par SMS se branche avec une autre classe `CodeSender`.
