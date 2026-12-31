import type { Metadata } from 'next';
import { money, PRICES } from '@/components/form/sheet';
import { Reach } from '../Reach';

export const metadata: Metadata = { title: 'Conditions de vente · Xew', description: 'Les prix, le paiement, la livraison et les changements.' };

export default function TermsPage() {
  return (
    <>
      <h1>Conditions de vente</h1>
      <p>Xew fabrique des invitations en ligne. En payant, tu acceptes ces conditions.</p>

      <h2>Ce que tu achètes</h2>
      <ul>
        <li>La vidéo, l’affiche et le PDF : {money(PRICES.FILES)}.</li>
        <li>Le site complet, avec ces trois fichiers : {money(PRICES.SITE)}.</li>
        <li>Le site et les souvenirs, avec l’album : {money(PRICES.SOUVENIRS)}.</li>
      </ul>
      <p>Le prix est en francs CFA, pour une fête, payé une seule fois. Il n’y a pas d’abonnement. Le sur mesure a son propre devis.</p>

      <h2>Le paiement</h2>
      <p>Tu envoies le montant exact avec Wave. Nous vérifions à la main qu’il est arrivé, puis nous te prévenons sur WhatsApp. La fabrication commence après.</p>

      <h2>La livraison</h2>
      <p>Tout est numérique. Ton invitation est prête dès que le paiement est confirmé et que tu as ajouté tes photos et le lieu. La vidéo demande environ une minute de fabrication.</p>

      <h2>Les changements</h2>
      <p>La date, l’heure et le lieu se modifient gratuitement jusqu’au jour J. Une formule payée ne change plus : pour ajouter quelque chose, écris-nous.</p>

      <h2>Le remboursement</h2>
      <p>Tu vois ton modèle rempli avant de payer, et la fabrication commence aussitôt. Xew ne rembourse donc pas après le paiement. Si nous ne pouvons pas te livrer ce que tu as payé, nous te rendons ton argent.</p>

      <h2>Tes photos et tes textes</h2>
      <p>Ils restent à toi. Tu confirmes que les personnes sur les photos sont d’accord. Nous pouvons retirer une invitation insultante ou illégale.</p>

      <h2>Une question, un problème</h2>
      <p>Écris-nous : <Reach />. Voir aussi ce que Xew garde : <a href="/confidentialite">Confidentialité</a>.</p>
      <p className="fine">Mis à jour le 31 décembre 2026.</p>
    </>
  );
}
