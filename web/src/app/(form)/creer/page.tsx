import { Form } from '@/components/form/Form';
import { customerToken } from '@/lib/session';
import { open } from './actions';

/** Le formulaire du client. `?fete=` vient des messages WhatsApp : la fête s'ouvre là où elle en est. */
export default async function CreatePage({ searchParams }: { searchParams: Promise<{ fete?: string }> }) {
  const { fete } = await searchParams;
  const connected = Boolean(await customerToken());
  const found = fete && connected ? await open(fete) : undefined;
  return <Form connected={connected && !found?.expired} wanted={fete} opened={found?.opened} />;
}
