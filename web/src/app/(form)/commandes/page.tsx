import { Enter } from '@/components/form/Enter';
import { Orders } from '@/components/form/Orders';
import { ApiError } from '@/lib/api';
import { listOrders, listVoiceNotes } from '@/lib/customer';
import { teamToken } from '@/lib/session';

/** Les commandes, pour l'équipe Xew. La clé est celle de l'administration du serveur. */
export default async function OrdersPage() {
  const team = await teamToken();
  if (!team) return <Enter />;
  try {
    const [orders, notes] = await Promise.all([listOrders(team), listVoiceNotes(team)]);
    return <Orders orders={orders} notes={notes} />;
  } catch (e) {
    if (e instanceof ApiError && (e.status === 401 || e.status === 403)) return <Enter />;
    throw e;
  }
}
