import { DEFAULT_CATEGORIES, EDITORIAL_CALENDAR } from '../data/defaults';
import { buildWhatsAppHref } from './tracking';
import type {
  Article,
  BuyerGuideItem,
  Development,
  SiteSettings,
} from '../types/baruk';

export interface SolExportBundleInput {
  siteSettings: SiteSettings;
  developments: Development[];
  articles: Article[];
  buyerGuides: BuyerGuideItem[];
  portalOrigin: string;
}

export function buildSolRevisionMarkdown({
  siteSettings,
  developments,
  articles,
  buyerGuides,
  portalOrigin,
}: SolExportBundleInput): string {
  const generatedAt = new Date().toISOString();
  const waHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    siteSettings.whatsappDefaultMessage
  );

  const calendarLines = EDITORIAL_CALENDAR.map(
    (item) => `- **${item.day}:** ${item.focus}`
  ).join('\n');

  const categoryLines = DEFAULT_CATEGORIES.map(
    (c) => `- \`${c.slug}\` — ${c.name}`
  ).join('\n');

  const devBlocks = developments
    .map((dev) => {
      const highlights = (dev.highlights || []).map((h) => `  - ${h}`).join('\n');
      const leisure = (dev.leisureAreas || []).map((l) => `  - ${l}`).join('\n');
      const infra = (dev.infrastructure || []).map((i) => `  - ${i}`).join('\n');
      const plans = (dev.floorPlans || []).map((p) => `  - ${p}`).join('\n');
      return `### ${dev.name} (${dev.commercialStatus})
- **Slug / URL:** \`${portalOrigin}/empreendimentos/${dev.slug}\`
- **Construtora:** ${dev.builder}
- **Localização:** ${dev.neighborhood}, ${dev.city}${dev.locationNotes ? ` — ${dev.locationNotes}` : ''}
- **Tipologia:** ${dev.typology}
- **Metragem:** ${dev.areaRange || 'Sob consulta'}
- **Condição comercial exibida:** ${dev.priceDisplay}
- **Resumo:** ${dev.summary}

**Descrição completa:**
${dev.description}

${highlights ? `**Diferenciais:**\n${highlights}\n` : ''}${leisure ? `**Áreas de Lazer:**\n${leisure}\n` : ''}${infra ? `**Infraestrutura:**\n${infra}\n` : ''}${plans ? `**Plantas:**\n${plans}\n` : ''}`;
    })
    .join('\n---\n\n');

  const articleBlocks = articles
    .map(
      (art) => `### ${art.title}
- **Slug:** \`${art.slug}\` | **Categoria:** ${art.categoryName} (\`${art.categorySlug}\`)
- **Status:** ${art.status} | **Data:** ${art.publishedAt || 'Sem data'} | **Origem:** ${
        art.editorialSource === 'ai_assisted_sol' ? 'Sol (IA assistida)' : 'Equipe humana'
      }
- **Subtítulo:** ${art.subtitle || '-'}
- **Resumo:** ${art.summary}
- **Tags:** ${(art.tags || []).join(', ') || '-'}
- **Fontes:** ${(art.sources || []).join(' | ') || '-'}

${art.content}`
    )
    .join('\n\n---\n\n');

  const guideBlocks = buyerGuides
    .map(
      (g) => `### ${g.order}. ${g.title} (${g.topic})
- **Resumo:** ${g.summary}

${g.content}`
    )
    .join('\n\n---\n\n');

  const webhookExample = JSON.stringify(
    {
      title: 'Título objetivo da notícia imobiliária',
      subtitle: 'Linha fina curta de apoio para o leitor',
      categorySlug: 'mercado-imobiliario',
      summary: 'Resumo de 2 linhas para o card do BARUK NEWS e SEO.',
      content:
        '## Primeiro subtítulo\n\nParágrafo informativo, sem promessas irreais de aprovação de crédito.\n\n## Como a equipe BARUK TIGERS pode ajudar\n\nConvide o leitor a conhecer o Eco Vic Horizonte ou falar com a gestão.',
      sources: ['Caixa Econômica Federal', 'Banco Central do Brasil'],
      tags: ['mercado imobiliário', 'primeiro imóvel', 'Franco da Rocha'],
      scheduledDate: new Date().toISOString().split('T')[0],
    },
    null,
    2
  );

  return `# PACOTE DE REVISÃO E CONTEXTO EDITORIAL — BARUK TIGERS (PARA A SOL)
Gerado em: ${generatedAt}
URL do portal: ${portalOrigin}

---

## 1. IDENTIDADE INSTITUCIONAL E REGRAS OBRIGATÓRIAS (LGPD & COMPLIANCE)

- **Marca:** ${siteSettings.brandName} (sempre com **K** em BARUK)
- **Slogan oficial:** ${siteSettings.slogan}
- **Slogan de recrutamento:** ${siteSettings.recruitmentSlogan}
- **WhatsApp oficial da gestão:** ${siteSettings.whatsappNumber || 'Não definido'} (${waHref || 'Configure no painel'})
- **Posicionamento obrigatório:** Site exclusivo da **equipe comercial de corretores comissionados BARUK TIGERS** vinculada à atuação com empreendimentos da **VIC Engenharia**, com captação integrada ao **RD Station Marketing**.
- **Público-alvo duplo ("Aeroporto de Leads"):**
  1. **Compradores de apartamento** (interessados nos empreendimentos da VIC Engenharia em Franco da Rocha, especialmente o **Eco Vic Horizonte**).
  2. **Candidatos a corretor** (profissionais experientes ou iniciantes interessados em integrar a equipe na página **Seja um Tiger**).

### O QUE É ESTRITAMENTE PROIBIDO NOS TEXTOS:
- **NUNCA** usar as palavras **"fé"**, **"positividade"**, **"abençoado(s)"** ou **"Tigres Abençoados"**. Usar **foco**, **propósito**, **estratégia**, **disciplina** e **resultado**.
- **NUNCA** afirmar que o site é uma **imobiliária**, **construtora**, **incorporadora**, **RH oficial da VIC** ou o **site corporativo oficial da VIC Engenharia**.
- **NUNCA** citar nomes individuais de corretores, telefones particulares ou números de CRECI nominais (diretriz de privacidade / LGPD).
- **NUNCA** prometer aprovação garantida de crédito, juros fixos não oficiais ou valores sem ressalva de análise bancária e tabela vigente.

**Aviso institucional padrão:**
> ${siteSettings.vicDisclaimer || ''}

---

## 2. AGENDA EDITORIAL SEMANAL (BARUK NEWS)

${calendarLines}

### Categorias válidas (\`categorySlug\`):
${categoryLines}

---

## 3. CATÁLOGO ATUAL DE EMPREENDIMENTOS (PRODUTOS OFICIAIS)

${devBlocks || '_Nenhum empreendimento cadastrado._'}

---

## 4. ARTIGOS ATUAIS NO BARUK NEWS (PARA REVISÃO E CONTROLE DE PAUTAS)

${articleBlocks || '_Nenhum artigo cadastrado ainda._'}

---

## 5. GUIA DO COMPRADOR ATUAL

${guideBlocks || '_Nenhum capítulo cadastrado ainda._'}

---

## 6. ENVIO AUTOMÁTICO DE PAUTAS PELA SOL (WEBHOOK)

- **Endpoint:** \`POST ${portalOrigin}/api/sol/articles\`
- **Cabeçalho obrigatório:** \`X-Sol-Api-Key: <valor de SOL_WEBHOOK_SECRET>\`
- **Content-Type:** \`application/json\`
- **Regra de segurança:** Todo artigo enviado cai primeiro na **Fila da Sol** dentro do **BARUK ADMIN** e só vai ao ar após revisão/aprovação humana.

\`\`\`json
${webhookExample}
\`\`\`
`;
}

export function buildSolRevisionJson({
  siteSettings,
  developments,
  articles,
  buyerGuides,
  portalOrigin,
}: SolExportBundleInput): string {
  const payload = {
    exportedAt: new Date().toISOString(),
    portalOrigin,
    brand: {
      brandName: siteSettings.brandName,
      slogan: siteSettings.slogan,
      recruitmentSlogan: siteSettings.recruitmentSlogan,
      whatsappNumber: siteSettings.whatsappNumber || '',
      whatsappUrl: buildWhatsAppHref(
        siteSettings.whatsappNumber,
        siteSettings.whatsappDefaultMessage
      ),
      vicDisclaimer: siteSettings.vicDisclaimer || '',
      footerText: siteSettings.footerText || '',
    },
    editorialGuidelines: {
      audiences: ['compradores_de_apartamento', 'candidatos_a_corretor'],
      forbiddenTerms: ['fé', 'positividade', 'tigres abençoados', 'abençoado'],
      preferredPillars: ['foco', 'propósito', 'estratégia', 'disciplina', 'resultado'],
      lgpdRules: [
        'Não publicar nomes individuais de corretores ou CRECI nominal',
        'Deixar claro que o site é de uma equipe de corretores vinculada à VIC Engenharia (não imobiliária, construtora, incorporadora ou RH corporativo da VIC)',
      ],
      weeklyCalendar: EDITORIAL_CALENDAR,
      validCategorySlugs: DEFAULT_CATEGORIES.map((c) => ({ slug: c.slug, name: c.name })),
    },
    webhook: {
      method: 'POST',
      url: `${portalOrigin}/api/sol/articles`,
      authHeader: 'X-Sol-Api-Key',
    },
    developments: developments.map((d) => ({
      id: d.id,
      name: d.name,
      slug: d.slug,
      builder: d.builder,
      city: d.city,
      neighborhood: d.neighborhood,
      typology: d.typology,
      areaRange: d.areaRange,
      commercialStatus: d.commercialStatus,
      priceDisplay: d.priceDisplay,
      summary: d.summary,
      description: d.description,
      locationNotes: d.locationNotes,
      highlights: d.highlights,
      infrastructure: d.infrastructure,
      leisureAreas: d.leisureAreas,
      floorPlans: d.floorPlans,
      commercialConditions: d.commercialConditions,
      coverImageUrl: d.coverImageUrl,
    })),
    articles: articles.map((a) => ({
      id: a.id,
      title: a.title,
      subtitle: a.subtitle,
      slug: a.slug,
      categorySlug: a.categorySlug,
      categoryName: a.categoryName,
      status: a.status,
      publishedAt: a.publishedAt,
      editorialSource: a.editorialSource,
      summary: a.summary,
      content: a.content,
      sources: a.sources,
      tags: a.tags,
    })),
    buyerGuides: buyerGuides.map((g) => ({
      id: g.id,
      order: g.order,
      topic: g.topic,
      title: g.title,
      slug: g.slug,
      summary: g.summary,
      content: g.content,
      published: g.published,
    })),
  };

  return JSON.stringify(payload, null, 2);
}

export function triggerTextDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
