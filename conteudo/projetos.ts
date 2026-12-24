import type { Categoria, Imagem, Projeto, Texto } from "./tipos";

/**
 * Os projetos do portfólio. Para adicionar um, copie um bloco e troque os dados:
 * o passo a passo está no README. Só entram fatos conferidos no código, no jogo ou no site.
 */

const jogo = (nome: string, pt: string, en: string, legenda?: Texto): Imagem => ({
  arquivo: `roblox/${nome}`,
  alt: { pt, en },
  legenda,
  origem: "jogo",
});
const planta = (nome: string, pt: string, en: string, legenda?: Texto): Imagem => ({
  arquivo: `roblox/projeto/${nome}`,
  alt: { pt, en },
  legenda,
  origem: "projeto",
});
const tela = (nome: string, pt: string, en: string, legenda?: Texto): Imagem => ({
  arquivo: `capturas/${nome}`,
  alt: { pt, en },
  legenda,
  origem: "site",
});
const bot = (nome: string, pt: string, en: string, legenda?: Texto): Imagem => ({
  arquivo: `discord/${nome}`,
  alt: { pt, en },
  legenda,
  origem: "discord",
});

const PROJETO_JOGO: [Texto, Texto] = [
  { pt: "Projeto no Blender", en: "Blender design" },
  { pt: "No jogo", en: "In the game" },
];

const COMUNIDADE: Texto = {
  pt: "O EB da NATA é um jogo de comunidade, com mais de um criador. Aqui estão as partes em que trabalhei.",
  en: "EB da NATA is a community game with more than one creator. Shown here are the parts I worked on.",
};

export const PROJETOS: Projeto[] = [
  {
    slug: "eb-da-nata",
    ordem: 1,
    destaque: true,
    status: "no-ar",
    categorias: ["roblox", "sistemas", "construcoes", "interfaces"],
    nome: { pt: "EB da NATA", en: "EB da NATA" },
    tipo: { pt: "Jogo militar no Roblox", en: "Military game on Roblox" },
    resumo: {
      pt: "Um quartel inteiro com 32 patentes, divisões, missões, cidade e um cinema próprio na tela de carregamento.",
      en: "A full army base with 32 ranks, divisions, missions, a city and its own short film on the loading screen.",
    },
    descricao: {
      pt: "O EB da NATA simula a vida em um quartel brasileiro. O jogador entra como recruta, escolhe a divisão, acorda no beliche do alojamento e sobe de patente. A patente decide o que ele veste, quanto recebe e quais portões abre.",
      en: "EB da NATA simulates life on a Brazilian army base. Players join as recruits, pick a division, wake up in a dormitory bunk and climb the ranks. Rank decides what they wear, how much they earn and which gates they can open.",
    },
    participacao: {
      pt: "Programação de sistemas em Luau, construção de bases e interiores, interfaces, animações R6 e a ligação do jogo com o site e o Discord.",
      en: "Luau systems, bases and interiors, interfaces, R6 animations and the link between the game, the website and Discord.",
    },
    problema: {
      pt: "A mesma hierarquia precisava valer em três lugares: no jogo, no site e no servidor do Discord.",
      en: "One hierarchy had to hold in three places: the game, the website and the Discord server.",
    },
    solucao: {
      pt: "A patente oficial mora no grupo do Roblox. O site publica a promoção lá, e o jogo lê o cargo e libera farda, salário e acesso. Se o grupo sai do ar, vale a última patente guardada.",
      en: "The official rank lives in the Roblox group. The website publishes promotions there, and the game reads the role to unlock uniforms, pay and access. If the group is down, the last stored rank applies.",
    },
    funcionalidades: [
      { pt: "Escolha de divisão na entrada, com base, farda e barreiras próprias", en: "Division picker on entry, each with its own base, uniform and barriers" },
      { pt: "Cena de despertar no beliche, em primeira pessoa", en: "First-person scene where you wake up in your bunk" },
      { pt: "Curta-metragem que roda enquanto o jogo carrega de verdade", en: "A short film that plays while the game is really loading" },
      { pt: "Mira assistida e botão de tiro para celular e console", en: "Aim assist and a fire button for mobile and console" },
      { pt: "Economia com salário por patente, loja, garagem e caixa eletrônico", en: "Economy with rank-based pay, shop, garage and cash machine" },
    ],
    tecnologias: ["Roblox Studio", "Luau", "Blender"],
    capa: jogo("fotos/patio-tribuna", "Pátio de formaturas com três mastros, tribuna de honra e campos de formação", "Parade ground with three flagpoles, an honor stand and formation fields"),
    capaEmPe: "roblox/fotos/patio-tribuna-em-pe",
    galeria: [
      jogo("fotos/portao-recrutamento", "Portão de recrutamento com placa que informa abertura por terceiro sargento ou superior", "Recruitment gate with a sign stating it opens for third sergeants and above", { pt: "Portão de recrutamento: civis a pé, abertura por 3º sargento.", en: "Recruitment gate: civilians on foot, opened by a third sergeant." }),
      jogo("interface/cinema-carregamento", "Tela de carregamento com personagem, bandeira e logotipo do jogo", "Loading screen with a character, the flag and the game logo", { pt: "Último plano do cinema de carregamento.", en: "Final shot of the loading film." }),
      jogo("interface/divisao-pc", "Tela para escolher a divisão, com seis opções", "Division picker with six options", { pt: "Escolha de divisão ao entrar.", en: "Choosing a division on entry." }),
      jogo("fotos/cabana-fachada", "Cabana de madeira com neve e luzes de Natal, ao lado do trenó do Papai Noel", "Snowy log cabin with Christmas lights, next to Santa's sleigh", { pt: "Cabana de Natal, de onde sai o trenó para a ilha.", en: "Christmas cabin, where the sleigh to the island departs." }),
      jogo("fotos/quartel-reuniao", "Sala de reunião do quartel com mesa longa, quadro de briefing, bandeira e púlpito", "Meeting room at headquarters with a long table, briefing board, flag and lectern", { pt: "Sala de reunião do Quartel Central.", en: "Meeting room at headquarters." }),
    ],
    filme: {
      arquivo: "roblox/filme/entrada",
      titulo: { pt: "Entrada do jogo: carregamento, despertar no quarto e saída para a cidade", en: "Entering the game: loading, waking up in the bedroom and walking out into the city" },
      duracao: 40.4,
      capitulos: [
        { em: 0, nome: { pt: "Carregamento", en: "Loading" } },
        { em: 11.6, nome: { pt: "Despertar", en: "Waking up" } },
        { em: 26.4, nome: { pt: "Quarto", en: "Bedroom" } },
        { em: 37.6, nome: { pt: "Cidade", en: "City" } },
      ],
    },
    creditos: [
      COMUNIDADE,
      { pt: "Sistemas de terceiros: HD Admin e ProfileService. Os veículos da cidade vêm de kits e modelos de terceiros.", en: "Third-party systems: HD Admin and ProfileService. City vehicles come from third-party kits and models." },
    ],
  },
  {
    slug: "controle-de-acesso",
    ordem: 2,
    destaque: true,
    status: "no-ar",
    categorias: ["roblox", "sistemas"],
    nome: { pt: "Quem abre o portão", en: "Who opens the gate" },
    tipo: { pt: "Sistema de permissões por patente", en: "Rank-based access system" },
    resumo: {
      pt: "O botão é o mesmo para todos. A resposta muda conforme a patente, e quem decide é o servidor.",
      en: "Everyone sees the same button. The answer depends on rank, and the server decides.",
    },
    descricao: {
      pt: "Dois portões separam a cidade do quartel. Um terceiro sargento segura o botão por dois segundos e meio, o portão recua e os civis passam a pé para o recrutamento. Dez segundos depois ele fecha sozinho.",
      en: "Two gates separate the city from the base. A third sergeant holds the button for two and a half seconds, the gate slides back and civilians walk in to enlist. Ten seconds later it closes by itself.",
    },
    participacao: {
      pt: "Regras de acesso, validação no servidor, movimento do portão e aviso para quem é recusado.",
      en: "Access rules, server validation, gate movement and the notice shown to anyone who is refused.",
    },
    problema: {
      pt: "O portão antigo abria e fechava no mesmo botão. Bastava alguém abrir e ir embora para ele ficar aberto a partida inteira.",
      en: "The old gate toggled on a single button. If someone opened it and walked away, it stayed open for the whole match.",
    },
    solucao: {
      pt: "O portão passou a contar o próprio tempo e a fechar sozinho. O servidor confere distância, tempo de pressão, time e patente antes de mover qualquer peça.",
      en: "The gate now keeps its own time and closes by itself. The server checks distance, hold time, team and rank before anything moves.",
    },
    funcionalidades: [
      { pt: "Quatro conferências no servidor antes de abrir", en: "Four server-side checks before opening" },
      { pt: "Passagem só para quem está a pé: veículo não aproveita a brecha", en: "Passage on foot only, so vehicles can't slip through" },
      { pt: "Fechamento automático vigiado por relógio, sem depender de um evento", en: "Automatic closing watched by a clock instead of a single event" },
      { pt: "Aviso na tela com o motivo da recusa", en: "On-screen notice with the reason for a refusal" },
    ],
    tecnologias: ["Roblox Studio", "Luau"],
    capa: jogo("fotos/portao-recrutamento", "Portão de recrutamento com placa que informa abertura por terceiro sargento ou superior", "Recruitment gate with a sign stating it opens for third sergeants and above"),
    capaEmPe: "roblox/fotos/portao-recrutamento-em-pe",
    galeria: [
      jogo("fotos/bip-portao", "Portão da base BIP com o brasão paraquedista", "Gate of the BIP base with the paratrooper crest", { pt: "Cada divisão tem o próprio portão, com a mesma lógica.", en: "Each division has its own gate, running the same logic." }),
    ],
    demonstracao: "portao",
    creditos: [COMUNIDADE],
  },
  {
    slug: "patio-de-formaturas",
    ordem: 3,
    destaque: true,
    status: "em-testes",
    categorias: ["roblox", "construcoes", "sistemas"],
    nome: { pt: "Pátio de Formaturas STS", en: "STS Parade Ground" },
    tipo: { pt: "Construção e cerimônia", en: "Build and ceremony system" },
    resumo: {
      pt: "Dois palanques, tribuna de honra e lugar marcado para 168 militares em formação.",
      en: "Two stands, an honor tribune and marked positions for 168 soldiers in formation.",
    },
    descricao: {
      pt: "O pátio foi projetado no Blender, com planta cotada, antes de existir no jogo. Além da construção, ele tem um painel de cerimônia que controla bandeira, música, microfone e uma noite que só quem está no pátio vê.",
      en: "The ground was designed in Blender, with a dimensioned plan, before it existed in the game. Beyond the build, it has a ceremony panel that controls the flag, music, microphone and a night sky only people on the ground can see.",
    },
    participacao: {
      pt: "Projeto, geradores de geometria em Python, montagem no Studio e os scripts da cerimônia.",
      en: "Design, geometry generators in Python, assembly in Studio and the ceremony scripts.",
    },
    problema: {
      pt: "No pátio antigo as marcas ficavam a três unidades uma da outra. Um personagem tem quatro de largura: os braços se atravessavam.",
      en: "On the old ground the marks sat three units apart. A character is four units wide, so arms went through each other.",
    },
    solucao: {
      pt: "Dois campos de 12 por 7, com colunas a 4,4 unidades. Depois da obra, um detector mediu superfícies em disputa: 139 pares piscavam, e nenhum pisca agora.",
      en: "Two 12 by 7 fields with columns 4.4 units apart. After the build, a detector measured competing surfaces: 139 pairs flickered, and none do now.",
    },
    funcionalidades: [
      { pt: "168 posições numeradas em dois campos", en: "168 numbered positions across two fields" },
      { pt: "Treze bandeiras com esqueleto próprio, onduladas no aparelho do jogador", en: "Thirteen flags with their own skeleton, waving on the player's device" },
      { pt: "Microfone que leva a voz do orador às caixas de som", en: "Microphone that sends the speaker's voice to the loudspeakers" },
      { pt: "Noite de cerimônia que se encerra sozinha", en: "Ceremony night that ends by itself" },
    ],
    tecnologias: ["Blender", "Python", "Roblox Studio", "Luau"],
    capa: jogo("fotos/patio-frente", "Pátio de formaturas visto do portão, com o brasão no piso, três mastros e a tribuna de honra ao fundo", "Parade ground seen from the gate, with the crest on the floor, three flagpoles and the honor stand behind"),
    capaEmPe: "roblox/fotos/patio-frente-em-pe",
    galeria: [
      planta("patio-planta", "Planta cotada do pátio com palanques, campos de formação e arquibancadas", "Dimensioned plan with stands, formation fields and bleachers", { pt: "Planta cotada, aprovada antes da obra.", en: "Dimensioned plan, approved before building." }),
      planta("patio-noite", "Cerimônia noturna com a tropa formada e o palanque iluminado", "Night ceremony with troops in formation and a lit stand", { pt: "Estudo da cerimônia noturna.", en: "Night ceremony study." }),
      jogo("fotos/patio-tribuna", "Tribuna de honra e mastros vistos do campo de formação", "Honor tribune and flagpoles seen from the formation field", { pt: "Vista do campo de formação, já no jogo.", en: "View from the formation field, in the game." }),
      jogo("fotos/patio-tribuna-de-perto", "Tribuna de honra com brasão iluminado, poltronas verdes e cordão de isolamento", "Honor tribune with a lit crest, green armchairs and a rope barrier", { pt: "Tribuna de honra, de perto.", en: "The honor tribune up close." }),
      planta("patio-aerea", "Vista aérea do projeto com palanques, jardins e arquibancadas", "Aerial view of the design with stands, gardens and bleachers"),
    ],
    comparacoes: [
      {
        antes: planta("patio-frente", "Pátio no projeto do Blender", "The ground in the Blender design"),
        depois: jogo("fotos/patio-frente", "O mesmo ângulo do pátio dentro do jogo", "The same angle of the ground inside the game"),
        rotulos: PROJETO_JOGO,
        legenda: { pt: "Mesmo ponto de vista, do projeto à obra pronta.", en: "Same viewpoint, from design to finished build." },
      },
    ],
    creditos: [COMUNIDADE],
  },
  {
    slug: "arena-pvp",
    ordem: 4,
    destaque: true,
    status: "em-testes",
    categorias: ["roblox", "construcoes", "sistemas", "interfaces"],
    nome: { pt: "Arena de PvP", en: "PvP Arena" },
    tipo: { pt: "Mapa de combate e arsenal", en: "Combat map and armory" },
    resumo: {
      pt: "Uma arena simétrica com ruínas, trincheiras e contêineres, e doze armas próprias retiradas no balcão.",
      en: "A symmetrical arena with ruins, trenches and containers, plus twelve custom weapons picked up at the counter.",
    },
    descricao: {
      pt: "A arena nasceu como planta: rotas, coberturas e linhas de tiro foram validadas por cálculo antes da modelagem. O arsenal fica na guarita, e cada arma tem alcance, cadência e peso próprios.",
      en: "The arena began as a plan: routes, cover and sight lines were checked by calculation before modeling. The armory sits in the gatehouse, and each weapon has its own range, fire rate and weight.",
    },
    participacao: {
      pt: "Desenho do mapa, modelagem da arena e das armas, equilíbrio, poses R6, tela do arsenal e regras no servidor.",
      en: "Map design, arena and weapon modeling, balancing, R6 poses, the armory screen and server rules.",
    },
    problema: {
      pt: "Superfícies sobrepostas piscavam na tela, e os modelos antigos eram simples demais para uma área vista tão de perto.",
      en: "Overlapping surfaces flickered on screen, and the old models were too plain for an area seen this close.",
    },
    solucao: {
      pt: "Refiz tudo o que se vê e mantive a colisão. A área em disputa caiu de 5.222 para 6,8 unidades quadradas, medida por ferramenta própria.",
      en: "I rebuilt everything visible and kept the collision. Competing surface area dropped from 5,222 to 6.8 square units, measured with a custom tool.",
    },
    funcionalidades: [
      { pt: "Doze armas em seis classes, com dano por distância", en: "Twelve weapons in six classes, with distance-based damage" },
      { pt: "Agachar e mirar com poses próprias para o corpo R6", en: "Crouching and aiming with poses made for the R6 body" },
      { pt: "Guarita com zona sem tiro", en: "Gatehouse with a no-fire zone" },
      { pt: "Entrega, recarga e dano decididos no servidor", en: "Pickup, reload and damage decided on the server" },
    ],
    tecnologias: ["Blender", "Python", "Roblox Studio", "Luau"],
    capa: jogo("fotos/arena-do-alto", "Vista aérea da arena no jogo, com ruínas no centro, trincheira, contêineres e torres", "Aerial view of the arena in the game, with ruins in the middle, a trench, containers and towers"),
    capaEmPe: "roblox/fotos/arena-do-alto-em-pe",
    galeria: [
      jogo("fotos/arena-trincheira", "Trincheira com sacos de areia e cobertura de toras, com o caminhão e o jipe ao fundo", "Trench with sandbags and a log roof, with the truck and the jeep behind", { pt: "Trincheira, entre o caminhão e as ruínas.", en: "The trench, between the truck and the ruins." }),
      jogo("interface/arsenal", "Tela do arsenal com fuzil selecionado e barras de dano, cadência e alcance", "Armory screen with a rifle selected and bars for damage, fire rate and range", { pt: "Tela do arsenal: escolha por classe e números reais da arma.", en: "Armory screen: choose by class and see the weapon's real numbers." }),
      jogo("fotos/arena-caminhao", "Caminhão militar abandonado diante do prédio em ruínas", "Abandoned army truck in front of the ruined building", { pt: "Caminhão que serve de cobertura.", en: "The truck doubles as cover." }),
      jogo("fotos/arena-reserva", "Balcão da reserva de armamento com armas expostas na parede", "Armory counter with weapons on display", { pt: "Reserva de armamento.", en: "Armory counter." }),
      jogo("fotos/arena-ruinas", "Prédio em ruínas com tijolo aparente ao lado de contêineres empilhados", "Ruined building with exposed brick next to stacked containers", { pt: "Posto central.", en: "Central post." }),
      planta("arena-armas-lado", "As doze armas da arena lado a lado", "The arena's twelve weapons side by side", { pt: "As doze armas.", en: "The twelve weapons." }),
      jogo("fotos/arena-torre", "Torre de vigia sobre um jipe camuflado, com o prédio em ruínas ao fundo", "Watchtower above a camouflaged jeep, with the ruined building behind", { pt: "Torre de vigia, com o jipe logo abaixo.", en: "Watchtower, with the jeep right below." }),
      jogo("fotos/arena-entrada", "Entrada da arena com letreiro Área PVP, balcão de armas e bandeira do Brasil", "Arena entrance with the Área PVP sign, weapon counter and Brazilian flag", { pt: "Guarita de entrada: aqui ninguém atira.", en: "Entrance gatehouse: no shooting here." }),
    ],
    comparacoes: [
      {
        antes: planta("arena-aerea", "Arena vista de cima no projeto", "The arena from above in the design"),
        depois: jogo("fotos/arena-do-alto", "Arena vista de cima no jogo", "The arena from above in the game"),
        rotulos: PROJETO_JOGO,
        legenda: { pt: "A arena inteira, do projeto à obra pronta.", en: "The whole arena, from design to finished build." },
      },
    ],
    creditos: [COMUNIDADE],
  },
  {
    slug: "site-eb-da-nata",
    ordem: 5,
    destaque: true,
    status: "no-ar",
    categorias: ["websites", "sistemas", "automacoes", "interfaces"],
    nome: { pt: "Site do EB da NATA", en: "EB da NATA Website" },
    tipo: { pt: "Sistema web de hierarquia", en: "Web-based ranking system" },
    resumo: {
      pt: "Promoções, divisões e histórico de cada militar, com entrada pela conta do Roblox.",
      en: "Promotions, divisions and service records, with sign-in through Roblox.",
    },
    descricao: {
      pt: "O site é o comando da comunidade. Um oficial entra com a conta do Roblox, promove um soldado, e a mudança segue sozinha para o grupo, para o jogo e para o Discord, com data, responsável e motivo registrados.",
      en: "The website is the community's command post. An officer signs in with Roblox, promotes a soldier, and the change travels on its own to the group, the game and Discord, with date, author and reason on record.",
    },
    participacao: {
      pt: "Desenvolvimento do site, banco de dados, permissões, integração com o Roblox e painel do bot.",
      en: "Website development, database, permissions, Roblox integration and the bot panel.",
    },
    problema: {
      pt: "Promover alguém exigia repetir a mesma mudança à mão no grupo, no jogo e no Discord.",
      en: "Promoting someone meant repeating the same change by hand in the group, the game and Discord.",
    },
    solucao: {
      pt: "Uma única decisão no site publica em todos os lugares. As regras se aplicam sozinhas: prazo mínimo entre promoções e ninguém mexe em quem está acima.",
      en: "One decision on the website publishes everywhere. The rules apply themselves: a minimum time between promotions, and nobody can change someone above them.",
    },
    funcionalidades: [
      { pt: "Entrada com a conta do Roblox, sem senha nova", en: "Sign-in with Roblox, no new password" },
      { pt: "Prazo mínimo por patente antes da próxima promoção", en: "Minimum time in rank before the next promotion" },
      { pt: "Histórico com data, responsável e motivo", en: "History with date, author and reason" },
      { pt: "Rotina diária que corrige o que ficou pendente", en: "Daily routine that fixes anything left pending" },
      { pt: "Dezessete arquivos de testes automáticos", en: "Seventeen automated test files" },
    ],
    tecnologias: ["Next.js", "React", "TypeScript", "Tailwind CSS", "Supabase", "Vercel"],
    capa: tela("eb/desktop/1920x1080/01-inicio", "Página inicial do site com soldado, bandeira do Brasil e botão para entrar com Roblox", "Website home page with a soldier, the Brazilian flag and a Roblox sign-in button"),
    capaEmPe: "capturas/eb/movel/390x844/01-inicio",
    galeria: [
      tela("eb/desktop/1440x900/02-secao", "Seção que explica o caminho do alistamento ao comando", "Section explaining the path from enlistment to command", { pt: "Do alistamento ao comando.", en: "From enlistment to command." }),
      tela("eb/desktop/1440x900/03-secao", "Seção de benefícios por patente", "Section with benefits by rank", { pt: "Benefícios por patente.", en: "Benefits by rank." }),
      tela("eb/desktop/1440x900/70-login", "Tela de acesso com entrada pela conta do Roblox", "Sign-in screen with Roblox login", { pt: "Acesso ao quartel general.", en: "Headquarters sign-in." }),
      tela("eb/tablet/1024x1366/01-inicio", "Página inicial no tablet", "Home page on a tablet", { pt: "Versão para tablet.", en: "Tablet version." }),
    ],
    videos: [
      { arquivo: "capturas/eb/navegacao-desktop", formato: "desktop", titulo: { pt: "Navegação no computador", en: "Browsing on a computer" } },
      { arquivo: "capturas/eb/navegacao-movel", formato: "movel", titulo: { pt: "Navegação no celular", en: "Browsing on a phone" } },
    ],
    telas: {
      notebook: "capturas/eb/desktop/1440x900/01-inicio",
      celular: "capturas/eb/movel/390x844/01-inicio",
      monitor: "capturas/eb/desktop/1920x1080/02-secao",
    },
    demonstracao: "cadeia",
    link: { url: "https://eb-da-nata-site.vercel.app/", rotulo: { pt: "Visitar o site do EB", en: "Visit the EB website" } },
    creditos: [{ pt: "Nomes e avatares de jogadores foram retirados das capturas.", en: "Player names and avatars were removed from the captures." }],
  },
  {
    slug: "imp-store",
    ordem: 6,
    destaque: true,
    status: "no-ar",
    categorias: ["websites", "design", "interfaces"],
    nome: { pt: "IMP Store", en: "IMP Store" },
    tipo: { pt: "Loja virtual", en: "Online store" },
    resumo: {
      pt: "Uma loja digital que explica cada passo antes de pedir qualquer coisa.",
      en: "A digital store that explains every step before asking for anything.",
    },
    descricao: {
      pt: "A IMP Store vende produtos digitais para quem usa Discord. O catálogo, os cupons, a conta e o histórico de pedidos seguem a mesma linguagem visual: preto, vermelho e títulos inclinados.",
      en: "IMP Store sells digital products to Discord users. Catalog, coupons, account and order history share one visual language: black, red and slanted headlines.",
    },
    participacao: {
      pt: "Desenvolvimento do site e da interface, do computador ao celular.",
      en: "Website and interface development, from desktop to mobile.",
    },
    problema: {
      pt: "Quem compra um produto digital quer saber como paga, quando recebe e onde pede ajuda.",
      en: "People buying a digital product want to know how to pay, when it arrives and where to get help.",
    },
    solucao: {
      pt: "A página responde a essas três perguntas antes do catálogo, e a conta do Discord substitui o cadastro.",
      en: "The page answers those three questions before the catalog, and a Discord account replaces sign-up.",
    },
    funcionalidades: [
      { pt: "Entrada com a conta do Discord", en: "Sign-in with Discord" },
      { pt: "Catálogo por categoria e página de cupons", en: "Catalog by category and a coupons page" },
      { pt: "Histórico de pedidos na conta", en: "Order history in the account" },
      { pt: "Escolha de cookies, com opção de recusar", en: "Cookie choices, including a decline option" },
    ],
    tecnologias: ["Next.js", "React", "Vercel"],
    capa: tela("imp/desktop/1920x1080/01-inicio", "Página inicial da IMP Store com título inclinado em branco e vermelho", "IMP Store home page with a slanted white and red headline"),
    capaEmPe: "capturas/imp/movel/390x844/01-inicio",
    galeria: [
      tela("imp/desktop/1440x900/02-secao", "Seção com as quatro garantias da loja", "Section with the store's four guarantees", { pt: "Por que comprar: quatro respostas curtas.", en: "Why buy here: four short answers." }),
      tela("imp/desktop/1440x900/03-secao", "Seção com os três passos da compra", "Section with the three purchase steps", { pt: "Os três passos da compra.", en: "The three purchase steps." }),
      tela("imp/movel/390x844/03-secao", "Passos da compra no celular", "Purchase steps on a phone", { pt: "Os mesmos passos no celular.", en: "The same steps on a phone." }),
      tela("imp/movel/390x844/80-menu", "Menu aberto no celular", "Open menu on a phone", { pt: "Menu no celular.", en: "Mobile menu." }),
    ],
    videos: [
      { arquivo: "capturas/imp/navegacao-desktop", formato: "desktop", titulo: { pt: "Navegação no computador", en: "Browsing on a computer" } },
      { arquivo: "capturas/imp/navegacao-movel", formato: "movel", titulo: { pt: "Navegação no celular", en: "Browsing on a phone" } },
    ],
    telas: {
      notebook: "capturas/imp/desktop/1440x900/01-inicio",
      celular: "capturas/imp/movel/390x844/01-inicio",
      monitor: "capturas/imp/desktop/1920x1080/02-secao",
    },
    link: { url: "https://imp-store.vercel.app/", rotulo: { pt: "Visitar a IMP Store", en: "Visit IMP Store" } },
    creditos: [{ pt: "Os personagens das artes da loja pertencem aos seus autores.", en: "Characters in the store artwork belong to their authors." }],
  },
  {
    slug: "ilha-dos-parkours",
    ordem: 7,
    destaque: false,
    status: "em-testes",
    categorias: ["roblox", "construcoes", "sistemas"],
    nome: { pt: "Ilha dos Parkours", en: "Parkour Island" },
    tipo: { pt: "Nove percursos em uma ilha", en: "Nine courses on one island" },
    resumo: {
      pt: "Trincheiras, uma torre de rádio, um cargueiro desmontado e uma copa de árvores, ligados por uma viagem de trenó.",
      en: "Trenches, a radio tower, a stripped cargo plane and a forest canopy, reached by sleigh.",
    },
    descricao: {
      pt: "São três percursos de recrutamento e seis de treinamento. Cada salto foi conferido por um simulador da física do personagem antes de virar peça no jogo. Cronômetro e checkpoints acompanham o jogador.",
      en: "Three recruitment courses and six training courses. Every jump was checked by a simulator of character physics before becoming a part in the game. A timer and checkpoints follow the player.",
    },
    participacao: {
      pt: "Desenho dos nove percursos, geradores em Python, montagem da ilha, marcador por jogador e a cena da viagem.",
      en: "Design of all nine courses, Python generators, island assembly, per-player marker and the travel scene.",
    },
    problema: {
      pt: "Um salto alguns centímetros mais longo torna o percurso impossível, e isso só aparece jogando.",
      en: "A jump that is slightly too long makes a course impossible, and you only find out by playing.",
    },
    solucao: {
      pt: "Um validador percorre a rota inteira por cálculo e acusa vãos longos e colisões. Quando a ilha cresceu 25%, os apoios cresceram junto para manter os saltos.",
      en: "A validator walks the whole route by calculation and flags long gaps and collisions. When the island grew by 25%, the platforms grew too, so the jumps stayed the same.",
    },
    funcionalidades: [
      { pt: "Nove percursos com cronômetro e checkpoints", en: "Nine courses with a timer and checkpoints" },
      { pt: "Marcador que mostra a cada jogador o próximo ponto", en: "A marker that shows each player the next point" },
      { pt: "Viagem de trenó em cena cinematográfica, ida e volta", en: "Cinematic sleigh ride, there and back" },
      { pt: "Viga móvel que só anda com alguém por perto", en: "Moving beam that only runs when someone is near" },
    ],
    tecnologias: ["Blender", "Python", "Roblox Studio", "Luau"],
    capa: jogo("fotos/ilha-torre", "Torre de rádio vermelha e branca ao lado do prédio em obras e do guindaste amarelo, sob céu azul", "Red and white radio tower next to the unfinished building and the yellow crane, under a blue sky"),
    capaEmPe: "roblox/fotos/ilha-torre-em-pe",
    galeria: [
      jogo("fotos/ilha-do-alto", "Ilha vista do alto com prédio em obras, torre de rádio e pátio de contêineres", "The island from above with the unfinished building, radio tower and container yard", { pt: "Corredor Urbano, Torre de Enlace e Pátio de Cargas.", en: "Urban Corridor, Relay Tower and Cargo Yard." }),
      jogo("fotos/ilha-copa", "Plataformas presas em árvores altas, com redes e balanços, vistas de baixo", "Platforms on tall trees with nets and swings, seen from below", { pt: "Copa da Selva.", en: "Jungle Canopy." }),
      jogo("fotos/ilha-aviao", "Estrutura de um avião sobre cavaletes amarelos, com a hélice à mostra", "Airframe on yellow stands with its propeller exposed", { pt: "Esqueleto do Cargueiro.", en: "Cargo Plane Frame." }),
      jogo("fotos/ilha-canal", "Canal com plataformas flutuantes entre árvores e gramado", "Canal with floating platforms between trees and grass", { pt: "Passagem de Vau.", en: "Ford Crossing." }),
      jogo("fotos/ilha-trincheiras", "Percurso baixo com sacos de areia, arame e estruturas de madeira", "Low course with sandbags, wire and timber frames", { pt: "Linha de Trincheiras.", en: "Trench Line." }),
      jogo("fotos/ilha-anel", "Pista circular com tambores, casamata e torre no centro", "Circular track with barrels, a bunker and a tower in the middle", { pt: "Anel de Artilharia.", en: "Artillery Ring." }),
      planta("parkour-T4", "Torre de rádio vermelha e branca com plataformas", "Red and white radio tower with platforms", { pt: "Torre de Enlace, no projeto.", en: "Relay Tower, in the design." }),
      jogo("fotos/cabana-interior", "Interior da cabana de Natal com lareira acesa, árvore enfeitada e brinquedos", "Christmas cabin interior with a lit fireplace, a decorated tree and toys", { pt: "Cabana de embarque para a ilha.", en: "Boarding cabin for the island." }),
    ],
    modelo3d: {
      arquivo: "torre-de-enlace",
      alt: { pt: "Torre de Enlace em 3D: torre de rádio vermelha e branca com plataformas, antenas e escadas", en: "Relay Tower in 3D: red and white radio tower with platforms, antennas and ladders" },
    },
    comparacoes: [
      {
        antes: planta("parkour-T2", "Pátio de Cargas no projeto", "Cargo Yard in the design"),
        depois: jogo("fotos/ilha-patio-de-cargas", "Pátio de Cargas no jogo, com contêineres e ponte rolante amarela", "Cargo Yard in the game, with containers and a yellow gantry crane"),
        rotulos: PROJETO_JOGO,
        legenda: { pt: "Pátio de Cargas, do projeto à obra pronta.", en: "Cargo Yard, from design to finished build." },
      },
    ],
    creditos: [COMUNIDADE],
  },
  {
    slug: "animacoes-r6",
    ordem: 8,
    destaque: false,
    status: "concluido",
    categorias: ["roblox", "sistemas"],
    nome: { pt: "Animações R6", en: "R6 Animations" },
    tipo: { pt: "Movimento calculado para o corpo do Roblox", en: "Computed movement for the Roblox body" },
    resumo: {
      pt: "Acordar, sentar, tomar café, atender no balcão e recarregar, em um corpo que não dobra braço nem perna.",
      en: "Waking up, sitting, drinking coffee, serving and reloading, on a body that can't bend an arm or a leg.",
    },
    descricao: {
      pt: "O personagem R6 tem seis peças rígidas. Em vez de tocar um arquivo de animação, o jogo calcula onde cada peça deve estar a cada quadro, olhando para a cama, o banco ou o chão que existe ali.",
      en: "The R6 character has six rigid pieces. Instead of playing an animation file, the game works out where each piece should be on every frame, based on the bed, the bench or the floor that is actually there.",
    },
    participacao: {
      pt: "Poses, curvas de tempo, cálculo do corpo, contato com chão e móveis e sincronia entre jogadores.",
      en: "Poses, timing curves, body calculation, contact with floor and furniture, and sync between players.",
    },
    problema: {
      pt: "O braço do R6 é curto e não dobra. A mão que precisa chegar à boca, ao chão ou ao carregador quase sempre para no ar.",
      en: "The R6 arm is short and doesn't bend. A hand that has to reach the mouth, the floor or a magazine almost always stops in mid-air.",
    },
    solucao: {
      pt: "O corpo inteiro paga a diferença: o tronco gira, o ombro cede um pouco e o quadril recua. Um cálculo de contato impede que as peças atravessem o piso ou o assento.",
      en: "The whole body makes up the difference: the torso turns, the shoulder gives a little and the hips move back. A contact check keeps the pieces from going through the floor or the seat.",
    },
    funcionalidades: [
      { pt: "Pose escrita direto nas juntas, sem depender de animação publicada", en: "Poses written straight to the joints, with no published animation needed" },
      { pt: "Adaptação à altura da cama, ao encosto do banco e ao desnível do chão", en: "Adapts to bed height, bench backrest and uneven floor" },
      { pt: "Todos veem o mesmo gesto no mesmo instante, pelo relógio do servidor", en: "Everyone sees the same gesture at the same moment, on the server clock" },
      { pt: "Cede a vez quando o jogador pega uma arma ou começa outra ação", en: "Steps aside when the player draws a weapon or starts another action" },
    ],
    tecnologias: ["Roblox Studio", "Luau", "Blender"],
    capa: { arquivo: "arte/animacoes-r6", alt: { pt: "Boneco R6 violeta descendo da cama, com as mãos apoiadas no colchão", en: "Violet R6 figure getting out of bed with its hands on the mattress" }, origem: "projeto" },
    capaEmPe: "arte/animacoes-r6-em-pe",
    galeria: [
      planta("poses-arena", "Quatro poses do soldado R6 com fuzil: descansar, mirar, recarregar e agachar", "Four poses of the R6 soldier with a rifle: rest, aim, reload and crouch", { pt: "Folha de poses da arena: descansar, mirar, recarregar e agachar.", en: "Arena pose sheet: rest, aim, reload and crouch." }),
      jogo("fotos/entrada-olhos", "Visão de quem abre os olhos na cama e vê o ventilador de teto", "View from the bed, opening the eyes to a ceiling fan", { pt: "Abrir os olhos, em primeira pessoa.", en: "Opening the eyes, in first person." }),
      jogo("fotos/entrada-quarto", "Personagem de pé no quarto, ao lado da cama", "Character standing in the bedroom next to the bed", { pt: "De pé, antes de sair do quarto.", en: "On their feet, before leaving the room." }),
    ],
    demonstracao: "animacoes",
    creditos: [
      COMUNIDADE,
      { pt: "Aqui estão só os movimentos feitos sob medida para o EB. O jogo também usa pacotes de animação de terceiros em treinos e em parte das armas.", en: "Only the movements made specifically for EB are shown here. The game also uses third-party animation packs for training and for some weapons." },
    ],
  },
  {
    slug: "bases-e-cidade",
    ordem: 9,
    destaque: false,
    status: "concluido",
    categorias: ["roblox", "construcoes"],
    nome: { pt: "Bases e cidade", en: "Bases and city" },
    tipo: { pt: "Interiores, fachadas e iluminação", en: "Interiors, façades and lighting" },
    resumo: {
      pt: "Quartel Central, base paraquedista, comando geral e uma cafeteria que funciona de verdade.",
      en: "Headquarters, the paratrooper base, general command and a café that really works.",
    },
    descricao: {
      pt: "Cada prédio tem uso. A atendente da cafeteria cumprimenta, organiza a fila, prepara o café e só cobra na entrega. No Quartel Central há guarda, secretaria, alojamento e sala de reunião.",
      en: "Every building has a purpose. The café attendant greets you, runs the queue, makes the coffee and charges only at hand-off. Headquarters has a guard post, an office, a dormitory and a meeting room.",
    },
    participacao: {
      pt: "Reforma dos interiores e fachadas, iluminação, mobiliário e comportamento dos personagens.",
      en: "Interior and façade renovation, lighting, furniture and character behavior.",
    },
    problema: {
      pt: "A base BIP parecia estourada de luz, e o Quartel Central carregava milhares de peças que ninguém notava.",
      en: "The BIP base looked blown out, and headquarters carried thousands of parts nobody noticed.",
    },
    solucao: {
      pt: "Na BIP, o excesso vinha das próprias 95 luzes, que viraram 63. No Quartel, o total caiu de 5.311 para 3.870 peças, mesmo com 1.718 novas.",
      en: "At BIP the excess came from its own 95 lights, now 63. At headquarters the total fell from 5,311 to 3,870 parts, even with 1,718 new ones.",
    },
    funcionalidades: [
      { pt: "Cafeteria com fila, atendente e 73 lugares", en: "Café with a queue, an attendant and 73 seats" },
      { pt: "Quartel Central com guarda, secretaria e alojamento", en: "Headquarters with guard, office and dormitory" },
      { pt: "Fachada e plenário do comando geral refeitos", en: "Rebuilt façade and assembly hall at general command" },
    ],
    tecnologias: ["Roblox Studio", "Luau", "Blender"],
    capa: jogo("fotos/cafeteria-interior", "Salão da cafeteria com luminárias verdes, mesas de madeira e atendente no balcão", "Café hall with green pendant lamps, wooden tables and an attendant at the counter"),
    capaEmPe: "roblox/fotos/cafeteria-interior-em-pe",
    galeria: [
      jogo("fotos/cafeteria-fachada", "Fachada de tijolos com toldos listrados, salão aceso e terraço", "Brick façade with striped awnings, a lit hall and a terrace", { pt: "Cafeteria Pinamar, fachada e terraço.", en: "Pinamar Café, façade and terrace." }),
      jogo("fotos/cgmex-fachada", "Fachada escura com letreiro dourado do Comando Geral Militar", "Dark façade with a golden General Command sign", { pt: "Comando Geral Militar.", en: "General Command." }),
      jogo("fotos/cgmex-recepcao", "Recepção com balcão de mármore, painel ripado e brasão dourado", "Reception with a marble counter, slatted panel and golden crest", { pt: "Recepção do comando.", en: "Command reception." }),
      jogo("fotos/bip-fachada", "Base BIP em azul e vidro com brasão paraquedista", "BIP base in blue and glass with the paratrooper crest", { pt: "Base da Brigada Paraquedista.", en: "Paratrooper brigade base." }),
      jogo("fotos/quartel-reuniao", "Sala de reunião do Quartel Central", "Meeting room at headquarters", { pt: "Quartel Central, sala de reunião.", en: "Headquarters, meeting room." }),
    ],
    creditos: [COMUNIDADE],
  },
  {
    slug: "interfaces-do-eb",
    ordem: 10,
    destaque: false,
    status: "no-ar",
    categorias: ["interfaces", "design", "roblox"],
    nome: { pt: "Interfaces do EB", en: "EB Interfaces" },
    tipo: { pt: "Menus para computador e celular", en: "Menus for desktop and mobile" },
    resumo: {
      pt: "Loja, configurações, divisões e servidores privados, com a mesma tela pensada para dois tamanhos.",
      en: "Shop, settings, divisions and private servers, with each screen designed for two sizes.",
    },
    descricao: {
      pt: "Verde de farda, amarelo de insígnia e botões que cabem no polegar. As telas do jogo usam uma linguagem só, e o painel de configurações guarda as escolhas de cada aparelho.",
      en: "Uniform green, insignia yellow and buttons sized for a thumb. The game's screens share one language, and the settings panel remembers choices per device.",
    },
    participacao: {
      pt: "Desenho das telas, adaptação para celular, programação e tema de Natal.",
      en: "Screen design, mobile adaptation, programming and the Christmas theme.",
    },
    problema: {
      pt: "Uma lista que funciona no monitor cobre a tela inteira de um celular deitado.",
      en: "A list that works on a monitor covers the whole screen of a phone held sideways.",
    },
    solucao: {
      pt: "No celular a lista rola dentro do painel, os botões crescem e nada fica sob os controles do Roblox.",
      en: "On a phone the list scrolls inside the panel, buttons grow and nothing sits under Roblox's own controls.",
    },
    funcionalidades: [
      { pt: "Loja com passes, patentes e divisões", en: "Shop with passes, ranks and divisions" },
      { pt: "Configurações de sombra, qualidade, câmera e volume", en: "Settings for shadows, quality, camera and volume" },
      { pt: "Servidor privado com código de quatro dígitos", en: "Private server with a four-digit code" },
      { pt: "Tema de Natal que se desliga sozinho em janeiro", en: "Christmas theme that switches itself off in January" },
    ],
    tecnologias: ["Roblox Studio", "Luau"],
    capa: jogo("interface/loja", "Loja do Quartel com quatro passes e painel de detalhes", "Base shop with four passes and a details panel"),
    capaEmPe: "roblox/interface/loja-em-pe",
    galeria: [
      jogo("interface/configuracoes", "Painel de configurações com sombras, qualidade, zoom e volume", "Settings panel with shadows, quality, zoom and volume", { pt: "Configurações por aparelho.", en: "Per-device settings." }),
      jogo("interface/servidores-pc", "Tela de servidores privados no computador", "Private servers screen on desktop", { pt: "Servidores privados no computador.", en: "Private servers on desktop." }),
      jogo("interface/servidores-celular-codigo", "Código de quatro dígitos do servidor privado no celular", "Four-digit private server code on mobile", { pt: "Código do servidor, no celular.", en: "Server code, on mobile." }),
      jogo("interface/treino", "Janela do treino de polichinelo com regras e botão iniciar", "Jumping jack training window with rules and a start button", { pt: "Treino de polichinelo.", en: "Jumping jack training." }),
    ],
    demonstracao: "interface",
    creditos: [COMUNIDADE],
  },
  {
    slug: "bot-do-discord",
    ordem: 11,
    destaque: false,
    status: "concluido",
    categorias: ["discord", "automacoes", "sistemas"],
    nome: { pt: "Bot do Discord", en: "Discord Bot" },
    tipo: { pt: "Bot de comunidade e cargos", en: "Community and roles bot" },
    resumo: {
      pt: "Verifica a conta do Roblox, entrega o cargo certo e atende promoções sem nenhum programa ligado em um computador.",
      en: "Verifies a Roblox account, grants the right role and handles promotions with no program running on anyone's computer.",
    },
    descricao: {
      pt: "O bot vive dentro do site. O Discord envia cada comando assinado, o site confere a assinatura e responde na hora. A promoção feita no jogo, no site ou no Discord muda o cargo no mesmo pedido.",
      en: "The bot lives inside the website. Discord sends each command signed, the site verifies the signature and answers right away. A promotion made in the game, on the site or on Discord changes the role in the same request.",
    },
    participacao: {
      pt: "Desenvolvimento dos comandos, da verificação de assinatura, do painel de configuração e da sincronização de cargos.",
      en: "Development of commands, signature verification, the settings panel and role sync.",
    },
    problema: {
      pt: "A primeira versão dependia de um computador ligado. Quando ele desligava, a comunidade ficava sem bot.",
      en: "The first version depended on a computer staying on. When it shut down, the community lost its bot.",
    },
    solucao: {
      pt: "Levei os comandos para uma rota do próprio site. Não existe mais processo para cair, e as opções ficam em um painel.",
      en: "I moved the commands to a route on the website itself. There is no process left to crash, and options live in a panel.",
    },
    funcionalidades: [
      { pt: "Verificação da conta do Roblox", en: "Roblox account verification" },
      { pt: "Cargos do servidor que seguem a patente", en: "Server roles that follow rank" },
      { pt: "Promoção, rebaixamento e punição com registro no canal", en: "Promotion, demotion and discipline logged to a channel" },
      { pt: "Canais, textos e cargos configurados pelo site", en: "Channels, texts and roles configured on the website" },
    ],
    tecnologias: ["TypeScript", "Node.js", "Next.js", "Supabase"],
    capa: { arquivo: "arte/bot-comandos", alt: { pt: "Os oito comandos do bot alinhados em uma barra diagonal violeta, com promover em destaque", en: "The bot's eight commands lined up along a violet diagonal slash, with promover highlighted" }, origem: "projeto" },
    capaEmPe: "arte/bot-comandos-em-pe",
    galeria: [
      bot(
        "posto-verificacao",
        "Painel do Posto de Verificação do bot EB NATA no Discord, com banner militar e botões Verificar, Atualizar cargos e Ajuda",
        "EB NATA bot Verification Post panel on Discord, with military banner and Verify, Update roles and Help buttons",
        { pt: "Posto de Verificação no Discord, com botões interativos para vincular conta e sincronizar cargos.", en: "Verification Post on Discord, with interactive buttons to link accounts and sync roles." },
      ),
      bot(
        "comandos-1",
        "Lista de comandos slash do bot EB NATA no Discord: /ajuda, /cargos, /cdp, /configurar, /ficha, /promover e /punir",
        "EB NATA bot slash command list on Discord: /ajuda, /cargos, /cdp, /configurar, /ficha, /promover and /punir",
        { pt: "Comandos slash nativos do bot no Discord (/ajuda a /punir).", en: "Native bot slash commands on Discord (/ajuda to /punir)." },
      ),
      bot(
        "comandos-2",
        "Comandos /rebaixar e /verificar do bot EB NATA no seletor do Discord",
        "EB NATA bot /rebaixar and /verificar commands in the Discord command picker",
        { pt: "Comandos /rebaixar e /verificar para gestão de hierarquia e vínculo com o Roblox.", en: "/rebaixar and /verificar commands for hierarchy management and Roblox linking." },
      ),
    ],
    demonstracao: "comandos",
    creditos: [COMUNIDADE],
  },
];

export const PROJETOS_EM_ORDEM = [...PROJETOS].sort((a, b) => a.ordem - b.ordem);

export function acharProjeto(slug: string): Projeto | undefined {
  return PROJETOS.find((p) => p.slug === slug);
}

export function proximoProjeto(slug: string): Projeto {
  const i = PROJETOS_EM_ORDEM.findIndex((p) => p.slug === slug);
  const proximo = PROJETOS_EM_ORDEM[(i + 1) % PROJETOS_EM_ORDEM.length];
  if (!proximo) throw new Error("A lista de projetos está vazia.");
  return proximo;
}

export function projetosDaCategoria(categoria: Categoria | "todos"): Projeto[] {
  return categoria === "todos" ? PROJETOS_EM_ORDEM : PROJETOS_EM_ORDEM.filter((p) => p.categorias.includes(categoria));
}
