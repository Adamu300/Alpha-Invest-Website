import { auth } from '@/lib/firebase';

/**
 * The api-server artifact is mounted at the fixed path /api regardless of
 * where this frontend is served from — it's a separate artifact, not a
 * route under this app's own BASE_URL.
 */
const API_BASE = '/api';

async function authHeaders(): Promise<Record<string, string>> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in.');
  const token = await user.getIdToken();
  return { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' };
}

async function parseResponse(res: Response) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(body.error || `Request failed with status ${res.status}`);
  }
  return body;
}

export async function initializeDeposit(params: {
  uid: string;
  email: string;
  amount: number;
  callbackUrl: string;
}): Promise<{ authorizationUrl: string; reference: string }> {
  const res = await fetch(`${API_BASE}/paystack/initialize`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify(params),
  });
  return parseResponse(res);
}

export async function verifyDeposit(reference: string): Promise<{ status: string; amount?: number }> {
  const res = await fetch(`${API_BASE}/paystack/verify`, {
    method: 'POST',
    headers: await authHeaders(),
    body: JSON.stringify({ reference }),
  });
  return parseResponse(res);
}

export async function runAccrualNow(): Promise<{ investmentsAccrued: number }> {
  const res = await fetch(`${API_BASE}/investments/run-accrual`, {
    method: 'POST',
    headers: await authHeaders(),
  });
  return parseResponse(res);
}
