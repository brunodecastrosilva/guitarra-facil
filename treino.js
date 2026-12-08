/* Guitarra Fácil · treino e sessão (telas internas).
   O treino abre direto no palco (Regras do app, Art. 7º): a tablatura corre por baixo da linha vermelha e o braço, em
   pista, mostra a nota que soa e as próximas. As partes desenhadas no braço, com o botão de ouvir cada uma, ficam em
   Partes. No fim, o som para e "Saiu limpo?" aparece na própria tela, sem janela: responder é opcional. Na sessão,
   Próximo já começa o treino seguinte. */
'use strict';

const TREINO = { ex: null, id: '', modo: 'palco', sessao: false, bpm: 60, inicio: 0, ativo: false, volta: 1, voltas: 1, ouvindo: -1, ultimo: null, fim: false, subiu: false, auto: false, timer: 0, raf: 0, agora: 0, total: 1, inicios: [] };

function exDoTreino(id) { return DADOS.buscar(id); }
function bpmDe(ex) { return DADOS.andamento(ex.id) || ex.bpm.ini; }
/* índice da parte de um evento do trecho completo */
function parteDoEvento(ex, i) { let soma = 0; for (let p = 0; p < ex.partes.length; p++) { soma += ex.partes[p].evs.length; if (i < soma) return p; } return ex.partes.length - 1; }
const compassos = (ex, evs) => Math.round(CATALOGO.total(evs) / ex.compasso);
const TXT_PARADO = 'O número no braço é o dedo. A nota de anel vermelho é a primeira.';

TELAS.treino = {
  principal: false,
  titulo: ([id]) => { const ex = exDoTreino(id); return ex ? (ex.num ? `#${ex.id}` : ex.nome || 'Treino') : 'Treino'; },
  /* ao chegar na tela (novo = a rota mudou), o treino abre no palco; ao redesenhar, fica onde estava */
  preparar([id, modo], novo) {
    const ex = exDoTreino(id);
    if (novo || TREINO.id !== id) Object.assign(TREINO, { ex, id, modo: 'palco', bpm: ex ? bpmDe(ex) : 60, ultimo: null, fim: false, ouvindo: -1, subiu: false });
    TREINO.ex = ex; TREINO.sessao = modo === 'sessao';
  },
  html([id]) {
    const ex = TREINO.ex;
    if (!ex) { TREINO.auto = false; return KitFacil.ui.vazio({ titulo: 'Treino não encontrado', texto: 'Ele pode ter sido apagado em outro aparelho.', acao: '<button type="button" class="kf-btn kf-sec" data-ir="treinos">Ver os treinos</button>' }); }
    const pos = TREINO.sessao ? AGORA.posicao(id) : null, fav = DADOS.favorito(ex.id);
    const cab = `<header class="gf-treino-cab"><div class="gf-pilha"><h2 class="gf-h">${semQuebra(ex.num ? ex.objetivo : ex.nome || ex.objetivo)}</h2>
        <p class="gf-apoio">${pos ? `Aquecimento · ${pos.n} de ${pos.total} · ` : ''}${esc(subEx(ex))}</p></div>
      <button type="button" class="gf-estrela" id="favorito" aria-pressed="${fav}" aria-label="Favorito" title="${fav ? 'Tirar dos favoritos' : 'Guardar nos favoritos'}">${fav ? ICONE.estrela.replace('<path', '<path fill="currentColor"') : ICONE.estrela}</button></header>`;
    if (ex.tipo === 'preparo') return cab + this.htmlFim(ex) + `${KitFacil.ui.faixa({ tipo: 'dica', html: esc(ex.dica) })}
      <p class="gf-tempo" id="tempo" aria-live="off">${Math.floor(ex.seg / 60)}:${String(ex.seg % 60).padStart(2, '0')}</p>
      <ol class="gf-passos" id="passos">${ex.passos.map(([t, d]) => `<li><span><b>${esc(t)}</b>${esc(d)}</span></li>`).join('')}</ol>`;
    if (TREINO.modo === 'partes') return cab + `${KitFacil.ui.faixa({ tipo: 'dica', html: esc(ex.dica) })}
      ${ex.partes.map((p, i) => `<section class="gf-pilha" aria-labelledby="parte-${i}">
        <h3 class="gf-h3" id="parte-${i}">Parte ${i + 1} · ${semQuebra(p.nome)}</h3>
        <figure class="gf-figura">${DESENHO.parte(p.evs, { canhoto: canhoto(), rotulo: `Desenho da parte ${i + 1}: a nota vermelha é onde começa; as setas mostram a ordem e os números, os dedos` })}
          <figcaption>${plural(compassos(ex, p.evs), 'compasso', 'compassos')}. A nota vermelha é onde começa; os números são os dedos.</figcaption></figure>
        <button type="button" class="kf-btn kf-sec" data-ouvir-parte="${i}">${TREINO.ouvindo === i ? 'Parar' : 'Ouvir esta parte'}</button></section>`).join('')}`;
    // o palco: a tablatura corre por baixo da linha vermelha e o braço, inclinado em pista, mostra a nota que soa e as
    // três seguintes, antes de soarem (a seguinte com o anel vermelho); as notas do treino ficam apagadas, com o dedo
    const j = DESENHO.janela(ex.evs, 5), unicas = new Map();
    ex.evs.forEach(e => (e.n || []).forEach(([c, k, d]) => { if (!unicas.has(c + ':' + k)) unicas.set(c + ':' + k, { c, k, dedo: d, tipo: 'fantasma' }); }));
    const acabou = TREINO.fim && TREINO.sessao && !AGORA.proximo(ex.id);
    return cab + this.htmlFim(ex) + `<div class="gf-cena gf-palco"><div id="palco-tab"></div>
        <figure class="gf-figura gf-pista" id="palco-braco">${DESENHO.braco({ ...j, notas: [...unicas.values()], canhoto: canhoto(), dedos: true, rotulo: 'Braço com as notas do treino e os dedos; a nota que soa acende e as próximas aparecem antes', larg: 44 })}</figure>
        <p class="gf-contagem" id="contagem" aria-live="assertive"></p></div>
      <p class="gf-apoio" id="onde" aria-live="polite">${TREINO.ativo ? '' : acabou ? 'Aquecimento concluído. Bom trabalho.' : TXT_PARADO}</p>`;
  },
  /* fim do treino, na própria tela: o que ficou registrado e a pergunta opcional "Saiu limpo?" */
  htmlFim(ex) {
    const u = TREINO.ultimo; if (!TREINO.fim || !u) return '';
    const caixa = f => `<div id="fim" tabindex="-1">${f}</div>`;
    if (ex.tipo === 'preparo') return caixa(KitFacil.ui.faixa({ tipo: 'ok', html: `Preparo feito: ${esc(minTxt(u.seg))}.` }));
    const reg = `${esc(minTxt(u.seg))} a ${u.bpm} bpm`;
    if (u.limpo == null) return caixa(KitFacil.ui.faixa({ tipo: 'info', html: `Terminou: ${reg}. Saiu limpo, do começo ao fim, no tempo e sem errar?`,
      acao: '<button type="button" class="kf-btn kf-sec" data-limpo="0">Ainda não</button><button type="button" class="kf-btn kf-sec" data-limpo="1">Saiu limpo</button>' }));
    if (u.limpo === false) return caixa(KitFacil.ui.faixa({ tipo: 'info', html: `Marcado: ainda não saiu limpo (${reg}). Repita${TREINO.bpm > 40 ? ' ou toque mais devagar' : ''}.` }));
    // saiu limpo abaixo da meta: o próximo passo natural é subir 5 bpm; a pessoa decide
    const subir = !TREINO.subiu && TREINO.bpm < ex.bpm.meta ? Math.min(ex.bpm.meta, TREINO.bpm + 5) : 0;
    return caixa(KitFacil.ui.faixa({ tipo: 'ok', html: `Saiu limpo a ${u.bpm} bpm.${subir ? ` Suba 5 bpm por vez até a meta de ${ex.bpm.meta} bpm.` : ''}`,
      acao: subir ? `<button type="button" class="kf-btn kf-sec" id="subir-bpm">Subir para ${subir} bpm</button>` : '' }));
  },
  ligar(r) {
    const ex = TREINO.ex; if (!ex) return;
    $('#favorito', r).onclick = () => { const f = DADOS.alternarFavorito(ex.id); KitFacil.avisar(f ? 'Guardado nos favoritos.' : 'Tirado dos favoritos.'); APP.redesenhar({ foco: '#favorito' }); };
    r.querySelectorAll('[data-limpo]').forEach(b => b.onclick = () => {
      const l = b.dataset.limpo === '1'; DADOS.marcarLimpo(TREINO.ultimo.id, l); TREINO.ultimo.limpo = l; APP.redesenhar({ foco: '#fim' });
    });
    const sb = $('#subir-bpm', r);
    if (sb) sb.onclick = () => { TREINO.bpm = Math.min(ex.bpm.meta, TREINO.bpm + 5); DADOS.guardarAndamento(ex.id, TREINO.bpm); TREINO.subiu = true; KitFacil.avisar(`Andamento guardado: ${TREINO.bpm} bpm.`); APP.redesenhar(); };
    r.querySelectorAll('[data-ouvir-parte]').forEach(b => b.onclick = () => {
      const i = +b.dataset.ouvirParte;
      if (TREINO.ouvindo === i) { TOCADOR.parar(); return; }
      TREINO.ouvindo = i;
      r.querySelectorAll('[data-ouvir-parte]').forEach(x => { x.textContent = +x.dataset.ouvirParte === i ? 'Parar' : 'Ouvir esta parte'; });
      TOCADOR.tocar({ evs: ex.partes[i].evs, bpm: TREINO.bpm, compasso: ex.compasso, afin: ex.familia === 'biblioteca' ? 'padrao' : afin(), voltas: 1,
        aoFim: () => fimOuvir(r), aoParar: () => fimOuvir(r) });
    });
    if (TREINO.modo === 'palco' && ex.tipo !== 'preparo') desenharTab();
    // chegou pelo Tocar (ou pelo Próximo): o som começa sem outro toque
    if (TREINO.auto) { TREINO.auto = false; TREINO.modo = 'palco'; if (ex.tipo === 'preparo') comecarPreparo(); else tocarTreino(); }
  },
  acoes() {
    const ex = TREINO.ex; if (!ex) return '';
    const comecar = `<button type="button" class="kf-btn kf-comecar" data-acao="tocar">${ICONE.play}Começar</button>`;
    const parar = `<button type="button" class="kf-btn kf-pri" data-acao="parar">${ICONE.parar}Parar</button>`;
    if (TREINO.fim && TREINO.sessao && !TREINO.ativo) {
      const repetir = `<button type="button" class="kf-btn kf-sec" data-acao="repetir">${ICONE.repetir}Repetir</button>`;
      return AGORA.proximo(ex.id) ? `${repetir}<button type="button" class="kf-btn kf-comecar" data-acao="proximo">${ICONE.play}Próximo</button>`
        : `${repetir}<button type="button" class="kf-btn kf-pri" data-acao="inicio">Ir para Técnica</button>`;
    }
    if (ex.tipo === 'preparo') return TREINO.ativo ? parar : comecar;
    if (TREINO.modo === 'partes') return `<button type="button" class="kf-btn kf-sec" data-acao="palco">${ICONE.explorar}Palco</button>${comecar}`;
    return `<button type="button" class="kf-btn kf-sec gf-icone" data-acao="partes" aria-label="Partes" title="Partes desenhadas, para ouvir uma por uma">${ICONE.roteiro}</button>
      <span class="gf-andamento"><button type="button" class="kf-btn kf-sec gf-icone" data-acao="mais-lento" aria-label="Mais devagar">${ICONE.menos}</button>
      <output id="bpm" aria-live="polite" aria-label="Andamento">${TREINO.bpm}<small>bpm</small></output>
      <button type="button" class="kf-btn kf-sec gf-icone" data-acao="mais-rapido" aria-label="Mais depressa">${ICONE.mais}</button></span>
      ${TREINO.ativo ? parar : comecar}`;
  },
  acao(nome) {
    const ex = TREINO.ex;
    const de0 = () => { TOCADOR.parar(); Object.assign(TREINO, { modo: 'palco', fim: false, ultimo: null, ouvindo: -1 }); APP.redesenhar(); if (ex.tipo === 'preparo') comecarPreparo(); else tocarTreino(); };
    if (nome === 'tocar') { de0(); return; }
    if (nome === 'repetir') { TREINO.subiu = false; de0(); return; }
    if (nome === 'parar') { pararTreino(); return; }
    if (nome === 'partes') { pararTreino(true); TREINO.modo = 'partes'; APP.redesenhar(); window.scrollTo(0, 0); return; }
    if (nome === 'palco') { TOCADOR.parar(); TREINO.ouvindo = -1; TREINO.modo = 'palco'; APP.redesenhar(); window.scrollTo(0, 0); return; }
    if (nome === 'mais-lento' || nome === 'mais-rapido') {
      TREINO.bpm = limitar(TREINO.bpm + (nome === 'mais-lento' ? -5 : 5), 30, 240); DADOS.guardarAndamento(ex.id, TREINO.bpm);
      const o = $('#bpm'); if (o) o.innerHTML = `${TREINO.bpm}<small>bpm</small>`;
      if (TREINO.ativo) { pararTreino(true); tocarTreino(); }
      return;
    }
    if (nome === 'proximo') { const p = AGORA.proximo(ex.id); if (p) AGORA.tocar(p.id); return; }
    if (nome === 'inicio') APP.ir('tecnica');
  },
  sair() { pararTreino(true); TREINO.ouvindo = -1; },
};

function fimOuvir(r) { TREINO.ouvindo = -1; r.querySelectorAll('[data-ouvir-parte]').forEach(x => { x.textContent = 'Ouvir esta parte'; }); }

/* a tablatura do palco é uma faixa numa linha só, com o trecho duas vezes (para a volta seguinte já vir chegando) */
function desenharTab() {
  const box = $('#palco-tab'); if (!box || !TREINO.ex) return;
  const evs = TREINO.ex.evs;
  box.innerHTML = DESENHO.tablatura([...evs, ...evs], { compasso: TREINO.ex.compasso, faixa: true });
  let pos = 0; TREINO.inicios = evs.map(e => { const p = pos; pos += e.d || 0; return p; }); TREINO.total = pos || 1;
  TREINO.agora = 0; posFaixa(0); marcarNotas(-1);
}
/* põe a faixa no tempo b (em tempos desde a primeira nota); com movimento reduzido, anda nota a nota */
function posFaixa(b) {
  const f = $('#palco-tab .gf-faixa-in'), svg = f && f.querySelector('svg'); if (!svg) return;
  let p = b < 0 ? 0 : b % TREINO.total;
  if (KitFacil.movimento.reduzido()) p = TREINO.agora || 0;
  f.style.transform = `translateX(${76 - (+svg.dataset.x0 + p * +svg.dataset.bw)}px)`; // 76: a linha de leitura (.gf-cabeca)
}
function rolarFaixa() {
  cancelAnimationFrame(TREINO.raf);
  const passo = () => {
    const b = TOCADOR.batida();
    if (b != null) posFaixa(b);
    TREINO.raf = TREINO.ativo && $('#palco-tab .gf-faixa-in') ? requestAnimationFrame(passo) : 0;
  };
  if (!KitFacil.movimento.reduzido()) TREINO.raf = requestAnimationFrame(passo);
}
/* no braço: a nota i acesa e as três posições seguintes marcadas, antes de soarem (i = -1: só as primeiras) */
function marcarNotas(i) {
  const ex = TREINO.ex; if (!ex) return;
  $$('#palco-braco .gf-nota').forEach(g => g.classList.remove('gf-ativa', 'gf-prox1', 'gf-prox2', 'gf-prox3'));
  const nota = k => $(`#palco-braco .gf-nota[data-c="${k.split(':')[0]}"][data-k="${k.split(':')[1]}"]`);
  const chaves = e => (e.n || []).map(([c, k]) => c + ':' + k);
  const vistos = new Set(i >= 0 ? chaves(ex.evs[i]) : []);
  vistos.forEach(k => { const g = nota(k); if (g) g.classList.add('gf-ativa'); });
  let n = 0;
  for (let j = 1; j <= ex.evs.length && n < 3; j++) {
    const ks = chaves(ex.evs[(i + j + ex.evs.length) % ex.evs.length]).filter(k => !vistos.has(k));
    if (!ks.length) continue;
    n++; ks.forEach(k => { vistos.add(k); const g = nota(k); if (g) g.classList.add('gf-prox' + n); });
  }
}
function acender(i) {
  const ex = TREINO.ex; if (!ex) return;
  $$('#palco-tab .gf-on').forEach(x => x.classList.remove('gf-on'));
  const t = $(`#palco-tab [data-i="${i}"]`); if (t) t.classList.add('gf-on');
  TREINO.agora = (TREINO.inicios || [])[i] || 0;
  if (KitFacil.movimento.reduzido()) posFaixa(TREINO.agora);
  marcarNotas(i);
  const p = parteDoEvento(ex, i), onde = $('#onde');
  if (onde) onde.textContent = `Parte ${p + 1} de ${ex.partes.length} · ${ex.partes[p].nome} · volta ${TREINO.volta} de ${TREINO.voltas}`;
}
async function tocarTreino() {
  const ex = TREINO.ex, perfil = DADOS.perfil(), s = TREINO.sessao && SESSAO.atual();
  TREINO.voltas = s ? SESSAO.voltas(s, ex) : perfil.voltas;
  TREINO.volta = 1; TREINO.inicio = 0; TREINO.ativo = true; TREINO.fim = false;
  const o = $('#onde'); if (o) o.textContent = perfil.contagem ? 'O metrônomo conta um compasso: comece junto com o próximo.' : '';
  APP.redesenharAcoes(); rolarFaixa();
  const ok = await TOCADOR.tocar({ evs: ex.evs, bpm: TREINO.bpm, compasso: ex.compasso, afin: ex.familia === 'biblioteca' ? 'padrao' : perfil.afin,
    metronomo: perfil.metronomo, contagem: perfil.contagem, voltas: TREINO.voltas,
    aoContagem: n => { const c = $('#contagem'); if (c) c.textContent = n; },
    aoNota: (i, v) => { if (!TREINO.inicio) { TREINO.inicio = performance.now(); const c = $('#contagem'); if (c) c.textContent = ''; } TREINO.volta = v + 1; acender(i); },
    aoFim: () => terminar(),
  });
  if (!ok) { TREINO.ativo = false; APP.redesenharAcoes(); KitFacil.avisar('Este navegador não consegue tocar som.'); }
}
/* para no meio: registra o tempo tocado (a partir de 10 segundos), sem perguntar se saiu limpo */
function pararTreino(silencioso) {
  const ex = TREINO.ex, estava = TREINO.ativo, ini = TREINO.inicio;
  TREINO.ativo = false; TREINO.inicio = 0;
  if (TREINO.timer) { clearInterval(TREINO.timer); TREINO.timer = 0; }
  TOCADOR.parar();
  if (estava && ini > 0 && ex) {
    const seg = (performance.now() - ini) / 1000, bpm = ex.tipo === 'preparo' ? 0 : TREINO.bpm;
    if (seg >= 10) { DADOS.registrarPratica({ ex: TREINO.id, seg, bpm }); if (!silencioso) KitFacil.avisar(`Registrado: ${minTxt(seg)} de treino.`); }
  }
  cancelAnimationFrame(TREINO.raf); TREINO.raf = 0;
  $$('#palco-tab .gf-on').forEach(x => x.classList.remove('gf-on'));
  if ($('#palco-braco')) { TREINO.agora = 0; posFaixa(0); marcarNotas(-1); }
  const c = $('#contagem'); if (c) c.textContent = '';
  const o = $('#onde'); if (o && estava) o.textContent = 'Parado. Toque em Começar para tocar de novo.';
  if (!silencioso && ex && ex.tipo === 'preparo' && estava && TELAS.treino === APP.tela()) { APP.redesenhar(); return; }
  if (TELAS.treino === APP.tela()) APP.redesenharAcoes();
}
/* fim das voltas: o som para, o tempo é registrado e a tela pergunta, sem janela, se saiu limpo */
function terminar() {
  const ex = TREINO.ex, seg = TREINO.inicio > 0 ? (performance.now() - TREINO.inicio) / 1000 : CATALOGO.segundos(ex, TREINO.bpm) * (TREINO.voltas || 1);
  TREINO.inicio = 0; TREINO.ativo = false;
  cancelAnimationFrame(TREINO.raf); TREINO.raf = 0;
  const bpm = ex.tipo === 'preparo' ? 0 : TREINO.bpm;
  const id = DADOS.registrarPratica({ ex: TREINO.id, seg, bpm });
  TREINO.ultimo = { id, seg, bpm, limpo: null }; TREINO.fim = true;
  if (TREINO.sessao) AGORA.feito(TREINO.id);
  if (TELAS.treino === APP.tela()) APP.redesenhar({ foco: '#fim' });
}
/* preparo: os passos seguem no tempo, sem som */
function comecarPreparo() {
  const ex = TREINO.ex, n = ex.passos.length, fim = Date.now() + ex.seg * 1000;
  TREINO.inicio = performance.now(); TREINO.ativo = true; TREINO.fim = false;
  clearInterval(TREINO.timer);
  const tique = () => {
    const resto = Math.max(0, Math.round((fim - Date.now()) / 1000)), t = $('#tempo');
    if (t) t.textContent = `${Math.floor(resto / 60)}:${String(resto % 60).padStart(2, '0')}`;
    const p = Math.min(n - 1, Math.floor((ex.seg - resto) / (ex.seg / n)));
    $$('#passos li').forEach((li, i) => li.classList.toggle('gf-on', i === p));
    if (resto <= 0) { clearInterval(TREINO.timer); TREINO.timer = 0; terminar(); }
  };
  TREINO.timer = setInterval(tique, 250); tique();
  APP.redesenharAcoes();
}

/* ================= Aquecimento de hoje ================= */
/* a lista inteira, para ver e mudar: o preparo e os treinos, o tempo disponível e, em cada treino, trocar, subir ou tirar */
TELAS.sessao = {
  principal: false, titulo: () => 'Aquecimento de hoje',
  html() {
    const s = AGORA.sessao(), fila = SESSAO.fila(s), feitos = s.feitos || [];
    const nT = fila.filter(AGORA.comSom).length, nP = fila.length - nT;
    const feitoHoje = id => feitos.includes(id) ? `<span class="gf-selo gf-ok">${ICONE.check}Feito hoje</span>` : '';
    return `<header class="gf-pilha"><h2 class="gf-h">${plural(nT, 'treino', 'treinos')}${nP ? ` e ${plural(nP, 'preparo', 'preparos')}` : ''} · cerca de ${minTxt(SESSAO.duracao(s))}</h2>
        <p class="gf-apoio">Começar toca o primeiro treino que falta. Toque num treino para abrir; no botão ao lado, troque, suba ou tire.</p></header>
      ${segmento('min-s', 'Tempo disponível', [[5, '5 min'], [10, '10 min'], [15, '15 min'], [20, '20 min']], s.minutos)}
      ${s.etapas.map(e => `<section class="gf-pilha" aria-labelledby="et-${e.id}"><h3 class="gf-h3" id="et-${e.id}">${esc(e.nome)}</h3>
        ${e.itens.length ? `<ul class="gf-lista">${e.itens.map((id, i) => { const ex = DADOS.buscar(id); if (!ex) return '';
          return `<li class="gf-com-acao">${linhaEx(ex, { rota: `treino/${id}/sessao`, extra: feitoHoje(id), titulo: ex.num ? undefined : ex.nome }).replace(/^<li>|<\/li>$/g, '')}<button type="button" class="gf-acao-linha" data-item="${e.id}:${i}" aria-label="Trocar, subir ou tirar ${esc(ex.num ? '#' + ex.id : ex.nome || ex.objetivo)}">${ICONE.reticencias}</button></li>`; }).join('')}</ul>`
        : '<p class="gf-apoio">Nenhum treino nesta etapa.</p>'}</section>`).join('')}`;
  },
  ligar(r) {
    const s = SESSAO.atual(); if (!s) return;
    const alvo = v => { const [e, i] = v.split(':'); return [s.etapas.find(x => x.id === e), +i]; };
    r.querySelectorAll('[data-seg-min-s]').forEach(b => b.onclick = () => { const m = +b.dataset.segMinS; DADOS.mudarAparelho({ minutosAquecer: m }); SESSAO.guardar(SESSAO.montar(m)); APP.redesenhar(); });
    r.querySelectorAll('[data-item]').forEach(b => b.onclick = () => {
      const [e, i] = alvo(b.dataset.item), ex = DADOS.buscar(e.itens[i]); if (!ex) return;
      const ops = [['trocar', 'Trocar por outro treino'], ...(i ? [['subir', 'Subir uma posição']] : []), ['tirar', 'Tirar do aquecimento']];
      KitFacil.dialogo.abrir({ titulo: ex.num ? `#${ex.id}` : (ex.nome || 'Treino'), sub: e.nome, classe: 'kf-curto', nome: 'item-sessao',
        corpo: `<ul class="kf-mais-lista">${ops.map(([a, t]) => `<li><button type="button" class="kf-aj-item" data-op="${a}"><span class="kf-aj-tx"><b>${t}</b></span></button></li>`).join('')}</ul>`,
        aoMontar: d => d.querySelectorAll('[data-op]').forEach(x => x.onclick = () => {
          const op = x.dataset.op; KitFacil.dialogo.fechar(true);
          if (op === 'trocar' && !SESSAO.trocar(s, e.id, i)) { KitFacil.avisar('Não há outro treino para esta etapa.'); return; }
          if (op === 'tirar') { e.itens.splice(i, 1); SESSAO.guardar(s); }
          if (op === 'subir') { [e.itens[i - 1], e.itens[i]] = [e.itens[i], e.itens[i - 1]]; SESSAO.guardar(s); }
          APP.redesenhar();
        }) });
    });
  },
  acoes() {
    const s = SESSAO.atual(), a = s && AGORA.atual(s); if (!a) return '';
    return `<button type="button" class="kf-btn kf-comecar" data-acao="comecar">${ICONE.play}${a.feita ? 'Aquecer de novo' : (s.feitos || []).length ? 'Continuar' : 'Começar'}</button>`;
  },
  acao(nome) { if (nome === 'comecar') AGORA.tocar(); },
};
