import { useMemo, useState } from 'react';
import { Check, Copy, Link2, MessageCircle, Share2 } from 'lucide-react';

interface TeamShareKitProps {
  title: string;
  summary: string;
  path: string;
  contentType: 'empreendimento' | 'noticia';
  defaultCampaign: string;
}

type ChannelId = 'whatsapp' | 'instagram' | 'facebook' | 'whatsapp_status';

const CHANNELS: Array<{ id: ChannelId; label: string }> = [
  { id: 'whatsapp', label: 'WhatsApp' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'facebook', label: 'Facebook' },
  { id: 'whatsapp_status', label: 'Status / Transmissão' },
];

function sanitizeUtmSlug(raw: string): string {
  return raw
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 60);
}

export function TeamShareKit({
  title,
  summary,
  path,
  contentType,
  defaultCampaign,
}: TeamShareKitProps) {
  const [channel, setChannel] = useState<ChannelId>('whatsapp');
  const [campaignTag, setCampaignTag] = useState('');
  const [copiedState, setCopiedState] = useState<'full' | 'link' | null>(null);

  const utmUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' && window.location.origin
        ? window.location.origin
        : 'https://baruktigers.com.br';
    const safePath = path.startsWith('/') ? path : `/${path}`;
    const url = new URL(safePath, origin);
    const resolvedCampaign =
      sanitizeUtmSlug(campaignTag) || sanitizeUtmSlug(defaultCampaign) || contentType;

    url.searchParams.set('utm_source', channel);
    url.searchParams.set('utm_medium', 'equipe_baruk');
    url.searchParams.set('utm_campaign', resolvedCampaign);
    url.searchParams.set('utm_content', contentType);
    return url.toString();
  }, [path, channel, campaignTag, defaultCampaign, contentType]);

  const shareText = useMemo(() => {
    if (contentType === 'empreendimento') {
      return `Confira este empreendimento com atendimento da equipe comercial BARUK TIGERS (VIC Engenharia): ${title}\n\n${summary}\n\nAcesse os detalhes e fale conosco:\n${utmUrl}`;
    }
    return `BARUK NEWS | ${title}\n\n${summary}\n\nLeia a matéria completa:\n${utmUrl}`;
  }, [contentType, title, summary, utmUrl]);

  const waHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const copyToClipboard = async (kind: 'full' | 'link', text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedState(kind);
      setTimeout(() => setCopiedState(null), 2400);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="bg-[#F5F5F5] border border-neutral-200 rounded-lg p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="inline-flex items-center gap-1.5 text-xs font-bold tracking-[0.12em] text-[#FF7900]">
            <Share2 className="w-3.5 h-3.5" />
            KIT DE COMPARTILHAMENTO COM UTM
          </p>
          <h3 className="font-display text-base font-extrabold text-[#101010] mt-0.5">
            Divulgue com rastreamento pronto para o RD Station
          </h3>
        </div>
        <span className="text-[11px] text-neutral-500">
          Canal rastreado · Sem dados pessoais na URL (LGPD)
        </span>
      </div>

      {/* Channel & Campaign Tag */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
        <div className="md:col-span-7">
          <p className="text-xs font-semibold text-[#1C1C1E] mb-1.5">Canal de divulgação</p>
          <div className="flex flex-wrap gap-1.5">
            {CHANNELS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => setChannel(ch.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                  channel === ch.id
                    ? 'bg-[#101010] text-white border-[#101010]'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#FF7900]'
                }`}
              >
                {ch.label}
              </button>
            ))}
          </div>
        </div>

        <div className="md:col-span-5">
          <label
            htmlFor={`utm-campaign-${contentType}`}
            className="block text-xs font-semibold text-[#1C1C1E] mb-1.5"
          >
            Tag da campanha (opcional · sem nomes pessoais)
          </label>
          <input
            id={`utm-campaign-${contentType}`}
            type="text"
            maxLength={50}
            value={campaignTag}
            onChange={(e) => setCampaignTag(e.target.value)}
            placeholder="Ex.: plantao_sabado"
            className="w-full px-3 py-1.5 text-xs bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
          />
        </div>
      </div>

      {/* Generated UTM Preview */}
      <div className="bg-white border border-neutral-200 rounded-md p-3 space-y-2">
        <p className="text-[11px] font-semibold text-neutral-500">Link rastreado gerado</p>
        <p className="text-xs font-mono text-[#101010] break-all">{utmUrl}</p>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => void copyToClipboard('full', shareText)}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors cursor-pointer"
        >
          {copiedState === 'full' ? (
            <>
              <Check className="w-3.5 h-3.5" />
              Texto + link copiados
            </>
          ) : (
            <>
              <Copy className="w-3.5 h-3.5" />
              Copiar texto + link
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => void copyToClipboard('link', utmUrl)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-white border border-neutral-300 hover:border-[#101010] text-[#101010] rounded-md transition-colors cursor-pointer"
        >
          {copiedState === 'link' ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#FF7900]" />
              Link UTM copiado
            </>
          ) : (
            <>
              <Link2 className="w-3.5 h-3.5" />
              Copiar apenas link UTM
            </>
          )}
        </button>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
        >
          <MessageCircle className="w-3.5 h-3.5" />
          Enviar no WhatsApp
        </a>
      </div>
    </div>
  );
}
