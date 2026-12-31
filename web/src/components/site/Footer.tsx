/** Pied de page */
export function Footer() {
  return (
    <footer>
      <svg className="word" role="img" aria-label="Xew"><use href="#logo"/></svg>
      <div className="fl"><p>Fait à Dakar, pour toutes les fêtes.</p><nav aria-label="Pied de page"><a href="#voix">La voix</a><a href="#styles">Les styles</a><a href="#espace">Avant, après</a><a href="#album">L’album</a><a href="#mesure">Sur mesure</a><a href="#tarifs">Tarifs</a><a href="#questions">Questions</a><a href="/contact">Contact</a><a href="/conditions">Conditions de vente</a><a href="/confidentialite">Confidentialité</a></nav></div>
      <p className="fine">Les personnes sur les photos sont des images créées par IA.</p>
    </footer>
  );
}
