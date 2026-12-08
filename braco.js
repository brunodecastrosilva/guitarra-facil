/* Guitarra Fácil · desenhos: braço da guitarra, desenho de cada parte (com a ordem das notas), tablatura com ritmo e
   diagrama de acorde. Tudo em SVG, com as cores do tema (variáveis --gf-*). Corda 0 é a 6ª (mais grossa), desenhada
   embaixo, como na tablatura; a 1ª corda fica em cima. No modo canhoto, o braço é espelhado. */
'use strict';

const DESENHO = (() => {
  const MARCAS = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
  const ORD = ['6ª', '5ª', '4ª', '3ª', '2ª', '1ª'];
  let nSvg = 0; // cada desenho tem a sua ponta de seta: ids repetidos na mesma página não são válidos

  /* braço. o = { de, ate, notas: [{ c, k, rot, tipo, dedo }], setas: [[[c,k],[c,k]]], canhoto, interativo, afin, rotulo, larg } */
  function braco(o = {}) {
    /* braço de tocar (interativo): cada casa é um botão, então tem pelo menos 44 px de altura e 56 de largura, no
       tamanho real (Anexos, Art. 16, IV; 0.13.0). O desenho nunca encolhe abaixo disso: a figura rola para o lado */
    const de = o.de ?? 0, ate = o.ate ?? 12, larg = o.interativo ? Math.max(o.larg || 46, 56) : o.larg || 46, esp = o.interativo ? Math.max(o.esp || 24, 44) : o.esp || 24, topo = 14, base = 22, ml = 8;
    const vazio = de === 0;
    const casas = ate - de + 1, lat = o.lateral ? 26 : 0;
    const W = ml * 2 + casas * larg + lat, H = topo + esp * 5 + base;
    const xr = x => o.canhoto ? W - x : x, ponta = `gf-ponta-${++nSvg}`, brilho = `gf-brilho-${nSvg}`;
    const fimCordas = W - ml - lat;
    const cx = k => ml + (k - de + .5) * larg;
    const cy = c => topo + (5 - c) * esp;
    let s = `<svg class="gf-braco${o.interativo ? ' gf-toque' : ''}${casas <= 8 ? ' gf-curto' : ''}" viewBox="0 0 ${W} ${H}"${o.interativo ? ` style="--gf-w:${W}px"` : ''} role="${o.interativo ? 'group' : 'img'}" aria-label="${esc(o.rotulo || 'Braço da guitarra')}" preserveAspectRatio="xMidYMid meet">`;
    s += `<rect class="gf-madeira" x="${o.canhoto ? ml + lat : ml}" y="${topo - 6}" width="${casas * larg}" height="${esp * 5 + 12}" rx="4"/>`;
    // marcas do braço; a marca que ficaria embaixo de uma nota não é desenhada (as duas viravam uma bolinha dupla)
    const cobre = (k, y) => (o.notas || []).some(n => n.k === k && Math.abs(cy(n.c) - y) < 16);
    for (let k = Math.max(1, de); k <= ate; k++) if (MARCAS.includes(k)) {
      const x = xr(cx(k));
      const ys = k % 12 === 0 ? [topo + esp * 1.5, topo + esp * 3.5] : [topo + esp * 2.5];
      ys.forEach(y => { if (!cobre(k, y)) s += `<circle class="gf-marca" cx="${x}" cy="${y}" r="${k % 12 === 0 ? 4 : 4.5}"/>`; });
    }
    // trastes (o primeiro, se o braço começa na casa 0, é a pestana)
    for (let k = de; k <= ate + 1; k++) {
      const x = xr(ml + (k - de) * larg);
      const pestana = vazio && k === 1;
      if (vazio && k === 0) continue;
      s += `<line class="${pestana ? 'gf-pestana' : 'gf-traste'}" x1="${x}" y1="${topo - 6}" x2="${x}" y2="${topo + esp * 5 + 6}"/>`;
    }
    // cordas (mais grossas embaixo)
    for (let c = 0; c < 6; c++) s += `<line class="gf-corda" x1="${xr(ml)}" y1="${cy(c)}" x2="${xr(fimCordas)}" y2="${cy(c)}" stroke-width="${(2.2 - c * .3).toFixed(1)}"/>`;
    // seta do lado: o caminho pelas cordas (subir e, se for o caso, voltar)
    if (o.lateral) {
      const x = xr(W - lat / 2), y1 = cy(o.lateral.de), y2 = cy(o.lateral.ate), d = y2 > y1 ? 1 : -1;
      s += `<line class="gf-seta" x1="${x}" y1="${y1 + d * 4}" x2="${x}" y2="${y2 - d * 6}" marker-end="url(#${ponta})"${o.lateral.volta ? ` marker-start="url(#${ponta})"` : ''}/>`;
    }
    // números das casas
    for (let k = de; k <= ate; k++) if (k === 0 || MARCAS.includes(k) || k === de) s += `<text class="gf-ncasa" x="${xr(cx(k))}" y="${H - 5}">${k === 0 ? 'solta' : k}</text>`;
    // setas da ordem das notas
    (o.setas || []).forEach(([[c1, k1], [c2, k2]]) => {
      const x1 = xr(cx(k1)), y1 = cy(c1), x2 = xr(cx(k2)), y2 = cy(c2);
      const dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1, enc = 10.5;
      const ax = x1 + dx / len * enc, ay = y1 + dy / len * enc, bx = x2 - dx / len * (enc + 3), by = y2 - dy / len * (enc + 3);
      const curva = c1 === c2 ? -12 : 0, mx = (ax + bx) / 2, my = (ay + by) / 2 + curva;
      s += `<path class="gf-seta" d="M${ax.toFixed(1)} ${ay.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${bx.toFixed(1)} ${by.toFixed(1)}" marker-end="url(#${ponta})"/>`;
    });
    // notas
    (o.notas || []).forEach(n => {
      // corda solta não tem dedo (o power chord de Mi mostrava o dedo 1 na corda solta)
      const rot = o.dedos ? (n.dedo != null && n.k > 0 ? String(n.dedo) : '') : (n.rot ?? '');
      const x = xr(cx(n.k)), y = cy(n.c), r = n.tipo === 'fantasma' && rot === '' ? 7 : 10;
      // o halo (brilho) fica apagado e acende com a nota que soa, como o LED do pedal
      s += `<g class="gf-nota gf-${n.tipo || 'nota'}" data-c="${n.c}" data-k="${n.k}"><circle class="gf-halo" cx="${x}" cy="${y}" r="16" filter="url(#${brilho})"/><circle cx="${x}" cy="${y}" r="${r}"/>${rot !== '' ? `<text x="${x}" y="${y + 4}">${esc(rot)}</text>` : ''}</g>`;
    });
    // áreas de toque: cada casa de cada corda vira um botão
    if (o.interativo) for (let c = 0; c < 6; c++) for (let k = de; k <= ate; k++) {
      const x = xr(ml + (k - de) * larg) - (o.canhoto ? larg : 0);
      const n = TEORIA.nome(TEORIA.pcDe(c, k, o.afin || 'padrao'), o.notacao || {});
      s += `<rect class="gf-alvo" x="${x}" y="${cy(c) - esp / 2}" width="${larg}" height="${esp}" data-c="${c}" data-k="${k}" tabindex="0" role="button" aria-label="${n}, ${ORD[c]} corda, ${k === 0 ? 'solta' : 'casa ' + k}"/>`;
    }
    s += `<defs><marker id="${ponta}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M1 1 9 5 1 9z" class="gf-ponta"/></marker><filter id="${brilho}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="5"/></filter></defs></svg>`;
    return s;
  }

  /* janela de casas que mostra todas as notas de um trecho (no mínimo 5 casas) */
  function janela(evs, minimo = 5) {
    const ks = evs.flatMap(e => (e.n || []).map(n => n[1]));
    if (!ks.length) return { de: 0, ate: minimo };
    let de = Math.min(...ks.filter(k => k > 0), 99), ate = Math.max(...ks);
    if (de === 99) de = 1;
    if (ks.includes(0)) de = 0; else de = Math.max(0, de - 1);
    if (ate - de < minimo) ate = de + minimo;
    return { de, ate };
  }

  /* desenho de uma parte: casas usadas, a nota de partida em vermelho, setas na ordem e o número do dedo */
  function parte(evs, o = {}) {
    const notas = [], vistos = new Map(), setas = [], cordas = [];
    let ant = null;
    evs.forEach(e => (e.n || []).forEach(([c, k, d]) => {
      const ch = c + ':' + k;
      if (!vistos.has(ch)) { vistos.set(ch, notas.length); notas.push({ c, k, dedo: d, tipo: notas.length ? 'nota' : 'partida', rot: d ?? '' }); }
      if ((e.n || []).length === 1) {
        // setas só entre notas seguidas na mesma corda; a troca de corda aparece na seta do lado
        if (ant && ant !== ch && +ant.split(':')[0] === c && !setas.some(s => s.k === ant + '>' + ch)) setas.push({ k: ant + '>' + ch, v: [ant.split(':').map(Number), [c, k]] });
        if (cordas[cordas.length - 1] !== c) cordas.push(c);
        ant = ch;
      }
    }));
    // seta que passaria por cima de outra nota da mesma corda embaralha o desenho (ordens 1-3-2-4 e parecidas):
    // nessa corda, a ordem fica só no nome da parte e nos dedos
    const cruza = new Set(setas.filter(({ v: [[c, k1], [, k2]] }) => notas.some(n => n.c === c && n.k > Math.min(k1, k2) && n.k < Math.max(k1, k2))).map(x => x.v[0][0]));
    let lateral = null;
    if (new Set(cordas).size > 2) {
      const ini = cordas[0], longe = cordas.reduce((m, c) => Math.abs(c - ini) > Math.abs(m - ini) ? c : m, ini);
      lateral = { de: ini, ate: longe, volta: cordas[cordas.length - 1] === ini || Math.abs(cordas[cordas.length - 1] - ini) < Math.abs(longe - ini) / 2 };
    }
    const j = janela(evs, 4);
    return braco({ ...j, notas, setas: o.setas === false ? [] : setas.filter(x => !cruza.has(x.v[0][0])).map(x => x.v), lateral, canhoto: o.canhoto, dedos: true, rotulo: o.rotulo, larg: 44, esp: 22 });
  }

  /* tablatura com ritmo. o = { compasso (tempos), largura (px disponíveis) }. Devolve HTML com uma linha por sistema;
     cada nota tem data-i (o índice do evento), para a tela acender a nota que está tocando. */
  function tablatura(evs, o = {}) {
    if (!evs.length) return '';
    // faixa: uma linha só, sem quebra, para correr por baixo da linha de leitura do palco
    const comp = o.compasso || 4, largura = o.faixa ? 1e7 : Math.max(240, o.largura || 340);
    const menor = Math.min(...evs.map(e => e.d || 1));
    let bw = Math.max(30, 18 / menor);
    const margem = 22, util = largura - margem - 8;
    if (comp * bw > util) bw = util / comp;
    const porLinha = Math.max(1, Math.floor(util / (comp * bw)));
    const tempos = comp * porLinha, esp = 13, topo = 22, H = topo + esp * 5 + 40;
    // posições no tempo
    let pos = 0; const P = evs.map(e => { const p = pos; pos += e.d || 0; return p; });
    const total = Math.max(pos, comp), linhas = Math.ceil(total / tempos - 1e-9);
    // notas curtas (menos de um tempo) que começam e terminam dentro do mesmo tempo, em sequência, levam barra
    const barras = d => d <= .25 + 1e-6 ? 2 : d < 1 - 1e-6 ? 1 : 0;
    const pontuada = d => [.75, 1.5, 3].some(v => Math.abs(d - v) < 1e-6);
    const grupos = [], G = [];
    let g = [];
    const fecha = () => { if (g.length > 1) { grupos.push(g); g.forEach(i => { G[i] = true; }); } g = []; };
    evs.forEach((e, i) => {
      // a unidade da barra é o tempo; em compasso de 3/8 (1,5 tempo), é o compasso inteiro
      const u = Number.isInteger(comp) ? 1 : comp, t = Math.floor(P[i] / u + 1e-6), curta = (e.n || []).length && e.d < 1 - 1e-6 && P[i] + e.d <= (t + 1) * u + 1e-6;
      if (!curta || (g.length && Math.floor(P[g[0]] / u + 1e-6) !== t)) fecha();
      if (curta) g.push(i);
    });
    fecha();
    const TEC = { h: 'h', p: 'p', s: '/', b: 'b', v: '~', pm: '', x: '' };
    let html = '';
    for (let l = 0; l < linhas; l++) {
      const ini = l * tempos, fim = Math.min(total, ini + tempos), W = margem + (fim - ini) * bw + 8;
      const x = p => margem + (p - ini) * bw + Math.min(bw * menor, bw) / 2;
      // na faixa, o desenho sai 20% maior (é a leitura principal do palco); data-bw e data-x0 já vêm na escala da tela
      const z = o.faixa ? 1.2 : 1;
      let s = `<svg class="gf-tab" viewBox="0 0 ${W} ${H}" width="${W * z}" height="${H * z}" role="img" aria-label="${o.faixa ? 'Tablatura do treino' : `Tablatura, linha ${l + 1} de ${linhas}`}" data-bw="${bw * z}" data-x0="${x(ini) * z}">`;
      for (let c = 0; c < 6; c++) s += `<line class="gf-tab-l" x1="${margem - 6}" x2="${W - 2}" y1="${topo + c * esp}" y2="${topo + c * esp}"/>`;
      if (!o.faixa) ['e', 'B', 'G', 'D', 'A', 'E'].forEach((n, c) => { s += `<text class="gf-tab-c" x="6" y="${topo + c * esp + 4}">${n}</text>`; });
      for (let b = ini; b <= fim + 1e-9; b += comp) { const bx = Math.min(W - 2, margem - 6 + (b - ini) * bw); s += `<line class="gf-tab-b" x1="${bx}" x2="${bx}" y1="${topo}" y2="${topo + esp * 5}"/>`; }
      evs.forEach((e, i) => {
        if (P[i] < ini - 1e-9 || P[i] >= fim - 1e-9) return;
        const xx = x(P[i]), cw = Math.max(14, Math.min(bw * (e.d || 1), 26));
        s += `<g class="gf-tab-ev" data-i="${i}"><rect class="gf-tab-col" x="${xx - cw / 2}" y="${topo - 9}" width="${cw}" height="${esp * 5 + 18}" rx="4"/>`;
        (e.n || []).forEach(([c, k]) => { const y = topo + (5 - c) * esp; s += `<rect class="gf-tab-fundo" x="${xx - 8}" y="${y - 6}" width="16" height="12"/><text class="gf-tab-n" x="${xx}" y="${y + 4}">${e.t === 'x' ? 'x' : k}</text>`; });
        if (e.t && TEC[e.t]) s += `<text class="gf-tab-t" x="${xx}" y="${topo - 11}">${e.t === 'b' ? 'b 1' : TEC[e.t]}</text>`;
        // a técnica também desenhada junto da nota: ligadura (h, p) e traço (slide) desde a nota anterior na mesma
        // corda, seta do bend (um tom, como o som) e onda do vibrato pela duração da nota
        const um = (e.n || []).length === 1, ant = evs[i - 1], y0 = um ? topo + (5 - e.n[0][0]) * esp : 0;
        const mesma = um && ant && (ant.n || []).length === 1 && ant.n[0][0] === e.n[0][0] && P[i - 1] >= ini - 1e-9;
        if (mesma && (e.t === 'h' || e.t === 'p')) { const xa = x(P[i - 1]); s += `<path class="gf-tab-lig" d="M${xa + 5} ${y0 - 7}Q${(xa + xx) / 2} ${y0 - 14} ${xx - 5} ${y0 - 7}"/>`; }
        if (mesma && e.t === 's') { const xa = x(P[i - 1]); s += `<path class="gf-tab-sl" d="M${xa + 8} ${y0 + 3}L${xx - 9} ${y0 - 3}"/>`; }
        if (um && e.t === 'b') s += `<path class="gf-tab-bend" d="M${xx + 8} ${y0}Q${xx + 14} ${y0} ${xx + 14} ${y0 - 9}M${xx + 11.5} ${y0 - 6.5}L${xx + 14} ${y0 - 10}L${xx + 16.5} ${y0 - 6.5}"/>`;
        if (um && e.t === 'v') { const fimv = xx + Math.max(14, bw * (e.d || 1) - 8); let d = `M${xx + 8} ${y0}`, sob = 1; for (let xv = xx + 11; xv <= fimv; xv += 3) { d += `L${xv} ${y0 - 2.4 * sob}`; sob = -sob; } s += `<path class="gf-tab-vib" d="${d}"/>`; }
        // ritmo, embaixo da tablatura: semínima é a haste; mínima, meia haste; semibreve, sem haste; colcheia e
        // semicolcheia têm bandeirola quando sozinhas e barra quando há vizinhas no mesmo tempo; pausa é um traço baixo
        const ry = topo + esp * 5 + 8, fim1 = ry + 18;
        if (!(e.n || []).length) s += `<rect class="gf-ritmo" x="${xx - 4}" y="${ry + 8}" width="8" height="3"/>`;
        else if (e.d < 4 - 1e-6) {
          s += `<line class="gf-ritmo-h" x1="${xx}" x2="${xx}" y1="${ry}" y2="${e.d >= 2 - 1e-6 ? ry + 9 : fim1}"/>`;
          if (pontuada(e.d)) s += `<circle class="gf-ritmo" cx="${xx + 4.5}" cy="${(e.d >= 2 - 1e-6 ? ry + 9 : fim1) - 2}" r="1.5"/>`;
          if (e.d < 1 - 1e-6 && !G[i]) for (let f = 0; f < barras(e.d); f++) s += `<path class="gf-ritmo-f" d="M${xx} ${fim1 - f * 4}q5 -1 6.5 -7"/>`;
        }
        s += '</g>';
      });
      // abafamento (palm mute): um "P.M." só por trecho seguido, com a linha tracejada até a última nota
      // (antes, um "PM" em cima de cada nota se amontoava nas semicolcheias)
      let pm = null;
      const fechaPm = () => { if (pm) { s += `<text class="gf-tab-t" x="${pm.a - 4}" y="${topo - 11}" text-anchor="start">P.M.</text>${pm.b - pm.a > 30 ? `<line class="gf-tab-pm" x1="${pm.a + 22}" x2="${pm.b + 4}" y1="${topo - 14}" y2="${topo - 14}"/><line class="gf-tab-pm" x1="${pm.b + 4}" x2="${pm.b + 4}" y1="${topo - 17}" y2="${topo - 11}"/>` : ''}`; pm = null; } };
      evs.forEach((e, i) => {
        if (P[i] < ini - 1e-9 || P[i] >= fim - 1e-9) return;
        if (e.t === 'pm') { const xx = x(P[i]); if (pm) pm.b = xx; else pm = { a: xx, b: xx }; }
        else if ((e.n || []).length) fechaPm();
      });
      fechaPm();
      // barras das notas curtas que dividem o mesmo tempo
      grupos.filter(g => P[g[0]] >= ini - 1e-9 && P[g[0]] < fim - 1e-9).forEach(g => {
        const fim1 = topo + esp * 5 + 26, xs = g.map(i => x(P[i]));
        s += `<line class="gf-ritmo-b" x1="${xs[0]}" x2="${xs[xs.length - 1]}" y1="${fim1}" y2="${fim1}"/>`;
        // segunda barra entre semicolcheias vizinhas; a semicolcheia isolada ganha um toco virado para a vizinha
        g.forEach((i, j) => {
          if (barras(evs[i].d) < 2) return;
          const viz = j + 1 < g.length && barras(evs[g[j + 1]].d) >= 2;
          if (viz) s += `<line class="gf-ritmo-b" x1="${xs[j]}" x2="${xs[j + 1]}" y1="${fim1 - 4}" y2="${fim1 - 4}"/>`;
          else if (!(j > 0 && barras(evs[g[j - 1]].d) >= 2)) { const dx = j + 1 < g.length ? 6 : -6; s += `<line class="gf-ritmo-b" x1="${xs[j]}" x2="${xs[j] + dx}" y1="${fim1 - 4}" y2="${fim1 - 4}"/>`; }
        });
        if (g.some(i => Math.abs(evs[i].d * 3 - Math.round(evs[i].d * 3)) < 1e-6 && Math.abs(evs[i].d * 4 - Math.round(evs[i].d * 4)) > 1e-6)) s += `<text class="gf-tab-c" x="${(xs[0] + xs[xs.length - 1]) / 2}" y="${fim1 + 11}" text-anchor="middle">3</text>`;
      });
      s += '</svg>';
      html += s;
    }
    if (o.faixa) return `<div class="gf-tab-pilha gf-faixa"><div class="gf-faixa-in">${html}</div>
      <svg class="gf-faixa-cordas" viewBox="0 0 58 ${H}" width="70" height="${H * 1.2}" aria-hidden="true">${['e', 'B', 'G', 'D', 'A', 'E'].map((n, c) => `<text class="gf-tab-c" x="8" y="${topo + c * esp + 4}">${n}</text>`).join('')}</svg>
      <i class="gf-cabeca" aria-hidden="true"></i></div>`;
    return `<div class="gf-tab-pilha">${html}</div>`;
  }

  /* diagrama de acorde (vertical, como nos cadernos). f = { notas: [[c,k,dedo]], abafadas: [c], pestana: { k, de, ate } } */
  function diagrama(f, o = {}) {
    const p = o.pequeno, ew = p ? 11 : 22, eh = p ? 13 : 26, ml = p ? 8 : 20, mt = p ? 12 : 26, casas = 4;
    const ks = f.notas.map(n => n[1]).filter(k => k > 0);
    const ini = !ks.length || Math.max(...ks) <= 4 ? 1 : Math.min(...ks);
    const W = ml * 2 + ew * 5, H = mt + eh * casas + (p ? 4 : 10);
    const cxp = c => { const x = ml + c * ew; return o.canhoto ? W - x : x; };
    let s = `<svg class="gf-diag${p ? ' gf-diag-p' : ''}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(o.rotulo || 'Diagrama do acorde')}">`;
    if (ini === 1) s += `<rect class="gf-diag-pest" x="${ml - 1}" y="${mt - (p ? 3 : 5)}" width="${ew * 5 + 2}" height="${p ? 3 : 5}"/>`;
    else if (!p) s += `<text class="gf-diag-ini" x="${o.canhoto ? W - 4 : 4}" y="${mt + eh / 2 + 4}" text-anchor="${o.canhoto ? 'end' : 'start'}">${ini}</text>`;
    for (let i = 0; i <= casas; i++) s += `<line class="gf-diag-l" x1="${ml}" x2="${ml + ew * 5}" y1="${mt + i * eh}" y2="${mt + i * eh}"/>`;
    for (let c = 0; c < 6; c++) s += `<line class="gf-diag-l" x1="${cxp(c)}" x2="${cxp(c)}" y1="${mt}" y2="${mt + eh * casas}"/>`;
    const r = p ? 4 : 8;
    if (f.pestana) {
      const y = mt + (f.pestana.k - ini + .5) * eh, a = cxp(f.pestana.de), b = cxp(f.pestana.ate);
      s += `<rect class="gf-diag-n" x="${Math.min(a, b) - r}" y="${y - r}" width="${Math.abs(b - a) + 2 * r}" height="${2 * r}" rx="${r}"/>`;
    }
    for (let c = 0; c < 6; c++) {
      const n = f.notas.find(x => x[0] === c);
      if (!n) { s += `<text class="gf-diag-x" x="${cxp(c)}" y="${mt - (p ? 4 : 9)}">×</text>`; continue; }
      if (n[1] === 0) { s += `<circle class="gf-diag-o" cx="${cxp(c)}" cy="${mt - (p ? 6 : 12)}" r="${p ? 2.5 : 5}"/>`; continue; }
      const y = mt + (n[1] - ini + .5) * eh;
      s += `<circle class="gf-diag-n" cx="${cxp(c)}" cy="${y}" r="${r}"/>`;
      if (!p && n[2]) s += `<text class="gf-diag-d" x="${cxp(c)}" y="${y + 4}">${n[2]}</text>`;
    }
    return s + '</svg>';
  }

  return { braco, parte, janela, tablatura, diagrama, ORD };
})();
