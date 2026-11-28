import { NextRequest } from 'next/server';
import { config } from '@/lib/server/config';
import { sessionCookieName, touchSession } from '@/lib/server/auth';
import { gate, json } from '@/lib/server/gate';
import { ensureSubscriptionAutomation } from '@/lib/server/selector/automation';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  const blocked = gate(req, { public: true });
  if (blocked) return blocked;
  ensureSubscriptionAutomation();
  // 只根据会话 Cookie 判定：不接受 Authorization 头（与原版语义一致），
  // 也避免 health 成为不受登录限流约束的 Basic/Bearer 凭据校验入口
  let authenticated = true;
  if (config.authEnabled) {
    const token = req.cookies.get(sessionCookieName)?.value
      ?? req.cookies.get('animeko_session')?.value
      ?? req.cookies.get('__Host-animeko_session')?.value;
    authenticated = Boolean(token && touchSession(token));
  }
  return json({
    status: 'ok',
    version: config.version,
    authEnabled: config.authEnabled,
    authenticated,
  });
}
