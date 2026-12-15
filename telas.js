/* Guitarra Fácil · telas principais: Início, Treinos e Progresso, a sessão de hoje, o treino de agora e as peças comuns.
   Cada tela é { titulo, sub, principal, html(args), ligar(raiz, args), acoes?(args), sair?() }; o app.js monta a moldura. */
'use strict';

const TELAS = {};

/* ---------- peças comuns ---------- */
const notacao = () => ({ cifra: DADOS.perfil().notacao === 'cifras' });
const canhoto = () => DADOS.perfil().mao === 'canhoto';
const afin = () => DADOS.perfil().afin;
/* duração exata de um preparo: "1 min 30 s" (antes, "cerca de 2 min" com o relógio marcando 1:30) */
const durPreparo = seg => { const m = Math.floor(seg / 60), r = seg % 60; return [m ? `${m} min` : '', r ? `${r} s` : ''].filter(Boolean).join(' '); };
function subEx(ex) {
  if (ex.tipo === 'preparo') return `Preparo · ${durPreparo(ex.seg)}`;
  // o autor só entra nas obras em domínio público: nos riffs originais ele repetia a linha de baixo
  const autor = ex.familia === 'biblioteca' && ex.ano ? `${ex.autor}, ${ex.ano}` : CATALOGO.nomeCompetencia(ex.competencia);
  const partes = [CATALOGO.NIVEIS[ex.nivel], autor, `${ex.bpm.ini} a ${ex.bpm.meta}\u00a0bpm`];
  return partes.filter(Boolean).join(' · ');
}
function seloEx(id) {
  const e = DADOS.estadoEx(id);
  if (e.limpos) return `<span class="gf-selo gf-ok">${ICONE.check}Limpo ${e.limpos > 1 ? e.limpos + ' vezes' : '1 vez'}</span>`;
  if (e.vezes) return `<span class="gf-selo">Praticado ${e.vezes > 1 ? e.vezes + ' vezes' : '1 vez'}</span>`;
  return '';
}
/* sequências de dedos e de casas (1-3-2-4, 5-7) não se partem no fim da linha */
const semQuebra = t => esc(t).replace(/\d+(?:-\d+)+/g, m => `<span class="gf-junto">${m}</span>`);
/* linha de um exercício: número e objetivo, com nível, competência e andamento embaixo */
function linhaEx(ex, { rota, extra = '', titulo } = {}) {
  const num = ex.num ? `#${ex.id}` : '';
  return `<li><button type="button" class="gf-linha" data-ir="${esc(rota || 'treino/' + ex.id)}">
    ${num ? `<span class="gf-num">${num}</span>` : ''}<span class="gf-linha-tx"><b>${semQuebra(titulo || ex.objetivo)}</b><small>${esc(subEx(ex))}</small>${seloEx(ex.id)}${extra}</span>${ICONE.seta}</button></li>`;
}
const dados = pares => `<dl class="kf-dados">${pares.map(([r, v]) => `<div><dt>${esc(r)}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
/* segmento do Kit; a opção pode ter um nome completo para o leitor de tela quando o texto visível é curto */
const segmento = (nome, rotulo, opcoes, atual) => `<div class="gf-campo"><span class="kf-rotulo" id="seg-${nome}">${esc(rotulo)}</span><div class="kf-seg" role="group" aria-labelledby="seg-${nome}">${opcoes.map(([v, t, longo]) =>
  `<button type="button" data-seg-${nome}="${esc(v)}" aria-pressed="${String(v) === String(atual)}"${longo ? ` aria-label="${esc(longo)}" title="${esc(longo)}"` : ''}>${esc(t)}</button>`).join('')}</div></div>`;
const escolhaHTML = (id, rotulo, opcoes, atual) => `<div class="gf-campo"><label class="kf-rotulo" for="${id}">${esc(rotulo)}</label><select id="${id}" class="kf-entrada">${opcoes.map(([v, t]) =>
  `<option value="${esc(v)}" ${String(v) === String(atual) ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></div>`;
const minTxt = seg => { if (seg > 0 && seg < 59.5) return `${Math.round(seg)} s`; const m = Math.round(seg / 60); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${String(m % 60).padStart(2, '0')} min`; };

/* ---------- aquecimento de hoje (desde a 0.9.0; antes, a sessão de cinco etapas) ----------
   Um preparo do corpo e treinos curtos de dedos, palhetada, ligados e ritmo, revezados, dentro do tempo escolhido
   (5, 10, 15 ou 20 minutos; 10 de fábrica). Muda de um dia para o outro e se monta sozinho ao abrir o app. */
const SESSAO = (() => {
  const ETAPAS = [['preparo', 'Preparo do corpo'], ['aquecimento', 'Aquecimento']];
  const FAMILIAS = ['dedos', 'palhetada', 'ligados', 'ritmo'];
  const semente = () => { const d = new Date(); return d.getFullYear() * 400 + d.getMonth() * 32 + d.getDate(); };
  const girar = (lista, n) => lista.length ? lista.map((x, i) => lista[(i + n) % lista.length]) : lista;
  function pool(etapa, perfil) {
    const nv = perfil.nivel, L = CATALOGO.LISTA, s = semente();
    if (etapa === 'preparo') return L.filter(e => e.tipo === 'preparo' && e.objetivo !== 'Soltar o corpo depois de tocar').map(e => e.id);
    // uma família de cada vez: dedos, palhetada, ligados, ritmo, dedos…
    const filas = FAMILIAS.map((f, i) => girar(L.filter(e => e.familia === f && e.nivel <= nv).map(e => e.id), s + i));
    const out = [];
    for (let i = 0; out.length < filas.reduce((t, f) => t + f.length, 0); i++) filas.forEach(f => { if (f[i]) out.push(f[i]); });
    return girar(out, s % FAMILIAS.length);
  }
  function montar(minutos) {
    const perfil = DADOS.perfil(), prep = girar(pool('preparo', perfil), semente()).slice(0, 1);
    const fixo = prep.reduce((t, id) => t + ((CATALOGO.porId(id) || {}).seg || 0), 0);
    const n = Math.max(2, Math.round((minutos * 60 - fixo) / 150));
    const etapas = [{ id: 'preparo', nome: ETAPAS[0][1], itens: prep }, { id: 'aquecimento', nome: ETAPAS[1][1], itens: pool('aquecimento', perfil).slice(0, n) }];
    return { dia: hojeISO(), minutos, etapas, feitos: [], alvo: Math.round(Math.max(60, minutos * 60 - fixo) / n) };
  }
  function atual() {
    const a = DADOS.aparelho().sessao;
    return a && a.dia === hojeISO() ? a : null;
  }
  const guardar = s => DADOS.mudarAparelho({ sessao: s });
  const fila = s => s.etapas.flatMap(e => e.itens);
  /* na sessão, cada treino repete até ocupar a sua parte do tempo (no mínimo as repetições dos Ajustes) */
  function voltas(s, ex) {
    if (ex.tipo === 'preparo') return 1;
    const uma = CATALOGO.segundos(ex, DADOS.andamento(ex.id) || ex.bpm.ini) || 1;
    return limitar(Math.round((s.alvo || 240) / uma), DADOS.perfil().voltas, 40);
  }
  const duracao = s => fila(s).reduce((t, id) => { const ex = DADOS.buscar(id); return t + (ex ? CATALOGO.segundos(ex, DADOS.andamento(id) || ex.bpm.ini) * voltas(s, ex) : 0); }, 0);
  /* outro treino do mesmo tipo para a etapa, que ainda não esteja na sessão */
  function trocar(s, etapa, i) {
    const e = s.etapas.find(x => x.id === etapa), usados = new Set(fila(s));
    const opcoes = pool(etapa, DADOS.perfil()).filter(id => !usados.has(id));
    if (!opcoes.length) return false;
    e.itens[i] = opcoes[Math.floor(Math.random() * opcoes.length)]; guardar(s); return true;
  }
  return { ETAPAS, montar, atual, guardar, fila, duracao, trocar, voltas };
})();

/* ---------- agora: o treino que o Tocar começa ----------
   A sessão de hoje se monta sozinha ao abrir o app. O treino de agora é o primeiro com som que ainda não foi tocado
   até o fim hoje; os preparos, sem som, ficam na lista da sessão. Com a sessão concluída, o agora é o treino principal. */
const AGORA = (() => {
  function sessao() {
    let s = SESSAO.atual();
    if (!s || !s.etapas.some(e => e.id === 'aquecimento')) { s = SESSAO.montar(DADOS.aparelho().minutosAquecer || 10); SESSAO.guardar(s); }
    return s;
  }
  const comSom = id => { const ex = DADOS.buscar(id); return ex && ex.tipo !== 'preparo' ? ex : null; };
  const feitos = s => s.feitos || [];
  const tocaveis = s => SESSAO.fila(s).filter(comSom);
  /* { ex, n, total, feita }: n é a posição entre os treinos com som da sessão */
  function atual(s = sessao()) {
    const t = tocaveis(s); if (!t.length) return null;
    let id = t.find(x => !feitos(s).includes(x)), feita = false;
    if (!id) { id = t[0]; feita = true; }
    return { ex: comSom(id), n: t.indexOf(id) + 1, total: t.length, feita };
  }
  function posicao(id) { const s = SESSAO.atual(); if (!s) return null; const t = tocaveis(s), i = t.indexOf(id); return i < 0 ? null : { n: i + 1, total: t.length }; }
  /* o próximo da sessão depois de id, ainda não tocado (os que ficaram para trás vêm por último) */
  function proximo(id) {
    const s = SESSAO.atual(); if (!s) return null;
    const t = tocaveis(s), i = t.indexOf(id), ordem = [...t.slice(i + 1), ...t.slice(0, Math.max(0, i))];
    const p = ordem.find(x => x !== id && !feitos(s).includes(x));
    return p ? { id: p, n: t.indexOf(p) + 1, total: t.length } : null;
  }
  function feito(id) { const s = SESSAO.atual(); if (!s || !SESSAO.fila(s).includes(id) || feitos(s).includes(id)) return; s.feitos = [...feitos(s), id]; SESSAO.guardar(s); }
  /* abre o palco do treino e o som começa: o toque da pessoa já liberou o áudio */
  function tocar(id) {
    if (!id) { const a = atual(); if (!a) { APP.ir('tecnica'); return; } id = a.ex.id; }
    const { nome, args } = APP.rota();
    if (nome === 'treino' && args[0] === id && TREINO.ativo) return;
    // de um treino para o seguinte, o endereço é trocado: o Voltar leva para onde a pessoa estava antes do primeiro
    SOM.audio(); TREINO.auto = true; APP.ir(`treino/${id}/sessao`, { trocar: nome === 'treino' });
  }
  /* troca o treino de agora por outro da mesma etapa, que ainda não esteja na sessão */
  function outro() {
    const s = sessao(), a = atual(s); if (!a || a.feita) return false;
    for (const e of s.etapas) { const i = e.itens.indexOf(a.ex.id); if (i >= 0) return SESSAO.trocar(s, e.id, i); }
    return false;
  }
  return { sessao, atual, posicao, proximo, feito, tocar, outro, comSom };
})();

/* ---------- janela de um acorde (Explorar → Acordes) ---------- */
function nomeAcorde(f) { const t = TEORIA.tipoAcorde(f.tipo); return `${TEORIA.nome(f.raiz, { bemol: TEORIA.usaBemol(f.raiz, f.tipo === 'menor') })} ${t.nome}`; }
function abrirAcorde(id) {
  const f = FORMAS.porId(id); if (!f) return;
  const t = TEORIA.tipoAcorde(f.tipo), cif = notacao().cifra;
  // notas na ordem do acorde (tônica, terça, quinta…), só as que a forma toca
  const tocam = new Set(f.notas.map(([c, k]) => TEORIA.pcDe(c, k)));
  const notas = t.s.map(x => TEORIA.mod(f.raiz + x)).filter((pc, i, a) => tocam.has(pc) && a.indexOf(pc) === i).map(pc => TEORIA.nome(pc, { cifra: cif, bemol: TEORIA.usaBemol(f.raiz, t.s.includes(3)) }));
  const formula = t.s.map(s => TEORIA.intervalo(s).sigla).join(' · ');
  const tocadas = f.notas.map(n => n[0]), abafa = [0, 1, 2, 3, 4, 5].filter(c => !tocadas.includes(c)).map(c => DESENHO.ORD[c]);
  KitFacil.dialogo.abrir({ titulo: f.cifra, sub: nomeAcorde(f), classe: 'kf-curto', nome: 'acorde',
    corpo: `${DESENHO.diagrama(f, { canhoto: canhoto(), rotulo: `Diagrama de ${f.cifra}` })}
      ${dados([['Notas', esc(notas.join(', '))], ['Fórmula', esc(formula)], ['Forma', esc(f.forma)], ['Não tocar', esc(abafa.length ? abafa.join(', ') + (abafa.length > 1 ? ' cordas' : ' corda') : 'Todas as cordas soam')]])}
      <p class="kf-texto">${f.pestana ? `O dedo 1 deita na casa ${f.pestana.k}, da ${DESENHO.ORD[f.pestana.de]} à 1ª corda. ` : ''}Os números dentro das bolinhas são os dedos: 1 indicador, 2 médio, 3 anelar, 4 mínimo.</p>`,
    pe: '<button type="button" class="kf-btn kf-pri" data-ouvir>Ouvir</button>',
    aoMontar: d => { $('[data-ouvir]', d).onclick = () => TOCADOR.rasgar(f.notas, afin()); } });
}
