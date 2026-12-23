/** Som sintetizado na hora: nenhum arquivo é baixado. Começa sempre desligado. */

let ctx: AudioContext | null = null;
let mestre: GainNode | null = null;
let ligado = false;

function preparar(): { ctx: AudioContext; mestre: GainNode } {
  if (ctx && mestre) return { ctx, mestre };
  ctx = new AudioContext();
  mestre = ctx.createGain();
  mestre.gain.value = 0;
  mestre.connect(ctx.destination);

  // Fundo grave: três ondas levemente desafinadas por um filtro que respira.
  const filtro = ctx.createBiquadFilter();
  filtro.type = "lowpass";
  filtro.frequency.value = 220;
  const volume = ctx.createGain();
  volume.gain.value = 0.16;
  filtro.connect(volume).connect(mestre);
  for (const [f, d] of [[55, 0], [82.5, 6], [110, -7]] as const) {
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.value = f;
    o.detune.value = d;
    o.connect(filtro);
    o.start();
  }
  const onda = ctx.createOscillator();
  const curso = ctx.createGain();
  onda.frequency.value = 0.07;
  curso.gain.value = 90;
  onda.connect(curso).connect(filtro.frequency);
  onda.start();
  return { ctx, mestre };
}

export const som = {
  ligar(): void {
    const { ctx: c, mestre: m } = preparar();
    ligado = true;
    void c.resume();
    m.gain.cancelScheduledValues(c.currentTime);
    m.gain.linearRampToValueAtTime(0.5, c.currentTime + 1.2);
  },
  desligar(): void {
    ligado = false;
    if (!ctx || !mestre) return;
    const c = ctx;
    mestre.gain.cancelScheduledValues(c.currentTime);
    mestre.gain.linearRampToValueAtTime(0, c.currentTime + 0.3);
    setTimeout(() => {
      if (!ligado) void c.suspend();
    }, 400);
  },
  /** Encaixe metálico curto, para botões e peças. */
  encaixe(tom = 1): void {
    if (!ligado || !ctx || !mestre) return;
    const t = ctx.currentTime;
    for (const [f, v] of [[640, 0.05], [1510, 0.025], [2390, 0.012]] as const) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle";
      o.frequency.setValueAtTime(f * tom, t);
      o.frequency.exponentialRampToValueAtTime(f * tom * 0.82, t + 0.14);
      g.gain.setValueAtTime(v, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16);
      o.connect(g).connect(mestre);
      o.start(t);
      o.stop(t + 0.18);
    }
  },
};
