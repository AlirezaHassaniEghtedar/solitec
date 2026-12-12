import { cookies } from 'next/headers';
import { SESSION_COOKIE, endSession } from '@/lib/server-auth';

export async function POST() {
  const store = await cookies();
  endSession(store.get(SESSION_COOKIE)?.value);
  store.delete(SESSION_COOKIE);
  return Response.json({ ok: true });
}
