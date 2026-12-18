import type {
  Article,
  Banner,
  BuyerGuideItem,
  Campaign,
  Development,
  DevelopmentImage,
  EditorialCategory,
  IntegrationSettings,
  SiteSettings,
  TeamMember,
} from '../types/baruk';

export const BRAND_IMAGES = {
  heroTigerSplit: '/src/assets/images/hero_tiger_split_obsidian_1796770531092.webp',
  heroArchitecture: '/src/assets/images/hero_tiger_split_obsidian_1796770531092.webp',
  recruitmentTiger: '/src/assets/images/recruitment_tiger_editorial_1796766157631.webp',
  ecoVicHorizonte: '/assets/eco-vic/horizonte/fachada-diurna.webp',
  granVicVereda: '/assets/gran-vic/vereda/fachada-diurna.webp',
  granVicNiagara: '/assets/gran-vic/niagara/fachada-diurna.webp',
  ecoVicPanorama: '/assets/eco-vic/panorama/lazer-geral.webp',
  ecoVicVista: '/assets/eco-vic/vista/foto-obra-1.jpg',
  devHorizonte: '/assets/eco-vic/horizonte/fachada-diurna.webp',
  devAurora: '/assets/eco-vic/panorama/lazer-geral.webp',
  newsBlueprint: '/src/assets/images/news_mercado_imobiliario_1796766159296.webp',
  teamOffice: '/src/assets/images/recruitment_tiger_editorial_1796766157631.webp',
} as const;

export const DEFAULT_PRICE_FALLBACK = 'Consulte as condições comerciais com nossa equipe.';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  brandName: 'BARUK TIGERS',
  slogan: 'Foco no propósito. Estratégia na conquista.',
  recruitmentSlogan: 'Seja um Tiger você também!',
  logoUrl: '',
  primaryColor: '#FF7900',
  accentColor: '#FF5100',
  showVicAffiliation: true,
  vicDisclaimer:
    'Site da equipe comercial de corretores BARUK TIGERS, vinculada à VIC Engenharia. Não somos imobiliária, construtora ou incorporadora.',
  whatsappNumber: '5511916765453',
  whatsappDefaultMessage:
    'Olá! Encontrei o portal da equipe BARUK TIGERS e gostaria de conversar com um corretor.',
  contactEmail: '',
  instagramUrl: 'https://www.instagram.com/eq.baruck?evlk=c3FsYTN4emdqeTll&utm_source=qr',
  facebookUrl:
    'https://www.facebook.com/profile.php?id=61597300953250&mibextid=wwXIfr&mibextid=wwXIfr',
  linkedinUrl: '',
  creciInfo: '',
  footerText:
    'Site exclusivo da equipe comercial de corretores BARUK TIGERS vinculada à VIC Engenharia — sem vínculo de imobiliária ou credenciamentos nominais.',
  seoDefaultTitle: 'BARUK TIGERS | Foco no propósito. Estratégia na conquista.',
  seoDefaultDescription:
    'Site da equipe comercial de corretores BARUK TIGERS vinculada à VIC Engenharia. Empreendimentos selecionados, Baruk News e atendimento consultivo.',
  privacyPolicyText: `POLÍTICA DE PRIVACIDADE E PROTEÇÃO DE DADOS (LGPD) — BARUK TIGERS
(Minuta institucional sujeita à validação jurídica final antes da publicação em domínio próprio)

1. Natureza Institucional e Titularidade deste Portal
Este site pertence exclusivamente à equipe comercial de corretores BARUK TIGERS, vinculada à atuação comercial com empreendimentos da VIC Engenharia. Declaramos de forma expressa que:
- Este portal NÃO pertence a uma imobiliária, construtora ou incorporadora;
- Este portal NÃO substitui nem representa o site corporativo oficial da VIC Engenharia;
- Toda captação de interessados e atendimentos realizados por meio dos formulários deste site é gerida pela equipe comercial de corretores BARUK TIGERS.

2. Proteção de Dados dos Profissionais e Ausência de Credenciamentos Nominais (LGPD)
Em estrita observância aos princípios da necessidade, minimização e segurança previstos na Lei Geral de Proteção de Dados Pessoais (Lei nº 13.709/2018 – LGPD), este portal NÃO publica nomes individuais de corretores, fotografias pessoais, contatos particulares ou credenciamentos nominais em suas páginas públicas. Todo atendimento é centralizado nos canais institucionais da equipe.

3. Quais dados pessoais coletamos dos visitantes
Coletamos exclusivamente os dados fornecidos de maneira voluntária por você nos formulários do portal:
- Funil de Atendimento e Empreendimentos: nome completo, e-mail, WhatsApp, cidade e mensagem ou empreendimento de interesse.
- Funil de Recrutamento (Seja um Tiger): nome completo, e-mail, WhatsApp, cidade, experiência prévia no setor, disponibilidade profissional e breve apresentação opcional.
Não coletamos CPF, RG, dados bancários, credenciais profissionais nominais ou dados pessoais sensíveis nesta etapa inicial.

4. Finalidade do Tratamento e Organização do Atendimento
Os dados informados são tratados exclusivamente para:
- Retornar solicitações de informações comerciais sobre empreendimentos da VIC Engenharia e agendar atendimentos ou visitas;
- Avaliar manifestações de interesse para integrar a equipe comercial de corretores BARUK TIGERS;
- Organizar o encaminhamento interno com separação rígida entre o atendimento a compradores e o recrutamento de candidatos.

5. Cookies e Tecnologias de Mensuração
Cookies estritamente necessários mantêm o funcionamento seguro do site e armazenam sua escolha de consentimento. Ferramentas opcionais de análise e campanhas somente são ativadas após o seu consentimento explícito no banner de cookies.

6. Compartilhamento, Retenção e Segurança
Não vendemos nem comercializamos dados pessoais. Os dados são mantidos apenas pelo prazo necessário ao atendimento solicitado ou cumprimento de obrigação legal, com controles técnicos de acesso e transmissão segura.

7. Direitos do Titular (Art. 18 da LGPD)
Você pode solicitar confirmação de tratamento, acesso, correção, anonimização, portabilidade, revogação de consentimento ou eliminação dos seus dados pessoais a qualquer momento pela página de Contato ou pelo e-mail institucional cadastrado pela gestão.`,
  cookiePolicyText: `POLÍTICA DE COOKIES — BARUK TIGERS (EQUIPE DE CORRETORES VIC ENGENHARIA)

1. Sobre este site e o uso de cookies
Este site pertence exclusivamente à equipe comercial de corretores BARUK TIGERS vinculada à VIC Engenharia (sem vínculo de imobiliária ou exposição de credenciamentos nominais). Cookies são pequenos arquivos armazenados no navegador que garantem a segurança básica do portal e, apenas mediante sua autorização prévia, auxiliam na mensuração de conteúdos e campanhas.

2. Categorias de cookies
- Cookies Essenciais (sempre ativos): indispensáveis para segurança, navegação e registro da sua escolha de consentimento LGPD.
- Cookies Analíticos (opcionais): ativados somente com consentimento para análise agregada de audiência.
- Cookies de Marketing e Campanhas (opcionais): ativados somente com consentimento para mensuração de campanhas e preservação de parâmetros de origem.

3. Controle e revogação do consentimento
Você pode aceitar todos, recusar os cookies não essenciais ou alterar suas preferências a qualquer momento pelo botão "Preferências de Cookies" disponível no rodapé deste portal.`,
};

export const DEFAULT_INTEGRATION_SETTINGS: IntegrationSettings = {
  rdTrackingScriptUrl: '',
  rdCampaignSubdomain: '',
  rdEmbedFormRealEstateId: '',
  rdEmbedFormRecruitmentId: '',
  rdEventRealEstate: 'baruk_interesse_imobiliario',
  rdEventDevelopment: 'baruk_interesse_empreendimento',
  rdEventVisit: 'baruk_agendamento_visita',
  rdEventRecruitment: 'baruk_recrutamento',
  rdEventContact: 'baruk_contato_comercial',
  metaPixelId: '',
  ga4MeasurementId: 'G-9S5EWRGBG9',
  gtmContainerId: 'GTM-N32LRMBM',
};

export const DEFAULT_CATEGORIES: EditorialCategory[] = [
  { id: 'cat-mercado', name: 'Mercado Imobiliário', slug: 'mercado-imobiliario', order: 1, active: true },
  { id: 'cat-mcmv', name: 'Minha Casa Minha Vida', slug: 'minha-casa-minha-vida', order: 2, active: true },
  { id: 'cat-financiamento', name: 'Financiamento Habitacional', slug: 'financiamento-habitacional', order: 3, active: true },
  { id: 'cat-fgts', name: 'FGTS', slug: 'fgts', order: 4, active: true },
  { id: 'cat-documentacao', name: 'Documentação Imobiliária', slug: 'documentacao-imobiliaria', order: 5, active: true },
  { id: 'cat-economia', name: 'Economia e Habitação', slug: 'economia-e-habitacao', order: 6, active: true },
  { id: 'cat-regiao', name: 'Desenvolvimento Regional', slug: 'desenvolvimento-regional', order: 7, active: true },
  { id: 'cat-arquitetura', name: 'Arquitetura e Construção', slug: 'arquitetura-e-construcao', order: 8, active: true },
  { id: 'cat-empreendimentos', name: 'Empreendimentos', slug: 'empreendimentos', order: 9, active: true },
  { id: 'cat-carreira', name: 'Carreira Imobiliária', slug: 'carreira-imobiliaria', order: 10, active: true },
  { id: 'cat-noticias', name: 'Notícias BARUK TIGERS', slug: 'noticias-baruk-tigers', order: 11, active: true },
];

export const DEFAULT_BANNERS: Banner[] = [
  {
    id: 'demo-banner-1',
    title: 'GRANDES CONQUISTAS COMEÇAM COM UMA DECISÃO.',
    subtitle:
      'Equipe comercial de corretores comissionados dedicada aos empreendimentos da VIC Engenharia — atendimento consultivo para compradores e oportunidade de carreira para quem quer ser Tiger.',
    imageUrl: BRAND_IMAGES.heroTigerSplit,
    primaryCtaLabel: 'QUERO COMPRAR MEU IMÓVEL',
    primaryCtaHref: '/empreendimentos',
    secondaryCtaLabel: 'QUERO SER CORRETOR',
    secondaryCtaHref: '/seja-um-tiger',
    order: 1,
    active: true,
    isDemo: false,
    authorId: 'system',
  },
];

// Por diretriz de LGPD, nenhum nome ou perfil individual de corretor é publicado no portal
export const DEMO_TEAM_MEMBERS: TeamMember[] = [];

export const DEMO_DEVELOPMENTS: Development[] = [
  {
    id: 'eco-vic-horizonte',
    name: 'Eco Vic Horizonte',
    slug: 'eco-vic-horizonte',
    builder: 'VIC Engenharia',
    city: 'Franco da Rocha',
    neighborhood: 'Vila Santista',
    typology: '2 dormitórios (opções com varanda, térreo garden ou PCD)',
    areaRange: 'A partir de 37 m² (consulte plantas disponíveis)',
    commercialStatus: 'Lançamento',
    priceDisplay: 'Sinal a partir de R$ 199 — entrada em até 60x. Consulte as condições vigentes.',
    summary:
      'Condomínio fechado da VIC Engenharia na Av. Prefeito Ângelo Celeguim (Vila Santista, Franco da Rocha – SP), próximo ao centro, estação CPTM e Shopping Franco da Rocha, com lazer completo entregue equipado e decorado. Sinal a partir de R$ 199, com entrada em até 60x.',
    description:
      'O Eco Vic Horizonte é o lançamento destaque da linha Eco Vic em Franco da Rocha (SP), localizado na Av. Prefeito Ângelo Celeguim, na Vila Santista — com acesso prático ao centro comercial, estação de trem da CPTM, Shopping Franco da Rocha e áreas verdes.\n\nProjetado como condomínio fechado de apartamentos de 2 dormitórios (a partir de 37 m²), com opções de varanda, unidades térreo/garden e plantas PCD conforme disponibilidade, o projeto combina acabamento funcional, preparação para minimarket, controle de acesso por biometria e lazer completo entregue equipado e decorado.\n\nSinal a partir de R$ 199 e entrada em até 60x, conforme condições vigentes. Converse com um corretor da equipe BARUK TIGERS para consultar plantas oficiais, disponibilidade atualizada de unidades, uso de FGTS e condições vigentes de financiamento.',
    coverImageUrl: BRAND_IMAGES.ecoVicHorizonte,
    videoUrl: '',
    constructionProgressUrl:
      'https://vicengenharia.com.br/empreendimentos/eco-vic-horizonte/',
    mapEmbedUrl: '',
    locationNotes:
      'Av. Prefeito Ângelo Celeguim, Vila Santista — Franco da Rocha (SP), próximo ao centro, estação CPTM e Shopping Franco da Rocha.',
    highlights: [
      'Localização estratégica na Av. Prefeito Ângelo Celeguim (Vila Santista, Franco da Rocha)',
      'Lazer completo entregue equipado e decorado com piscina, salão de jogos, redário e pet place',
      'Preparação para minimarket, biometria na portaria e vagas demarcadas',
      'Tomada USB na sala, venezianas nos quartos e previsão de ar-condicionado no quarto do casal',
    ],
    infrastructure: [
      'Condomínio fechado com portaria e controle de acesso por biometria',
      'Iluminação em LED nas áreas comuns e sensor de presença nos halls',
      'Preparação para minimarket no condomínio e bicicletário',
      'Bancada em granito com cuba inox, tanque inox e box revestido até o teto',
    ],
    leisureAreas: [
      'Piscina',
      'Espaço gourmet e salão de festas',
      'Espaço fitness e pista de caminhada',
      'Salão de jogos, playground e espaço piquenique',
      'Espaço zen / redário e pet place',
    ],
    floorPlans: [
      'Apartamento Tipo 2 dormitórios (Torres 1 a 4 — com varanda)',
      'Apartamento Térreo / Garden 2 dormitórios (Torres 1 a 4)',
      'Apartamento PCD 2 dormitórios (Torres 1 e 2)',
    ],
    commercialConditions:
      'Sinal a partir de R$ 199 e entrada em até 60x, pelo Minha Casa Minha Vida e Caixa Econômica Federal, com uso de FGTS conforme regras vigentes. Valores, tabela de vendas e condições comerciais estão sujeitos a alteração sem aviso prévio e à análise de crédito pela instituição financeira — a aprovação do financiamento não é garantida.',
    featured: true,
    status: 'published',
    isDemo: false,
    seoTitle: 'Eco Vic Horizonte | Franco da Rocha — Equipe BARUK TIGERS',
    seoDescription:
      'Conheça o Eco Vic Horizonte da VIC Engenharia em Franco da Rocha (SP). Apartamentos de 2 dormitórios com lazer completo, sinal a partir de R$ 199 e entrada em até 60x. Fale com a equipe BARUK TIGERS.',
    authorId: 'system',
  },
  {
    id: 'gran-vic-vereda',
    name: 'Gran Vic Vereda',
    slug: 'gran-vic-vereda',
    builder: 'VIC Engenharia',
    city: 'Campinas',
    neighborhood: 'Jardim Carlos Lourenço (Região do Swift)',
    typology: '2 dormitórios (opções com varanda, térreo garden ou PCD)',
    areaRange: '38,27 m² a 43,79 m² (consulte plantas)',
    commercialStatus: 'Lançamento',
    priceDisplay: 'Condições especiais de lançamento — consulte tabela e financiamento.',
    summary:
      'Lançamento da linha Gran Vic em Campinas (SP), na região do Swift (Jardim Carlos Lourenço): apartamentos de 2 dormitórios com opção de varanda ou garden, apenas 4 unidades por andar, 2 elevadores por torre e lazer completo entregue decorado e mobiliado.',
    description:
      'O Gran Vic Vereda é o lançamento da VIC Engenharia na região do Swift (Jardim Carlos Lourenço), em Campinas (SP) — reunindo conforto, privacidade e mobilidade urbana a apenas 7 minutos da UNIP Campinas e da Rodovia Dom Pedro I, 13 minutos do Shopping Iguatemi e 15 minutos do Centro.\n\nProjetado com apenas 4 apartamentos por andar e 2 elevadores por torre, o condomínio fechado oferece plantas inteligentes de 2 dormitórios com opção de varanda ou garden privativo, além de unidades PCD, preparação para ar-condicionado no quarto do casal, tomada USB na sala, gás canalizado e acesso por biometria na portaria e nas torres.\n\nAs áreas de lazer são entregues equipadas e decoradas — incluindo piscina, academia, espaço fitness, espaço gourmet, miniquadra, área de jogos externa, playground, pet place, bicicletário, car wash e preparação para mercadinho. Fale com a equipe BARUK TIGERS para conhecer o apartamento decorado na Av. da Abolição, 2056 (Ponte Preta) e consultar condições vigentes.',
    coverImageUrl: BRAND_IMAGES.granVicVereda,
    videoUrl: '',
    constructionProgressUrl:
      'https://vicengenharia.com.br/empreendimentos/gran-vic-vereda/',
    mapEmbedUrl: '',
    locationNotes:
      'R. Serra das Mangabeiras, 162 — Jardim Carlos Lourenço (Região do Swift), Campinas (SP). A 7 min da UNIP Campinas e Rodovia Dom Pedro I, 13 min do Shopping Iguatemi e 15 min do Centro. Decorado na Av. da Abolição, 2056 — Ponte Preta.',
    highlights: [
      'Apenas 4 apartamentos por andar com 2 elevadores por torre',
      'Região do Swift (Campinas/SP): a 7 min da UNIP e Rod. Dom Pedro I e 13 min do Shopping Iguatemi',
      'Lazer completo entregue decorado e mobiliado com piscina, academia, miniquadra e car wash',
      'Biometria na portaria e nas torres, vagas demarcadas e gás canalizado',
    ],
    infrastructure: [
      'Condomínio fechado com portaria monitorada e biometria na portaria e entrada das torres',
      '2 elevadores por torre, iluminação em LED nas áreas comuns e sensores de presença nos halls',
      'Gás canalizado, previsão para medição individualizada de água e vagas demarcadas',
      'Bancada em granito com cuba inox, tanque inox, tomada USB na sala e previsão de ar-condicionado no quarto do casal',
    ],
    leisureAreas: [
      'Piscina',
      'Academia e espaço fitness',
      'Espaço gourmet',
      'Miniquadra e área de jogos externa',
      'Playground e pet place',
      'Bicicletário, car wash e preparação para mercadinho',
    ],
    floorPlans: [
      'Apartamento Tipo 2 dormitórios com varanda (Torres 1 a 3 — Finais 1 a 4)',
      'Apartamento Térreo / Garden 2 dormitórios (Torres 1 a 3 — Finais 1 a 4)',
      'Apartamento PCD 2 dormitórios (Torres 1 a 3 — Finais 2 e 3)',
    ],
    commercialConditions:
      'Condições especiais de lançamento com enquadramento conforme perfil de renda, uso de FGTS e financiamento habitacional. Valores, disponibilidade de unidades e condições comerciais estão sujeitos a alteração sem aviso prévio e à análise de crédito pela instituição financeira.',
    featured: true,
    status: 'published',
    isDemo: false,
    seoTitle: 'Gran Vic Vereda | Campinas (Região do Swift) — Equipe BARUK TIGERS',
    seoDescription:
      'Conheça o Gran Vic Vereda da VIC Engenharia em Campinas (SP). 2 dormitórios com varanda ou garden, 4 por andar, 2 elevadores por torre e lazer completo mobiliado.',
    authorId: 'system',
  },
  {
    id: 'gran-vic-niagara',
    name: 'Gran Vic Niágara',
    slug: 'gran-vic-niagara',
    builder: 'VIC Engenharia',
    city: 'Vinhedo',
    neighborhood: 'Loteamento Banespa (Vista Lago do Marambaia)',
    typology: '2 dormitórios com suíte (opções com varanda, garden ou PCD)',
    areaRange: '55,12 m² a 68,97 m² (consulte plantas)',
    commercialStatus: 'Lançamento',
    priceDisplay: 'Lançamento em Vinhedo — consulte condições comerciais e simulação.',
    summary:
      'Lançamento exclusivo da VIC Engenharia em Vinhedo (SP), cercado por área verde e com vista para o Lago do Marambaia: apartamentos de 2 dormitórios com suíte, opções de varanda ou garden, torres com elevador, apenas 4 unidades por andar e piscina de borda infinita.',
    description:
      'O Gran Vic Niágara marca a chegada da VIC Engenharia a Vinhedo (SP), unindo sofisticação, exclusividade e contato permanente com a natureza — em um condomínio fechado cercado por área verde e com vista privilegiada para o Lago do Marambaia.\n\nSão apartamentos amplos de 2 dormitórios com suíte, com opções de varanda ou garden privativo e plantas PCD, distribuídos em torres com elevador e apenas 4 apartamentos por andar — garantindo silêncio, conforto e privacidade. Os apartamentos contam com preparação para ar-condicionado nos quartos, bancada em granito com cuba inox, tomada USB na sala, venezianas nos quartos e vagas demarcadas.\n\nO lazer é entregue decorado e mobiliado, com destaque para a piscina com vista panorâmica, academia equipada, salão de festas, espaço gourmet, brinquedoteca e preparação para mercadinho. Converse com a equipe BARUK TIGERS para visitar o decorado na Estrada da Boiada, 520 (Marambaia) e receber a tabela atualizada.',
    coverImageUrl: BRAND_IMAGES.granVicNiagara,
    videoUrl: '',
    constructionProgressUrl:
      'https://vicengenharia.com.br/empreendimentos/gran-vic-niagara/',
    mapEmbedUrl: '',
    locationNotes:
      'Estrada Municipal, 241 — Loteamento Banespa, Vinhedo (SP), cercado por área verde e com vista para o Lago do Marambaia. Estande de vendas e decorado: Estrada da Boiada, 520 — Marambaia, Vinhedo (SP).',
    highlights: [
      'Apartamentos de 2 dormitórios com suíte (opções com varanda ou garden) em Vinhedo/SP',
      'Condomínio fechado cercado por área verde com vista privilegiada para o Lago do Marambaia',
      'Torres com elevador, apenas 4 apartamentos por andar e vagas demarcadas',
      'Lazer entregue decorado e mobiliado com piscina panorâmica, academia e salão de festas',
    ],
    infrastructure: [
      'Condomínio fechado com portaria monitorada e acesso por biometria na portaria das torres',
      'Torres com elevador, apenas 4 unidades por andar e vagas de garagem demarcadas',
      'Iluminação em LED nas áreas comuns e luminárias com sensor de presença no hall das torres',
      'Preparação para ar-condicionado nos quartos, bancada em granito com cuba inox, tanque inox e tomada USB na sala',
    ],
    leisureAreas: [
      'Piscina com borda infinita e vista panorâmica',
      'Academia equipada e climatizada',
      'Salão de festas decorado',
      'Espaço gourmet',
      'Brinquedoteca equipada',
      'Preparação para mercadinho (minimarket)',
    ],
    floorPlans: [
      'Implantação Geral do Condomínio (Torres 1 a 8)',
      'Apartamento Tipo 2 dormitórios com suíte e varanda (Torres 1 a 8)',
      'Apartamento Térreo / Garden 2 dormitórios com suíte (Torres 1 a 8)',
      'Apartamento PCD 2 dormitórios com suíte (Torre 2)',
    ],
    commercialConditions:
      'Condições de lançamento com opções de financiamento habitacional e uso de FGTS conforme regras vigentes. Valores, tabela de vendas e disponibilidade de unidades estão sujeitos a alteração sem aviso prévio e à análise de crédito pela instituição financeira.',
    featured: true,
    status: 'published',
    isDemo: false,
    seoTitle: 'Gran Vic Niágara | Vinhedo (Lago do Marambaia) — Equipe BARUK TIGERS',
    seoDescription:
      'Conheça o Gran Vic Niágara da VIC Engenharia em Vinhedo (SP). 2 dormitórios com suíte, varanda ou garden, 4 por andar, elevador e vista para o Lago do Marambaia.',
    authorId: 'system',
  },
  {
    id: 'eco-vic-panorama',
    name: 'Eco Vic Panorama',
    slug: 'eco-vic-panorama',
    builder: 'VIC Engenharia',
    city: 'Franco da Rocha',
    neighborhood: 'Vila Olinda',
    typology: '2 dormitórios com varanda e vaga',
    areaRange: '47,22 m² a 55,16 m²',
    commercialStatus: '100% Vendido',
    priceDisplay: '100% vendido — consulte unidades disponíveis no Eco Vic Horizonte.',
    summary:
      'Empreendimento da VIC Engenharia na Rua Campos Sales (Vila Olinda, Franco da Rocha – SP), com apartamentos de 2 dormitórios com varanda e lazer de condomínio-clube. Todas as unidades foram comercializadas.',
    description:
      'O Eco Vic Panorama integra o portfólio da VIC Engenharia na Rua Campos Sales, Vila Olinda, em Franco da Rocha (SP), consolidando o sucesso da linha Eco Vic na região com acesso facilitado ao comércio central, estação de trem da CPTM e serviços essenciais.\n\nComposto por apartamentos de 2 dormitórios com varanda (plantas de 47,22 m² a 55,16 m²), opção de vaga de garagem e infraestrutura completa de condomínio-clube — incluindo piscina, quadra esportiva, salão de festas, espaço gourmet, fitness, playground e pet place —, este empreendimento encontra-se 100% vendido.\n\nProcura um apartamento com o mesmo padrão construtivo na região? Nossa equipe apresenta as condições vigentes do Eco Vic Horizonte e orienta toda a sua jornada de financiamento.',
    coverImageUrl: BRAND_IMAGES.ecoVicPanorama,
    videoUrl: '',
    mapEmbedUrl: '',
    locationNotes:
      'Rua Campos Sales, Vila Olinda — Franco da Rocha (SP), com fácil acesso ao centro, comércio e estação CPTM.',
    highlights: [
      'Empreendimento 100% vendido — sucesso comercial da linha Eco Vic',
      'Condomínio-clube na Rua Campos Sales, Vila Olinda (Franco da Rocha – SP)',
      'Apartamentos de 2 dormitórios com varanda (47,22 m² a 55,16 m²) e vaga',
    ],
    infrastructure: [
      'Condomínio fechado com portaria e biometria digital',
      'Iluminação em LED nas áreas comuns',
      'Previsão para ar-condicionado no quarto do casal e vagas demarcadas',
    ],
    leisureAreas: [
      'Piscina e quadra esportiva',
      'Salão de festas e espaço gourmet',
      'Espaço fitness, playground e pet place',
    ],
    floorPlans: [
      'Apartamento Tipo / Térreo 2 dormitórios com varanda — Torre 1 (100% vendido)',
      'Apartamento Tipo / Térreo 2 dormitórios com varanda — Torres 2 a 4 (100% vendido)',
      'Apartamento PCD 2 dormitórios — Torre 1 (100% vendido)',
    ],
    commercialConditions:
      'Empreendimento com todas as unidades comercializadas (100% vendido). Fale com a equipe BARUK TIGERS para conhecer o Eco Vic Horizonte e os próximos lançamentos da VIC Engenharia na região.',
    featured: false,
    status: 'published',
    isDemo: false,
    seoTitle: 'Eco Vic Panorama (100% Vendido) | Portfólio BARUK TIGERS',
    seoDescription:
      'Eco Vic Panorama da VIC Engenharia na Vila Olinda, Franco da Rocha (SP) — 100% vendido. Conheça o Eco Vic Horizonte com a equipe BARUK TIGERS.',
    authorId: 'system',
  },
  {
    id: 'eco-vic-vista',
    name: 'Eco Vic Vista',
    slug: 'eco-vic-vista',
    builder: 'VIC Engenharia',
    city: 'Franco da Rocha',
    neighborhood: 'Vila Olinda',
    typology: '2 dormitórios com varanda e vista permanente',
    areaRange: '47,22 m² a 55,16 m²',
    commercialStatus: '100% Vendido',
    priceDisplay: '100% vendido — consulte unidades disponíveis no Eco Vic Horizonte.',
    summary:
      'Condomínio fechado da VIC Engenharia no ponto mais alto de Franco da Rocha (Vila Olinda – SP), com vista permanente, apartamentos de 2 dormitórios com varanda e lazer completo entregue mobiliado. 100% vendido.',
    description:
      'O Eco Vic Vista é um dos grandes marcos da VIC Engenharia em Franco da Rocha (SP), erguido no ponto mais alto da Vila Olinda com vista permanente para as áreas verdes e acesso facilitado ao centro e à estação da CPTM.\n\nO projeto foi concebido com apartamentos de 2 dormitórios com varanda, biometria digital na portaria e nas torres, tomada USB, venezianas nos quartos, preparação para ar-condicionado no quarto do casal e lazer completo entregue decorado e mobiliado — alcançando 100% de unidades comercializadas.\n\nSe você gostou da qualidade construtiva e do padrão entregue no Eco Vic Vista, fale com a equipe BARUK TIGERS para conhecer as unidades disponíveis no Eco Vic Horizonte.',
    coverImageUrl: BRAND_IMAGES.ecoVicVista,
    videoUrl: '',
    mapEmbedUrl: '',
    locationNotes:
      'Ponto mais alto da Vila Olinda, Franco da Rocha (SP) — vista permanente com acesso rápido ao centro e estação CPTM.',
    highlights: [
      'Empreendimento 100% vendido — obra executada pela VIC Engenharia em Franco da Rocha',
      'Localizado no ponto mais alto da Vila Olinda com vista permanente',
      'Biometria na portaria e nas torres, tomada USB e lazer completo mobiliado',
    ],
    infrastructure: [
      'Controle de acesso por biometria digital na portaria e nas torres',
      'LED nas áreas comuns, sensores de presença e previsão de medição individualizada de água',
      'Bacia com duplo acionamento, torneiras com arejador e preparação para ar-condicionado no quarto do casal',
    ],
    leisureAreas: [
      'Piscina e quadra esportiva',
      'Salão de festas e espaço gourmet',
      'Espaço fitness (Cross VIC), playground e pet place',
    ],
    floorPlans: [
      'Plantas de 2 dormitórios com varanda (47,22 m² a 55,16 m²) — 100% vendidas',
    ],
    commercialConditions:
      'Empreendimento com 100% das unidades comercializadas. Converse com nossa equipe para receber informações atualizadas sobre o Eco Vic Horizonte.',
    featured: false,
    status: 'published',
    isDemo: false,
    seoTitle: 'Eco Vic Vista (100% Vendido) | Portfólio BARUK TIGERS',
    seoDescription:
      'Eco Vic Vista da VIC Engenharia em Franco da Rocha (SP) — 100% vendido. Confira as unidades disponíveis no Eco Vic Horizonte.',
    authorId: 'system',
  },
];

export const DEFAULT_DEVELOPMENT_GALLERIES: Record<string, DevelopmentImage[]> = {
  'eco-vic-horizonte': [
    {
      id: 'evh-1',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/fachada-diurna.webp',
      alt: 'Eco Vic Horizonte — Perspectiva da fachada diurna',
      caption: 'Perspectiva artística — Fachada diurna',
      kind: 'gallery',
      order: 1,
      authorId: 'system',
    },
    {
      id: 'evh-2',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/fachada-noturna.webp',
      alt: 'Eco Vic Horizonte — Perspectiva da fachada noturna',
      caption: 'Perspectiva artística — Fachada noturna',
      kind: 'gallery',
      order: 2,
      authorId: 'system',
    },
    {
      id: 'evh-3',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/decorado-tour.jpg',
      alt: 'Eco Vic Horizonte — Foto real do apartamento decorado',
      caption: 'Foto real — Apartamento decorado Eco Vic Horizonte',
      kind: 'gallery',
      order: 3,
      authorId: 'system',
    },
    {
      id: 'evh-4',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/lazer-geral.webp',
      alt: 'Eco Vic Horizonte — Vista geral das áreas de lazer',
      caption: 'Perspectiva — Vista geral do lazer e piscina',
      kind: 'gallery',
      order: 4,
      authorId: 'system',
    },
    {
      id: 'evh-5',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/piscina.webp',
      alt: 'Eco Vic Horizonte — Piscina',
      caption: 'Perspectiva — Piscina',
      kind: 'gallery',
      order: 5,
      authorId: 'system',
    },
    {
      id: 'evh-6',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/espaco-gourmet.webp',
      alt: 'Eco Vic Horizonte — Espaço Gourmet',
      caption: 'Perspectiva — Espaço Gourmet',
      kind: 'gallery',
      order: 6,
      authorId: 'system',
    },
    {
      id: 'evh-7',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/salao-de-festas.webp',
      alt: 'Eco Vic Horizonte — Salão de Festas',
      caption: 'Perspectiva — Salão de Festas',
      kind: 'gallery',
      order: 7,
      authorId: 'system',
    },
    {
      id: 'evh-8',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/espaco-fitness.webp',
      alt: 'Eco Vic Horizonte — Espaço Fitness',
      caption: 'Perspectiva — Espaço Fitness',
      kind: 'gallery',
      order: 8,
      authorId: 'system',
    },
    {
      id: 'evh-9',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/salao-de-jogos.webp',
      alt: 'Eco Vic Horizonte — Salão de Jogos',
      caption: 'Perspectiva — Salão de Jogos',
      kind: 'gallery',
      order: 9,
      authorId: 'system',
    },
    {
      id: 'evh-10',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/playground.webp',
      alt: 'Eco Vic Horizonte — Playground',
      caption: 'Perspectiva — Playground',
      kind: 'gallery',
      order: 10,
      authorId: 'system',
    },
    {
      id: 'evh-11',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/pet-place.webp',
      alt: 'Eco Vic Horizonte — Pet Place',
      caption: 'Perspectiva — Pet Place',
      kind: 'gallery',
      order: 11,
      authorId: 'system',
    },
    {
      id: 'evh-12',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/redario.webp',
      alt: 'Eco Vic Horizonte — Redário / Espaço Zen',
      caption: 'Perspectiva — Redário / Espaço Zen',
      kind: 'gallery',
      order: 12,
      authorId: 'system',
    },
    {
      id: 'evh-13',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/mercadinho.webp',
      alt: 'Eco Vic Horizonte — Espaço Mercadinho',
      caption: 'Perspectiva — Preparação para Minimarket',
      kind: 'gallery',
      order: 13,
      authorId: 'system',
    },
    {
      id: 'evh-14',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/portaria.webp',
      alt: 'Eco Vic Horizonte — Portaria',
      caption: 'Perspectiva — Portaria com controle de acesso',
      kind: 'gallery',
      order: 14,
      authorId: 'system',
    },
    {
      id: 'evh-p1',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/planta-tipo.webp',
      alt: 'Eco Vic Horizonte — Planta Tipo 2 dormitórios',
      caption: 'Planta Oficial — Apartamento Tipo (Torres 1 a 4)',
      kind: 'floorplan',
      order: 15,
      authorId: 'system',
    },
    {
      id: 'evh-p2',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/planta-terreo.webp',
      alt: 'Eco Vic Horizonte — Planta Térreo / Garden 2 dormitórios',
      caption: 'Planta Oficial — Apartamento Térreo / Garden (Torres 1 a 4)',
      kind: 'floorplan',
      order: 16,
      authorId: 'system',
    },
    {
      id: 'evh-p3',
      developmentId: 'eco-vic-horizonte',
      url: '/assets/eco-vic/horizonte/planta-pcd.webp',
      alt: 'Eco Vic Horizonte — Planta PCD 2 dormitórios',
      caption: 'Planta Oficial — Apartamento PCD (Torres 1 e 2)',
      kind: 'floorplan',
      order: 17,
      authorId: 'system',
    },
  ],
  'eco-vic-panorama': [
    {
      id: 'evp-1',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/foto-real-1.webp',
      alt: 'Eco Vic Panorama — Foto real da sala e varanda do decorado',
      caption: 'Foto real — Sala de estar e varanda do decorado',
      kind: 'gallery',
      order: 1,
      authorId: 'system',
    },
    {
      id: 'evp-2',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/foto-real-2.webp',
      alt: 'Eco Vic Panorama — Foto real da cozinha e lavanderia do decorado',
      caption: 'Foto real — Cozinha integrada e lavanderia do decorado',
      kind: 'gallery',
      order: 2,
      authorId: 'system',
    },
    {
      id: 'evp-3',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/fachada-diurna.webp',
      alt: 'Eco Vic Panorama — Fachada diurna',
      caption: 'Perspectiva artística — Fachada diurna',
      kind: 'gallery',
      order: 3,
      authorId: 'system',
    },
    {
      id: 'evp-4',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/fachada-noturna.webp',
      alt: 'Eco Vic Panorama — Fachada noturna',
      caption: 'Perspectiva artística — Fachada noturna',
      kind: 'gallery',
      order: 4,
      authorId: 'system',
    },
    {
      id: 'evp-5',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/piscina.webp',
      alt: 'Eco Vic Panorama — Piscina',
      caption: 'Perspectiva — Piscina',
      kind: 'gallery',
      order: 5,
      authorId: 'system',
    },
    {
      id: 'evp-6',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/quadra.webp',
      alt: 'Eco Vic Panorama — Quadra Esportiva',
      caption: 'Perspectiva — Quadra Esportiva',
      kind: 'gallery',
      order: 6,
      authorId: 'system',
    },
    {
      id: 'evp-7',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/espaco-gourmet.webp',
      alt: 'Eco Vic Panorama — Espaço Gourmet',
      caption: 'Perspectiva — Espaço Gourmet',
      kind: 'gallery',
      order: 7,
      authorId: 'system',
    },
    {
      id: 'evp-8',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/salao-de-festa.webp',
      alt: 'Eco Vic Panorama — Salão de Festas',
      caption: 'Perspectiva — Salão de Festas',
      kind: 'gallery',
      order: 8,
      authorId: 'system',
    },
    {
      id: 'evp-9',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/espaco-fitness.webp',
      alt: 'Eco Vic Panorama — Espaço Fitness',
      caption: 'Perspectiva — Espaço Fitness',
      kind: 'gallery',
      order: 9,
      authorId: 'system',
    },
    {
      id: 'evp-10',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/playground.webp',
      alt: 'Eco Vic Panorama — Playground',
      caption: 'Perspectiva — Playground',
      kind: 'gallery',
      order: 10,
      authorId: 'system',
    },
    {
      id: 'evp-11',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/pet-place.webp',
      alt: 'Eco Vic Panorama — Pet Place',
      caption: 'Perspectiva — Pet Place',
      kind: 'gallery',
      order: 11,
      authorId: 'system',
    },
    {
      id: 'evp-12',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/portaria.webp',
      alt: 'Eco Vic Panorama — Portaria',
      caption: 'Perspectiva — Portaria com controle de acesso',
      kind: 'gallery',
      order: 12,
      authorId: 'system',
    },
    {
      id: 'evp-13',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/implantacao.webp',
      alt: 'Eco Vic Panorama — Implantação do Condomínio',
      caption: 'Implantação Geral — Eco Vic Panorama',
      kind: 'floorplan',
      order: 13,
      authorId: 'system',
    },
    {
      id: 'evp-p1',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/planta-torre1.webp',
      alt: 'Eco Vic Panorama — Planta Tipo / Térreo Torre 1',
      caption: 'Planta Oficial — Torre 1 (2 Dormitórios com Varanda)',
      kind: 'floorplan',
      order: 14,
      authorId: 'system',
    },
    {
      id: 'evp-p2',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/planta-torres2a4.webp',
      alt: 'Eco Vic Panorama — Planta Tipo / Térreo Torres 2 a 4',
      caption: 'Planta Oficial — Torres 2 a 4 (2 Dormitórios com Varanda)',
      kind: 'floorplan',
      order: 15,
      authorId: 'system',
    },
    {
      id: 'evp-p3',
      developmentId: 'eco-vic-panorama',
      url: '/assets/eco-vic/panorama/planta-pcd.webp',
      alt: 'Eco Vic Panorama — Planta PCD Torre 1',
      caption: 'Planta Oficial — Apartamento PCD (Torre 1)',
      kind: 'floorplan',
      order: 16,
      authorId: 'system',
    },
  ],
  'eco-vic-vista': [
    {
      id: 'evv-1',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/foto-obra-1.jpg',
      alt: 'Eco Vic Vista — Foto aérea real das torres e piscina',
      caption: 'Foto real (drone) — Torres, piscina e playground executados',
      kind: 'gallery',
      order: 1,
      authorId: 'system',
    },
    {
      id: 'evv-2',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/foto-obra-2.jpg',
      alt: 'Eco Vic Vista — Foto aérea real com vista permanente de Franco da Rocha',
      caption: 'Foto real (drone) — Vista permanente da Vila Olinda e áreas verdes',
      kind: 'gallery',
      order: 2,
      authorId: 'system',
    },
    {
      id: 'evv-3',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/decorado-tour.webp',
      alt: 'Eco Vic Vista — Apartamento decorado',
      caption: 'Foto real — Apartamento decorado Eco Vic Vista',
      kind: 'gallery',
      order: 3,
      authorId: 'system',
    },
    {
      id: 'evv-4',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/lazer-geral.webp',
      alt: 'Eco Vic Vista — Vista aérea do lazer completo',
      caption: 'Perspectiva — Lazer completo (piscina, quadra, Cross VIC e gourmet)',
      kind: 'gallery',
      order: 4,
      authorId: 'system',
    },
    {
      id: 'evv-5',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/fachada-diurna.webp',
      alt: 'Eco Vic Vista — Perspectiva da fachada diurna',
      caption: 'Perspectiva artística — Fachada diurna',
      kind: 'gallery',
      order: 5,
      authorId: 'system',
    },
    {
      id: 'evv-6',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/fachada-noturna.webp',
      alt: 'Eco Vic Vista — Perspectiva da fachada noturna',
      caption: 'Perspectiva artística — Fachada noturna',
      kind: 'gallery',
      order: 6,
      authorId: 'system',
    },
    {
      id: 'evv-7',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/piscina.webp',
      alt: 'Eco Vic Vista — Piscina',
      caption: 'Perspectiva — Piscina',
      kind: 'gallery',
      order: 7,
      authorId: 'system',
    },
    {
      id: 'evv-8',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/quadra.webp',
      alt: 'Eco Vic Vista — Quadra Esportiva',
      caption: 'Perspectiva — Quadra Esportiva',
      kind: 'gallery',
      order: 8,
      authorId: 'system',
    },
    {
      id: 'evv-9',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/espaco-gourmet.webp',
      alt: 'Eco Vic Vista — Espaço Gourmet',
      caption: 'Perspectiva — Espaço Gourmet',
      kind: 'gallery',
      order: 9,
      authorId: 'system',
    },
    {
      id: 'evv-10',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/espaco-fitness.webp',
      alt: 'Eco Vic Vista — Espaço Fitness',
      caption: 'Perspectiva — Espaço Fitness',
      kind: 'gallery',
      order: 10,
      authorId: 'system',
    },
    {
      id: 'evv-11',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/playground.webp',
      alt: 'Eco Vic Vista — Playground',
      caption: 'Perspectiva — Playground',
      kind: 'gallery',
      order: 11,
      authorId: 'system',
    },
    {
      id: 'evv-12',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/portaria.webp',
      alt: 'Eco Vic Vista — Portaria',
      caption: 'Perspectiva — Portaria com biometria digital',
      kind: 'gallery',
      order: 12,
      authorId: 'system',
    },
    {
      id: 'evv-13',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/implantacao.webp',
      alt: 'Eco Vic Vista — Implantação do Condomínio',
      caption: 'Implantação Geral — Eco Vic Vista',
      kind: 'floorplan',
      order: 13,
      authorId: 'system',
    },
    {
      id: 'evv-p1',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/planta-tipo.webp',
      alt: 'Eco Vic Vista — Planta Oficial 2 dormitórios',
      caption: 'Planta Oficial — Apartamento 2 Dormitórios com Varanda',
      kind: 'floorplan',
      order: 14,
      authorId: 'system',
    },
    {
      id: 'evv-p2',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/planta-var1.webp',
      alt: 'Eco Vic Vista — Planta Oficial Variação 1',
      caption: 'Planta Oficial — Opção de Layout 2 Dormitórios',
      kind: 'floorplan',
      order: 15,
      authorId: 'system',
    },
    {
      id: 'evv-p3',
      developmentId: 'eco-vic-vista',
      url: '/assets/eco-vic/vista/planta-var2.webp',
      alt: 'Eco Vic Vista — Planta Oficial Variação 2',
      caption: 'Planta Oficial — Opção de Layout Térreo / Tipo',
      kind: 'floorplan',
      order: 16,
      authorId: 'system',
    },
  ],
  'gran-vic-vereda': [
    {
      id: 'gvv-1',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/fachada-diurna.webp',
      alt: 'Gran Vic Vereda — Perspectiva da fachada diurna',
      caption: 'Perspectiva artística — Fachada diurna',
      kind: 'gallery',
      order: 1,
      authorId: 'system',
    },
    {
      id: 'gvv-2',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/fachada-noturna.webp',
      alt: 'Gran Vic Vereda — Perspectiva da fachada noturna',
      caption: 'Perspectiva artística — Fachada noturna',
      kind: 'gallery',
      order: 2,
      authorId: 'system',
    },
    {
      id: 'gvv-3',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/lazer-geral.webp',
      alt: 'Gran Vic Vereda — Vista geral das áreas de lazer',
      caption: 'Perspectiva — Vista geral do lazer',
      kind: 'gallery',
      order: 3,
      authorId: 'system',
    },
    {
      id: 'gvv-4',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/piscina.webp',
      alt: 'Gran Vic Vereda — Piscina',
      caption: 'Perspectiva — Piscina com solário',
      kind: 'gallery',
      order: 4,
      authorId: 'system',
    },
    {
      id: 'gvv-5',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/espaco-gourmet.webp',
      alt: 'Gran Vic Vereda — Espaço Gourmet',
      caption: 'Perspectiva — Espaço Gourmet entregue decorado',
      kind: 'gallery',
      order: 5,
      authorId: 'system',
    },
    {
      id: 'gvv-6',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/academia.webp',
      alt: 'Gran Vic Vereda — Academia',
      caption: 'Perspectiva — Academia equipada',
      kind: 'gallery',
      order: 6,
      authorId: 'system',
    },
    {
      id: 'gvv-7',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/espaco-fitness.webp',
      alt: 'Gran Vic Vereda — Espaço Fitness ao ar livre',
      caption: 'Perspectiva — Espaço Fitness externo',
      kind: 'gallery',
      order: 7,
      authorId: 'system',
    },
    {
      id: 'gvv-8',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/mini-quadra.webp',
      alt: 'Gran Vic Vereda — Miniquadra esportiva',
      caption: 'Perspectiva — Miniquadra',
      kind: 'gallery',
      order: 8,
      authorId: 'system',
    },
    {
      id: 'gvv-9',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/jogos-externo.webp',
      alt: 'Gran Vic Vereda — Área de jogos externa',
      caption: 'Perspectiva — Área de jogos externa',
      kind: 'gallery',
      order: 9,
      authorId: 'system',
    },
    {
      id: 'gvv-10',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/playground.webp',
      alt: 'Gran Vic Vereda — Playground',
      caption: 'Perspectiva — Playground',
      kind: 'gallery',
      order: 10,
      authorId: 'system',
    },
    {
      id: 'gvv-11',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/pet-place.webp',
      alt: 'Gran Vic Vereda — Pet Place',
      caption: 'Perspectiva — Pet Place',
      kind: 'gallery',
      order: 11,
      authorId: 'system',
    },
    {
      id: 'gvv-12',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/mercadinho.webp',
      alt: 'Gran Vic Vereda — Preparação para Mercadinho',
      caption: 'Perspectiva — Preparação para Minimarket',
      kind: 'gallery',
      order: 12,
      authorId: 'system',
    },
    {
      id: 'gvv-13',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/bicicletario.webp',
      alt: 'Gran Vic Vereda — Bicicletário',
      caption: 'Perspectiva — Bicicletário',
      kind: 'gallery',
      order: 13,
      authorId: 'system',
    },
    {
      id: 'gvv-14',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/car-wash.webp',
      alt: 'Gran Vic Vereda — Car Wash',
      caption: 'Perspectiva — Espaço Car Wash',
      kind: 'gallery',
      order: 14,
      authorId: 'system',
    },
    {
      id: 'gvv-p1',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/planta-tipo.webp',
      alt: 'Gran Vic Vereda — Planta Tipo 2 dormitórios com varanda',
      caption: 'Planta Oficial — Apartamento Tipo Final 01 (Torres 1 a 3)',
      kind: 'floorplan',
      order: 15,
      authorId: 'system',
    },
    {
      id: 'gvv-p2',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/planta-terreo.webp',
      alt: 'Gran Vic Vereda — Planta Térreo / Garden 2 dormitórios',
      caption: 'Planta Oficial — Apartamento Térreo / Garden Final 01 (Torres 1 a 3)',
      kind: 'floorplan',
      order: 16,
      authorId: 'system',
    },
    {
      id: 'gvv-p3',
      developmentId: 'gran-vic-vereda',
      url: '/assets/gran-vic/vereda/planta-pcd.webp',
      alt: 'Gran Vic Vereda — Planta PCD 2 dormitórios',
      caption: 'Planta Oficial — Apartamento PCD Final 02 (Torres 1 a 3)',
      kind: 'floorplan',
      order: 17,
      authorId: 'system',
    },
  ],
  'gran-vic-niagara': [
    {
      id: 'gvn-1',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/fachada-diurna.webp',
      alt: 'Gran Vic Niágara — Perspectiva da fachada diurna',
      caption: 'Perspectiva artística — Fachada diurna',
      kind: 'gallery',
      order: 1,
      authorId: 'system',
    },
    {
      id: 'gvn-2',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/fachada-noturna.webp',
      alt: 'Gran Vic Niágara — Perspectiva da fachada noturna',
      caption: 'Perspectiva artística — Fachada noturna',
      kind: 'gallery',
      order: 2,
      authorId: 'system',
    },
    {
      id: 'gvn-3',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/lazer-01.webp',
      alt: 'Gran Vic Niágara — Piscina com borda infinita e vista panorâmica',
      caption: 'Perspectiva — Piscina com borda infinita e vista panorâmica',
      kind: 'gallery',
      order: 3,
      authorId: 'system',
    },
    {
      id: 'gvn-4',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/decorado-1.webp',
      alt: 'Gran Vic Niágara — Foto real da sala e cozinha do apartamento decorado',
      caption: 'Foto real — Apartamento decorado (Sala integrada e bancada gourmet)',
      kind: 'gallery',
      order: 4,
      authorId: 'system',
    },
    {
      id: 'gvn-5',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/decorado-2.webp',
      alt: 'Gran Vic Niágara — Foto real da cozinha e varanda do decorado',
      caption: 'Foto real — Cozinha planejada e acesso à varanda do decorado',
      kind: 'gallery',
      order: 5,
      authorId: 'system',
    },
    {
      id: 'gvn-6',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/decorado-3.webp',
      alt: 'Gran Vic Niágara — Foto real da sala de jantar do decorado',
      caption: 'Foto real — Sala de jantar do apartamento decorado',
      kind: 'gallery',
      order: 6,
      authorId: 'system',
    },
    {
      id: 'gvn-7',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/decorado-4.webp',
      alt: 'Gran Vic Niágara — Foto real do living com varanda do decorado',
      caption: 'Foto real — Living integrado à varanda',
      kind: 'gallery',
      order: 7,
      authorId: 'system',
    },
    {
      id: 'gvn-8',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/lazer-03.webp',
      alt: 'Gran Vic Niágara — Salão de Festas decorado',
      caption: 'Perspectiva — Salão de Festas entregue decorado e mobiliado',
      kind: 'gallery',
      order: 8,
      authorId: 'system',
    },
    {
      id: 'gvn-9',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/lazer-05.webp',
      alt: 'Gran Vic Niágara — Academia equipada',
      caption: 'Perspectiva — Academia entregue equipada',
      kind: 'gallery',
      order: 9,
      authorId: 'system',
    },
    {
      id: 'gvn-10',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/lazer-04.webp',
      alt: 'Gran Vic Niágara — Brinquedoteca decorada',
      caption: 'Perspectiva — Brinquedoteca entregue equipada e decorada',
      kind: 'gallery',
      order: 10,
      authorId: 'system',
    },
    {
      id: 'gvn-11',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/mercadinho.webp',
      alt: 'Gran Vic Niágara — Preparação para Mercadinho',
      caption: 'Perspectiva — Preparação para Minimarket',
      kind: 'gallery',
      order: 11,
      authorId: 'system',
    },
    {
      id: 'gvn-12',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/portaria.webp',
      alt: 'Gran Vic Niágara — Portaria com controle de acesso',
      caption: 'Perspectiva — Portaria monitorada',
      kind: 'gallery',
      order: 12,
      authorId: 'system',
    },
    {
      id: 'gvn-13',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/acesso-torre.webp',
      alt: 'Gran Vic Niágara — Acesso às torres com biometria',
      caption: 'Perspectiva — Acesso das torres com biometria',
      kind: 'gallery',
      order: 13,
      authorId: 'system',
    },
    {
      id: 'gvn-p0',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/implantacao.webp',
      alt: 'Gran Vic Niágara — Implantação Geral do Condomínio',
      caption: 'Implantação Geral — Gran Vic Niágara (Torres 1 a 8)',
      kind: 'floorplan',
      order: 14,
      authorId: 'system',
    },
    {
      id: 'gvn-p1',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/planta-tipo.webp',
      alt: 'Gran Vic Niágara — Planta Tipo 2 dormitórios com suíte e varanda',
      caption: 'Planta Oficial — Apartamento Tipo com Suíte (Torres 1 a 8)',
      kind: 'floorplan',
      order: 15,
      authorId: 'system',
    },
    {
      id: 'gvn-p2',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/planta-terreo.webp',
      alt: 'Gran Vic Niágara — Planta Térreo / Garden 2 dormitórios com suíte',
      caption: 'Planta Oficial — Apartamento Térreo / Garden com Suíte (Torres 1 a 6)',
      kind: 'floorplan',
      order: 16,
      authorId: 'system',
    },
    {
      id: 'gvn-p3',
      developmentId: 'gran-vic-niagara',
      url: '/assets/gran-vic/niagara/planta-pcd.webp',
      alt: 'Gran Vic Niágara — Planta PCD 2 dormitórios com suíte',
      caption: 'Planta Oficial — Apartamento PCD com Suíte (Torre 2)',
      kind: 'floorplan',
      order: 17,
      authorId: 'system',
    },
  ],
};

export const DEMO_ARTICLES: Article[] = [
  {
    id: 'demo-art-guia-primeiro-imovel',
    title: 'Como organizar sua documentação antes de buscar o primeiro imóvel',
    subtitle:
      'Checklist prático de planejamento documental para tornar a análise de crédito mais clara e organizada.',
    slug: 'como-organizar-documentacao-primeiro-imovel',
    authorName: 'Redação BARUK TIGERS (Modelo Demonstrativo)',
    categorySlug: 'documentacao-imobiliaria',
    categoryName: 'Documentação Imobiliária',
    coverImageUrl: BRAND_IMAGES.newsBlueprint,
    coverImageCredit: 'Acervo Editorial BARUK TIGERS',
    summary:
      'Conteúdo educativo demonstrativo sobre a importância de reunir documentos básicos e entender as etapas do financiamento habitacional antes de iniciar a jornada de compra.',
    content: `Adquirir o primeiro imóvel é uma das decisões mais relevantes na vida de uma família. Antes mesmo de visitar empreendimentos, organizar a documentação pessoal e financeira ajuda a dar clareza ao processo e reduz retrabalhos na fase de análise de crédito.

## 1. Documentos pessoais básicos
Normalmente, as instituições financeiras solicitam documento oficial de identificação com foto, CPF, comprovante de estado civil (certidão de nascimento ou casamento) e comprovante de residência atualizado.

## 2. Comprovação de renda
Para trabalhadores com carteira assinada, costumam ser exigidos os últimos holerites e a declaração de Imposto de Renda, quando aplicável. Profissionais autônomos e empresários geralmente apresentam extratos bancários, declarações fiscais ou pró-labore, conforme as regras vigentes de cada instituição.

## 3. Extrato do FGTS
Quem pretende avaliar o uso do Fundo de Garantia do Tempo de Serviço pode consultar o saldo atualizado nos canais oficiais da Caixa Econômica Federal e verificar os critérios legais vigentes para enquadramento.

## Aviso importante
As exigências documentais, enquadramentos em programas habitacionais e condições de financiamento dependem das regras oficiais vigentes e da análise de crédito individual da instituição financeira. Este artigo é um modelo demonstrativo editável no BARUK ADMIN.`,
    sources: [
      'Orientações gerais de documentação habitacional — verificar regras vigentes junto à instituição financeira oficial.',
    ],
    tags: ['primeiro imóvel', 'documentação', 'financiamento', 'planejamento'],
    readingTimeMinutes: 4,
    featured: true,
    editorialSource: 'human',
    status: 'published',
    publishedAt: '2026-12-08',
    isDemo: true,
    seoTitle: 'Como organizar a documentação do primeiro imóvel | BARUK NEWS',
    seoDescription:
      'Veja quais documentos costumam ser solicitados na jornada do primeiro imóvel e prepare-se com a equipe BARUK TIGERS.',
    authorId: 'system',
  },
  {
    id: 'demo-art-fgts-financiamento',
    title: 'O que avaliar antes de usar o FGTS na aquisição residencial',
    subtitle:
      'Entenda os principais pontos de atenção sobre regras de enquadramento e planejamento da entrada.',
    slug: 'o-que-avaliar-antes-de-usar-fgts-imovel',
    authorName: 'Redação BARUK TIGERS (Modelo Demonstrativo)',
    categorySlug: 'fgts',
    categoryName: 'FGTS',
    coverImageUrl: BRAND_IMAGES.devAurora,
    coverImageCredit: 'Acervo Editorial BARUK TIGERS',
    summary:
      'Artigo demonstrativo voltado à educação imobiliária. No BARUK ADMIN, editores e gestores podem publicar matérias próprias ou revisar pautas assistidas pela Sol.',
    content: `O Fundo de Garantia do Tempo de Serviço (FGTS) é frequentemente utilizado como recurso estratégico na compra do imóvel residencial, seja na composição da entrada, na amortização do saldo devedor ou na redução de parcelas, sempre de acordo com as normas oficiais do Conselho Curador do FGTS.

## Principais critérios a conferir junto aos canais oficiais
Antes de contar com o recurso no seu orçamento, é fundamental verificar requisitos como tempo mínimo de trabalho sob o regime do FGTS, localização do imóvel, enquadramento do comprador e teto de avaliação vigente.

## Importância da orientação especializada
Cada comprador possui uma realidade familiar e financeira distinta. Conversar com um corretor preparado ajuda a mapear possibilidades dentro da transparência e sem promessas irreais, encaminhando a simulação oficial às instituições financeiras autorizadas.

Nota editorial: conteúdo demonstrativo substituível pelo BARUK ADMIN.`,
    sources: ['Regras oficiais do FGTS — consulte sempre o portal oficial da Caixa Econômica Federal.'],
    tags: ['FGTS', 'financiamento habitacional', 'educação imobiliária'],
    readingTimeMinutes: 3,
    featured: false,
    editorialSource: 'ai_assisted_sol',
    status: 'published',
    publishedAt: '2026-12-06',
    isDemo: true,
    seoTitle: 'O que avaliar ao usar o FGTS no imóvel | BARUK NEWS',
    seoDescription:
      'Pontos essenciais para planejar o uso do FGTS na compra residencial com responsabilidade.',
    authorId: 'system',
  },
  {
    id: 'demo-art-carreira-imobiliaria',
    title: 'Disciplina, método e propósito: pilares de uma carreira sólida no mercado imobiliário',
    subtitle:
      'Por que a atuação comercial moderna exige estudo contínuo, organização de processo e atendimento consultivo.',
    slug: 'disciplina-metodo-proposito-carreira-imobiliaria',
    authorName: 'Redação BARUK TIGERS (Modelo Demonstrativo)',
    categorySlug: 'carreira-imobiliaria',
    categoryName: 'Carreira Imobiliária',
    coverImageUrl: BRAND_IMAGES.teamOffice,
    coverImageCredit: 'Acervo Editorial BARUK TIGERS',
    summary:
      'Pauta demonstrativa da editoria de Carreira Imobiliária (quinta-feira no calendário editorial BARUK NEWS).',
    content: `O mercado imobiliário brasileiro evoluiu significativamente nos últimos anos. Compradores chegam cada vez mais informados, comparam opções online e esperam atendimento ético, ágil e tecnicamente embasado.

## Processo e constância
Resultados consistentes não dependem de improviso. A organização de rotina, o acompanhamento respeitoso de cada cliente e o domínio técnico sobre os empreendimentos e etapas de financiamento diferenciam profissionais duradouros.

## Trabalho em equipe
Atuar em uma equipe comercial de corretores estruturada, com rotina organizada, cultura de aprendizado e estrutura digital de atendimento, acelera a curva de maturidade profissional tanto de profissionais experientes quanto de quem está iniciando sua trajetória no setor.

Quer conhecer as oportunidades comerciais na equipe BARUK TIGERS? Acesse a página Seja um Tiger.`,
    sources: ['Editorial institucional BARUK TIGERS (modelo demonstrativo).'],
    tags: ['carreira imobiliária', 'corretor de imóveis', 'BARUK TIGERS'],
    readingTimeMinutes: 3,
    featured: false,
    editorialSource: 'human',
    status: 'published',
    publishedAt: '2026-12-04',
    isDemo: true,
    seoTitle: 'Carreira no mercado imobiliário | BARUK NEWS',
    seoDescription:
      'Disciplina, método e propósito no atendimento imobiliário contemporâneo.',
    authorId: 'system',
  },
];

export const DEMO_BUYER_GUIDES: BuyerGuideItem[] = [
  {
    id: 'guide-1',
    title: 'Como comprar seu primeiro imóvel passo a passo',
    slug: 'como-comprar-um-imovel',
    topic: 'Primeiros Passos',
    summary:
      'Entenda a jornada completa: definição de objetivo, planejamento de orçamento, visita técnica, análise de crédito e assinatura contratual.',
    content: `A jornada da compra de um imóvel fica mais segura quando dividida em etapas objetivas:

1. Definição de necessidade: avalie localização, deslocamento diário, tipologia (número de dormitórios) e prazo desejado (na planta, em obras ou pronto).
2. Organização financeira: mapeie renda familiar comprovável, reserva de entrada e eventual saldo de FGTS disponível.
3. Atendimento consultivo: apresente seu cenário a um corretor para conhecer opções compatíveis com o seu momento.
4. Análise de crédito e documentação: etapa realizada junto à instituição financeira, que definirá as condições efetivas de financiamento.
5. Contrato e registro: leitura atenta do contrato, memorial descritivo e despesas cartorárias previstas.

A aprovação de financiamento e as condições comerciais dependem sempre de análise individual e regras vigentes.`,
    order: 1,
    published: true,
    isDemo: true,
    authorId: 'system',
  },
  {
    id: 'guide-2',
    title: 'Etapas do financiamento habitacional e análise de crédito',
    slug: 'etapas-do-financiamento',
    topic: 'Financiamento',
    summary:
      'O que acontece desde a simulação inicial até a avaliação do imóvel e a assinatura do contrato bancário.',
    content: `O financiamento habitacional envolve etapas claras conduzidas entre comprador, incorporadora/corretor e instituição financeira:

- Simulação orientativa: estimativa inicial com base em renda, idade e modalidade de crédito (não constitui promessa de aprovação).
- Envio documental e análise de crédito: o banco verifica histórico cadastral, capacidade de pagamento e comprometimento de renda.
- Enquadramento em programas habitacionais: quando aplicável, verifica-se o atendimento às faixas e normas oficiais do Minha Casa Minha Vida ou SBPE.
- Assinatura do contrato e registro em cartório: formalização da operação após todas as aprovações.

Importante: a BARUK TIGERS não garante aprovação de crédito, que é prerrogativa exclusiva da instituição financeira.`,
    order: 2,
    published: true,
    isDemo: true,
    authorId: 'system',
  },
  {
    id: 'guide-3',
    title: 'Organização da documentação e uso do FGTS',
    slug: 'documentacao-e-fgts',
    topic: 'Documentação & FGTS',
    summary:
      'Como preparar documentos pessoais, comprovantes de renda e conferir critérios para eventual utilização do FGTS.',
    content: `Manter seus documentos atualizados acelera o atendimento e evita imprevistos:

- Documentos de identificação (RG/CNH e CPF);
- Certidão de nascimento ou casamento atualizada;
- Comprovante de residência recente;
- Comprovação de renda (holerites, declaração de IR ou extratos conforme perfil profissional);
- Extrato atualizado do FGTS e carteira de trabalho digital, caso pretenda verificar o uso do fundo.

O uso do FGTS obedece integralmente às normas vigentes do Conselho Curador do FGTS e da Caixa Econômica Federal.`,
    order: 3,
    published: true,
    isDemo: true,
    authorId: 'system',
  },
  {
    id: 'guide-4',
    title: 'Minha Casa Minha Vida: o que observar nas regras vigentes',
    slug: 'minha-casa-minha-vida',
    topic: 'Programas Habitacionais',
    summary:
      'Visão educativa sobre faixas de renda, limites de valor de imóvel e importância da verificação atualizada.',
    content: `O programa Minha Casa Minha Vida (MCMV) busca ampliar o acesso à moradia com faixas de renda e condições diferenciadas estabelecidas pelo Governo Federal.

Como os tetos de renda, limites de valor do imóvel e subsídios podem ser atualizados periodicamente por atos normativos oficiais, recomenda-se sempre validar o enquadramento no momento da simulação com documentação atualizada junto à equipe e à instituição financeira.`,
    order: 4,
    published: true,
    isDemo: true,
    authorId: 'system',
  },
  {
    id: 'guide-5',
    title: 'Compra ou aluguel: critérios objetivos para sua decisão',
    slug: 'compra-ou-aluguel',
    topic: 'Planejamento',
    summary:
      'Como comparar estabilidade patrimonial, horizonte de moradia, fluxo de caixa mensal e objetivos familiares.',
    content: `Decidir entre comprar um imóvel ou permanecer no aluguel depende do momento de vida e do planejamento financeiro de cada família.

Avalie fatores como:
- Horizonte de permanência na cidade ou região;
- Previsibilidade de orçamento mensal versus reajustes de aluguel;
- Construção de patrimônio de longo prazo;
- Capacidade de compor entrada e arcar com custos de documentação sem comprometer a reserva de emergência.

Nossa equipe está à disposição para ajudar você a avaliar cenários com clareza e sem pressão.`,
    order: 5,
    published: true,
    isDemo: true,
    authorId: 'system',
  },
];

export const DEMO_CAMPAIGNS: Campaign[] = [
  {
    id: 'demo-camp-primeiro-imovel',
    name: 'Campanha Primeiro Imóvel (Modelo Demonstrativo)',
    slug: 'primeiro-imovel',
    templateType: 'captacao',
    developmentId: 'demo-dev-horizonte',
    isExternal: false,
    externalUrl: '',
    heroImageUrl: BRAND_IMAGES.heroArchitecture,
    title: 'SEU PRIMEIRO IMÓVEL COMEÇA COM UMA DECISÃO CLARA.',
    subtitle:
      'Receba atendimento consultivo da equipe BARUK TIGERS para conhecer empreendimentos selecionados e tirar suas dúvidas sobre financiamento.',
    videoUrl: '',
    benefits: [
      'Atendimento consultivo e transparente do início ao fim',
      'Orientação sobre documentação, financiamento e etapas da compra',
      'Seleção de empreendimentos autorizados conforme seu perfil',
      'Agendamento facilitado de visita com nossa equipe',
    ],
    description:
      'Landing page demonstrativa preparada para receber interessados com atendimento organizado e transparente.\n\nCondições comerciais e aprovação de financiamento sujeitas à análise de crédito e tabela vigente.',
    funnelType: 'real_estate',
    rdConversionIdentifier: 'baruk_interesse_imobiliario',
    whatsappMessage:
      'Olá! Vim pela campanha Primeiro Imóvel no portal BARUK TIGERS e gostaria de receber informações.',
    campaignTag: 'campanha_primeiro_imovel',
    startDate: '2026-12-01',
    endDate: '',
    status: 'published',
    isDemo: true,
    seoTitle: 'Primeiro Imóvel | Campanha BARUK TIGERS',
    seoDescription:
      'Converse com a equipe BARUK TIGERS e conheça opções para a conquista do seu primeiro imóvel.',
    authorId: 'system',
  },
  {
    id: 'demo-camp-seja-tiger',
    name: 'Campanha Recrutamento Tigers (Modelo Demonstrativo)',
    slug: 'seja-um-tiger',
    templateType: 'recrutamento',
    developmentId: '',
    isExternal: false,
    externalUrl: '',
    heroImageUrl: BRAND_IMAGES.recruitmentTiger,
    title: 'SEJA UM TIGER VOCÊ TAMBÉM!',
    subtitle:
      'Faça parte da equipe comercial de corretores vinculada à VIC Engenharia guiada por foco, propósito, disciplina e desenvolvimento profissional.',
    videoUrl: '',
    benefits: [
      'Cultura colaborativa focada em processo, foco e resultado',
      'Estrutura digital organizada e apoio comercial para evolução na carreira',
      'Oportunidade para corretores experientes ou interessados em iniciar carreira comercial',
    ],
    description:
      'Landing page demonstrativa de recrutamento conectada ao funil exclusivo de talentos (baruk_recrutamento), totalmente separada do funil de compradores de imóveis.',
    funnelType: 'recruitment',
    rdConversionIdentifier: 'baruk_recrutamento',
    whatsappMessage:
      'Olá! Vi a campanha Seja um Tiger e tenho interesse em conhecer as oportunidades na equipe de corretores BARUK TIGERS.',
    campaignTag: 'campanha_seja_um_tiger',
    startDate: '2026-12-01',
    endDate: '',
    status: 'published',
    isDemo: true,
    seoTitle: 'Seja um Tiger | Oportunidades BARUK TIGERS',
    seoDescription:
      'Manifeste seu interesse em atuar na equipe comercial de corretores BARUK TIGERS vinculada à VIC Engenharia.',
    authorId: 'system',
  },
];

export const EDITORIAL_CALENDAR = [
  { day: 'Segunda-feira', focus: 'Notícias do mercado imobiliário' },
  { day: 'Terça-feira', focus: 'Empreendimento em destaque' },
  { day: 'Quarta-feira', focus: 'Educação imobiliária e financiamento' },
  { day: 'Quinta-feira', focus: 'Carreira e oportunidades' },
  { day: 'Sexta-feira', focus: 'Bastidores e notícias da equipe' },
];
