import type { NomeAnimacao } from "@/palco/boneco";
import type { Categoria, Imagem, Status, Texto } from "./tipos";

/** Textos da interface e das seções. Cada entrada existe em português e inglês. */

const t = (pt: string, en: string): Texto => ({ pt, en });

export const NOME_MARCA = "TITANIA Studios";

export const META = {
  titulo: t("TITANIA Studios — Jogos, Aplicações Web e Sistemas", "TITANIA Studios — Games, Web Apps & Systems"),
  descricao: t(
    "Portfólio interativo da TITANIA Studios. Desenvolvimento full-stack, sites e lojas digitais, jogos e modelagem 3D, UI/UX, bots de Discord e integrações de APIs.",
    "Interactive portfolio of TITANIA Studios. Full-stack web development, websites and digital stores, games and 3D modeling, UI/UX, Discord bots, and API integrations.",
  ),
};

export const UI = {
  pularConteudo: t("Ir para o conteúdo", "Skip to content"),
  menu: t("Menu", "Menu"),
  fechar: t("Fechar", "Close"),
  inicio: t("Início", "Home"),
  sobre: t("Sobre", "About"),
  especialidades: t("Especialidades", "Specialties"),
  projetos: t("Projetos", "Projects"),
  navegacao: t("Navegação principal", "Main navigation"),
  capitulos: t("Capítulos da página", "Page chapters"),
  encerramento: t("Encerramento", "Closing"),
  idioma: t("Idioma", "Language"),
  somLigar: t("Ligar som", "Turn sound on"),
  somDesligar: t("Desligar som", "Turn sound off"),
  qualidade: t("Qualidade gráfica", "Graphics quality"),
  qualidades: {
    auto: t("Automática", "Automatic"),
    alta: t("Alta", "High"),
    media: t("Média", "Medium"),
    baixa: t("Baixa", "Low"),
    estatica: t("Sem 3D", "No 3D"),
  },
  pularAbertura: t("Pular abertura", "Skip intro"),
  voltarInicio: t("Voltar ao topo", "Back to top"),
  todosProjetos: t("Todos os projetos", "All projects"),
  direitos: t("Todos os direitos reservados.", "All rights reserved."),
  redes: t("Redes", "Social"),
  telaCheia: t("Abrir em tela cheia", "Open full screen"),
  ampliar: t("Ampliar", "Zoom in"),
  reduzir: t("Reduzir", "Zoom out"),
  anterior: t("Anterior", "Previous"),
  proxima: t("Próxima", "Next"),
  reproduzir: t("Reproduzir", "Play"),
  pausar: t("Pausar", "Pause"),
  imagemDe: t("Imagem {a} de {b}", "Image {a} of {b}"),
  origem: {
    jogo: t("Captura do jogo", "In-game capture"),
    projeto: t("Arte do projeto", "Project artwork"),
    site: t("Captura do site", "Website capture"),
    discord: t("Captura do Discord", "Discord capture"),
  },
};

export const STATUS: Record<Status, Texto> = {
  "no-ar": t("No ar", "Live"),
  "em-testes": t("Em testes", "In testing"),
  concluido: t("Concluído", "Completed"),
  "em-obra": t("Em produção", "In production"),
};

export const CATEGORIA: Record<Categoria | "todos", Texto> = {
  todos: t("Todos", "All"),
  roblox: t("Roblox", "Roblox"),
  sistemas: t("Sistemas", "Systems"),
  construcoes: t("Construções", "Builds"),
  interfaces: t("Interfaces", "Interfaces"),
  design: t("Design", "Design"),
  websites: t("Websites", "Websites"),
  discord: t("Discord", "Discord"),
  automacoes: t("Automações", "Automation"),
};

export const CAPA = {
  titulo: t("Jogos, aplicações web e sistemas conectados.", "Games, web apps and connected systems."),
  texto: t(
    "À frente da TITANIA Studios, projeto e desenvolvo experiências digitais completas — de jogos e mundos 3D a plataformas web, lojas virtuais, interfaces e automações integradas.",
    "At TITANIA Studios, I design and engineer complete digital experiences — from games and 3D worlds to web platforms, online stores, interfaces, and integrated automation.",
  ),
  explorar: t("Explorar projetos", "Explore projects"),
  conhecer: t("Conhecer especialidades", "See specialties"),
  role: t("Role para explorar", "Scroll to explore"),
};

export const SOBRE = {
  titulo: t("Engenharia criativa de ponta a ponta.", "Creative engineering from end to end."),
  paragrafos: [
    t(
      "TITANIA Studios é o estúdio independente com que assino meus trabalhos. Atuo entre engenharia de jogos, modelagem 3D, design de interfaces e desenvolvimento full-stack — transitando de Luau e Blender para TypeScript, Next.js e bancos de dados para entregar produtos completos, sólidos e bem acabados.",
      "TITANIA Studios is the independent studio behind my work. I operate across game engineering, 3D modeling, UI design, and full-stack web development — moving from Luau and Blender to TypeScript, Next.js, and databases to deliver complete, polished products.",
    ),
    t(
      "O que mais gosto de construir são ecossistemas digitais vivos: interfaces responsivas com identidade marcante, ambientes 3D otimizados, sistemas seguros no servidor e integrações em tempo real onde web, jogos, lojas e comunidades funcionam como uma única plataforma.",
      "What I enjoy building most are living digital ecosystems: responsive interfaces with a distinct visual identity, optimized 3D environments, secure server-side systems, and real-time integrations where web apps, games, stores, and communities work as one unified platform.",
    ),
  ],
  processoTitulo: t("Método de trabalho", "How I work"),
  processo: [
    {
      titulo: t("Diagnóstico técnico", "Technical discovery"),
      texto: t("Antes de escrever código ou modelar, mapeio requisitos, gargalos, dependências e métricas de referência do projeto.", "Before writing code or modeling, I map requirements, bottlenecks, dependencies, and baseline project metrics."),
      imagem: "roblox/projeto/arena-topo",
      alt: t("Planta da arena vista de cima", "Top view of the arena plan"),
    },
    {
      titulo: t("Arquitetura e protótipo", "Architecture & prototyping"),
      texto: t("Estruturo o projeto em plantas, fluxos e prévias visuais para validar escopo, proporção e experiência antes da execução.", "I structure the project into blueprints, flows, and visual previews to validate scope, proportions, and UX before execution."),
      imagem: "roblox/projeto/patio-planta",
      alt: t("Planta cotada do pátio de formaturas", "Dimensioned plan of the parade ground"),
    },
    {
      titulo: t("Implementação incremental", "Incremental delivery"),
      texto: t("Desenvolvo em etapas versionadas e reversíveis, preservando estabilidade, desempenho e fidelidade visual a cada entrega.", "I build in versioned, reversible milestones, preserving stability, performance, and visual fidelity at every step."),
      imagem: "roblox/fotos/arena-ruinas",
      alt: t("Prédio em ruínas da arena dentro do jogo", "The arena's ruined building inside the game"),
    },
    {
      titulo: t("Auditoria e otimização", "Auditing & optimization"),
      texto: t("Valido o resultado com indicadores reais — desempenho, responsividade, fluidez e comportamento em produção — antes de concluir.", "I validate the outcome against real indicators — performance, responsiveness, frame rate, and production behavior — before shipping."),
      imagem: "roblox/fotos/patio-frente",
      alt: t("Pátio de formaturas pronto no jogo", "Finished parade ground in the game"),
    },
  ],
  ferramentasTitulo: t("Stack e ferramentas", "Stack & tools"),
  ferramentasDica: t("Selecione uma tecnologia para ver como a utilizo nos projetos.", "Select a technology to see how I use it across projects."),
  ferramentas: [
    { nome: "Roblox Studio", onde: t("Desenvolvimento de jogos, iluminação, level design e sistemas completos em produção.", "Game development, lighting, level design, and full production systems.") },
    { nome: "Luau", onde: t("Arquitetura cliente-servidor, sistemas de combate, permissões, economia, UI e animações procedurais.", "Client-server architecture, combat systems, permissions, economy, UI, and procedural animations.") },
    { nome: "Blender", onde: t("Modelagem 3D de cenários, arquitetura, props, armas e ativos otimizados para tempo real.", "3D modeling for environments, architecture, props, weapons, and real-time optimized assets.") },
    { nome: "Python", onde: t("Automação de pipelines 3D, geradores procedurais de geometria e validadores de física.", "3D pipeline automation, procedural geometry generators, and physics validators.") },
    { nome: "TypeScript", onde: t("Aplicações web full-stack, APIs tipadas, bots serverless e experiências interativas em WebGL.", "Full-stack web apps, typed APIs, serverless bots, and interactive WebGL experiences.") },
    { nome: "JavaScript", onde: t("Automação, ferramentas de build, testes automatizados de navegador e scripts de integração.", "Automation, build tooling, automated browser testing, and integration scripts.") },
    { nome: "React", onde: t("Interfaces modernas, componentes reutilizáveis e painéis interativos de alta fluidez.", "Modern interfaces, reusable component systems, and fluid interactive dashboards.") },
    { nome: "Next.js", onde: t("Plataformas web, lojas digitais, sistemas com autenticação e portfólios de alto desempenho.", "Web platforms, digital stores, authenticated systems, and high-performance portfolios.") },
    { nome: "Node.js", onde: t("Serviços backend, bots de Discord, webhooks assinados e pipelines de processamento de mídia.", "Backend services, Discord bots, signed webhooks, and media processing pipelines.") },
    { nome: "Supabase", onde: t("Banco de dados PostgreSQL, controle de acesso, registro de auditoria e autenticação.", "PostgreSQL databases, access control, audit trails, and authentication.") },
    { nome: "Git", onde: t("Controle de versão estruturado, pontos de recuperação seguros e evolução contínua.", "Structured version control, safe recovery points, and continuous iteration.") },
    { nome: "GitHub", onde: t("Gestão de repositórios, documentação técnica e organização de entregas.", "Repository management, technical documentation, and release workflows.") },
    { nome: "Vercel", onde: t("Deploy em produção, entrega global em borda e hospedagem de aplicações Next.js.", "Production deployments, global edge delivery, and hosting for Next.js applications.") },
  ],
};

export const ESPECIALIDADES = {
  titulo: t("Sete frentes de atuação", "Seven core capabilities"),
  texto: t("Cada disciplina abaixo traz uma demonstração interativa construída a partir de projetos reais.", "Each discipline below features an interactive showcase built from real production work."),
  verProjeto: t("Ver o projeto", "See the project"),
  itens: {
    roblox: {
      titulo: t("Engenharia Roblox & Luau", "Roblox & Luau Engineering"),
      texto: t("Sistemas autoritativos no servidor com foco em segurança, sincronização e resposta limpa. Teste uma regra real de controle de acesso.", "Server-authoritative systems built for security, sync, and crisp feedback. Test a real access-control rule below."),
      projeto: "controle-de-acesso",
    },
    construcao: {
      titulo: t("Modelagem 3D & Level Design", "3D Modeling & Level Design"),
      texto: t("Cenários, interiores e ativos modelados no Blender com precisão de escala e otimização de performance. Arraste o comparador.", "Environments, interiors, and assets modeled in Blender with exact scale and performance optimization. Drag the slider."),
      projeto: "patio-de-formaturas",
    },
    interfaces: {
      titulo: t("UI/UX & Interfaces Responsivas", "UI/UX & Responsive Interfaces"),
      texto: t("Design de telas focado em legibilidade, hierarquia e ergonomia tanto em monitores amplos quanto no toque mobile. Alterne o aparelho.", "Screen design focused on clarity, hierarchy, and ergonomics across wide monitors and mobile touchscreens. Switch devices."),
      projeto: "interfaces-do-eb",
    },
    design: {
      titulo: t("Identidade Visual & Direção de Arte", "Visual Identity & Art Direction"),
      texto: t("Logotipos, sistemas gráficos, emblemas, banners e materiais visuais criados com linguagem consistente.", "Logos, graphic systems, badges, banners, and visual assets crafted with a cohesive identity."),
      projeto: "interfaces-do-eb",
    },
    discord: {
      titulo: t("Bots & Ecossistemas Discord", "Discord Bots & Communities"),
      texto: t("Bots serverless com comandos slash, painéis interativos, verificação de contas e automação de cargos em tempo real.", "Serverless bots with slash commands, interactive panels, account verification, and real-time role automation."),
      projeto: "bot-do-discord",
    },
    web: {
      titulo: t("Aplicações Web & E-commerce", "Web Apps & E-Commerce"),
      texto: t("Sites modernos, lojas virtuais e painéis administrativos com foco em velocidade, SEO e experiência desktop/mobile.", "Modern websites, online stores, and admin panels built for speed, SEO, and seamless desktop/mobile UX."),
      projeto: "imp-store",
    },
    automacao: {
      titulo: t("APIs & Integrações Multiplataforma", "APIs & Cross-Platform Integrations"),
      texto: t("Arquiteturas conectadas que sincronizam dados, permissões e eventos entre web, jogos e Discord automaticamente.", "Connected architectures that synchronize data, permissions, and events across web, games, and Discord automatically."),
      projeto: "site-eb-da-nata",
    },
  },
};

/** Demonstração do portão: cada passo existe no script do servidor (Portoes12EB e seu módulo Acesso). */
export const PORTAO = {
  pergunta: t("Quem pode abrir este portão?", "Who can open this gate?"),
  escolha: t("Patente de quem aperta o botão", "Rank of the person pressing the button"),
  civil: t("Civil", "Civilian"),
  sargento: t("3º Sargento", "3rd Sergeant"),
  passos: {
    segurar: t("Segura o botão por 2,5 s", "Holds the button for 2.5 s"),
    distancia: t("O servidor confere a distância", "The server checks distance"),
    time: t("Time autorizado", "Authorized team"),
    nivel: t("Patente mínima: 3º Sargento", "Minimum rank: 3rd Sergeant"),
  },
  recusado: t("Portão fechado. O civil recebe o aviso de que só 3º Sargento ou superior abre.", "Gate stays closed. The civilian is told that only a 3rd Sergeant or above can open it."),
  aberto: t("Portão aberto por 10,55 segundos. Quem está a pé passa, e ele fecha sozinho.", "Gate open for 10.55 seconds. Anyone on foot walks through, then it closes by itself."),
  nota: t("Sequência lida do script do jogo. A gravação de cada patente entra aqui assim que for feita.", "Sequence read from the game script. The recording for each rank goes here once it is made."),
  notaVideo: t("Gravação feita no jogo.", "Recorded in the game."),
  codigo: t("Regra no servidor", "Server rule"),
};

/** Quando existirem, coloque os vídeos em originais/roblox/portao/ e troque null pelo caminho. */
export const VIDEOS_DO_PORTAO: { civil: string | null; sargento: string | null } = { civil: null, sargento: null };

export const APARELHOS = {
  escolha: t("Aparelho", "Device"),
  pc: t("Computador", "Computer"),
  celular: t("Celular", "Phone"),
  telas: [
    {
      nome: t("Servidores privados", "Private servers"),
      pc: "roblox/interface/servidores-pc",
      celular: "roblox/interface/servidores-celular-meu",
      nota: t("No celular os botões ficam na altura do polegar e a arte encolhe para não empurrar o texto.", "On a phone the buttons sit at thumb height and the artwork shrinks so it never pushes the text."),
    },
    {
      nome: t("Escolha de divisão", "Division picker"),
      pc: "roblox/interface/divisao-pc",
      celular: "roblox/interface/divisao-celular",
      nota: t("Seis divisões cabem no monitor. No celular a lista rola e cada linha ganha altura.", "Six divisions fit on a monitor. On a phone the list scrolls and each row gets taller."),
    },
  ],
};

export const COMANDOS = {
  escolha: t("Comandos do bot", "Bot commands"),
  lista: [
    { nome: "/verificar", faz: t("Liga a conta do Discord à conta do Roblox e entrega os cargos no mesmo instante.", "Links the Discord account to the Roblox account and grants roles right away.") },
    { nome: "/ficha", faz: t("Mostra patente, divisão e histórico do militar.", "Shows a member's rank, division and history.") },
    { nome: "/cdp", faz: t("Diz quanto falta para a próxima promoção ser possível.", "Tells how long until the next promotion is possible.") },
    { nome: "/promover", faz: t("Promove respeitando prazo e hierarquia. Vale no jogo e no site no mesmo pedido.", "Promotes within time and hierarchy rules. Applies to the game and website in the same request.") },
    { nome: "/rebaixar", faz: t("Rebaixa e registra responsável e motivo.", "Demotes and records author and reason.") },
    { nome: "/punir", faz: t("Aplica uma das punições oficiais e publica no canal, com botão para revogar.", "Applies an official penalty and posts it to the channel, with a revoke button.") },
    { nome: "/cargos", faz: t("Corrige os cargos do servidor conforme a patente atual.", "Fixes server roles to match the current rank.") },
    { nome: "/configurar", faz: t("Abre as opções de canais, textos e cargos exigidos.", "Opens options for channels, texts and required roles.") },
  ],
};

export const CADEIA = {
  iniciar: t("Promover um soldado", "Promote a soldier"),
  repetir: t("Promover de novo", "Promote again"),
  passos: [
    { nome: t("Site", "Website"), faz: t("O oficial promove. O banco grava data, responsável e motivo.", "The officer promotes. The database stores date, author and reason.") },
    { nome: t("Grupo do Roblox", "Roblox group"), faz: t("O site troca o cargo pela API oficial.", "The website changes the role through the official API.") },
    { nome: t("Jogo", "Game"), faz: t("O servidor lê o cargo novo e libera farda, salário e portões.", "The server reads the new role and unlocks uniform, pay and gates.") },
    { nome: t("Discord", "Discord"), faz: t("O bot ajusta os cargos do servidor e registra no canal.", "The bot updates server roles and logs it to the channel.") },
  ],
};

export const MOVIMENTO = {
  nome: t("Em movimento", "In motion"),
  filmeTitulo: t("A entrada do EB da NATA", "Entering EB da NATA"),
  filmeTexto: t(
    "O carregamento vira cena, o personagem acorda no próprio quarto e sai para a cidade. É o que um civil vê antes de começar a jogar.",
    "Loading becomes a scene, the character wakes up in their own room and walks out into the city. It is what a civilian sees before playing.",
  ),
  capitulos: t("Capítulos do vídeo", "Video chapters"),
  telaCheia: t("Tela cheia", "Full screen"),
  animacoesTitulo: t("Seis peças e nenhum cotovelo", "Six pieces and no elbows"),
  animacoesTexto: t(
    "O corpo R6 do Roblox não dobra braço nem perna. Para parecer natural, o movimento passa pelo corpo todo. Estes rodam com os números do próprio jogo.",
    "Roblox's R6 body can't bend an arm or a leg. To look natural, movement has to travel through the whole body. These run on the game's own numbers.",
  ),
  escolha: t("Escolha a animação", "Choose an animation"),
  dica: t("Arraste para girar.", "Drag to spin."),
  girarEsquerda: t("Girar para a esquerda", "Spin left"),
  girarDireita: t("Girar para a direita", "Spin right"),
  animacoes: [
    {
      id: "acordar",
      curto: t("Acordar", "Wake up"),
      nome: t("Acordar na cama", "Waking up in bed"),
      texto: t("Senta na beirada, busca o chão com os pés e levanta. A cena se ajusta à altura e à largura de cada beliche.", "Sits on the edge, finds the floor and stands up. The scene adapts to the height and width of each bunk."),
      alt: t("Boneco R6 levantando de uma cama", "R6 figure getting out of bed"),
    },
    {
      id: "banco",
      curto: t("Sentar", "Sit"),
      nome: t("Sentar no banco", "Sitting on a bench"),
      texto: t("Mede o encosto antes de apoiar as costas. Depois respira, ajeita o peso e olha para os lados.", "Measures the backrest before leaning on it. Then it breathes, shifts its weight and looks around."),
      alt: t("Boneco R6 sentado em um banco com encosto", "R6 figure sitting on a bench with a backrest"),
    },
    {
      id: "chao",
      curto: t("Sentar no chão", "Sit on the floor"),
      nome: t("Sentar no chão", "Sitting on the floor"),
      texto: t("As palmas procuram o chão atrás do corpo e as pernas descansam em V. Nenhuma peça atravessa o piso.", "The palms look for the floor behind the body and the legs rest in a V. No piece goes through the ground."),
      alt: t("Boneco R6 sentado no chão, apoiado nas mãos", "R6 figure sitting on the floor, leaning on its hands"),
    },
    {
      id: "cafe",
      curto: t("Tomar café", "Drink coffee"),
      nome: t("Tomar café", "Drinking coffee"),
      texto: t("A xícara inclina até a borda encostar na boca, e a cabeça acompanha o gole.", "The cup tilts until its rim meets the mouth, and the head follows the sip."),
      alt: t("Boneco R6 levando uma xícara à boca", "R6 figure raising a cup to its mouth"),
    },
    {
      id: "atendente",
      curto: t("Atender", "Serve"),
      nome: t("Atender no balcão", "Serving at the counter"),
      texto: t("Acena para o cliente, vira para a máquina, tira o café e entrega. Cada passo compensa o braço curto.", "Waves at the customer, turns to the machine, makes the coffee and hands it over. Each step makes up for the short arm."),
      alt: t("Boneco R6 atendendo entre um balcão e uma máquina de café", "R6 figure serving between a counter and a coffee machine"),
    },
    {
      id: "arma",
      curto: t("Mirar e recarregar", "Aim and reload"),
      nome: t("Mirar e recarregar", "Aiming and reloading"),
      texto: t("As mãos seguem o fuzil, e não o contrário. O tronco gira para o braço esquerdo alcançar o carregador.", "The hands follow the rifle, not the other way round. The torso turns so the left arm can reach the magazine."),
      alt: t("Boneco R6 mirando com um fuzil", "R6 figure aiming a rifle"),
    },
  ] satisfies { id: NomeAnimacao; curto: Texto; nome: Texto; texto: Texto; alt: Texto }[],
};

export const GALERIA = {
  titulo: t("Projetos", "Projects"),
  filtros: t("Filtrar projetos", "Filter projects"),
  contagem: t("{n} projetos", "{n} projects"),
  contagemUm: t("1 projeto", "1 project"),
};

export const FIM = {
  titulo: t("Pronto para o próximo projeto.", "Ready for the next build."),
  texto: t("Arraste o símbolo para interagir.", "Drag the symbol to interact."),
  parado: t("Obrigado por visitar a TITANIA Studios.", "Thanks for visiting TITANIA Studios."),
};

export const PAGINA = {
  participacao: t("Minha participação", "My part"),
  problema: t("O problema", "The problem"),
  solucao: t("A solução", "The solution"),
  funcionalidades: t("O que faz", "What it does"),
  tecnologias: t("Feito com", "Built with"),
  categoria: t("Categoria", "Category"),
  situacao: t("Situação", "Status"),
  galeria: t("Imagens", "Images"),
  videos: t("Em movimento", "In motion"),
  aparelhos: t("Nos aparelhos", "On devices"),
  aparelhosDica: t("Arraste para girar.", "Drag to spin."),
  modelo: t("O modelo de verdade", "The actual model"),
  modeloDica: t("Este é o arquivo usado no jogo. Arraste para girar.", "This is the file used in the game. Drag to spin."),
  comparacao: t("Do projeto ao jogo", "From design to game"),
  demonstracao: t("Experimente", "Try it"),
  creditos: t("Créditos", "Credits"),
  proximo: t("Próximo projeto", "Next project"),
};

export const PERDIDA = {
  titulo: t("Esta página se desmontou.", "This page came apart."),
  texto: t("O endereço não existe ou mudou. Arraste as peças, ou volte para o início.", "The address doesn't exist or has moved. Drag the pieces around, or go back home."),
  remontar: t("Remontar o símbolo", "Put it back together"),
  voltar: t("Voltar ao início", "Back to home"),
};

/** Artes mostradas na especialidade de design gráfico. */
export const ARTES: (Imagem & { nome: Texto })[] = [
  { arquivo: "arte/eb-logo", nome: t("Logotipo do jogo", "Game logo"), alt: t("Logotipo verde e dourado do Exército Brasileiro da NATA", "Green and gold Exército Brasileiro da NATA logo"), origem: "projeto" },
  { arquivo: "arte/passes", nome: t("Passes da loja", "Shop passes"), alt: t("Quatro emblemas circulares: Passe Operacional, Passe Elite, Moto Exclusiva e Rádio", "Four round badges: Operational Pass, Elite Pass, Exclusive Motorbike and Radio"), origem: "jogo" },
  { arquivo: "arte/cartaz-cafeteria", nome: t("Materiais da cafeteria", "Café print material"), alt: t("Folha com letreiro, cardápio e rótulos da cafeteria", "Sheet with the café's sign, menu and labels"), origem: "projeto" },
];

/** Imagens usadas fora dos projetos: entram na otimização junto com as demais. */
export const EXTRAS: string[] = [
  ...SOBRE.processo.map((p) => p.imagem),
  ...ARTES.map((a) => a.arquivo),
  ...APARELHOS.telas.flatMap((x) => [x.pc, x.celular]),
];
