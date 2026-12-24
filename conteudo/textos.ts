import type { NomeAnimacao } from "@/palco/boneco";
import type { Categoria, Imagem, Status, Texto } from "./tipos";

/** Textos da interface e das seções. Cada entrada existe em português e inglês. */

const t = (pt: string, en: string): Texto => ({ pt, en });

export const NOME_MARCA = "TITANIA Studios";

export const META = {
  titulo: t("TITANIA Studios: jogos, sites e sistemas", "TITANIA Studios: games, websites and systems"),
  descricao: t(
    "Portfólio interativo da TITANIA Studios. Jogos e sistemas no Roblox, construção 3D, interfaces, sites e bots de Discord, com projetos reais.",
    "Interactive portfolio of TITANIA Studios. Roblox games and systems, 3D building, interfaces, websites and Discord bots, all from real projects.",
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
  titulo: t("Jogos, sites e tudo que liga um ao outro.", "Games, websites and everything that connects them."),
  texto: t(
    "Sou o criador da TITANIA Studios. No meu maior projeto, uma promoção feita no site abre um portão dentro do jogo.",
    "I'm the creator behind TITANIA Studios. In my biggest project, a promotion made on the website opens a gate inside the game.",
  ),
  explorar: t("Explorar projetos", "Explore projects"),
  conhecer: t("Conhecer especialidades", "See specialties"),
  role: t("Role para desmontar", "Scroll to take it apart"),
};

export const SOBRE = {
  titulo: t("Eu monto as peças que faltam.", "I build the missing pieces."),
  paragrafos: [
    t(
      "TITANIA Studios é o nome com que assino meus trabalhos. Passo do Luau para o TypeScript e do Blender para o banco de dados porque os projetos pedem as quatro coisas.",
      "TITANIA Studios is the name I sign my work with. I move from Luau to TypeScript and from Blender to databases because the projects need all four.",
    ),
    t(
      "Gosto do ponto em que uma parte encontra a outra: a patente que vira acesso, a planta que vira cenário, o comando que vira cargo.",
      "I like the point where one part meets another: the rank that becomes access, the plan that becomes a place, the command that becomes a role.",
    ),
  ],
  processoTitulo: t("Como um projeto anda", "How a project moves"),
  processo: [
    {
      titulo: t("Meço o que já existe", "I measure what already exists"),
      texto: t("Antes de trocar qualquer coisa, conto peças, luzes, distâncias e dependências.", "Before changing anything, I count parts, lights, distances and dependencies."),
      imagem: "roblox/projeto/arena-topo",
      alt: t("Planta da arena vista de cima", "Top view of the arena plan"),
    },
    {
      titulo: t("Desenho e mostro", "I draw it and show it"),
      texto: t("A obra vira planta cotada e imagem. Só começo depois da aprovação.", "The build becomes a dimensioned plan and a picture. I only start after approval."),
      imagem: "roblox/projeto/patio-planta",
      alt: t("Planta cotada do pátio de formaturas", "Dimensioned plan of the parade ground"),
    },
    {
      titulo: t("Construo com volta garantida", "I build with a way back"),
      texto: t("Cada etapa tem cópia do que havia antes. Se não ficar bom, volta em minutos.", "Every step keeps a copy of what was there. If it isn't right, it goes back in minutes."),
      imagem: "roblox/fotos/arena-ruinas",
      alt: t("Prédio em ruínas da arena dentro do jogo", "The arena's ruined building inside the game"),
    },
    {
      titulo: t("Meço de novo", "I measure again"),
      texto: t("O mesmo número do começo diz se melhorou: peças a menos, nada piscando, rota possível.", "The same number from the start tells me if it improved: fewer parts, no flicker, a route that works."),
      imagem: "roblox/fotos/patio-frente",
      alt: t("Pátio de formaturas pronto no jogo", "Finished parade ground in the game"),
    },
  ],
  ferramentasTitulo: t("Ferramentas que uso", "Tools I use"),
  ferramentasDica: t("Escolha uma para ver onde ela entrou.", "Pick one to see where it was used."),
  ferramentas: [
    { nome: "Roblox Studio", onde: t("Onde o EB da NATA é montado, da iluminação aos scripts.", "Where EB da NATA is assembled, from lighting to scripts.") },
    { nome: "Luau", onde: t("Portões, arena, economia, missões e cinema de carregamento.", "Gates, arena, economy, missions and the loading film.") },
    { nome: "Blender", onde: t("Arena, pátio, ilha dos parkours e as doze armas.", "Arena, parade ground, parkour island and the twelve weapons.") },
    { nome: "Python", onde: t("Geradores de geometria e o validador de saltos dos parkours.", "Geometry generators and the parkour jump validator.") },
    { nome: "TypeScript", onde: t("Site do EB, bot do Discord e este portfólio.", "The EB website, the Discord bot and this portfolio.") },
    { nome: "JavaScript", onde: t("Primeira versão do bot e scripts de apoio.", "The bot's first version and helper scripts.") },
    { nome: "React", onde: t("Interfaces dos dois sites e deste portfólio.", "Interfaces of both websites and this portfolio.") },
    { nome: "Next.js", onde: t("Base do site do EB, da IMP Store e deste portfólio.", "Foundation of the EB site, IMP Store and this portfolio.") },
    { nome: "Node.js", onde: t("Bot do Discord e ferramentas de automação.", "Discord bot and automation tools.") },
    { nome: "Supabase", onde: t("Patentes, histórico e permissões do site do EB.", "Ranks, history and permissions on the EB website.") },
    { nome: "Git", onde: t("Histórico de versões dos sites e do bot.", "Version history of the websites and the bot.") },
    { nome: "GitHub", onde: t("Repositórios dos sites e do bot.", "Repositories for the websites and the bot.") },
    { nome: "Vercel", onde: t("Onde os dois sites estão no ar.", "Where both websites are live.") },
  ],
};

export const ESPECIALIDADES = {
  titulo: t("Sete peças do mesmo trabalho", "Seven pieces of the same work"),
  texto: t("Cada área tem um exemplo real. Mexa neles.", "Each area has a real example. Try them."),
  verProjeto: t("Ver o projeto", "See the project"),
  itens: {
    roblox: {
      titulo: t("Desenvolvimento Roblox", "Roblox development"),
      texto: t("Sistemas em Luau que decidem no servidor. Este portão usa a regra abaixo no jogo.", "Luau systems that decide on the server. This gate runs the rule below in the game."),
      projeto: "controle-de-acesso",
    },
    construcao: {
      titulo: t("Construção e 3D", "Building and 3D"),
      texto: t("Mapas, interiores e modelos que saem do Blender e chegam ao jogo com a mesma medida. Arraste o corte.", "Maps, interiors and models that leave Blender and reach the game at the same scale. Drag the cut."),
      projeto: "patio-de-formaturas",
    },
    interfaces: {
      titulo: t("Interfaces", "UI and UX"),
      texto: t("A mesma tela, em dois tamanhos de mão. Troque o aparelho e compare.", "The same screen for two hand sizes. Switch the device and compare."),
      projeto: "interfaces-do-eb",
    },
    design: {
      titulo: t("Design gráfico", "Graphic design"),
      texto: t("Logotipos de jogo, banners, passes e materiais de cenário.", "Game logos, banners, passes and in-game printed material."),
      projeto: "interfaces-do-eb",
    },
    discord: {
      titulo: t("Bots de Discord", "Discord bots"),
      texto: t("Comandos que mexem em cargos, fichas e promoções. Escolha um.", "Commands that handle roles, records and promotions. Pick one."),
      projeto: "bot-do-discord",
    },
    web: {
      titulo: t("Sites e lojas", "Websites and stores"),
      texto: t("Sites completos, com conta, painel e versão para celular. Gravação real, sem montagem.", "Complete sites with accounts, admin panels and mobile versions. Real recording, no staging."),
      projeto: "imp-store",
    },
    automacao: {
      titulo: t("Automação e APIs", "Automation and APIs"),
      texto: t("Uma promoção no site percorre quatro sistemas sozinha. Acompanhe o caminho.", "One promotion on the website travels through four systems on its own. Follow the path."),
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
  titulo: t("Montado de novo.", "Back in one piece."),
  texto: t("Arraste o símbolo para girar.", "Drag the symbol to spin it."),
  parado: t("Obrigado por ver até aqui.", "Thanks for making it this far."),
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
