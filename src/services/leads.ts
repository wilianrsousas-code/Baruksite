import type { ServerIntegrationStatus } from '../types/baruk';
import { auth } from './firebase';
import { getStoredUtmParams } from './tracking';

export interface LeadSubmissionPayload {
  funnel: 'real_estate' | 'recruitment' | 'contact';
  conversionIdentifier?: string;
  name: string;
  email: string;
  whatsapp: string;
  city?: string;
  message?: string;
  developmentName?: string;
  interestType?: string;
  campaignTag?: string;
  pagePath: string;
  privacyAccepted: boolean;
  // Recruitment-only fields
  experience?: string;
  availability?: string;
  presentation?: string;
  // Honeypot anti-spam
  website_hp?: string;
}

export interface LeadSubmissionResult {
  ok: boolean;
  rdStatus?: 'sent' | 'not_configured' | 'error' | 'saved_pending';
  message?: string;
  error?: string;
}

export async function submitLead(payload: LeadSubmissionPayload): Promise<LeadSubmissionResult> {
  const utms = getStoredUtmParams();
  const response = await fetch('/api/leads/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      ...utms,
    }),
  });

  const data = (await response.json().catch(() => ({}))) as LeadSubmissionResult;
  if (!response.ok) {
    return {
      ok: false,
      rdStatus: data.rdStatus,
      error: data.error || 'Não foi possível enviar o formulário. Tente novamente.',
    };
  }
  return data;
}

export async function fetchServerIntegrationStatus(): Promise<ServerIntegrationStatus> {
  try {
    const res = await fetch('/api/integrations/status');
    if (!res.ok) throw new Error('status_error');
    return (await res.json()) as ServerIntegrationStatus;
  } catch {
    return {
      rdStationConfigured: false,
      rdStationMode: 'not_configured',
      metaCapiConfigured: false,
      appUrlConfigured: false,
      solWebhookConfigured: false,
    };
  }
}

export interface ServerDispatchLog {
  id: string;
  timestamp: string;
  funnel: string;
  conversionIdentifier: string;
  destination: string;
  status: 'sent' | 'not_configured' | 'error' | 'saved_pending';
  httpStatus?: number;
  message: string;
  pagePath: string;
  utmSource: string;
  utmCampaign: string;
}

export interface PendingLead {
  id: string;
  timestamp: string;
  reason: 'not_configured' | 'rd_error' | 'webhook_error';
  destination: string;
  funnel: string;
  conversionIdentifier: string;
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  pagePath: string;
  developmentName: string;
  campaignTag: string;
  message: string;
  interestType: string;
  experience: string;
  availability: string;
  presentation: string;
}

export async function fetchPendingLeads(): Promise<PendingLead[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const token = await user.getIdToken();
    const res = await fetch('/api/leads/pending', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { leads?: PendingLead[] };
    return data.leads || [];
  } catch {
    return [];
  }
}

export async function deletePendingLead(id: string): Promise<boolean> {
  const user = auth.currentUser;
  if (!user) return false;
  try {
    const token = await user.getIdToken();
    const res = await fetch(`/api/leads/pending/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchServerDispatchLogs(): Promise<ServerDispatchLog[]> {
  const user = auth.currentUser;
  if (!user) return [];
  try {
    const token = await user.getIdToken();
    const res = await fetch('/api/integrations/dispatch-logs', {
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) return [];
    const data = (await res.json()) as { logs?: ServerDispatchLog[] };
    return data.logs || [];
  } catch {
    return [];
  }
}
