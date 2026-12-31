/** Les prix validés, les mêmes que ceux calculés par le serveur. */
export function Pricing() {
  return (
    <section className="price" id="tarifs">
      <div className="head2"><h2>Un prix par fête, pas d’abonnement</h2><p>Tu vois ton modèle avec tes prénoms, puis le prix. Tu payes une seule fois, quand tu es d’accord.</p></div>
      <div className="plans">
        <article><h3>Les fichiers</h3><p className="amt">5 000 <small>FCFA</small></p><ul><li>La vidéo d’annonce</li><li>L’affiche</li><li>L’invitation en PDF</li></ul></article>
        <article><h3>Site complet</h3><p className="amt">10 000 <small>FCFA</small></p><ul><li>Le site d’invitation</li><li>Les réponses des invités</li><li>La vidéo, l’affiche et le PDF</li></ul></article>
        <article className="full"><h3>Site + souvenirs</h3><p className="amt">15 000 <small>FCFA</small></p><ul><li>Tout le site complet</li><li>L’album photo, avant, pendant et après la fête</li><li>Les photos ajoutées par les invités</li></ul></article>
      </div>
      <p className="go"><a className="btn" href="/creer">Créer mon invitation</a></p>
      <div className="devis"><h3>Sur mesure</h3><p>Un design dessiné pour toi seul. On te rappelle et on t’envoie un devis.</p></div>
      <div className="pay"><b>Paye avec Wave.</b><span>Sans carte bancaire. Nous vérifions ton paiement, puis tu ajoutes le lieu et tes photos.</span></div>
    </section>
  );
}
