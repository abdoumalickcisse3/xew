import 'server-only';

/** Comment joindre Xew. Ces informations viennent du serveur : le dépôt est public. Une case vide ne s'affiche pas. */
export const contact = () => ({
  phone: process.env.XEW_CONTACT_PHONE ?? '',
  whatsApp: `https://wa.me/${(process.env.XEW_CONTACT_PHONE ?? '').replace(/\D/g, '')}?text=${encodeURIComponent('Salam Xew,')}`,
  email: process.env.XEW_CONTACT_EMAIL ?? '',
  /** Le nom de l'entreprise, son adresse, son RCCM et son NINEA. */
  company: process.env.XEW_COMPANY ?? '',
});
