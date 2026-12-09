import type { SolInboxArticle } from '../types/baruk';
import { auth } from './firebase';

async function getAdminAuthHeaders(): Promise<Record<string, string> | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const token = await user.getIdToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
}

export async function fetchSolInbox(): Promise<SolInboxArticle[]> {
  const headers = await getAdminAuthHeaders();
  if (!headers) return [];
  const res = await fetch('/api/sol/inbox', { headers });
  if (!res.ok) return [];
  const data = (await res.json()) as { items?: SolInboxArticle[] };
  return Array.isArray(data.items) ? data.items : [];
}

export async function dismissSolInboxItem(id: string): Promise<boolean> {
  const headers = await getAdminAuthHeaders();
  if (!headers) return false;
  const res = await fetch(`/api/sol/inbox/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers,
  });
  return res.ok;
}

export async function sendSolTestSubmission(scheduledDate?: string): Promise<SolInboxArticle> {
  const headers = await getAdminAuthHeaders();
  if (!headers) {
    throw new Error('Autenticação administrativa necessária.');
  }
  const res = await fetch('/api/sol/test-submission', {
    method: 'POST',
    headers,
    body: JSON.stringify({ scheduledDate }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    item?: SolInboxArticle;
    error?: string;
  };
  if (!res.ok || !data.item) {
    throw new Error(data.error || 'Não foi possível criar pauta de teste da Sol.');
  }
  return data.item;
}
