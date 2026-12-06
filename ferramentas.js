/* Guitarra Fácil · ferramentas: Afinador, Metrônomo e Tocar livre (bateria e escala no braço).
   O afinador só usa o microfone quando a pessoa liga, e analisa o som na memória do aparelho: nada é gravado nem enviado
   (Regras do app, Art. 9º). Nenhuma nota é dada pelo áudio. */
'use strict';

/* ================= Afinador ================= */
const AFINADOR = { ligado: false, stream: null, ctx: null, an: null, buf: null, raf: 0, midi: null, cents: 0, hz: 0, ultimo: 0 };
/* frequência pela autocorrelação (método YIN simplificado); devolve 0 quando não há nota clara */
function detectarHz(buf, taxa) {
  let rms = 0; for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
  if (Math.sqrt(rms / buf.length) < .012) return 0;
  const min = Math.floor(taxa / 1400), max = Math.floor(taxa / 60), n = buf.length - max;
  const d = new Float32Array(max + 1);
  for (let tau = min; tau <= max; tau++) { let s = 0; for (let i = 0; i < n; i++) { const x = buf[i] - buf[i + tau]; s += x * x; } d[tau] = s; }
  let soma = 0, melhor = -1;
  const cm = new Float32Array(max + 1);
  for (let tau = min; tau <= max; tau++) { soma += d[tau]; cm[tau] = d[tau] * (tau - min + 1) / (soma || 1); }
  for (let tau = min + 1; tau < max; tau++) if (cm[tau] < .15 && cm[tau] <= cm[tau - 1] && cm[tau] <= cm[tau + 1]) { melhor = tau; break; }
  if (melhor < 0) return 0;
  const a = cm[melhor - 1], b = cm[melhor], c = cm[melhor + 1], p = (a - c) / (2 * (a - 2 * b + c) || 1);
  return taxa / (melhor + (Number.isFinite(p) ? p : 0));
}
async function ligarAfinador() {
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const fonte = ctx.createMediaStreamSource(s), an = ctx.createAnalyser(); an.fftSize = 4096; fonte.connect(an);
    Object.assign(AFINADOR, { ligado: true, stream: s, ctx, an, buf: new Float32Array(an.fftSize) });
    APP.redesenhar();
    const passo = () => {
      if (!AFINADOR.ligado) return;
      AFINADOR.an.getFloatTimeDomainData(AFINADOR.buf);
      const hz = detectarHz(AFINADOR.buf, AFINADOR.ctx.sampleRate);
      if (hz > 0) { const m = 69 + 12 * Math.log2(hz / 440); AFINADOR.midi = Math.round(m); AFINADOR.cents = Math.round((m - Math.round(m)) * 100); AFINADOR.hz = hz; AFINADOR.ultimo = Date.now(); pintarAfinador(); }
      else if (AFINADOR.midi != null && Date.now() - AFINADOR.ultimo > 1500) { AFINADOR.midi = null; pintarAfinador(); }
      AFINADOR.raf = setTimeout(passo, 70);
    };
    passo();
  } catch {
    KitFacil.avisar('O microfone não foi liberado. Permita o microfone para este site nas configurações do navegador.');
  }
}
function desligarAfinador() {
  clearTimeout(AFINADOR.raf);
  if (AFINADOR.stream) AFINADOR.stream.getTracks().forEach(t => t.stop());
  if (AFINADOR.ctx) AFINADOR.ctx.close().catch(() => {});
  Object.assign(AFINADOR, { ligado: false, stream: null, ctx: null, an: null, midi: null, cents: 0, hz: 0 });
}
function pintarAfinador() {
  const n = $('#af-nota'), g = $('#af-agulha'); if (!n) return;
  const sv = $('.gf-ponteiro');
  // sem nota, o ponteiro fica apagado: parado no meio, sobre a marca verde, ele dizia "afinada" com o microfone desligado
  if (AFINADOR.midi == null) { n.innerHTML = `—<small>${AFINADOR.ligado ? 'Toque uma corda solta' : 'Microfone desligado'}</small>`; if (g) g.style.transform = 'rotate(0deg)'; if (sv) sv.classList.add('gf-parado'); $$('[data-corda-af]').forEach(x => x.removeAttribute('aria-current')); return; }
  if (sv) { sv.classList.remove('gf-parado'); sv.classList.toggle('gf-certo', Math.abs(AFINADOR.cents) <= 5); }
  const c = AFINADOR.cents, nome = TEORIA.nome(AFINADOR.midi, notacao()) + TEORIA.oitava(AFINADOR.midi);
  const dica = Math.abs(c) <= 5 ? 'Afinada' : c < 0 ? 'Baixa: aperte a tarraxa' : 'Alta: solte a tarraxa';
  n.innerHTML = `${esc(nome)}<small>${esc(dica)} · ${c > 0 ? '+' : ''}${c} cents</small>`;
  if (g) g.style.transform = `rotate(${limitar(c, -50, 50) * 1.6}deg)`;
  const cordas = TEORIA.afinacao(afin()).midi, perto = cordas.map((m, i) => [Math.abs(m - AFINADOR.midi), i]).sort((a, b) => a[0] - b[0])[0];
  $$('[data-corda-af]').forEach(x => { if (+x.dataset.cordaAf === perto[1] && perto[0] <= 2) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); });
}
TELAS.afinador = {
  titulo: 'Afinador', principal: true, sub: 'Afine pelo microfone ou de ouvido, corda por corda.',
  html() {
    const a = TEORIA.afinacao(afin());
    return `${KitFacil.ui.faixa({ tipo: 'info', html: 'O som do microfone é analisado só neste aparelho, na memória. Nada é gravado nem enviado.' })}
      <div class="gf-cena gf-painel"><p class="gf-numero" id="af-nota" aria-live="polite">—<small>${AFINADOR.ligado ? 'Toque uma corda solta' : 'Microfone desligado'}</small></p>
      <svg class="gf-ponteiro gf-parado" viewBox="0 0 240 136" role="img" aria-label="Ponteiro do afinador: à esquerda, a corda está baixa; no meio, afinada; à direita, alta">
        ${Array.from({ length: 11 }, (x, i) => (i - 5) * 10).map(v => { const a2 = (v * 1.6 - 90) * Math.PI / 180, longo = v % 50 === 0, r1 = longo ? 86 : 96; return `<line class="${v ? 'gf-esc' : 'gf-meio'}" x1="${(120 + Math.cos(a2) * r1).toFixed(1)}" y1="${(124 + Math.sin(a2) * r1).toFixed(1)}" x2="${(120 + Math.cos(a2) * 108).toFixed(1)}" y2="${(124 + Math.sin(a2) * 108).toFixed(1)}"/>`; }).join('')}
        <text class="gf-ponteiro-t" x="22" y="132">baixa</text><text class="gf-ponteiro-t" x="218" y="132" text-anchor="end">alta</text>
        <line class="gf-agulha" id="af-agulha" x1="120" y1="124" x2="120" y2="30" style="transform-origin:120px 124px"/><circle class="gf-eixo" cx="120" cy="124" r="6"/></svg></div>
      <button type="button" class="kf-btn kf-comecar" id="af-mic">${AFINADOR.ligado ? 'Desligar o microfone' : 'Ligar o microfone'}</button>
      ${escolhaHTML('af-afin', 'Afinação', TEORIA.AFINACOES.map(x => [x.id, x.nome]), a.id)}
      <h2 class="gf-h">Afinar de ouvido</h2><p class="gf-apoio">Toque para ouvir a nota de cada corda solta.</p>
      <ul class="gf-lista">${[5, 4, 3, 2, 1, 0].map(c => `<li><button type="button" class="gf-linha" data-corda-af="${c}"><span class="gf-num">${DESENHO.ORD[c]}</span><span class="gf-linha-tx"><b>${esc(TEORIA.nome(a.midi[c], notacao()) + TEORIA.oitava(a.midi[c]))}</b>${c === 0 || c === 5 ? `<small>${c === 0 ? 'A mais grossa' : 'A mais fina'}</small>` : ''}</span>${ICONE.ouvir}</button></li>`).join('')}</ul>`;
  },
  ligar(r) {
    $('#af-mic', r).onclick = () => { if (AFINADOR.ligado) { desligarAfinador(); APP.redesenhar(); } else ligarAfinador(); };
    $('#af-afin', r).onchange = e => { DADOS.mudarPerfil({ afin: e.target.value }); APP.redesenhar(); };
    r.querySelectorAll('[data-corda-af]').forEach(b => b.onclick = () => TOCADOR.soar(+b.dataset.cordaAf, 0, afin()));
    pintarAfinador();
  },
  sair() { desligarAfinador(); },
};

/* ================= Metrônomo ================= */
const METRO = { bpm: 80, compasso: 4, sub: 1, ligado: false, laco: null, toques: [] };
function pintarPulso(i) {
  const passosPorTempo = METRO.sub, tempo = Math.floor(i / passosPorTempo) % METRO.compasso;
  if (i % passosPorTempo) return;
  $$('#pulsos li').forEach((li, j) => li.classList.toggle('gf-on', j === tempo));
}
async function ligarMetronomo() {
  METRO.ligado = true; APP.redesenhar();
  METRO.laco = await TOCADOR.laco({ bpm: METRO.bpm, passo: 1 / METRO.sub, pecas: ['metronomo', 'metronomo-forte'],
    aoPasso: (i, quando) => { const noTempo = i % METRO.sub === 0, tempo = Math.floor(i / METRO.sub) % METRO.compasso; SOM.peca(noTempo && tempo === 0 ? 'metronomo-forte' : 'metronomo', quando, noTempo ? 1 : .45); },
    aoVer: pintarPulso, aoParar: () => { METRO.ligado = false; METRO.laco = null; $$('#pulsos li').forEach(li => li.classList.remove('gf-on')); } });
}
function mudarBpmMetro(v) { METRO.bpm = limitar(Math.round(v), 30, 240); if (METRO.laco) METRO.laco.mudarBpm(METRO.bpm); const n = $('#mt-bpm'); if (n) n.innerHTML = `${METRO.bpm}<small>batidas por minuto</small>`; const s = $('#mt-faixa'); if (s) s.value = METRO.bpm; }
TELAS.metronomo = {
  titulo: 'Metrônomo', principal: true, sub: 'O pulso para treinar no tempo, com bloco de madeira.',
  html() {
    return `<div class="gf-cena gf-painel"><p class="gf-numero" id="mt-bpm" aria-live="polite">${METRO.bpm}<small>batidas por minuto</small></p>
      <ol class="gf-pulsos" id="pulsos" aria-hidden="true">${Array.from({ length: METRO.compasso }, (x, i) => `<li class="${i ? '' : 'gf-forte'}"></li>`).join('')}</ol></div>
      <div class="gf-controle"><button type="button" class="kf-btn kf-sec gf-icone" id="mt-menos" aria-label="Mais devagar">${ICONE.menos}</button>
        <input type="range" class="gf-faixa-range" id="mt-faixa" min="30" max="240" step="1" value="${METRO.bpm}" aria-label="Andamento em batidas por minuto">
        <button type="button" class="kf-btn kf-sec gf-icone" id="mt-mais" aria-label="Mais depressa">${ICONE.mais}</button></div>
      <button type="button" class="kf-btn kf-comecar" id="mt-ligar">${METRO.ligado ? ICONE.parar + 'Parar' : ICONE.play + 'Começar'}</button>
      ${segmento('mt-comp', 'Tempos por compasso', [[2, '2'], [3, '3'], [4, '4'], [6, '6']], METRO.compasso)}
      ${segmento('mt-sub', 'Cliques por tempo', [[1, '1'], [2, '2'], [3, '3'], [4, '4']], METRO.sub)}
      <button type="button" class="kf-btn kf-sec" id="mt-bater">Bater o tempo</button>
      <p class="gf-apoio">Toque em Bater o tempo no ritmo da música: do segundo toque em diante, o metrônomo acompanha.</p>`;
  },
  ligar(r) {
    $('#mt-menos', r).onclick = () => mudarBpmMetro(METRO.bpm - 1);
    $('#mt-mais', r).onclick = () => mudarBpmMetro(METRO.bpm + 1);
    $('#mt-faixa', r).oninput = e => mudarBpmMetro(+e.target.value);
    $('#mt-ligar', r).onclick = () => { if (METRO.ligado) { TOCADOR.parar(); APP.redesenhar(); } else ligarMetronomo(); };
    const reinicia = () => { const era = METRO.ligado; if (era) TOCADOR.parar(); APP.redesenhar(); if (era) ligarMetronomo(); };
    r.querySelectorAll('[data-seg-mt-comp]').forEach(b => b.onclick = () => { METRO.compasso = +b.dataset.segMtComp; reinicia(); });
    r.querySelectorAll('[data-seg-mt-sub]').forEach(b => b.onclick = () => { METRO.sub = +b.dataset.segMtSub; reinicia(); });
    $('#mt-bater', r).onclick = () => {
      const t = performance.now(); METRO.toques = METRO.toques.filter(x => t - x < 3000).concat(t);
      if (METRO.toques.length >= 2) { const d = (METRO.toques[METRO.toques.length - 1] - METRO.toques[0]) / (METRO.toques.length - 1); mudarBpmMetro(60000 / d); }
    };
  },
  sair() { if (METRO.ligado) TOCADOR.parar(); },
};

/* ================= Tocar livre ================= */
/* bateria e escala no braço, para improvisar: a pessoa escolhe o tom, a escala e o ritmo e toca junto. Tocar numa casa
   toca a nota, com a bateria correndo. O braço mostra seis casas a partir da tônica na 6ª corda, sem rolar de lado.
   Substitui a tela Bateria (0.8.0). Ritmos em passos: 16 por compasso (semicolcheias) ou 12 (tercinas). */
const RITMOS = [
  { id: 'rock', nome: 'Rock', passos: 16, pecas: { chimbal: [0, 2, 4, 6, 8, 10, 12, 14], bumbo: [0, 8, 10], caixa: [4, 12] } },
  { id: 'balada', nome: 'Balada', passos: 16, pecas: { chimbal: [0, 2, 4, 6, 8, 10, 12, 14], bumbo: [0, 6, 8], caixa: [4, 12] } },
  { id: 'metal', nome: 'Metal com bumbo duplo', passos: 16, pecas: { conducao: [0, 4, 8, 12], bumbo: [...Array(16).keys()], caixa: [4, 12] } },
  { id: 'galope', nome: 'Galope', passos: 16, pecas: { chimbal: [0, 4, 8, 12], bumbo: [0, 2, 3, 4, 6, 7, 8, 10, 11, 12, 14, 15], caixa: [4, 12] } },
  { id: 'funk', nome: 'Funk', passos: 16, pecas: { chimbal: [...Array(16).keys()], bumbo: [0, 3, 10], caixa: [4, 12] } },
  { id: 'shuffle', nome: 'Shuffle (blues)', passos: 12, pecas: { chimbal: [0, 2, 3, 5, 6, 8, 9, 11], bumbo: [0, 6], caixa: [3, 9] } },
  { id: 'valsa', nome: 'Valsa (3 por compasso)', passos: 12, tempos: 3, pecas: { chimbal: [0, 2, 4, 6, 8, 10], bumbo: [0], caixa: [4, 8] } },
];
const BAT = { ritmo: 'rock', bpm: 90, ligado: false, laco: null };
const LIVRE = { raiz: 9, escala: 'penta-menor' };
const ritmoAtual = () => RITMOS.find(x => x.id === BAT.ritmo) || RITMOS[0];
/* seis casas a partir da casa antes da tônica na 6ª corda (com a tônica solta, da casa 0 à 5) */
function janelaLivre() { const k0 = TEORIA.mod(LIVRE.raiz - TEORIA.pcDe(0, 0, afin())); const de = Math.max(0, k0 - 1); return { de, ate: de + 5 }; }
function notasLivre(de, ate) {
  const es = TEORIA.escala(LIVRE.escala), bem = TEORIA.usaBemol(LIVRE.raiz, es.s.includes(3)), af = afin();
  return TEORIA.posicoes(es.s.map(x => LIVRE.raiz + x), { de, ate, afin: af }).map(([c, k]) => {
    const pc = TEORIA.pcDe(c, k, af);
    return { c, k, rot: TEORIA.nome(pc, { ...notacao(), bemol: bem }), tipo: pc === TEORIA.mod(LIVRE.raiz) ? 'raiz' : 'nota' };
  });
}
async function ligarBateria() {
  const x = ritmoAtual(), tempos = x.tempos || 4, ppt = x.passos / tempos;
  BAT.ligado = true; APP.redesenharAcoes();
  BAT.laco = await TOCADOR.laco({ bpm: BAT.bpm * ppt, passo: 1, pecas: Object.keys(x.pecas),
    aoPasso: (i, q) => { const p = i % x.passos; Object.entries(x.pecas).forEach(([peca, ps]) => { if (ps.includes(p)) SOM.peca(peca, q, peca === 'bumbo' && x.id === 'metal' ? .8 : 1); }); },
    aoVer: i => { if (i % ppt) return; const t = Math.floor(i / ppt) % tempos; $$('#lv-pulsos li').forEach((li, j) => li.classList.toggle('gf-on', j === t)); },
    aoParar: () => { BAT.ligado = false; BAT.laco = null; $$('#lv-pulsos li').forEach(li => li.classList.remove('gf-on')); if (TELAS.livre === APP.tela()) APP.redesenharAcoes(); } });
  if (!BAT.laco) { BAT.ligado = false; APP.redesenharAcoes(); KitFacil.avisar('Este navegador não consegue tocar som.'); }
}
TELAS.livre = {
  principal: false, titulo: () => 'Tocar livre',
  html() {
    const { de, ate } = janelaLivre(), es = TEORIA.escala(LIVRE.escala), tempos = ritmoAtual().tempos || 4;
    const tom = TEORIA.nome(LIVRE.raiz, { ...notacao(), bemol: TEORIA.usaBemol(LIVRE.raiz, es.s.includes(3)) });
    return `<header class="gf-pilha"><h2 class="gf-h">${esc(tom)} · ${esc(es.nome.toLowerCase())}</h2>
        <p class="gf-apoio">Ligue a bateria e toque as notas marcadas, na ordem que quiser. A vermelha é a tônica.</p></header>
      <div class="gf-cena gf-livre">
        <ol class="gf-pulsos" id="lv-pulsos" aria-hidden="true">${Array.from({ length: tempos }, (x, i) => `<li class="${i ? '' : 'gf-forte'}"></li>`).join('')}</ol>
        <figure class="gf-figura gf-pista" id="lv-braco">${DESENHO.braco({ de, ate, notas: notasLivre(de, ate), canhoto: canhoto(), interativo: true, afin: afin(), notacao: notacao(), larg: 52, esp: 26, rotulo: `Braço com ${tom} ${es.nome.toLowerCase()}: toque numa casa para ouvir a nota` })}</figure>
      </div>
      ${escolhaHTML('lv-tom', 'Tom', TEORIA.NOMES.map((n, i) => [i, TEORIA.nome(i, notacao())]), LIVRE.raiz)}
      ${escolhaHTML('lv-escala', 'Escala', TEORIA.ESCALAS.map(e => [e.id, e.nome]), LIVRE.escala)}
      ${escolhaHTML('lv-ritmo', 'Ritmo da bateria', RITMOS.map(x => [x.id, x.nome]), BAT.ritmo)}`;
  },
  ligar(r) {
    $('#lv-tom', r).onchange = e => { LIVRE.raiz = +e.target.value; APP.redesenhar({ foco: '#lv-tom' }); };
    $('#lv-escala', r).onchange = e => { LIVRE.escala = e.target.value; APP.redesenhar({ foco: '#lv-escala' }); };
    $('#lv-ritmo', r).onchange = e => { const era = BAT.ligado; if (era) TOCADOR.parar(); BAT.ritmo = e.target.value; APP.redesenhar({ foco: '#lv-ritmo' }); if (era) ligarBateria(); };
    const tocar = a => {
      const c = +a.dataset.c, k = +a.dataset.k; TOCADOR.soar(c, k, afin());
      const g = $(`#lv-braco .gf-nota[data-c="${c}"][data-k="${k}"]`);
      if (g) { g.classList.add('gf-ativa'); setTimeout(() => g.classList.remove('gf-ativa'), 350); }
    };
    const fig = $('#lv-braco', r);
    fig.addEventListener('click', e => { const a = e.target.closest('.gf-alvo'); if (a) tocar(a); });
    fig.addEventListener('keydown', e => { const a = e.target.closest('.gf-alvo'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tocar(a); } });
  },
  acoes() {
    return `<span class="gf-andamento"><button type="button" class="kf-btn kf-sec gf-icone" data-acao="mais-lento" aria-label="Mais devagar">${ICONE.menos}</button>
      <output id="lv-bpm" aria-live="polite" aria-label="Andamento">${BAT.bpm}<small>bpm</small></output>
      <button type="button" class="kf-btn kf-sec gf-icone" data-acao="mais-rapido" aria-label="Mais depressa">${ICONE.mais}</button></span>
      ${BAT.ligado ? `<button type="button" class="kf-btn kf-pri" data-acao="parar">${ICONE.parar}Parar</button>` : `<button type="button" class="kf-btn kf-comecar" data-acao="tocar">${ICONE.play}Tocar</button>`}`;
  },
  acao(nome) {
    if (nome === 'tocar') { ligarBateria(); return; }
    if (nome === 'parar') { TOCADOR.parar(); return; }
    if (nome === 'mais-lento' || nome === 'mais-rapido') {
      BAT.bpm = limitar(BAT.bpm + (nome === 'mais-lento' ? -5 : 5), 40, 220);
      const x = ritmoAtual(); if (BAT.laco) BAT.laco.mudarBpm(BAT.bpm * x.passos / (x.tempos || 4));
      const o = $('#lv-bpm'); if (o) o.innerHTML = `${BAT.bpm}<small>bpm</small>`;
    }
  },
  sair() { if (BAT.ligado) TOCADOR.parar(); },
};
