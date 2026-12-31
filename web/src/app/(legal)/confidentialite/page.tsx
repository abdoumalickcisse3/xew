import type { Metadata } from 'next';
import { Reach } from '../Reach';

export const metadata: Metadata = { title: 'Confidentialité · Xew', description: 'Ce que Xew garde, pourquoi, combien de temps, et comment l’effacer.' };

export default function PrivacyPage() {
  return (
    <>
      <h1>Ce que Xew garde, et comment l’effacer</h1>
      <p>Xew est édité par Milk4Code, à Dakar. Nous gardons seulement ce qu’il faut pour fabriquer et montrer ton invitation. Nous ne vendons rien, et nous n’affichons pas de publicité.</p>

      <h2>Si tu crées une fête</h2>
      <ul>
        <li>Ton numéro WhatsApp, pour te connecter et te prévenir.</li>
        <li>Ta fiche : prénoms, dates, heures, lieux, position, âge si tu le donnes, et modèle choisi.</li>
        <li>La cérémonie musulmane ou chrétienne, seulement si tu coches la case. Elle peut dire ta religion : tu peux choisir « Civile ou autre » à la place.</li>
        <li>Tes photos. Nous enlevons ce qui est caché dedans, comme l’endroit où elles ont été prises.</li>
        <li>Ton message vocal, si tu en laisses un. Une personne de Xew l’écoute, jamais une IA. Il est effacé 30 jours après que ta fiche est remplie.</li>
        <li>Le montant, la date et la référence de ton paiement. Nous ne voyons jamais ton code Wave.</li>
      </ul>

      <h2>Si tu réponds à une invitation</h2>
      <p>Nous gardons ton nom, ta réponse, le nombre de personnes et, si tu les donnes, ton allergie, ton mot, ta voix et tes photos. La famille qui t’invite les voit. Tes photos et tes mots paraissent sur le site seulement quand elle les accepte.</p>

      <h2>Qui peut voir une invitation</h2>
      <p>Toute personne qui a le lien. Il est impossible à deviner, mais un invité peut le partager.</p>

      <h2>Qui nous aide</h2>
      <ul>
        <li>Contabo, une entreprise allemande, loue le serveur où tout est rangé. Tes informations sont donc gardées hors du Sénégal.</li>
        <li>WhatsApp transporte nos messages, et Wave ton paiement.</li>
        <li>Google Maps ou Yango s’ouvre seulement si un invité demande l’itinéraire.</li>
      </ul>

      <h2>Combien de temps</h2>
      <p>Une fête reste en ligne tant que tu ne l’effaces pas : l’album est fait pour durer. Quand tu l’effaces, elle disparaît tout de suite du site, et de nos copies de secours au plus tard 35 jours après. Le paiement reste dans nos comptes, sans ton nom ni ton numéro.</p>

      <h2>Tes droits</h2>
      <p>Pour effacer ta fête, ouvre-la depuis <a href="/creer">Créer mon invitation</a>, « J’ai déjà une fête », puis touche « Effacer cette fête ».</p>
      <p>Pour voir ce que nous gardons sur toi, le corriger ou effacer ton numéro, écris-nous : <Reach />. Un invité peut aussi demander que sa réponse ou sa photo soit enlevée. Si notre réponse ne te convient pas, tu peux saisir la Commission de protection des données personnelles du Sénégal (CDP).</p>

      <h2>Cookies</h2>
      <p>Un seul cookie, pour rester connecté à ta fête. Tes réponses en cours restent aussi dans ton navigateur. Aucun outil ne te suit.</p>
      <p className="fine">Mis à jour le 31 décembre 2026.</p>
    </>
  );
}
