/* Guitarra Fácil · Escalas (Regras do app, Art. 8º-A): as 57 escalas de TEORIA.ESCALAS, em oito grupos, em qualquer
   tom. Desde a 0.17.0 (pedido do Bruno: "todas as informações visíveis sem precisar rolar a tela" e "o braço da
   guitarra completo com 24 casas e em vista isométrica"), a tela cabe inteira: a barra de escolhas (escala, tom,
   afinação, notas ou intervalos e Ouvir), o braço inteiro, da corda solta à casa 24, desenhado em
   perspectiva paralela, e embaixo a fórmula, as notas, o som, os acordes e as parentes. A lista das 57 escalas, com a
   busca e o Montar a sua, abre numa janela. A última escala vista fica neste aparelho. */
'use strict';

const ESCALAS_TELA = (() => {
  const guardada = (DADOS.aparelho().escala) || {};
  const E = { id: TEORIA.ESCALAS.some(e => e.id === guardada.id) || guardada.id === 'sua' ? guardada.id : 'penta-menor', raiz: Number.isInteger(guardada.raiz) ? guardada.raiz : 9,
    rotulo: 'nomes', busca: '', aberto: null, sua: Array.isArray(guardada.sua) ? guardada.sua : [0, 3, 5, 7, 10] };
  const CASAS = 24;
  const semAcento = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

  /* a escala da vez: do catálogo, ou a montada pela pessoa (com o nome do catálogo, se existir) */
  function atual() {
    if (E.id !== 'sua') return TEORIA.escala(E.id);
    const s = [...new Set([0, ...E.sua])].sort((a, b) => a - b), rec = TEORIA.reconhecerEscala(s);
    return rec ? { ...rec, sua: true } : { id: 'sua', nome: 'Escala sua', grupo: 'sua', s, sobre: 'Escala montada por você. Não há outra com estas notas no catálogo.', sua: true };
  }
  const grupoDe = es => es.sua ? 'Montada por você' : (TEORIA.GRUPOS_ESCALA.find(g => g[0] === es.grupo) || [, ''])[1];
  const bemolDe = es => TEORIA.usaBemol(E.raiz, es.s.includes(3) && !es.s.includes(4));
  const nomeNota = (pc, es) => TEORIA.nome(pc, { ...notacao(), bemol: bemolDe(es) });
  const titulo = es => `${nomeNota(E.raiz, es)} ${es.nome.charAt(0).toLowerCase() + es.nome.slice(1)}`;
  function guardar() { DADOS.mudarAparelho({ escala: { id: E.id, raiz: E.raiz, sua: E.sua } }); }

  function notasDoBraco(es) {
    const af = afin();
    return TEORIA.posicoes(es.s.map(x => E.raiz + x), { de: 0, ate: CASAS, afin: af }).map(([c, k]) => {
      const iv = TEORIA.mod(TEORIA.pcDe(c, k, af) - E.raiz);
      return { c, k, rot: E.rotulo === 'graus' ? TEORIA.intervalo(iv).sigla : nomeNota(TEORIA.pcDe(c, k, af), es), tipo: iv === 0 ? 'raiz' : 'nota' };
    });
  }

  /* a escala subindo uma oitava a partir da tônica mais grave da 6ª corda e descendo de volta, uma nota por colcheia */
  function evsDaEscala(es) {
    const af = TEORIA.afinacao(afin()).midi, base = af[0] + TEORIA.mod(E.raiz - af[0]);
    const sobe = [...es.s, 12].map(x => base + x);
    const corda = m => [5, 4, 3, 2, 1, 0].find(c => m - af[c] >= 0 && m - af[c] <= (c === 0 ? 12 : 4)) ?? [5, 4, 3, 2, 1, 0].find(c => m - af[c] >= 0) ?? 0;
    const nota = m => { const c = corda(m); return { d: .5, n: [[c, m - af[c], null]] }; };
    const ida = sobe.map(nota), volta = sobe.slice(0, -1).reverse().map(nota);
    volta[volta.length - 1] = { ...volta[volta.length - 1], d: 2 };
    return [...ida, ...volta];
  }

  /* braço inteiro em perspectiva paralela (vista isométrica): a madeira é um plano visto de cima e de frente, com a
     espessura à mostra na borda da 6ª corda; o braço sobe um pouco para a direita. Os trastes seguem a régua de uma
     guitarra de verdade, meio a meio com casas iguais, para a casa 24 ainda caber uma nota. As notas ficam de frente
     para quem olha, para a leitura não entortar. Tocar numa nota toca o som; o Ouvir dá o mesmo pelo teclado. */
  function bracoIso(notas, rotulo) {
    const L = 900, NUT = 58, SX = 9, SY = 30, SL = .1, T = 14, M = 16;
    const real = n => (1 - Math.pow(2, -n / 12)) / .75;
    const traste = n => NUT + L * (.5 * n / CASAS + .5 * real(n));
    const meio = k => k === 0 ? NUT - 26 : (traste(k - 1) + traste(k)) / 2;
    const xMax = traste(CASAS) + 12, alto = 5.6 * SY + xMax * SL;
    const P = (x, d, z = 0) => [M + x + d * SX, M + alto - d * SY - x * SL + z];
    const pt = ([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`;
    const W = M * 2 + xMax + 5.6 * SX, H = M + alto + T + 30;
    const d0 = -.6, d1 = 5.6, x0 = NUT - 6;
    let v = `<svg class="gf-iso" viewBox="0 0 ${W.toFixed(0)} ${H.toFixed(0)}" role="img" aria-label="${esc(rotulo)}">`;
    // espessura (borda da 6ª corda) e o tampo da madeira
    v += `<polygon class="gf-iso-lado" points="${[P(x0, d0), P(xMax, d0), P(xMax, d0, T), P(x0, d0, T)].map(pt).join(' ')}"/>`;
    v += `<polygon class="gf-iso-tampo" points="${[P(x0, d0), P(xMax, d0), P(xMax, d1), P(x0, d1)].map(pt).join(' ')}"/>`;
    // marcas: uma no meio; duas na 12 e na 24
    for (const k of [3, 5, 7, 9, 12, 15, 17, 19, 21, 24]) for (const d of k % 12 ? [2.5] : [1.5, 3.5]) {
      const [x, y] = P(meio(k), d); v += `<ellipse class="gf-iso-marca" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="5" ry="3.6"/>`;
    }
    // trastes (com a ponta na espessura) e a pestana
    for (let k = 1; k <= CASAS; k++) { const x = traste(k);
      v += `<line class="gf-iso-traste" x1="${P(x, d0)[0].toFixed(1)}" y1="${P(x, d0)[1].toFixed(1)}" x2="${P(x, d1)[0].toFixed(1)}" y2="${P(x, d1)[1].toFixed(1)}"/><line class="gf-iso-traste-l" x1="${P(x, d0)[0].toFixed(1)}" y1="${P(x, d0)[1].toFixed(1)}" x2="${P(x, d0, T)[0].toFixed(1)}" y2="${P(x, d0, T)[1].toFixed(1)}"/>`; }
    v += `<line class="gf-iso-pestana" x1="${P(NUT, d0)[0].toFixed(1)}" y1="${P(NUT, d0)[1].toFixed(1)}" x2="${P(NUT, d1)[0].toFixed(1)}" y2="${P(NUT, d1)[1].toFixed(1)}"/>`;
    // cordas: a 6ª (mais grossa) perto de quem olha
    for (let c = 0; c < 6; c++) { const a = P(NUT - 46, c), b = P(xMax, c);
      v += `<line class="gf-iso-corda" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke-width="${(2.4 - c * .32).toFixed(2)}"/>`; }
    // números das casas, embaixo da espessura
    for (const k of [0, 3, 5, 7, 9, 12, 15, 17, 19, 21, 24]) { const [x, y] = P(meio(k), d0, T + 15);
      v += `<text class="gf-iso-n" x="${x.toFixed(1)}" y="${y.toFixed(1)}">${k === 0 ? 'solta' : k}</text>`; }
    // notas
    notas.forEach(n => { const [x, y] = P(meio(n.k), n.c);
      v += `<g class="gf-iso-nota${n.tipo === 'raiz' ? ' gf-iso-raiz' : ''}" data-c="${n.c}" data-k="${n.k}"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="12.5"/><text x="${x.toFixed(1)}" y="${(y + 3.8).toFixed(1)}">${esc(n.rot)}</text></g>`; });
    return v + '</svg>';
  }

  function acordesHTML(es) {
    const ac = es.id === 'sua' ? [] : TEORIA.acordesDaEscala(E.raiz, es.id);
    const corpo = ac.length ? `<ul class="gf-fichas gf-fichas-p">${ac.map(a => {
      if (!a.tipo) return `<li><span class="gf-ficha gf-ficha-x">${esc(nomeNota(a.raiz, es))}?</span></li>`;
      const cifra = TEORIA.nome(a.raiz, { cifra: true, bemol: bemolDe(es) }) + TEORIA.tipoAcorde(a.tipo).suf, f = FORMAS.melhor(a.raiz, a.tipo);
      return `<li>${f ? `<button type="button" class="gf-ficha" data-acorde="${f.id}" aria-label="${esc(cifra)}: ver o acorde">${esc(cifra)}</button>` : `<span class="gf-ficha">${esc(cifra)}</span>`}</li>`;
    }).join('')}</ul>` : '<p class="gf-apoio">Só as escalas de sete notas têm um acorde sobre cada nota.</p>';
    return `<section class="gf-esc-bloco" aria-labelledby="h-esc-ac"><h2 class="gf-h" id="h-esc-ac">Acordes</h2>${corpo}</section>`;
  }
  function parentesHTML(es) {
    const ps = es.id === 'sua' ? [] : TEORIA.parentes(E.raiz, es.id).slice(0, 6);
    const corpo = ps.length ? `<ul class="gf-fichas gf-fichas-p">${ps.map(p => { const o = TEORIA.escala(p.id), nome = `${nomeNota(p.raiz, o)} ${o.nome.charAt(0).toLowerCase() + o.nome.slice(1)}`;
      return `<li><button type="button" class="gf-ficha gf-ficha-t" data-esc="${p.id}" data-esc-raiz="${p.raiz}" title="${p.tipo === 'mesmas' ? 'As mesmas notas, a partir de outra tônica' : 'Muda uma nota só'}">${esc(nome)}${p.tipo === 'mesmas' ? '' : ' <small>1 nota</small>'}</button></li>`; }).join('')}</ul>`
      : '<p class="gf-apoio">Nenhuma parente no catálogo.</p>';
    return `<section class="gf-esc-bloco" aria-labelledby="h-esc-par"><h2 class="gf-h" id="h-esc-par">Parentes</h2>${corpo}</section>`;
  }
  function catalogoHTML(es) {
    const q = semAcento(E.busca).trim();
    const linha = o => `<li><button type="button" class="gf-linha${o.id === es.id && !es.sua ? ' gf-atual' : ''}" data-esc="${o.id}"${o.id === es.id && !es.sua ? ' aria-current="true"' : ''}><span class="gf-linha-tx"><b>${esc(o.nome)}</b><small>${esc(o.s.map(x => TEORIA.intervalo(x).sigla).join(' · '))}</small></span>${ICONE.seta}</button></li>`;
    let corpo;
    if (q) {
      const achadas = TEORIA.ESCALAS.filter(o => semAcento(`${o.nome} ${o.sobre} ${grupoDe(o)}`).includes(q));
      corpo = `<p class="gf-apoio" role="status">${plural(achadas.length, 'escala encontrada', 'escalas encontradas')}</p>${achadas.length ? `<ul class="gf-lista">${achadas.map(linha).join('')}</ul>` : ''}`;
    } else {
      const aberto = E.aberto ?? (es.sua ? 'sua' : es.grupo);
      corpo = TEORIA.GRUPOS_ESCALA.map(([g, nome]) => {
        const lista = TEORIA.ESCALAS.filter(o => o.grupo === g), ab = aberto === g;
        return `<div class="gf-grupo"><button type="button" class="gf-grupo-cab" data-grupo="${g}" aria-expanded="${ab}"${ab ? ` aria-controls="gr-${g}"` : ''}><span>${esc(nome)}</span><small>${lista.length}</small>${ICONE.seta}</button>
          ${ab ? `<ul class="gf-lista" id="gr-${g}" data-kf-exp="gr-${g}">${lista.map(linha).join('')}</ul>` : ''}</div>`;
      }).join('') + `<div class="gf-grupo"><button type="button" class="gf-grupo-cab" data-grupo="sua" aria-expanded="${aberto === 'sua'}"${aberto === 'sua' ? ' aria-controls="gr-sua"' : ''}><span>Montar a sua</span><small>+</small>${ICONE.seta}</button>
        ${aberto === 'sua' ? montarHTML() : ''}</div>`;
    }
    return `<div class="gf-pilha" id="esc-catalogo">
      <div class="gf-campo"><label class="kf-rotulo" for="esc-busca">Buscar escala</label><input id="esc-busca" class="kf-entrada" type="search" placeholder="Por exemplo: frígio, húngara, blues" value="${esc(E.busca)}" autocomplete="off"></div>
      <div id="esc-cat-corpo" class="gf-pilha">${corpo}</div></div>`;
  }
  function montarHTML() {
    const s = new Set([0, ...E.sua]);
    return `<div class="gf-pilha" id="gr-sua" data-kf-exp="gr-sua"><p class="gf-apoio">Marque os intervalos a partir da tônica. Se a escala existir, o app diz o nome.</p>
      <ul class="gf-fichas" aria-label="Intervalos da escala">${TEORIA.INTERVALOS.map(iv => `<li><button type="button" class="gf-ficha" data-iv="${iv.s}" aria-pressed="${s.has(iv.s)}" ${iv.s === 0 ? 'disabled' : ''} aria-label="${esc(iv.nome)}">${esc(iv.sigla)}</button></li>`).join('')}</ul>
      <button type="button" class="kf-btn kf-sec" id="esc-ver-sua">${E.id === 'sua' ? 'A sua escala está no braço' : 'Ver a sua escala no braço'}</button></div>`;
  }

  /* a lista das 57 e o Montar a sua, numa janela; escolher fecha a janela e mostra a escala no braço */
  function abrirCatalogo(sua) {
    if (sua) { E.aberto = 'sua'; E.busca = ''; }
    KitFacil.dialogo.abrir({ titulo: 'Escolha a escala', sub: `${TEORIA.ESCALAS.length} escalas em oito grupos, ou monte a sua no fim da lista`, nome: 'escalas',
      corpo: catalogoHTML(atual()), aoMontar: ligarCatalogo });
  }
  function ligarCatalogo(d) {
    const refazer = foco => { const es = atual(); $('#esc-catalogo', d).outerHTML = catalogoHTML(es); ligarCatalogo(d); if (foco) { const f = $(foco, d); if (f) f.focus(); } };
    d.querySelectorAll('[data-esc]').forEach(b => b.onclick = () => { E.id = b.dataset.esc; E.aberto = null; E.busca = ''; guardar(); KitFacil.dialogo.fechar(true); APP.redesenhar(); });
    d.querySelectorAll('[data-grupo]').forEach(b => b.onclick = () => { const g = b.dataset.grupo, aberto = E.aberto ?? (atual().sua ? 'sua' : atual().grupo); E.aberto = aberto === g ? '' : g; refazer(`[data-grupo="${g}"]`); });
    const busca = $('#esc-busca', d);
    if (busca) { let t; busca.oninput = () => { clearTimeout(t); t = setTimeout(() => { E.busca = busca.value; const pos = busca.selectionStart; refazer('#esc-busca'); const b2 = $('#esc-busca', d); if (b2) b2.setSelectionRange(pos, pos); }, 250); }; }
    d.querySelectorAll('[data-iv]').forEach(b => b.onclick = () => { const s = +b.dataset.iv; E.sua = E.sua.includes(s) ? E.sua.filter(x => x !== s) : [...E.sua, s]; if (E.id === 'sua') { guardar(); APP.redesenhar(); } refazer(`[data-iv="${s}"]`); });
    const vs = $('#esc-ver-sua', d); if (vs) vs.onclick = () => { E.id = 'sua'; E.aberto = 'sua'; guardar(); KitFacil.dialogo.fechar(true); APP.redesenhar(); };
  }

  const tela = {
    titulo: 'Escalas', principal: true,
    sub: `${TEORIA.ESCALAS.length} escalas em 12 tons, no braço inteiro. Toque no nome da escala para trocar ou montar a sua.`,
    html() {
      const es = atual(), notas = es.s.map(x => nomeNota(E.raiz + x, es));
      return `<div class="gf-esc-tela">
        <div class="gf-esc-barra">
          <div class="gf-campo gf-esc-qual"><span class="kf-rotulo" id="rot-esc-qual">Escala</span><button type="button" class="kf-entrada gf-esc-abrir" id="esc-abrir" aria-labelledby="rot-esc-qual esc-abrir"><span id="h-esc">${esc(titulo(es))}</span>${ICONE.seta}</button></div>
          ${escolhaHTML('esc-tom', 'Tom', TEORIA.NOMES.map((n, i) => [i, TEORIA.nome(i, notacao())]), E.raiz)}
          ${escolhaHTML('esc-afin', 'Afinação', TEORIA.AFINACOES.map(a => [a.id, a.nome.replace(/ \(.*\)$/, '')]), afin())}
          ${segmento('esc-rot', 'Mostrar', [['nomes', 'Notas'], ['graus', 'Intervalos']], E.rotulo)}
          <div class="gf-esc-acoes"><button type="button" class="kf-btn kf-comecar" id="esc-ouvir">${ICONE.play}Ouvir</button></div>
        </div>
        <figure class="gf-cena gf-esc-braco" id="esc-braco" tabindex="0" aria-label="Braço da guitarra; role para os lados para ver as 24 casas">${bracoIso(notasDoBraco(es), `Braço inteiro, da corda solta à casa ${CASAS}, com ${titulo(es)}. Toque numa nota para ouvir.`)}</figure>
        <div class="gf-esc-info">
          ${dados([['Fórmula', esc(es.s.map(x => TEORIA.intervalo(x).sigla).join(' · '))], ['Notas', esc(notas.join(', '))], ['Som', esc(es.sobre)]])}
          ${acordesHTML(es)}${parentesHTML(es)}
        </div></div>`;
    },
    ligar(r) {
      const re = foco => { guardar(); APP.redesenhar({ foco }); };
      const tom = $('#esc-tom', r); if (tom) tom.onchange = () => { E.raiz = +tom.value; re('#esc-tom'); };
      const af = $('#esc-afin', r); if (af) af.onchange = () => { DADOS.mudarPerfil({ afin: af.value }); APP.redesenhar({ foco: '#esc-afin' }); };
      r.querySelectorAll('[data-seg-esc-rot]').forEach(b => b.onclick = () => { E.rotulo = b.dataset.segEscRot; APP.redesenhar(); });
      r.querySelectorAll('[data-esc]').forEach(b => b.onclick = () => { E.id = b.dataset.esc; if (b.dataset.escRaiz != null) E.raiz = +b.dataset.escRaiz; guardar(); APP.redesenhar(); });
      $('#esc-abrir', r).onclick = () => abrirCatalogo(false);
      r.querySelectorAll('[data-acorde]').forEach(b => b.onclick = () => abrirAcorde(b.dataset.acorde));
      $('#esc-ouvir', r).onclick = () => TOCADOR.tocar({ evs: evsDaEscala(atual()), bpm: 110, compasso: 4, afin: afin(), voltas: 1 });
      $('#esc-braco', r).addEventListener('click', e => { const n = e.target.closest('.gf-iso-nota'); if (n) TOCADOR.soar(+n.dataset.c, +n.dataset.k, afin()); });
    },
    sair() { TOCADOR.parar(); },
    escolher(id, raiz) { E.id = id; if (raiz != null) E.raiz = raiz; },
    estado: E,
  };
  TELAS.escalas = tela;
  return tela;
})();
