import { cookies } from 'next/headers';
import {
  accountEmailProblem,
  accountNameProblem,
  accountPasswordProblem,
} from '@/lib/account';
import {
  SESSION_COOKIE,
  adminEmail,
  allowAttempt,
  clientKey,
  createUser,
  startSession,
} from '@/lib/server-auth';

export async function POST(request: Request) {
  if (!allowAttempt(clientKey(request, 'register'))) {
    return Response.json({ error: 'درخواست‌های زیاد. چند دقیقه بعد تلاش کنید.' }, { status: 429 });
  }
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'دادهٔ درخواست خوانده نشد.' }, { status: 400 });
  }
  const data = (body ?? {}) as Record<string, unknown>;
  const name = typeof data.name === 'string' ? data.name.trim() : '';
  const email = typeof data.email === 'string' ? data.email.trim().toLowerCase() : '';
  const password = typeof data.password === 'string' ? data.password : '';
  const problem =
    accountNameProblem(name) || accountEmailProblem(email) || accountPasswordProblem(password);
  if (problem) return Response.json({ error: problem }, { status: 400 });

  const user = createUser(name, email, password);
  if (!user) {
    return Response.json({ error: 'این ایمیل قبلاً ثبت شده است. وارد شوید.' }, { status: 409 });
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
  return Response.json({ user, admin }, { status: 201 });
}
