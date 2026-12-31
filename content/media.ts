/**
 * URLs públicas das imagens/vídeos no storage do Supabase (mantido) + o alt
 * real de cada arquivo. Substitui o `getMediaId` do seed
 * (`src/seed/lib/media.ts`), que resolvia o id numérico do doc `media` do
 * Payload em runtime — no modelo estático a imagem é só uma URL pública,
 * sem id nenhum pra resolver.
 *
 * A base é o bucket público já usado hoje (ver `next.config.ts`
 * `images.remotePatterns`, aponta pro mesmo host).
 *
 * `ALT_BY_FILENAME` é um port 1:1 de `MEDIA_ASSETS[].alt`
 * (`src/seed/lib/media.ts`) — cada valor foi conferido contra a fonte antes
 * de portar (ver `.superpowers/sdd/redesign/cms01-task-4-report.md`). O alt
 * é acessibilidade/SEO: não pode se perder, por isso `img()` lança se o
 * filename não estiver mapeado em vez de devolver alt vazio por omissão.
 */
const BASE = 'https://qvxlkovrxfqigeaopvui.supabase.co/storage/v1/object/public/media/'

const ALT_BY_FILENAME: Record<string, string> = {
  // ---- Imagens (_reference/assets/img/) ----
  'hero-towers.webp':
    'Torres residenciais iluminadas à noite, com neblina, vista do hero da Semog',
  'residencial.webp': 'Condomínio residencial com piscina ao entardecer',
  'comercial.webp': 'Lobby de edifício comercial à noite',
  'associacoes.webp': 'Reunião de associação de moradores ao entardecer',
  'incorporadoras.webp': 'Obra de torre residencial ao amanhecer',
  'garante.webp':
    'Escudo de vidro protegendo torres residenciais em miniatura, símbolo do Semog Garante',
  'prestacao-contas.webp':
    'Prestação de contas digital da Semog em um notebook: gráficos, documentos e assinatura digital',
  'app-phone.webp': 'Aplicativo Semog em um smartphone',
  'equipe.webp': 'Equipe Semog atendendo clientes em escritório ao anoitecer',
  'blog-lazer.webp': 'Academia de condomínio com vista para a cidade',
  'blog-financas.webp': 'Mesa de planejamento orçamentário com gráficos e calculadora',
  'recife.webp': 'Marco Zero do Recife ao anoitecer',
  'equipe-semog-praia.webp': 'Equipe da Semog reunida à beira-mar, de braços erguidos',
  'recife-igreja.webp': 'Igreja e prédios de Boa Viagem, no Recife, com o mar ao fundo',
  'recife-boa-viagem.webp': 'Praia e prédios de Boa Viagem, no Recife, vistos do alto',
  'joao-pessoa-cabo-branco.webp': 'Orla do Cabo Branco, em João Pessoa',
  'campina-grande-acude-velho.webp': 'Açude Velho e Museu de Arte Popular da Paraíba, em Campina Grande',
  'recife-hora-azul.webp': 'Ilustração da orla de Boa Viagem, no Recife, ao anoitecer',
  'recife-boa-viagem-hora-azul.webp': 'Ilustração de Boa Viagem, no Recife, vista do alto ao anoitecer',
  'joao-pessoa-hora-azul.webp': 'Ilustração da praia do Cabo Branco, em João Pessoa, ao anoitecer',
  'campina-grande-hora-azul.webp': 'Ilustração do Açude Velho, em Campina Grande, ao anoitecer',
  'belem-hora-azul.webp': 'Ilustração do mercado Ver-o-Peso, em Belém, ao anoitecer',
  'recife-bairro.webp': 'Ilustração de rua residencial no Recife, ao anoitecer',
  'joao-pessoa-bairro.webp': 'Ilustração de rua residencial em João Pessoa, ao anoitecer',
  'campina-grande-bairro.webp': 'Ilustração de rua residencial em Campina Grande, ao anoitecer',
  'belem-bairro.webp': 'Ilustração de rua residencial em Belém, ao anoitecer',
  'joao-pessoa-hora-azul-larga.webp': 'Ilustração da praia do Cabo Branco, em João Pessoa, ao anoitecer',
  'campina-grande-hora-azul-larga.webp': 'Ilustração do Açude Velho, em Campina Grande, ao anoitecer',
  'belem-hora-azul-larga.webp': 'Ilustração do mercado Ver-o-Peso, em Belém, ao anoitecer',
  'belem-ver-o-peso.webp': 'Mercado Ver-o-Peso à beira da baía, em Belém',
  'joao-pessoa.webp': 'Farol do Cabo Branco em João Pessoa',
  'campina-grande.webp': 'Açude Velho em Campina Grande',
  'belem.webp': 'Mercado Ver-o-Peso em Belém',
  'semog-logo-light.svg': 'Semog',
  'semog-one.webp': 'Monitor exibindo o ERP Semog One em português',
  'c-prestacao.webp': 'Documentos de vidro flutuando em um feixe de luz azul',
  'c-garante.webp': 'Moedas e barras de vidro sobre superfície azul refletiva',
  'c-app.webp': 'Detalhe macro de um smartphone com reflexos azuis',
  'c-one.webp': 'Cubo de camadas de vidro brilhando em azul',
  'c-chave.webp':
    'Chave de vidro flutuando em luz azul, símbolo da administração completa de condomínios',
  // ---- Vídeos (_reference/assets/video/) ----
  'hero.mp4':
    'Vídeo do hero: dolly lento sobre três torres residenciais à noite, com neblina e janelas acendendo',
  'garante.mp4':
    'Vídeo do Semog Garante: escudo de vidro protegendo uma maquete de três torres residenciais',
  // ---- Telas do aplicativo (public/app-screens/) ----
  'app-inicio.webp': 'Tela inicial do aplicativo Semog, com atalhos para Portaria e Área do condômino',
  'app-encomenda.webp': 'Detalhe de uma encomenda no aplicativo Semog, com QR code para retirada',
  // ---- Semog Experience (bucket) ----
  'experience-hero.webp':
    'Grupo alongando o corpo na areia da praia ao nascer do sol',
  'experience-local.webp':
    'Vista aérea da orla de João Pessoa com a falésia do Cabo Branco ao fundo',
  'experience-2025-poster.webp':
    'Jogada de beach tennis na areia durante o Semog Experience 2025',
  'experience-2025.mp4':
    'Vídeo com os melhores momentos do Semog Experience 2025, em João Pessoa',
  // Uma por atividade da programação (`EXPERIENCE_EVENT.schedule[].image`).
  // São imagens da MODALIDADE, não dos professores: as fotos de Paloma, Igor e
  // Assis ainda não chegaram (24/08/2026) e a decisão do cliente foi subir com
  // a modalidade e trocar depois, arquivo por arquivo, sem tocar em componente.
  // São TRÊS: o alongamento saiu da grade em 14/09/2026 e a foto dele foi
  // embora junto — entrada de mídia sem atividade é alt que ninguém lê.
  'experience-pilates.webp':
    'Turma de pilates sobre tapetes na areia da praia ao nascer do sol, com a instrutora orientando o movimento',
  'experience-funcional.webp':
    'Grupo em treino funcional na areia da praia ao nascer do sol, puxando elásticos de resistência com o treinador à frente',
  'experience-yoga.webp':
    'Turma de yoga em pose do guerreiro na areia da praia, de frente para o sol nascendo sobre o mar',
  // ---- Superlógica Next 2026 / G20 Condo (bucket) ----
  'g20-next-2026.mp4':
    'Vídeo do Superlógica Next 2026: bastidores do evento e a entrega do G20 Condo à Semog',
  'g20-next-2026-poster.webp': 'Primeiro quadro do vídeo do Superlógica Next 2026',
  'g20-next-2026-01.webp':
    'Time da Semog diante do painel do Superlógica Next 2026, com a chamada "O futuro bate à porta"',
  'g20-next-2026-02.webp':
    'Equipe da Semog no palco do Superlógica Next 2026 segurando a placa do G20 Condo, com o logotipo da empresa no telão',
  'g20-next-2026-03.webp':
    'Representantes das administradoras do G20 Condo reunidas no palco do Superlógica Next 2026',
}

/**
 * Dimensões intrínsecas de cada imagem (`sharp` calcula no upload do Payload;
 * aqui é um port 1:1 — conferido via `GET /api/media` em produção, 24/07/2026).
 *
 * Sem isso, `img()` devolveria só `{url, alt}` e `ImageMedia`
 * (`src/components/Media/ImageMedia.tsx`) cairia no fallback genérico
 * `width ?? 1200`/`height ?? 800` pra TODA imagem não-`fill` do site — a
 * comparação de fidelidade (Task 5, Step 9) pegou exatamente isso: `<img>`
 * com `width`/`height` (logo `srcset` do `next/image`) diferentes dos de
 * produção em `/` (app-encomenda.webp) e `/solucoes` (residencial.webp).
 * Vídeos (`.mp4`) e o logo (`.svg`) não têm dimensão no Payload (`null`) e só
 * são usados via `fill`/`<video>` (não passam por este fallback) — por isso
 * ficam de fora deste mapa.
 */
const DIMENSIONS_BY_FILENAME: Record<string, { width: number; height: number }> = {
  // Atividades da programação: geradas em 16:9 e exportadas em 1600x900.
  'experience-pilates.webp': { width: 1600, height: 900 },
  'experience-funcional.webp': { width: 1600, height: 900 },
  'experience-yoga.webp': { width: 1600, height: 900 },
  'hero-towers.webp': { width: 2048, height: 1152 },
  'residencial.webp': { width: 2048, height: 1536 },
  'comercial.webp': { width: 2400, height: 1792 },
  'associacoes.webp': { width: 2400, height: 1792 },
  'incorporadoras.webp': { width: 2048, height: 1152 },
  'garante.webp': { width: 2048, height: 2048 },
  'prestacao-contas.webp': { width: 2688, height: 1520 },
  'app-phone.webp': { width: 1744, height: 2336 },
  'equipe.webp': { width: 2400, height: 1792 },
  'blog-lazer.webp': { width: 2048, height: 1152 },
  'blog-financas.webp': { width: 2752, height: 1536 },
  'recife.webp': { width: 1536, height: 2048 },
  'equipe-semog-praia.webp': { width: 2560, height: 1685 },
  'recife-igreja.webp': { width: 1920, height: 2715 },
  'recife-boa-viagem.webp': { width: 1920, height: 1280 },
  'joao-pessoa-cabo-branco.webp': { width: 1920, height: 1280 },
  'campina-grande-acude-velho.webp': { width: 1920, height: 1440 },
  'recife-hora-azul.webp': { width: 1536, height: 1024 },
  'recife-boa-viagem-hora-azul.webp': { width: 1536, height: 1024 },
  'joao-pessoa-hora-azul.webp': { width: 1200, height: 1024 },
  'campina-grande-hora-azul.webp': { width: 1200, height: 1024 },
  'belem-hora-azul.webp': { width: 1200, height: 1024 },
  'recife-bairro.webp': { width: 1536, height: 1024 },
  'joao-pessoa-bairro.webp': { width: 1536, height: 1024 },
  'campina-grande-bairro.webp': { width: 1536, height: 1024 },
  'belem-bairro.webp': { width: 1536, height: 1024 },
  'joao-pessoa-hora-azul-larga.webp': { width: 1536, height: 1024 },
  'campina-grande-hora-azul-larga.webp': { width: 1536, height: 1024 },
  'belem-hora-azul-larga.webp': { width: 1536, height: 1024 },
  'belem-ver-o-peso.webp': { width: 1920, height: 1280 },
  'joao-pessoa.webp': { width: 1536, height: 2048 },
  'campina-grande.webp': { width: 1536, height: 2048 },
  'belem.webp': { width: 1536, height: 2048 },
  'semog-one.webp': { width: 2336, height: 1744 },
  'c-prestacao.webp': { width: 2400, height: 1792 },
  'c-garante.webp': { width: 2400, height: 1792 },
  'c-app.webp': { width: 2400, height: 1792 },
  'c-one.webp': { width: 2400, height: 1792 },
  'c-chave.webp': { width: 2752, height: 1536 },
  'app-inicio.webp': { width: 532, height: 1187 },
  'app-encomenda.webp': { width: 532, height: 1187 },
  // Fotos do Superlógica Next 2026: exportadas em 1600x900. As do corpo do
  // post entram por `PostImage` (sem `fill`), então precisam da dimensão real
  // aqui — senão caem no fallback 1200x800 e o `next/image` reserva um espaço
  // com proporção errada. O poster do vídeo fica de fora pela mesma razão que
  // os `.mp4`: é lido cru no atributo `poster`, nunca pelo `next/image`.
  'g20-next-2026-01.webp': { width: 1600, height: 900 },
  'g20-next-2026-02.webp': { width: 1600, height: 900 },
  'g20-next-2026-03.webp': { width: 1600, height: 900 },
}

/**
 * Arquivos servidos do próprio repositório (`public/`) em vez do bucket.
 *
 * `garante.mp4` saiu do Supabase em 30/07/2026 por dois motivos medidos: o
 * arquivo no bucket era o export cru (1080p a 9,7 Mbps, **7,3 MB** para 6
 * segundos de loop decorativo) e o bucket responde mais devagar que a CDN da
 * Vercel (TTFB 464ms × 210ms). A versão local tem 272 KB — 27× menor, sem
 * diferença visível atrás do gradiente da banda.
 *
 * Mesma ressalva do `/hero/:file*.mp4` em `next.config.ts`: o nome é semântico,
 * não versionado por hash, e o arquivo vai com cache imutável de 1 ano. Para
 * trocar o clipe, **renomear o arquivo** e atualizar o caminho aqui — sobrepor
 * o mesmo nome deixaria visitantes recorrentes com o clipe antigo por até 1 ano.
 */
const LOCAL_BY_FILENAME: Record<string, string> = {
  'garante.mp4': '/media/garante.mp4',
  // As fotos das atividades nascem no repositório (não passaram pelo seed do
  // bucket, que era do Payload). Servidas de `/public`, entram no build e no
  // CDN da Vercel junto com o resto — e trocar a imagem de uma atividade é
  // substituir o arquivo, sem credencial de storage no meio.
  'experience-pilates.webp': '/media/experience/experience-pilates.webp',
  'equipe-semog-praia.webp': '/media/equipe/equipe-semog-praia.webp',
  // Fotos reais, com licença livre. Autores e licenças em `content/creditos.ts`.
  'recife-igreja.webp': '/media/cidades/recife-igreja.webp',
  'recife-boa-viagem.webp': '/media/cidades/recife-boa-viagem.webp',
  'joao-pessoa-cabo-branco.webp': '/media/cidades/joao-pessoa-cabo-branco.webp',
  'campina-grande-acude-velho.webp': '/media/cidades/campina-grande-acude-velho.webp',
  // Criadas com IA a partir de fotos reais dos lugares; a página diz isso.
  'recife-hora-azul.webp': '/media/cidades/recife-hora-azul.webp',
  'recife-boa-viagem-hora-azul.webp': '/media/cidades/recife-boa-viagem-hora-azul.webp',
  'joao-pessoa-hora-azul.webp': '/media/cidades/joao-pessoa-hora-azul.webp',
  'campina-grande-hora-azul.webp': '/media/cidades/campina-grande-hora-azul.webp',
  'belem-hora-azul.webp': '/media/cidades/belem-hora-azul.webp',
  'recife-bairro.webp': '/media/cidades/recife-bairro.webp',
  'joao-pessoa-bairro.webp': '/media/cidades/joao-pessoa-bairro.webp',
  'campina-grande-bairro.webp': '/media/cidades/campina-grande-bairro.webp',
  'belem-bairro.webp': '/media/cidades/belem-bairro.webp',
  'joao-pessoa-hora-azul-larga.webp': '/media/cidades/joao-pessoa-hora-azul-larga.webp',
  'campina-grande-hora-azul-larga.webp': '/media/cidades/campina-grande-hora-azul-larga.webp',
  'belem-hora-azul-larga.webp': '/media/cidades/belem-hora-azul-larga.webp',
  'belem-ver-o-peso.webp': '/media/cidades/belem-ver-o-peso.webp',
  'experience-funcional.webp': '/media/experience/experience-funcional.webp',
  'experience-yoga.webp': '/media/experience/experience-yoga.webp',
}

/** Monta `{url, alt, width?, height?}` (o shape que `Media` aceita) a partir do filename já semeado no bucket. */
export function img(file: string): { url: string; alt: string; width?: number; height?: number } {
  const alt = ALT_BY_FILENAME[file]
  if (alt === undefined) {
    throw new Error(`content/media: alt não mapeado para "${file}" — adicione em ALT_BY_FILENAME`)
  }
  const dims = DIMENSIONS_BY_FILENAME[file]
  const url = LOCAL_BY_FILENAME[file] ?? BASE + file
  return { url, alt, ...(dims ? { width: dims.width, height: dims.height } : {}) }
}
