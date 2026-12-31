/** Les questions qu’on nous pose. */
export function Questions() {
  return (
    <section className="faq" id="questions">
      <h2>On nous demande souvent</h2>
      <div>
        <details open><summary>Il faut savoir lire pour utiliser Xew ?</summary><p>Pas pour commencer. Touche « Je préfère le dire à la voix » et raconte ta fête : une personne de Xew remplit la fiche. Pour la relire, demande à un proche.</p></details>
        <details><summary>Mes invités doivent installer quelque chose ?</summary><p>Non. Ils ouvrent le lien reçu sur WhatsApp, regardent l’invitation et répondent. C’est tout.</p></details>
        <details><summary>Et si la date ou le lieu change ?</summary><p>Tu retrouves ta fête avec ton numéro et tu corriges, gratuitement, jusqu’au jour J. Le site se met à jour, et le lien reste le même.</p></details>
        <details><summary>Je vois mon invitation avant de payer ?</summary><p>Oui. Chaque modèle se remplit avec tes prénoms et ta date, et tu peux l’essayer comme un invité.</p></details>
        <details><summary>Ça marche sur quel téléphone ?</summary><p>iPhone ou Android. Xew s’ouvre dans le navigateur, il n’y a rien à installer.</p></details>
      </div>
    </section>
  );
}
