import { notFound } from 'next/navigation';
import { getPayment } from '@/lib/api';
import { Checkout } from './Checkout';

export default async function PayPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const page = await getPayment(token);
  if (!page) notFound();
  return <Checkout token={token} initial={page} />;
}
