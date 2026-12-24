# Relatório de testes

Medido em 23/12/2026 na versão de produção (`npm run build` + `npm start`), neste computador: Ryzen 7 5700G com vídeo integrado Radeon, 16 GB de RAM, Google Chrome. São medições locais: na internet, a rede muda os tempos.

> O T ainda usa a **geometria provisória**. Com a logo oficial, vale repetir as medições: o número de peças pode mudar.

## Verificações de código

| Verificação | Resultado |
| --- | --- |
| Tipos (`npm run tipos`) | sem erros |
| Lint (`npm run lint`) | sem erros nem avisos |
| Build | 31 páginas estáticas, sem erros |
| Fluxos de uso (`ferramentas/testar-fluxos.mjs`) | 26 de 26 |
| Console do navegador | sem erros nas rotas testadas |

## Lighthouse

| Página | Desempenho | Acessibilidade | Boas práticas | SEO | LCP | CLS | TBT |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Início, desktop | 100 | 100 | 100 | 100 | 0,2 s | 0 | 0 ms |
| Início em inglês, desktop | 99–100 | 100 | 100 | 100 | 0,2 s | 0 | 0–30 ms |
| Início, celular | 95 | 100 | 100 | 100 | 0,8 s | 0 | 250 ms |
| Projeto IMP Store, celular | 95 | 100 | 100 | 100 | 0,8 s | 0 | 240 ms |

**Todas as metas de Lighthouse (> 90 desempenho, > 95 acessibilidade/SEO/boas práticas, LCP < 2,5 s, CLS < 0,1) foram atingidas no desktop e no celular.** O desempenho mobile subiu de 84 para **95** (TBT caiu de 610 ms para 250 ms) com decodificação fracionada dos mipmaps de `reflexos.webp`, cedência cooperativa (`folga()`) no boot do Three.js, eliminação de forced reflow em `Titulo.tsx` e `WebGLRenderTarget` dedicado no aquecimento de shaders.

## Metas pedidas

| Meta | Situação |
| --- | --- |
| LCP abaixo de 2,5 s | atingida: 0,2 s e 0,8 s |
| CLS abaixo de 0,1 | atingida: 0 |
| Acessibilidade e SEO acima de 95 | atingidas: 100 |
| Desempenho acima de 90 | atingida: desktop 100; celular 95 (início e projeto) |
| INP abaixo de 200 ms | só pode ser medido com visitantes reais. Simulação com CPU quatro vezes mais lenta: 48 a 160 ms nos seis toques de conteúdo (1º toque caiu de 320 ms para 160 ms); abrir menu levou 248 ms |
| 60 fps | ver abaixo |

## Fluidez

Rolagem da página inteira em 9 segundos, bem mais rápida que a de uma pessoa:

| Tela | Qualidade | Média |
| --- | --- | --- |
| 1920 × 1080 | Alta | 124 fps |
| 1920 × 1080 | Média | 94 fps |
| 2560 × 1440 | Média | 59 fps |

- Há um engasgo isolado de até 0,2 s na primeira passagem por algumas seções. O rastreio mostrou que é o rasterizador do Chrome montando um pipeline. Ele acontece também com o 3D desligado e fica em cache no navegador.
- **Não testado em celular, tablet, iPhone, Safari ou Firefox de verdade.** Os tamanhos móveis foram emulados no Chrome.

## Memória

Seis idas e voltas entre o início e um projeto: de 8,9 MB para 10,1 MB, com o crescimento parando nas últimas voltas. Nós (1.276) e ouvintes (652) ficaram constantes. Sem vazamento aparente.

## Peso da primeira visita

| | Total | JavaScript | Imagens | Fontes | Modelo e reflexos |
| --- | --- | --- | --- | --- | --- |
| Celular | 687 KB | 403 KB | 103 KB | 131 KB | 28 KB |
| Desktop | 807 KB | 403 KB | 222 KB | 131 KB | 28 KB |

## Larguras conferidas

320, 360, 390, 430, 768, 1024, 1366, 1440, 1920, 2560 e 3840 px, sem rolagem lateral (`estouro=0`) e sem erros de console.

## Fluxos testados

Portão com Civil e 3º Sargento; troca de idioma mantendo a posição; filtros; abrir projeto e voltar; menu do celular; tela cheia com teclado; comparador pelo teclado; níveis de qualidade ao vivo; perda e recuperação do contexto WebGL; falha no download do modelo; abertura única e com botão de pular; movimento reduzido; atalho de teclado para o conteúdo; som desligado no início; página 404 e seu idioma; clique duplo; voltar no meio da transição; voltar com a tela cheia aberta; todos os links, imagens, sitemap e metadados das 22 páginas.

## Os três ciclos

1. **Funcional.** Conflito de nomes no Windows, variável CSS resolvida no lugar errado, botão "Menu" vazando no desktop, seletor de menu da IMP Store.
2. **Visual.** Menos neon e mais metal; peças fora de uso viram silhueta; T encaixado no espaço livre em telas em pé; tipografia que cresce em monitores grandes; cores verdadeiras na torre dos parkours; capa do bot refeita com os comandos reais, gerada por `ferramentas/gerar-capa-bot.mjs`; fotos do jogo refeitas; capas verticais próprias no celular.
3. **Desempenho e robustez.** Lighthouse de 70 para até 91 no celular e de 76 para 100 no desktop. Uma revisão independente do código apontou 5 problemas altos e 10 médios. Os altos foram corrigidos e testados, com uma ressalva:
   - em `/en`, o atributo `lang` do elemento `<html>` ainda sai do servidor como `pt-BR`. O conteúdo já sai marcado como inglês e um script corrige o elemento logo no início do carregamento. Resolver por completo exigiria recriar a cena 3D a cada troca de idioma.
   - o título da aba da página 404 agora acompanha o idioma escolhido (`pt`/`en`).

## Filme da entrada e animações

- Quadros por segundo em 1920 × 1080 na qualidade alta: 77 com o filme tocando, 71 a 73 com o boneco. Pior quadro: 25 ms.
- Nada do filme nem do boneco é baixado antes de a seção se aproximar. As seis animações somam 70 KB.
- Um vazamento de memória apareceu e foi corrigido: o vídeo ficava preso no navegador depois da saída da página. Agora nós e ouvintes ficam constantes ao trocar de rota.
- As poses vêm dos módulos do jogo, amostradas a 20 quadros por segundo. A arma repete a sequência descansar, mirar, atirar e recarregar, montada para a demonstração.
- O filme foi cortado da gravação original: sem a janela do Studio, sem o cursor, sem som e sem o trecho em que aparecia o nome de um jogador.

## Limitações conhecidas

- A demonstração do portão mostra a sequência lida do script, não uma gravação.
- As fotos de cenário foram feitas com o jogo rodando, a 1914 × 741 px, o tamanho da janela do Studio. A interface e a neve foram escondidas, e hora do dia, exposição e saturação foram ajustadas só na máquina de quem fotografou. Riscos do efeito de vento foram apagados em duas delas. As telas de menu continuam com 1277 a 1417 px de largura.
- Os engenhos de busca só poderão ser verificados depois da publicação.

## Referências estudadas

[Lusion](https://www.lusion.co/), [Bruno Simon](https://bruno-simon.com/), [Linear](https://linear.app/) e os [Sites do mês do Awwwards](https://www.awwwards.com/websites/sites_of_the_month/). Active Theory e Resn não devolveram texto, e a Advanced Team recusou a leitura. Não consegui confirmar o vencedor de site do ano de 2026. As referências serviram mais para evitar clichês do que para seguir formatos.
