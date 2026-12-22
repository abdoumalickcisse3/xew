/** Les questions qu’on nous pose. */
export function Questions() {
  return (
    <section className="faq" id="questions">
      <h2>On nous demande souvent</h2>
      <div>
        <details open><summary>Il faut savoir lire pour utiliser Xew ?</summary><p>Non. L’IA parle, les choix sont des images, et chaque bouton se lit à voix haute. Le clavier reste là pour ceux qui le préfèrent.</p></details>
        <details><summary>Mes invités doivent installer quelque chose ?</summary><p>Non. Ils ouvrent le lien reçu sur WhatsApp, regardent l’invitation et répondent. C’est tout.</p></details>
        <details><summary>Et si la date ou le lieu change ?</summary><p>Tu dis « mets 15 h » ou « on change de salle ». Le site se met à jour, et le lien reste le même.</p></details>
        <details><summary>J’ai déjà une affiche. Je peux la garder ?</summary><p>Oui. Tu l’envoies en photo pendant la conversation et le site reprend son style.</p></details>
        <details><summary>Ça marche sur quel téléphone ?</summary><p>L’application Xew est faite pour iPhone et pour Android. Tes invités, eux, ouvrent un simple lien.</p></details>
      </div>
    </section>
  );
}
