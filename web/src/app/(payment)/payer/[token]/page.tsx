import { notFound } from 'next/navigation';
import { getPayment } from '@/lib/api';
import { Checkout } from './Checkout';
import { Relative } from './Relative';

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const page = await getPayment(token);
  if (!page) notFound();
  // Sans opérateur branché, l'argent passe de téléphone à téléphone.
  if (page.transfer && !page.methods.length && page.amountXof != null && page.status !== 'NOT_AGREED') return <Relative token={token} initial={page} />;
  return <Checkout token={token} initial={page} />;
}
