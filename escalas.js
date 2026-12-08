/* Guitarra Fácil · Escalas (Regras do app, Art. 8º-A): as 57 escalas de TEORIA.ESCALAS, em oito grupos, em qualquer
   tom e no braço inteiro, por nomes ou por intervalos. Cada escala mostra a fórmula, as notas, o som, os acordes (nas
   de sete notas) e as parentes (mesmas notas a partir de outra tônica, ou uma nota diferente). Ouvir toca a escala
   subindo e descendo; Improvisar leva a escala para o Tocar livre, com a bateria. A que não estiver no catálogo, a
   pessoa monta marcando os intervalos, e o app diz o nome quando ela existe. A última escala vista fica neste aparelho. */
'use strict';

const ESCALAS_TELA = (() => {
  const guardada = (DADOS.aparelho().escala) || {};
  const E = { id: TEORIA.ESCALAS.some(e => e.id === guardada.id) || guardada.id === 'sua' ? guardada.id : 'penta-menor', raiz: Number.isInteger(guardada.raiz) ? guardada.raiz : 9,
    rotulo: 'nomes', regiao: 0, busca: '', aberto: null, sua: Array.isArray(guardada.sua) ? guardada.sua : [0, 3, 5, 7, 10] };
  const REGIOES = [[0, 12, 'Casas 0 a 12'], [12, 22, 'Casas 12 a 22']];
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
    const [de, ate] = REGIOES[E.regiao], af = afin();
    return TEORIA.posicoes(es.s.map(x => E.raiz + x), { de, ate, afin: af }).map(([c, k]) => {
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

  function acordesHTML(es) {
    if (es.id === 'sua') return '';
    const ac = TEORIA.acordesDaEscala(E.raiz, es.id);
    if (!ac.length) return '';
    return `<section class="gf-pilha" aria-labelledby="h-esc-ac"><h2 class="gf-h" id="h-esc-ac">Acordes da escala</h2>
      <ul class="gf-fichas">${ac.map(a => {
        if (!a.tipo) return `<li><span class="gf-ficha gf-ficha-x">${esc(nomeNota(a.raiz, es))}?</span></li>`;
        const cifra = TEORIA.nome(a.raiz, { cifra: true, bemol: bemolDe(es) }) + TEORIA.tipoAcorde(a.tipo).suf, f = FORMAS.melhor(a.raiz, a.tipo);
        return `<li>${f ? `<button type="button" class="gf-ficha" data-acorde="${f.id}" aria-label="${esc(cifra)}: ver o acorde">${esc(cifra)}</button>` : `<span class="gf-ficha">${esc(cifra)}</span>`}</li>`;
      }).join('')}</ul>
      <p class="gf-apoio">Um acorde sobre cada nota da escala. Toque num acorde para ver como tocar.</p></section>`;
  }
  function parentesHTML(es) {
    if (es.id === 'sua') return '';
    const ps = TEORIA.parentes(E.raiz, es.id);
    if (!ps.length) return '';
    const linha = p => { const o = TEORIA.escala(p.id), nome = `${nomeNota(p.raiz, o)} ${o.nome.charAt(0).toLowerCase() + o.nome.slice(1)}`;
      return `<li><button type="button" class="gf-linha" data-esc="${p.id}" data-esc-raiz="${p.raiz}"><span class="gf-linha-tx"><b>${esc(nome)}</b><small>${p.tipo === 'mesmas' ? 'As mesmas notas, a partir de outra tônica' : 'Muda uma nota só'}</small></span>${ICONE.seta}</button></li>`; };
    return `<section class="gf-pilha" aria-labelledby="h-esc-par"><h2 class="gf-h" id="h-esc-par">Parentes</h2><ul class="gf-lista">${ps.slice(0, 8).map(linha).join('')}</ul></section>`;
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
    return `<section class="gf-pilha" aria-labelledby="h-esc-cat"><h2 class="gf-h" id="h-esc-cat">Todas as escalas</h2>
      <div class="gf-campo"><label class="kf-rotulo" for="esc-busca">Buscar escala</label><input id="esc-busca" class="kf-entrada" type="search" placeholder="Por exemplo: frígio, húngara, blues" value="${esc(E.busca)}" autocomplete="off"></div>
      ${corpo}</section>`;
  }
  function montarHTML() {
    const s = new Set([0, ...E.sua]);
    return `<div class="gf-pilha" id="gr-sua" data-kf-exp="gr-sua"><p class="gf-apoio">Marque os intervalos a partir da tônica. Se a escala existir, o app diz o nome.</p>
      <ul class="gf-fichas" aria-label="Intervalos da escala">${TEORIA.INTERVALOS.map(iv => `<li><button type="button" class="gf-ficha" data-iv="${iv.s}" aria-pressed="${s.has(iv.s)}" ${iv.s === 0 ? 'disabled' : ''} aria-label="${esc(iv.nome)}">${esc(iv.sigla)}</button></li>`).join('')}</ul>
      <button type="button" class="kf-btn kf-sec" id="esc-ver-sua">${E.id === 'sua' ? 'A sua escala está no braço' : 'Ver a sua escala no braço'}</button></div>`;
  }

  const tela = {
    titulo: 'Escalas', principal: true,
    sub: `${TEORIA.ESCALAS.length} escalas em 12 tons, no braço inteiro. A que não estiver aqui, você monta.`,
    html() {
      const es = atual(), [de, ate, nomeR] = REGIOES[E.regiao];
      const notas = es.s.map(x => nomeNota(E.raiz + x, es));
      return `<section class="gf-cena gf-esc" aria-labelledby="h-esc">
          <div class="gf-esc-cab"><h2 class="gf-h" id="h-esc">${esc(titulo(es))}</h2><p class="gf-apoio">${esc(grupoDe(es))}</p></div>
          <figure class="gf-figura" id="esc-braco">${DESENHO.braco({ de, ate, notas: notasDoBraco(es), canhoto: canhoto(), interativo: true, afin: afin(), notacao: notacao(), larg: 52, esp: 28, rotulo: `Braço com ${titulo(es)}, ${nomeR.toLowerCase()}: toque numa casa para ouvir a nota` })}</figure>
          <div class="gf-esc-acoes"><button type="button" class="kf-btn kf-sec" id="esc-improvisar">${ICONE.bateria}Improvisar com bateria</button><button type="button" class="kf-btn kf-comecar" id="esc-ouvir">${ICONE.play}Ouvir</button></div>
        </section>
        <div class="gf-esc-ctl">
          ${escolhaHTML('esc-tom', 'Tom', TEORIA.NOMES.map((n, i) => [i, TEORIA.nome(i, notacao())]), E.raiz)}
          ${segmento('esc-rot', 'Mostrar no braço', [['nomes', 'Notas'], ['graus', 'Intervalos']], E.rotulo)}
          ${segmento('esc-reg', 'Parte do braço', REGIOES.map((r, i) => [i, r[2]]), E.regiao)}
        </div>
        ${dados([['Fórmula', esc(es.s.map(x => TEORIA.intervalo(x).sigla).join(' · '))], ['Notas', esc(notas.join(', '))], ['Som', esc(es.sobre)]])}
        ${acordesHTML(es)}${parentesHTML(es)}${catalogoHTML(es)}`;
    },
    ligar(r) {
      const re = foco => { guardar(); APP.redesenhar({ foco }); };
      const tom = $('#esc-tom', r); if (tom) tom.onchange = () => { E.raiz = +tom.value; re('#esc-tom'); };
      r.querySelectorAll('[data-seg-esc-rot]').forEach(b => b.onclick = () => { E.rotulo = b.dataset.segEscRot; APP.redesenhar(); });
      r.querySelectorAll('[data-seg-esc-reg]').forEach(b => b.onclick = () => { E.regiao = +b.dataset.segEscReg; APP.redesenhar(); });
      r.querySelectorAll('[data-esc]').forEach(b => b.onclick = () => {
        E.id = b.dataset.esc; if (b.dataset.escRaiz != null) E.raiz = +b.dataset.escRaiz;
        E.aberto = null; E.busca = ''; guardar(); APP.redesenhar(); window.scrollTo(0, 0);
      });
      r.querySelectorAll('[data-grupo]').forEach(b => b.onclick = () => {
        const g = b.dataset.grupo, aberto = E.aberto ?? (atual().sua ? 'sua' : atual().grupo);
        E.aberto = aberto === g ? '' : g; APP.redesenhar({ foco: `[data-grupo="${g}"]` });
      });
      const busca = $('#esc-busca', r);
      if (busca) { let t; busca.oninput = () => { clearTimeout(t); t = setTimeout(() => { E.busca = busca.value; APP.redesenhar({ foco: '#esc-busca' }); }, 250); }; }
      r.querySelectorAll('[data-iv]').forEach(b => b.onclick = () => {
        const s = +b.dataset.iv; E.sua = E.sua.includes(s) ? E.sua.filter(x => x !== s) : [...E.sua, s];
        if (E.id === 'sua') E.aberto = 'sua';
        re(`[data-iv="${s}"]`);
      });
      const vs = $('#esc-ver-sua', r); if (vs) vs.onclick = () => { E.id = 'sua'; E.aberto = 'sua'; guardar(); APP.redesenhar(); window.scrollTo(0, 0); };
      r.querySelectorAll('[data-acorde]').forEach(b => b.onclick = () => abrirAcorde(b.dataset.acorde));
      const ouvir = $('#esc-ouvir', r);
      if (ouvir) ouvir.onclick = () => TOCADOR.tocar({ evs: evsDaEscala(atual()), bpm: 110, compasso: 4, afin: afin(), voltas: 1 });
      const imp = $('#esc-improvisar', r);
      if (imp) imp.onclick = () => {
        const es = atual();
        if (es.id === 'sua') { KitFacil.avisar('O Tocar livre usa as escalas do catálogo. Escolha uma escala da lista.'); return; }
        LIVRE.raiz = E.raiz; LIVRE.escala = es.id; APP.ir('livre');
      };
      const tocar = a => TOCADOR.soar(+a.dataset.c, +a.dataset.k, afin());
      const fig = $('#esc-braco', r);
      fig.addEventListener('click', e => { const a = e.target.closest('.gf-alvo'); if (a) tocar(a); });
      fig.addEventListener('keydown', e => { const a = e.target.closest('.gf-alvo'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tocar(a); } });
    },
    sair() { TOCADOR.parar(); },
    escolher(id, raiz) { E.id = id; if (raiz != null) E.raiz = raiz; },
    estado: E,
  };
  TELAS.escalas = tela;
  return tela;
})();
