import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Loader2, MessageCircle } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { submitLead } from '../services/leads';
import { buildWhatsAppHref, trackEvent } from '../services/tracking';

interface LeadCaptureFormProps {
  funnel: 'real_estate' | 'recruitment' | 'contact';
  conversionIdentifier?: string;
  developmentName?: string;
  campaignTag?: string;
  initialMessage?: string;
  title?: string;
  subtitle?: string;
  submitLabel?: string;
  darkSurface?: boolean;
}

export function LeadCaptureForm({
  funnel,
  conversionIdentifier,
  developmentName,
  campaignTag,
  initialMessage,
  title,
  subtitle,
  submitLabel,
  darkSurface = false,
}: LeadCaptureFormProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { siteSettings, integrationSettings, cookieConsent } = usePortal();

  const [name, setName] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('');
  const [interestType, setInterestType] = useState(
    developmentName ? `Informações sobre ${developmentName}` : 'Quero comprar meu imóvel'
  );
  const [message, setMessage] = useState(initialMessage || '');

  useEffect(() => {
    if (initialMessage) {
      setMessage(initialMessage);
    }
  }, [initialMessage]);

  // Recruitment fields
  const [experience, setExperience] = useState('');
  const [availability, setAvailability] = useState('');
  const [presentation, setPresentation] = useState('');

  // LGPD consent — NEVER pre-checked
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  // Anti-spam honeypot
  const [websiteHp, setWebsiteHp] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [notConfiguredNotice, setNotConfiguredNotice] = useState('');

  const resolvedConversionId =
    conversionIdentifier ||
    (funnel === 'recruitment'
      ? integrationSettings.rdEventRecruitment
      : funnel === 'contact'
      ? integrationSettings.rdEventContact
      : developmentName
      ? integrationSettings.rdEventDevelopment
      : integrationSettings.rdEventRealEstate);

  const whatsappFallbackHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    developmentName
      ? `Olá! Encontrei o empreendimento ${developmentName} pelo portal BARUK TIGERS e gostaria de mais informações.`
      : funnel === 'recruitment'
      ? 'Olá! Tenho interesse em fazer parte da equipe comercial BARUK TIGERS.'
      : siteSettings.whatsappDefaultMessage
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setNotConfiguredNotice('');

    if (name.trim().length < 2) {
      setErrorMsg('Informe seu nome completo.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Informe um e-mail válido.');
      return;
    }
    const phoneDigits = whatsapp.replace(/\D/g, '');
    if (phoneDigits.length < 10 || phoneDigits.length > 15) {
      setErrorMsg('Informe um número de WhatsApp válido com DDD.');
      return;
    }
    if (funnel === 'recruitment' && (!experience || !availability)) {
      setErrorMsg('Preencha sua experiência e disponibilidade profissional.');
      return;
    }
    if (!privacyAccepted) {
      setErrorMsg('Confirme a ciência da Política de Privacidade para enviar.');
      return;
    }

    setSubmitting(true);
    try {
      const result = await submitLead({
        funnel,
        conversionIdentifier: resolvedConversionId,
        name: name.trim(),
        email: email.trim(),
        whatsapp: whatsapp.trim(),
        city: city.trim(),
        interestType: funnel === 'real_estate' ? interestType : undefined,
        message: funnel !== 'recruitment' ? message.trim() : undefined,
        developmentName,
        campaignTag,
        pagePath: location.pathname,
        privacyAccepted,
        experience: funnel === 'recruitment' ? experience : undefined,
        availability: funnel === 'recruitment' ? availability : undefined,
        presentation: funnel === 'recruitment' ? presentation.trim() : undefined,
        website_hp: websiteHp,
      });

      if (result.ok) {
        const dedupeKey = `${funnel}_${resolvedConversionId}_${Date.now()}`;
        if (funnel === 'recruitment') {
          trackEvent('SubmitApplication', cookieConsent, {
            contentName: campaignTag || 'seja_um_tiger',
            contentCategory: 'recrutamento',
            dedupeKey,
          });
          navigate('/obrigado-candidato', {
            state: { funnel, rdStatus: result.rdStatus },
          });
        } else {
          trackEvent(funnel === 'contact' ? 'Contact' : 'Lead', cookieConsent, {
            contentName: developmentName || campaignTag || 'interesse_imobiliario',
            contentCategory: funnel,
            dedupeKey,
          });
          navigate('/obrigado', {
            state: { developmentName, funnel, rdStatus: result.rdStatus },
          });
        }
        return;
      }

      if (result.rdStatus === 'not_configured') {
        setNotConfiguredNotice(
          result.error ||
            'A integração com o RD Station Marketing ainda aguarda configuração de credenciais no servidor.'
        );
      } else {
        setErrorMsg(result.error || 'Não foi possível enviar sua solicitação.');
      }
    } catch {
      setErrorMsg('Falha de comunicação com o servidor. Tente novamente em instantes.');
    } finally {
      setSubmitting(false);
    }
  };

  const inputBase = darkSurface
    ? 'w-full px-3.5 py-2.5 text-sm bg-[#101010] border border-white/15 text-white placeholder:text-white/40 rounded-md focus:border-[#FF7900] focus:outline-none'
    : 'w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 text-[#101010] placeholder:text-neutral-400 rounded-md focus:border-[#FF7900] focus:outline-none';

  const labelBase = darkSurface
    ? 'block text-xs font-semibold text-white/85 mb-1.5'
    : 'block text-xs font-semibold text-[#1C1C1E] mb-1.5';

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {(title || subtitle) && (
        <div className="mb-5">
          {title && (
            <h3
              className={`font-display text-xl font-bold ${
                darkSurface ? 'text-white' : 'text-[#101010]'
              }`}
            >
              {title}
            </h3>
          )}
          {subtitle && (
            <p className={`text-sm mt-1 ${darkSurface ? 'text-white/70' : 'text-neutral-600'}`}>
              {subtitle}
            </p>
          )}
        </div>
      )}

      {/* Hidden anti-spam honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="website_hp">Website</label>
        <input
          id="website_hp"
          name="website_hp"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={websiteHp}
          onChange={(e) => setWebsiteHp(e.target.value)}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className={labelBase}>Nome completo *</label>
          <input
            type="text"
            required
            maxLength={120}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Seu nome completo"
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase}>WhatsApp (com DDD) *</label>
          <input
            type="tel"
            required
            maxLength={30}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            placeholder="(00) 00000-0000"
            className={inputBase}
          />
        </div>

        <div>
          <label className={labelBase}>E-mail *</label>
          <input
            type="email"
            required
            maxLength={180}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="voce@exemplo.com"
            className={inputBase}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelBase}>Cidade {funnel === 'recruitment' ? '*' : ''}</label>
          <input
            type="text"
            required={funnel === 'recruitment'}
            maxLength={100}
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Sua cidade"
            className={inputBase}
          />
        </div>

        {funnel === 'recruitment' && (
          <>
            <div>
              <label className={labelBase}>Experiência no mercado imobiliário *</label>
              <select
                required
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className={inputBase}
              >
                <option value="">Selecione</option>
                <option value="Sem experiência prévia no setor">
                  Sem experiência prévia no setor
                </option>
                <option value="Menos de 1 ano">Menos de 1 ano</option>
                <option value="1 a 3 anos">1 a 3 anos</option>
                <option value="Mais de 3 anos">Mais de 3 anos</option>
              </select>
            </div>

            <div>
              <label className={labelBase}>Disponibilidade profissional *</label>
              <select
                required
                value={availability}
                onChange={(e) => setAvailability(e.target.value)}
                className={inputBase}
              >
                <option value="">Selecione</option>
                <option value="Dedicação integral">Dedicação integral</option>
                <option value="Dedicação parcial / Transição">
                  Dedicação parcial / Transição de carreira
                </option>
                <option value="Início imediato">Início imediato</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className={labelBase}>Breve apresentação (opcional)</label>
              <textarea
                rows={3}
                maxLength={1000}
                value={presentation}
                onChange={(e) => setPresentation(e.target.value)}
                placeholder="Conte brevemente sobre sua trajetória ou objetivo profissional."
                className={inputBase}
              />
              <p
                className={`text-[11px] mt-1.5 ${
                  darkSurface ? 'text-white/55' : 'text-neutral-500'
                }`}
              >
                Nesta primeira etapa não solicitamos CPF, RG, dados bancários ou informações
                pessoais sensíveis.
              </p>
            </div>
          </>
        )}

        {funnel === 'real_estate' && !developmentName && (
          <div className="sm:col-span-2">
            <label className={labelBase}>Como podemos ajudar?</label>
            <select
              value={interestType}
              onChange={(e) => setInterestType(e.target.value)}
              className={inputBase}
            >
              <option value="Quero comprar meu imóvel">Quero comprar meu imóvel</option>
              <option value="Quero conhecer os empreendimentos">
                Quero conhecer os empreendimentos
              </option>
              <option value="Quero agendar uma visita">Quero agendar uma visita</option>
              <option value="Quero tirar dúvidas sobre financiamento e FGTS">
                Quero tirar dúvidas sobre financiamento e FGTS
              </option>
            </select>
          </div>
        )}

        {funnel !== 'recruitment' && (
          <div className="sm:col-span-2">
            <label className={labelBase}>Mensagem (opcional)</label>
            <textarea
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={
                developmentName
                  ? `Gostaria de receber condições comerciais e informações sobre ${developmentName}.`
                  : 'Conte um pouco sobre o imóvel ou atendimento que você procura.'
              }
              className={inputBase}
            />
          </div>
        )}
      </div>

      {/* LGPD Explicit Opt-in Checkbox (never pre-selected) */}
      <label className="flex items-start gap-2.5 cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={privacyAccepted}
          onChange={(e) => setPrivacyAccepted(e.target.checked)}
          className="mt-1 h-4 w-4 accent-[#FF7900] shrink-0"
        />
        <span
          className={`text-xs leading-relaxed ${
            darkSurface ? 'text-white/75' : 'text-neutral-600'
          }`}
        >
          Declaro ciência da{' '}
          <Link to="/privacidade" className="underline hover:text-[#FF7900]">
            Política de Privacidade (LGPD)
          </Link>{' '}
          e autorizo o contato da equipe comercial de corretores BARUK TIGERS (vinculada à VIC
          Engenharia, sem vínculo de imobiliária) via RD Station para atendimento desta solicitação.
        </span>
      </label>

      {errorMsg && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-md bg-red-500/10 border border-red-500/30 text-red-600 dark:text-red-400 text-xs"
        >
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {notConfiguredNotice && (
        <div
          role="status"
          className={`p-4 rounded-md border text-xs space-y-2.5 ${
            darkSurface
              ? 'bg-amber-500/10 border-amber-400/30 text-amber-200'
              : 'bg-amber-50 border-amber-300 text-amber-900'
          }`}
        >
          <div className="flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#FF7900]" />
            <div>
              <p className="font-semibold">Formulário validado — Integração RD Station pendente</p>
              <p className="mt-1 opacity-90">{notConfiguredNotice}</p>
            </div>
          </div>
          {whatsappFallbackHref && (
            <a
              href={whatsappFallbackHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 font-semibold underline hover:text-[#FF7900]"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              Continuar atendimento pelo WhatsApp
            </a>
          )}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="w-full inline-flex items-center justify-center gap-2 py-3 px-6 text-sm font-bold text-white bg-[#FF7900] hover:bg-[#FF5100] disabled:opacity-60 rounded-md transition-colors cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" />
            Enviando...
          </>
        ) : (
          <>
            {submitLabel ||
              (funnel === 'recruitment' ? 'Enviar manifestação de interesse' : 'Solicitar atendimento')}
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </form>
  );
}
