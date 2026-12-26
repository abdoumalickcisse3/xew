import { notFound, redirect } from 'next/navigation';
import { Form } from '@/components/form/Form';
import { ApiError } from '@/lib/api';
import { getVoiceNote } from '@/lib/customer';
import { teamToken } from '@/lib/session';

/** L'équipe écoute un message vocal et remplit le même formulaire à la place du client. */
export default async function FillPage({ params }: { params: Promise<{ id: string }> }) {
  const team = await teamToken();
  if (!team) redirect('/commandes');
  const note = await getVoiceNote(team, (await params).id).catch((e) => {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) notFound();
    throw e;
  });
  return <Form note={note} />;
}
