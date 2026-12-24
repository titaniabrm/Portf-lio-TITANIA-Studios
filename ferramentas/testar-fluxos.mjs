/**
 * Testes de uso em navegador real. Cada fluxo roda em uma página própria, quatro por vez.
 *   node ferramentas/testar-fluxos.mjs [porta]
 */
import { chromium } from "playwright";

const PORTA = process.argv[2] ?? "3210";
const URL_ = `http://localhost:${PORTA}`;
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
const b = await chromium.launch({ channel: "chrome", headless: true, args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });

function certo(c, msg) {
  if (!c) throw new Error(msg);
}
async function abrir(rota, { largura = 1440, altura = 900, abertura = false, calmo = false, q = "baixa" } = {}) {
  const toque = largura < 900;
  const ctx = await b.newContext({ viewport: { width: largura, height: altura }, hasTouch: toque, isMobile: toque, locale: "pt-BR", reducedMotion: calmo ? "reduce" : "no-preference" });
  await ctx.addInitScript(([a, q]) => {
    if (!a) sessionStorage.setItem("titania-abertura", "1");
    if (q && !localStorage.getItem("titania-qualidade")) localStorage.setItem("titania-qualidade", q);
  }, [abertura, q]);
  const p = await ctx.newPage();
  p.erros = [];
  p.on("pageerror", (e) => p.erros.push(e.message));
  p.on("console", (m) => m.type() === "error" && !/404|WebGL|CONTEXT_LOST/i.test(m.text()) && p.erros.push(m.text().slice(0, 200)));
  await p.goto(URL_ + rota, { waitUntil: "load" });
  return p;
}
const pronta = (p) => p.waitForFunction(() => ["on", "off"].includes(document.documentElement.dataset.palco), null, { timeout: 20000 });
const irAte = (p, sel) => p.evaluate((s) => document.querySelector(s).scrollIntoView({ block: "center", behavior: "instant" }), sel);

const FLUXOS = {
  "portão recusa civil e abre para sargento": async () => {
    const p = await abrir("/projetos/controle-de-acesso");
    await irAte(p, ".portao");
    await p.getByRole("button", { name: "Civil", exact: true }).click();
    await p.waitForSelector('.portao[data-estado="recusado"]', { timeout: 5000 });
    certo((await p.locator('.passo[data-ok="nao"]').count()) === 1, "civil deveria falhar em um passo");
    await p.getByRole("button", { name: "3º Sargento" }).click();
    await p.waitForSelector('.portao[data-estado="aberto"]', { timeout: 5000 });
    certo((await p.locator('.passo[data-ok="sim"]').count()) === 4, "sargento deveria passar nos quatro passos");
    return p;
  },
  "idioma troca sem perder a posição": async () => {
    const p = await abrir("/");
    await pronta(p);
    await p.evaluate(() => scrollTo({ top: 5200, behavior: "instant" }));
    await pausa(500);
    const antes = await p.evaluate(() => scrollY);
    await p.evaluate(() => scrollBy({ top: -40, behavior: "instant" }));
    await pausa(300);
    await p.getByRole("button", { name: "EN, English" }).click();
    await pausa(500);
    const d = await p.evaluate(() => ({ y: scrollY, url: location.pathname, lang: document.documentElement.lang, h1: document.querySelector("h1").textContent }));
    certo(d.url === "/en" && d.lang === "en", `url ${d.url}, lang ${d.lang}`);
    certo(/^Games/.test(d.h1), "título deveria estar em inglês");
    certo(Math.abs(d.y - antes) < 260, `posição mudou de ${antes} para ${d.y}`);
    await irAte(p, "#projetos .item");
    await pausa(300);
    await p.locator(".item").nth(1).click();
    await p.waitForURL("**/en/projects/controle-de-acesso", { timeout: 9000 });
    return p;
  },
  "filtros mostram a quantidade certa": async () => {
    const p = await abrir("/");
    await pronta(p);
    await irAte(p, ".galeria [role=group]");
    const nomes = await p.locator(".galeria [role=group] button").allTextContents();
    for (const n of nomes) {
      await p.locator(".galeria").getByRole("button", { name: n, exact: true }).click();
      await pausa(120);
      const q = await p.locator(".item").count();
      const texto = await p.locator(".galeria > p").textContent();
      certo(q > 0 && texto.startsWith(String(q)), `${n}: ${q} itens, texto "${texto}"`);
    }
    return p;
  },
  "projeto abre pela galeria e o voltar funciona": async () => {
    const p = await abrir("/");
    await pronta(p);
    await irAte(p, ".item >> nth=0".split(" >>")[0]);
    await p.locator(".item").nth(5).click();
    await p.waitForURL("**/projetos/imp-store", { timeout: 9000 });
    await pausa(900);
    certo((await p.evaluate(() => scrollY)) < 5, "a página do projeto deveria começar no topo");
    certo((await p.locator(".expansao").count()) === 0, "a imagem de passagem ficou presa na tela");
    await p.goBack();
    await p.waitForURL(`${URL_}/`, { timeout: 9000 });
    await pausa(700);
    certo((await p.evaluate(() => document.documentElement.dataset.abertura)) !== "sim", "a abertura não pode repetir");
    return p;
  },
  "menu do celular abre, navega e fecha": async () => {
    const p = await abrir("/", { largura: 390, altura: 844 });
    await pronta(p);
    await p.getByRole("button", { name: "Menu" }).click();
    certo(await p.locator(".menu-movel[open]").isVisible(), "menu não abriu");
    await p.locator(".menu-movel").getByRole("link", { name: "Especialidades" }).click();
    await pausa(2200);
    certo(!(await p.locator(".menu-movel[open]").count()), "menu não fechou");
    const topo = await p.evaluate(() => document.querySelector("#especialidades").getBoundingClientRect().top);
    certo(Math.abs(topo) < 120, `parou a ${Math.round(topo)} px da seção`);
    return p;
  },
  "filme da entrada toca, pausa e pula por capítulo": async () => {
    const p = await abrir("/projetos/eb-da-nata");
    await irAte(p, ".filme-tela");
    const v = (f) => p.evaluate(f);
    await p.waitForFunction(() => { const x = document.querySelector(".filme video"); return !x.paused && x.currentTime > 0.3; }, null, { timeout: 12000 });
    certo(await v(() => document.querySelector(".filme video").muted), "deveria tocar sem som");
    await p.locator(".filme-pe li button").nth(3).click();
    await p.waitForFunction(() => document.querySelector(".filme video").currentTime > 37.5, null, { timeout: 8000 });
    await p.waitForFunction(() => document.querySelectorAll(".filme-pe li button")[3].getAttribute("aria-current") === "true", null, { timeout: 4000 });
    await p.locator(".filme-pe").getByRole("button", { name: "Pausar" }).click();
    await pausa(200);
    certo(await v(() => document.querySelector(".filme video").paused), "não pausou");
    return p;
  },
  "animações trocam, pausam e giram": async () => {
    const p = await abrir("/projetos/animacoes-r6");
    await pronta(p);
    const pediu = [];
    p.on("response", (r) => /r6\.bin|onca\.glb/.test(r.url()) && pediu.push(r.status()));
    await irAte(p, ".animacoes-palco");
    await pausa(2500);
    certo(pediu.length === 2 && pediu.every((x) => x === 200), `arquivos da animação: ${pediu.join(", ") || "nenhum"}`);
    const foto = async () => (await p.locator(".animacoes-palco").screenshot()).toString("base64");
    const a = await foto();
    await p.locator(".animacoes .escolha").nth(5).click();
    await pausa(1500);
    certo((await p.locator(".animacoes h3").textContent()) === "Mirar e recarregar", "o texto não acompanhou a escolha");
    const b2 = await foto();
    certo(a !== b2, "a cena não mudou");
    await p.locator(".animacoes").getByRole("button", { name: "Pausar" }).click();
    certo(await p.locator(".animacoes").getByRole("button", { name: "Reproduzir" }).isVisible(), "não pausou");
    const antesGiro = await foto();
    await p.locator(".animacoes").getByRole("button", { name: "Girar para a direita" }).click();
    await pausa(600);
    certo(antesGiro !== (await foto()), "botão de girar não moveu o boneco");
    return p;
  },
  "filme espera o pedido com menos movimento": async () => {
    const p = await abrir("/projetos/eb-da-nata", { calmo: true });
    await irAte(p, ".filme-tela");
    await pausa(1500);
    certo(await p.evaluate(() => document.querySelector(".filme video").paused), "tocou sozinho");
    await p.locator(".filme-pe li button").nth(1).click();
    await p.waitForFunction(() => { const v = document.querySelector(".filme video"); return !v.paused && v.currentTime > 11.7; }, null, { timeout: 8000 });
    return p;
  },
  "animações que não baixam viram fotos": async () => {
    const p = await abrir("/", { q: "baixa" });
    await p.route("**/animacoes/r6.bin", (r) => r.abort());
    await p.goto(URL_ + "/projetos/animacoes-r6", { waitUntil: "load" });
    await pronta(p);
    await irAte(p, ".animacoes-palco");
    await p.waitForSelector(".animacoes-palco img", { timeout: 15000 });
    p.erros = p.erros.filter((e) => !/ERR_FAILED|r6\.bin|animações não carregaram/i.test(e));
    return p;
  },
  "animações sem 3D mostram a foto de cada uma": async () => {
    const p = await abrir("/projetos/animacoes-r6", { q: "estatica" });
    await irAte(p, ".animacoes-palco");
    await p.locator(".animacoes .escolha").nth(2).click();
    await p.waitForFunction(() => { const i = document.querySelector(".animacoes-palco img"); return i?.src.endsWith("/chao.webp") && i.complete && i.naturalWidth > 0; }, null, { timeout: 6000 });
    return p;
  },
  "animações ficam paradas com menos movimento": async () => {
    const p = await abrir("/projetos/animacoes-r6", { calmo: true });
    await pronta(p);
    await irAte(p, ".animacoes-palco");
    await pausa(1800);
    const foto = async () => (await p.locator(".animacoes-palco").screenshot()).toString("base64");
    const a = await foto();
    await pausa(900);
    certo(a === (await foto()), "a cena se mexe sozinha");
    certo(await p.locator(".animacoes").getByRole("button", { name: "Reproduzir" }).isVisible(), "deveria oferecer reproduzir");
    await p.locator(".animacoes").getByRole("button", { name: "Reproduzir" }).click();
    await pausa(900);
    certo(a !== (await foto()), "não tocou depois do pedido");
    return p;
  },
  "tela cheia com teclado": async () => {
    const p = await abrir("/projetos/arena-pvp");
    await irAte(p, ".ampliar");
    await p.locator(".ampliar").first().click();
    certo(await p.locator(".lightbox[open]").isVisible(), "não abriu");
    const a = await p.locator(".lightbox img").getAttribute("src");
    await p.locator(".lightbox").getByRole("button", { name: "Ampliar" }).click();
    certo((await p.locator(".lightbox").getAttribute("data-zoom")) === "true", "zoom não ativou");
    await p.keyboard.press("ArrowRight");
    await pausa(150);
    certo((await p.locator(".lightbox").getAttribute("data-zoom")) === "false", "zoom não resetou ao trocar imagem");
    certo((await p.locator(".lightbox img").getAttribute("src")) !== a, "seta não trocou a imagem");
    await p.keyboard.press("Escape");
    await pausa(150);
    certo(!(await p.locator(".lightbox[open]").count()), "Esc não fechou");
    return p;
  },
  "comparador responde ao teclado": async () => {
    const p = await abrir("/projetos/patio-de-formaturas", { calmo: true });
    await irAte(p, ".comparador");
    await p.locator(".comparador input").focus();
    for (let i = 0; i < 10; i++) await p.keyboard.press("ArrowRight");
    const v = await p.evaluate(() => document.querySelector(".comparador").style.getPropertyValue("--p"));
    certo(v === "60%", `esperava 60%, veio ${v}`);
    return p;
  },
  "qualidade troca ao vivo, inclusive sem 3D": async () => {
    const p = await abrir("/");
    await pronta(p);
    const s = p.locator(".cabecalho > nav .seletor");
    for (const q of ["alta", "media", "baixa"]) {
      await s.selectOption(q);
      await pausa(350);
      certo((await p.evaluate(() => document.documentElement.dataset.palco)) === "on", `${q} derrubou a cena`);
    }
    await s.selectOption("estatica");
    await p.waitForFunction(() => document.documentElement.dataset.palco === "off", null, { timeout: 5000 });
    await p.waitForSelector(".capa .simbolo-parado", { timeout: 4000 });
    await s.selectOption("media");
    await p.waitForFunction(() => document.documentElement.dataset.palco === "on", null, { timeout: 15000 });
    return p;
  },
  "perda de contexto WebGL se recupera": async () => {
    const p = await abrir("/");
    await pronta(p);
    await p.evaluate(() => {
      const e = document.querySelector("canvas.palco").getContext("webgl2").getExtension("WEBGL_lose_context");
      e.loseContext();
      setTimeout(() => e.restoreContext(), 400);
    });
    await pausa(900);
    await p.waitForFunction(() => document.documentElement.dataset.palco === "on" && document.querySelectorAll("canvas.palco").length === 1, null, { timeout: 15000 });
    certo(!(await p.evaluate(() => document.querySelector("canvas.palco").getContext("webgl2").isContextLost())), "contexto continua perdido");
    return p;
  },
  "abertura toca uma vez e pode ser pulada": async () => {
    const p = await abrir("/", { abertura: true, q: "media" });
    certo((await p.evaluate(() => document.documentElement.dataset.abertura)) === "sim", "deveria tocar na primeira visita");
    await p.getByRole("button", { name: "Pular abertura" }).click();
    await p.waitForFunction(() => document.documentElement.dataset.abertura === "nao", null, { timeout: 3000 });
    await pausa(1500);
    certo(await p.locator("h1").isVisible(), "título não apareceu");
    await p.reload();
    certo((await p.evaluate(() => document.documentElement.dataset.abertura)) === "nao", "repetiu na mesma sessão");
    return p;
  },
  "movimento reduzido dispensa abertura e trilho": async () => {
    const p = await abrir("/", { abertura: true, calmo: true, q: "media" });
    const d = await p.evaluate(() => ({ a: document.documentElement.dataset.abertura, h: getComputedStyle(document.querySelector(".processo-janela")).position, l: document.documentElement.classList.contains("lenis") }));
    certo(d.a === "nao" && d.h === "static" && !d.l, JSON.stringify(d));
    return p;
  },
  "404 própria com volta": async () => {
    const p = await abrir("/nada-aqui");
    await pronta(p);
    certo((await p.locator("h1").textContent()).includes("desmontou"), "título errado");
    await p.mouse.move(900, 300);
    await p.mouse.down();
    await p.mouse.move(1000, 420, { steps: 6 });
    await p.mouse.up();
    await p.getByRole("button", { name: "Remontar o símbolo" }).click();
    await p.getByRole("link", { name: "Voltar ao início" }).click();
    await p.waitForURL(`${URL_}/`, { timeout: 9000 });
    return p;
  },
  "teclado: primeiro foco pula para o conteúdo": async () => {
    const p = await abrir("/");
    await p.keyboard.press("Tab");
    certo((await p.evaluate(() => document.activeElement.className)) === "pular", "primeiro foco não é o atalho");
    await p.keyboard.press("Enter");
    await pausa(200);
    certo((await p.evaluate(() => document.activeElement.id)) === "conteudo", "foco não foi para o conteúdo");
    return p;
  },
  "som começa desligado e alterna": async () => {
    const p = await abrir("/");
    const s = p.locator(".cabecalho > nav").getByRole("button", { name: /som/i });
    certo((await s.getAttribute("aria-pressed")) === "false", "som deveria começar desligado");
    await s.click();
    certo((await s.getAttribute("aria-pressed")) === "true", "som não ligou");
    return p;
  },
  "modelo que não baixa cai para a versão sem 3D, e dá para religar": async () => {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: "pt-BR" });
    await ctx.addInitScript(() => sessionStorage.setItem("titania-abertura", "1"));
    const p = await ctx.newPage();
    p.erros = [];
    await p.route("**/modelos/simbolo.glb", (r) => r.abort());
    await p.goto(URL_, { waitUntil: "load" });
    await p.waitForFunction(() => document.documentElement.dataset.palco === "off", null, { timeout: 15000 });
    await p.waitForSelector(".capa .simbolo-parado", { timeout: 4000 });
    await p.unroute("**/modelos/simbolo.glb");
    await p.locator(".cabecalho > nav .seletor").selectOption("media");
    await p.waitForFunction(() => document.documentElement.dataset.palco === "on", null, { timeout: 15000 });
    return p;
  },
  "voltar com a tela cheia aberta não trava a rolagem": async () => {
    const p = await abrir("/");
    await pronta(p);
    await irAte(p, ".item");
    await p.locator(".item").nth(3).click();
    await p.waitForURL("**/projetos/arena-pvp", { timeout: 9000 });
    await pausa(900);
    await irAte(p, ".ampliar");
    await p.locator(".ampliar").first().click();
    await p.goBack();
    await p.waitForURL(`${URL_}/`, { timeout: 9000 });
    await pausa(700);
    certo(!(await p.evaluate(() => document.documentElement.classList.contains("lenis-stopped"))), "a rolagem ficou travada");
    return p;
  },
  "clique duplo abre o projeto uma vez só": async () => {
    const p = await abrir("/");
    await pronta(p);
    await irAte(p, ".item");
    const antes = await p.evaluate(() => history.length);
    await p.locator(".item").nth(1).dblclick();
    await p.waitForURL("**/projetos/controle-de-acesso", { timeout: 9000 });
    await pausa(1200);
    const depois = await p.evaluate(() => history.length);
    certo(depois - antes === 1, `o histórico cresceu ${depois - antes} posições`);
    return p;
  },
  "voltar no meio da passagem cancela o destino": async () => {
    const p = await abrir("/");
    await pronta(p);
    await irAte(p, ".item");
    await p.locator(".item").nth(4).click();
    await p.waitForURL("**/projetos/site-eb-da-nata", { timeout: 9000 });
    await pausa(1000);
    await irAte(p, ".proximo a");
    await pausa(300);
    await p.locator(".proximo a").first().click();
    await pausa(200);
    await p.evaluate(() => history.back());
    await pausa(3000);
    certo((await p.evaluate(() => location.pathname)) === "/", "o destino cancelado abriu mesmo assim");
    certo((await p.evaluate(() => getComputedStyle(document.querySelector(".laminas")).visibility)) === "hidden", "as lâminas ficaram na tela");
    return p;
  },
  "404 troca de idioma sem sair do lugar": async () => {
    const p = await abrir("/nada-aqui");
    await pronta(p);
    await p.getByRole("button", { name: "EN, English" }).click();
    await pausa(300);
    certo((await p.locator("h1").textContent()).includes("came apart"), "o texto não mudou");
    certo((await p.title()).includes("came apart"), `título da aba 404 ficou em português: ${await p.title()}`);
    certo((await p.evaluate(() => location.pathname)) === "/nada-aqui", "o endereço mudou");
    const h = await (await fetch(`${URL_}/en`)).text();
    certo(/<div lang="en"/.test(h) && /content-language" content="en"/.test(h), "/en sai do servidor sem o idioma certo");
    return p;
  },
  "links, sitemap e metadados": async () => {
    const mapa = await (await fetch(`${URL_}/sitemap.xml`)).text();
    const rotas = [...mapa.matchAll(/<loc>[^<]*?:\/\/[^/<]+([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
    certo(rotas.length === 24, `sitemap com ${rotas.length} endereços, esperava 24`);
    const vistos = new Set();
    for (const r of rotas) {
      const res = await fetch(URL_ + r);
      certo(res.ok, `${r} → ${res.status}`);
      const h = await res.text();
      certo(/<title>[^<]{5,}/.test(h) && /name="description"/.test(h) && /property="og:image"/.test(h) && /rel="canonical"/.test(h) && /hrefLang="en"/i.test(h), `${r} sem metadados completos`);
      certo((h.match(/<h1/g) ?? []).length === 1, `${r} deveria ter um h1`);
      for (const m of h.matchAll(/(?:href|src|poster)="(\/[^"#?]*)/g)) vistos.add(m[1]);
      for (const m of h.matchAll(/srcSet="([^"]+)"/gi)) for (const u of m[1].split(", ")) vistos.add(u.split(" ")[0]);
    }
    const lista = [...vistos];
    const ruins = [];
    await Promise.all(Array.from({ length: 12 }, async () => { while (lista.length) { const u = lista.pop(); const r = await fetch(URL_ + u, { method: "HEAD" }); if (!r.ok) ruins.push(`${u} ${r.status}`); } }));
    certo(!ruins.length, `quebrados: ${ruins.slice(0, 5).join(", ")}`);
    return null;
  },
};

const so = process.argv[3];
const fila = Object.entries(FLUXOS).filter(([n]) => !so || n.includes(so));
let ok = 0;
const total = fila.length;
await Promise.all(
  Array.from({ length: 4 }, async () => {
    while (fila.length) {
      const [nome, f] = fila.shift();
      const t = Date.now();
      try {
        const p = await Promise.race([f(), pausa(50000).then(() => { throw new Error("passou de 50 s"); })]);
        certo(!p?.erros.length, `erros no console: ${p?.erros[0]}`);
        await p?.context().close();
        ok++;
        console.log(`ok     ${nome} (${((Date.now() - t) / 1000).toFixed(1)} s)`);
      } catch (e) {
        console.log(`FALHA  ${nome}: ${e.message.split("\n")[0]}`);
      }
    }
  }),
);
console.log(`${ok} de ${total} fluxos passaram`);
await b.close();
process.exit(ok === total ? 0 : 1);
