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

### Pendente antes do lançamento (não depende só de código)

- **Remover os demonstrativos:** importar o conteúdo real no BARUK ADMIN e clicar em "Remover todos os demonstrativos" — enquanto o banco estiver vazio, o site exibe os modelos marcados como "Modelo demonstrativo".
- **Configurar as integrações:** chave do RD Station, Meta Pixel, GA4/GTM, e-mail institucional e redes sociais da equipe BARUK TIGERS em **BARUK ADMIN → Configurações/Integrações**. Atenção: o Instagram da **LRG Vértice (@lrgvertice) NÃO pertence a este portal** — é uma imobiliária separada, com CNPJ e sócias próprios. Não vincular as redes da LRG aqui; usar apenas os canais oficiais da equipe BARUK TIGERS.
- **WhatsApp:** o número cadastrado (5511916765453) é o do gestor da equipe — confirmado pelo gestor.
- **Projeto Firebase próprio:** o `firebase-applet-config.json` atual aponta para o projeto genérico do AI Studio. Para produção, criar um projeto Firebase próprio da equipe e substituir a configuração.
- **Fila da Sol em arquivo local:** `.data/sol_inbox.json` (máx. 60 itens) pode se perder numa republicação. Migração futura para o Firestore.
- **Validação jurídica:** a Política de Privacidade/Cookies é uma minuta e o uso institucional da marca VIC ainda precisa de aprovação final antes de tráfego pago em escala.
- **SEO de SPA:** o portal é React de página única; o Google precisa executar o JavaScript para indexar as matérias. O sitemap, o robots e o JSON-LD já mitigam — acompanhar a indexação após o lançamento.
- **Bundle JavaScript:** o build de produção gera um único JS de ~1,17 MB (329 KB gzip) e o Vite avisa sobre o tamanho. Não impede o lançamento, mas vale dividir o código por rota (`import()` dinâmico) numa próxima rodada para o site abrir mais rápido no celular.
