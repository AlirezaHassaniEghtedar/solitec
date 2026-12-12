import { cookies } from 'next/headers';
import {
  SESSION_COOKIE,
  adminEmail,
  allowAttempt,
  checkPassword,
  clientKey,
  startSession,
} from '@/lib/server-auth';

export async function POST(request: Request) {
  if (!allowAttempt(clientKey(request, 'login'))) {
    return Response.json({ error: 'درخواست‌های زیاد. چند دقیقه بعد تلاش کنید.' }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'دادهٔ درخواست خوانده نشد.' }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  if (!email || !password) {
    return Response.json({ error: 'ایمیل و رمز عبور لازم است.' }, { status: 400 });
  }

  const user = checkPassword(email, password);
  if (!user) {
    return Response.json({ error: 'ایمیل یا رمز عبور درست نیست.' }, { status: 401 });
  }
  const { token, maxAge } = startSession(user.id);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    path: '/',
    maxAge,
    secure: process.env.SILOTEC_SECURE_COOKIE === '1',
  });
  const admin = Boolean(adminEmail() && user.email === adminEmail());
  return Response.json({ user, admin });
}
