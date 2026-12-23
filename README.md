# TITANIA Studios: portfólio interativo

Site em Next.js 16, React 19, TypeScript, Tailwind CSS 4, Three.js, GSAP (ScrollTrigger) e Lenis.
Português em `/`, inglês em `/en`. Todas as páginas são estáticas: não há servidor, banco nem chaves.

## Rodar no computador

Precisa do Node 22.18 ou mais novo.

```bash
npm install
npm run dev        # http://localhost:3210
```

Versão final, como na internet:

```bash
npm run build
npm start          # http://localhost:3210
```

`npm run verificar` roda tipos, lint e build de uma vez.

## Aplicar a logo oficial

O site inteiro sai de um arquivo só, `conteudo/marca.json`: a lista de peças do T, com cor, ordem de sobreposição e contorno. Enquanto ele disser `"oficial": false`, a geometria é **provisória**, e o cabeçalho mostra apenas o nome, sem símbolo.

1. Salve a imagem original em `originais/marca/`.
2. Atualize `conteudo/marca.json` com as peças traçadas da imagem e mude para `"oficial": true`.
3. Gere o modelo 3D:
   ```bash
   blender --background --factory-startup --python ferramentas/modelar-simbolo.py
   ```
4. Com `npm run dev` ligado, gere SVG, favicon, ícones, imagem estática e Open Graph:
   ```bash
   npm run marca
   ```

`"angulo"` é o ângulo do corte da marca em graus. Ele comanda a tela da galeria, os feixes de luz e o reflexo.

## Adicionar um projeto

1. Coloque as imagens em `originais/` (PNG, JPG ou WebP) e os vídeos em MP4. Esses arquivos nunca são alterados nem publicados.
2. Abra `conteudo/projetos.ts`, copie um bloco e troque os dados:

| Campo | O que é |
| --- | --- |
| `slug` | endereço: `/projetos/<slug>` e `/en/projects/<slug>` |
| `ordem`, `destaque` | posição na lista e prioridade no sitemap |
| `status` | `no-ar`, `em-testes`, `concluido` ou `em-obra` |
| `categorias` | filtros em que ele aparece |
| `nome`, `tipo`, `resumo`, `descricao`, `participacao`, `problema`, `solucao`, `funcionalidades` | textos em `{ pt, en }` |
| `tecnologias` | lista de nomes |
| `capa`, `galeria` | imagens: caminho em `originais/` sem a extensão, mais o texto alternativo |
| `capaEmPe` | opcional: imagem vertical para a capa no celular |
| `videos`, `comparacoes`, `telas` | opcionais: vídeo, antes e depois, telas dos aparelhos 3D |
| `demonstracao` | opcional: `portao`, `interface`, `comandos` ou `cadeia` |
| `link`, `creditos` | opcionais |

3. Rode `npm run midias`. Ele cria as versões leves (AVIF, WebP e MP4) em `public/m/` e avisa se faltar algum arquivo.

Se faltar um idioma ou um campo, `npm run tipos` aponta a linha.

### Colocar a gravação do portão

Salve `civil.mp4` e `sargento.mp4` em `originais/roblox/portao/`. Em `conteudo/textos.ts`, troque os `null` de `VIDEOS_DO_PORTAO` por `"roblox/portao/civil"` e `"roblox/portao/sargento"`, e rode `npm run midias`. A foto dá lugar ao vídeo de cada patente.

### Redes sociais

Preencha `REDES` em `conteudo/site.ts`. Com a lista vazia, a área não aparece no rodapé.

## Publicar na Vercel

O projeto está pronto para a Vercel sem ajuste: ela reconhece o Next.js sozinha.

1. Crie um repositório só para esta pasta e importe-o na Vercel.
2. Em *Settings › Environment Variables*, defina `NEXT_PUBLIC_URL_DO_SITE` com o endereço final (ex.: `https://titaniastudios.com.br`). Ele entra nos metadados, no sitemap e na imagem de compartilhamento.

A pasta `originais/` fica só no computador de quem edita, fora do repositório e do deploy. Sem ela o site compila normalmente, e `npm run midias` para sem mexer em nada.

## Onde fica cada coisa

| Pasta | Conteúdo |
| --- | --- |
| `conteudo/` | textos, projetos, marca e SEO: é aqui que se edita o site |
| `componentes/` | partes da página |
| `palco/` | cena 3D: `cena.ts` (motor), `coreografia.ts` (o que cada seção pede), `pecas.ts` (o T), `luz.ts` (materiais), `efeitos.ts` (brilho, lascas, feixes), `dispositivos.ts` (tela da galeria, notebook, monitor, celular), `qualidade.ts` (níveis) |
| `originais/` (fora do repositório) | capturas, fotos do jogo, artes e modelos editáveis (`3d/simbolo-t.blend`) |
| `public/m/` | mídias otimizadas, geradas |
| `ferramentas/` | captura, otimização, marca, testes e medição |
| `relatorio/` (fora do repositório) | capturas dos testes |

## Ferramentas

```bash
node ferramentas/capturar-sites.mjs eb desktop      # refaz as fotos dos sites (eb|imp, desktop|tablet|movel)
node ferramentas/gravar-sites.mjs imp movel         # refaz as gravações (desktop|movel)
node ferramentas/testar-visual.mjs --larguras 1440,390 --alvos inicio,projetos
node ferramentas/testar-fluxos.mjs                  # 20 testes de uso
node ferramentas/medir.mjs lighthouse / mobile      # também: fps, memoria, resposta, peso
```

As ferramentas usam o Google Chrome instalado. No Git Bash, rode `export MSYS_NO_PATHCONV=1` antes de passar rotas.

## Decisões técnicas

- **Three.js direto, sem React Three Fiber nem Drei.** A cena é uma coreografia só, guiada pela rolagem. As duas bibliotecas somariam peso sem reduzir código.
- **Sem Motion.** GSAP já cobre linha do tempo, rolagem e transições.
- **Imagens geradas antes do deploy**, em vez do otimizador da Vercel, para não consumir a cota do plano gratuito.
- **Um canvas só**, que continua vivo entre as páginas. Notebook, celular e tela da galeria são desenhados nele.
- **Qualidade automática**: escolhe pelo aparelho, mede os quadros e desce sozinha se precisar. Sem placa de vídeo, com economia de dados ou em rede 2G, entra a versão sem 3D.
