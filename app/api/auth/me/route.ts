import { cookies } from 'next/headers';
import { SESSION_COOKIE, adminEmail, userForToken } from '@/lib/server-auth';

export async function GET() {
  const store = await cookies();
  const user = userForToken(store.get(SESSION_COOKIE)?.value);
  const admin = Boolean(user && adminEmail() && user.email === adminEmail());
  return Response.json({ user, admin });
}
