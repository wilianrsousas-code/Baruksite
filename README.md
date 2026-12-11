# BARUK TIGERS — Portal da Equipe Comercial de Corretores (VIC Engenharia)

**Foco no propósito. Estratégia na conquista.**  
**Seja um Tiger você também!**

Portal web exclusivo da equipe comercial de corretores **BARUK TIGERS** vinculada à atuação com empreendimentos da **VIC Engenharia** (não é imobiliária, construtora nem incorporadora), com catálogo de empreendimentos (**BARUK IMÓVEIS**), central editorial (**BARUK NEWS**), área educativa (**Guia do Comprador**), motor de landing pages de campanhas (`/campanhas/:slug`), funil dedicado de recrutamento (`/seja-um-tiger`), captação integrada ao **RD Station Marketing** e painel administrativo protegido por papéis (**BARUK ADMIN**). Por diretriz de LGPD, o portal não publica nomes individuais ou registros profissionais de corretores.

---

## 1. Arquitetura Tecnológica

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, React Router, Lucide Icons.
- **Backend & Proxy Seguro:** Express (`server.ts`) com validação de formulários, proteção anti-spam (honeypot + rate limiting), encaminhamento server-side ao RD Station Marketing, `/robots.txt` e `/sitemap.xml`.
- **Banco de Dados & Autenticação:** Cloud Firestore (14 coleções com regras de segurança endurecidas em `firestore.rules` e blueprint em `firebase-blueprint.json`) + Firebase Authentication (Login Google exclusivo para equipe administrativa).
- **SEO & LGPD:** Metatags dinâmicas por página, Open Graph, JSON-LD, URLs canônicas, política de privacidade e cookies administráveis e banner de consentimento LGPD que bloqueia scripts de rastreamento até consentimento explícito.

---

## 2. Instalação e Execução Local

```bash
npm install
npm run dev
```

O servidor inicia na porta `3000` (`http://localhost:3000`).

Para build de produção:

```bash
npm run build
NODE_ENV=production npm start
```

---

## 3. Variáveis de Ambiente (Servidor)

Consulte `.env.example`. Configure nos **Secrets / Variáveis de Ambiente** da hospedagem (nunca exponha chaves privadas no frontend):

| Variável | Finalidade |
|---|---|
| `APP_URL` | URL pública oficial do domínio (ex.: `https://baruktigers.com.br`) usada em `sitemap.xml` e `robots.txt`. |
| `RD_STATION_API_KEY` | Chave da API de Conversões do RD Station Marketing para envio real dos funis imobiliário e recrutamento. |
| `RD_STATION_WEBHOOK_URL` | Alternativa HTTPS de webhook autorizado caso utilize automação complementar. |
| `META_CONVERSIONS_API_TOKEN` | Opcional futuro para Meta Conversions API server-side. |
| `META_PIXEL_ID_SERVER` | Opcional futuro para Meta Conversions API server-side. |

---

## 4. Acesso e Perfis do BARUK ADMIN (`/admin`)

O cadastro público de administradores é bloqueado. O login é feito via Conta Google autorizada:

- **Administrador (`admin`):** acesso completo (configurações institucionais, integrações, permissões RBAC, exclusões, importação/remoção de modelos demonstrativos).
- **Gestor (`gestor`):** gerenciamento de empreendimentos, banners, campanhas, guia do comprador e aprovação/publicação de matérias do BARUK NEWS.
- **Editor (`editor`):** criação e edição de rascunhos e envio para revisão (`draft` / `in_review`), sem permissão para publicar diretamente nem alterar credenciais ou configurações críticas.

### Substituição de Modelos Demonstrativos Antes da Publicação

Ao acessar **BARUK ADMIN → Dashboard**, o administrador pode:
1. Clicar em **Importar modelos editáveis** para popular a base inicial e substituir cada item pelos dados reais; ou
2. Cadastrar diretamente os empreendimentos, notícias, campanhas e banners reais; e
3. Clicar em **Remover todos os demonstrativos** antes de apontar o domínio oficial.

---

## 5. Integrações de Marketing e Atendimento

1. **RD Station Marketing:** configure `RD_STATION_API_KEY` no servidor e ajuste os identificadores de conversão separados por funil em **BARUK ADMIN → Integrações** (`baruk_interesse_imobiliario`, `baruk_interesse_empreendimento`, `baruk_agendamento_visita`, `baruk_recrutamento`, `baruk_contato_comercial`).
2. **Meta Pixel, GA4 e GTM:** informe os IDs públicos em **BARUK ADMIN → Integrações**. Os scripts só são carregados após consentimento explícito do visitante no banner de cookies.
3. **WhatsApp:** informe o número oficial da equipe (com DDI/DDD) em **BARUK ADMIN → Configurações**. Nenhum telefone fictício é exibido por padrão.

---

## 6. Checklist Final de Aceitação

### Implementado e Verificado no Código
- Todas as 15 rotas públicas e administrativas (`/`, `/sobre`, `/empreendimentos`, `/empreendimentos/:slug`, `/mercado`, `/mercado/:slug`, `/guia-do-comprador`, `/seja-um-tiger`, `/contato`, `/campanhas/:slug`, `/obrigado`, `/obrigado-candidato`, `/privacidade`, `/cookies`, `/admin` e página 404 personalizada).
- Design system BARUK TIGERS (Laranja `#FF7900` / `#FF5100`, Preto `#101010`, Grafite `#1C1C1E`, Montserrat + Plus Jakarta Sans, responsividade mobile-first).
- Persistência em Cloud Firestore (14 coleções) e regras de segurança RBAC validadas com ESLint e publicadas.
- Painel BARUK ADMIN com Dashboard, Empreendimentos, BARUK NEWS (5 estados + suporte à revisão de pautas assistidas pela Sol), Guia do Comprador, Campanhas & LPs (7 modelos + links externos), Banners, Biblioteca de Mídia, Integrações, Configurações e Usuários/RBAC.
- Separação rígida entre Funil A (Imóveis) e Funil B (Recrutamento) com validação server-side, rate limiting, honeypot, captura de UTMs e retorno transparente quando o RD Station ainda não está configurado.
- Proteção LGPD reforçada: nenhum nome individual de corretor ou registro profissional é publicado nas páginas abertas do portal.
- SEO dinâmico por página, Open Graph, JSON-LD, `/robots.txt`, `/sitemap.xml` e gestão de consentimento LGPD.

### Dependente de Credenciais ou Aprovação Externa
- Inserção de `RD_STATION_API_KEY` (ou `RD_STATION_WEBHOOK_URL`) nas variáveis de ambiente do servidor para entrega ativa ao RD Station Marketing.
- Cadastro do número oficial de WhatsApp, e-mail institucional, redes sociais e logotipo oficial (opcional) em **BARUK ADMIN → Configurações**.
- Inserção dos IDs públicos de Meta Pixel, GA4 e GTM em **BARUK ADMIN → Integrações**.
- Aprovação jurídica final da minuta de Política de Privacidade/Cookies e validação institucional do uso da marca VIC Engenharia.
- Apontamento de domínio próprio (`APP_URL`) e revisão final das regras do Firestore antes do tráfego pago em escala.

## 7. Correções aplicadas pela Sol (08/12/2026)

Revisão independente do código, a pedido do gestor da equipe, antes da publicação:

1. **Backup local de leads (`server.ts`)** — todo lead validado agora é registrado em `.data/leads_backup.json` antes do envio ao RD Station, para que nenhum contato se perca enquanto a integração não estiver configurada. Consulta autenticada em `GET /api/leads/backup` (login Google de administrador/gestor). O arquivo é ignorado pelo git.
2. **Condições comerciais do Eco Vic Horizonte (`src/data/defaults.ts`)** — `priceDisplay` e `commercialConditions` agora exibem sinal a partir de R$ 199, entrada em até 60x, Minha Casa Minha Vida, FGTS, 2 min da estação CPTM e 5 min do Shopping Franco da Rocha, com ressalva de análise de crédito e tabela vigente.
3. **Imagens otimizadas** — as 3 imagens JPG usadas no código foram convertidas para WebP (~1,96 MB → ~224 KB) e 7 arquivos JPG sem nenhuma referência no código foram removidos. `src/assets/images` caiu de 8,8 MB para ~224 KB. O carregamento preguiçoso (`loading="lazy"`) já existia no `SafeImage`.
4. **`package.json`** — nome corrigido de `react-example` para `baruk-tigers`, versão `0.1.0`.
5. **Fila de leads pendentes (`server.ts`, `src/services/leads.ts`, `src/components/LeadCaptureForm.tsx`, `src/pages/admin/AdminSystemTab.tsx`)** — quando o RD Station não está configurado ou falha no envio, o lead validado é salvo na fila persistente `.data/pending_leads.json` (máx. 200 itens, mesmo padrão da Fila da Sol) com `reason` (`not_configured` | `rd_error` | `webhook_error`) e o visitante recebe confirmação de sucesso normal (`rdStatus: 'saved_pending'`) — o lead foi recebido pela equipe, mesmo sem ter ido ao RD. O admin vê a contagem em **BARUK ADMIN → Integrações → Fila de Leads Pendentes**; consulta autenticada em `GET /api/leads/pending` e remoção de lead já atendido/reencaminhado em `DELETE /api/leads/pending/:id` (login Google de administrador). Configurar `RD_STATION_API_KEY` continua sendo o caminho principal — a fila é rede de segurança, não substituto. (A fila complementa o backup local do item 1: o backup registra todos os leads recebidos; a fila lista só os que ainda aguardam encaminhamento ao RD.)

## 7b. Enxugamento de textos repetidos e remoção do kit UTM (09/12/2026)

A pedido do gestor, após revisão do site publicado:

1. **Kit de compartilhamento com UTM removido** — o componente `src/components/TeamShareKit.tsx` ("KIT DE COMPARTILHAMENTO COM UTM — Divulgue com rastreamento pronto para o RD Station") foi apagado e removido das páginas de matéria (`ArticleDetailPage.tsx`) e de empreendimento (`DevelopmentDetailPage.tsx`). Os botões simples "Compartilhar no WhatsApp" e "Copiar link" do cabeçalho da matéria foram mantidos — são links comuns, sem rastreamento. A captura invisível de UTM nos formulários (`src/services/tracking.ts`, usada para atribuir a origem do lead no RD Station) não foi mexida.
2. **Aviso institucional reduzido a 2 lugares** — o texto completo fica só na página de Política de Privacidade (`/privacidade`); no resto do site, só uma linha curta no rodapé ("© BARUK TIGERS — Equipe comercial de corretores vinculada à VIC Engenharia"). Removidos: a caixa "Aviso Institucional & Proteção de Dados (LGPD)" do rodapé (`Layout.tsx`), o parágrafo de afiliação do hero (`HomePage.tsx`), o cartão "Privacidade e Proteção (LGPD)" e a caixa "ESCLARECIMENTO INSTITUCIONAL" da página Sobre (`AboutPage.tsx`), e a caixa "Canal LGPD" da página Contato (virou uma linha curta com link para a Política de Privacidade, `ContactPage.tsx`).
3. **Textos encurtados** — banner de cookies (`Layout.tsx`) sem a repetição do "portal pertence exclusivamente..."; consentimento do formulário (`LeadCaptureForm.tsx`) reduzido a "Li a Política de Privacidade (LGPD) e autorizo o contato da equipe BARUK TIGERS" (o checkbox continua obrigatório e nunca pré-marcado); `vicDisclaimer` padrão em `src/data/defaults.ts` reduzido a uma linha.
4. Verificado com `tsc --noEmit` e `npm run build`, sem erros.

## 7c. Nova aba Minha Casa Minha Vida, Seja um Tiger com texto do gerente e link "Acompanhar a obra" (10/12/2026)

A pedido do gestor da equipe:

1. **Nova página Minha Casa Minha Vida (`src/pages/MinhaCasaMinhaVidaPage.tsx`, rota `/minha-casa-minha-vida`)** — faixas e tetos vigentes em dezembro de 2026 (Portaria MCID nº 333), juros por faixa (Faixa 4: 10% a.a. nominal, até 35 anos; Faixa 3: ~8,16% a.a.; subsidiadas a partir de 4% a.a.), FGTS, contexto da Selic em 13,75% a.a. (Copom 09/12/2026, unanimidade, segunda manutenção seguida), passo a passo em 5 passos, bloco Eco Vic Horizonte e CTA para o simulador (`/guia-do-comprador#simulador`) e para o contato. Avisos de "consulte as condições vigentes na Caixa" e de que nada garante aprovação de crédito. Link no menu principal e no rodapé (`Layout.tsx`).
2. **Seja um Tiger com o texto do gerente (`src/pages/RecruitmentPage.tsx`)** — hero "Comissão de até 3%. Seu CRECI com a gente.", blocos "Por que ser um Tiger", "Faça a conta" (exemplo de R$ 8.500 sobre venda de R$ 283 mil) e "Como entrar (3 passos)", chamada final e nota legal em fonte legível. O botão de WhatsApp da gestão saiu do hero (o WhatsApp flutuante do site continua). Formulário `#candidatura` e FAQ mantidos como estavam.
3. **Link "Acompanhar a obra" no Eco Vic Horizonte** — novo campo opcional `constructionProgressUrl` no tipo `Development` (`src/types/baruk.ts`) e preenchido só no Eco Vic Horizonte (`src/data/defaults.ts`) com a página oficial do empreendimento na VIC Engenharia. A página de detalhe (`DevelopmentDetailPage.tsx`) exibe o link, com o mesmo padrão de segurança do `videoUrl`, abrindo em nova aba. Não há URL pública específica de evolução de obra — o destino é a página oficial do empreendimento.
4. **Pendente:** a rota `/minha-casa-minha-vida` ainda não está no sitemap — adicionar à lista `staticRoutes` em `server.ts` (o arquivo não foi alterado nesta rodada). Se o gerente tiver um link específico do portal do cliente VIC para acompanhar a obra, trocar o valor de `constructionProgressUrl`.
5. Verificado com `tsc --noEmit` e `npm run build`, sem erros.

### Pendente antes do lançamento (não depende só de código)

- **Remover os demonstrativos:** importar o conteúdo real no BARUK ADMIN e clicar em "Remover todos os demonstrativos" — enquanto o banco estiver vazio, o site exibe os modelos marcados como "Modelo demonstrativo".
- **Configurar as integrações:** chave do RD Station, Meta Pixel, GA4/GTM, e-mail institucional e redes sociais da equipe BARUK TIGERS em **BARUK ADMIN → Configurações/Integrações**. Atenção: o Instagram da **LRG Vértice (@lrgvertice) NÃO pertence a este portal** — é uma imobiliária separada, com CNPJ e sócias próprios. Não vincular as redes da LRG aqui; usar apenas os canais oficiais da equipe BARUK TIGERS.
- **WhatsApp:** o número cadastrado (5511916765453) é o do gestor da equipe — confirmado pelo gestor.
- **Projeto Firebase próprio:** o `firebase-applet-config.json` atual aponta para o projeto genérico do AI Studio. Para produção, criar um projeto Firebase próprio da equipe e substituir a configuração.
- **Fila da Sol em arquivo local:** `.data/sol_inbox.json` (máx. 60 itens) pode se perder numa republicação. Migração futura para o Firestore.
- **Validação jurídica:** a Política de Privacidade/Cookies é uma minuta e o uso institucional da marca VIC ainda precisa de aprovação final antes de tráfego pago em escala.
- **SEO de SPA:** o portal é React de página única; o Google precisa executar o JavaScript para indexar as matérias. O sitemap, o robots e o JSON-LD já mitigam — acompanhar a indexação após o lançamento.
- **Bundle JavaScript:** o build de produção gera um único JS de ~1,17 MB (329 KB gzip) e o Vite avisa sobre o tamanho. Não impede o lançamento, mas vale dividir o código por rota (`import()` dinâmico) numa próxima rodada para o site abrir mais rápido no celular.

## 8. Publicação — Netlify (site) + Render (servidor/API)

O portal tem duas partes e cada uma mora num lugar:

- **Site (visual):** Netlify, a partir do GitHub. O `netlify.toml` define o build (`npm install --legacy-peer-deps && npm run build`, pasta `dist`) e o fallback de SPA, para que links diretos como `/mercado` funcionem. O `public/_redirects` faz o mesmo fallback.
- **Servidor (API):** o `server.ts` (leads, webhook da Sol, sitemap, robots) não roda em hospedagem estática. O `render.yaml` é o Blueprint do Render para subir o servidor como Web Service (`npx tsx server.ts`). No painel do Render, preencher as variáveis marcadas com `sync: false` — `SOL_WEBHOOK_SECRET` com o mesmo valor do AI Studio e do cofre da Sol, e as demais quando houver.

Depois que o servidor estiver no ar no Render, descomentar o bloco do proxy `/api/*` no `netlify.toml` (e movê-lo para ANTES do fallback de SPA), trocando a URL pelo endereço real do Render. A partir daí, o site em `equipebaruk.netlify.app/api/*` passa a responder pelo servidor, sem mudar nada no código do front-end.

Atenção: no plano gratuito do Render, os arquivos locais em `.data/` (backup de leads e Fila da Sol) se perdem a cada reinício ou republicação. É um paliativo — a migração definitiva para o Firestore continua pendente.
