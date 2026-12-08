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

/* a semana em barras, de segunda a domingo: a altura é o tempo tocado no dia; hoje fica marcado */
function semanaHTML() {
  const ps = DADOS.praticas(), ini = inicioSemana(), hoje = hojeISO(), meta = DADOS.perfil().metaSemana;
  const dias = Array.from({ length: 7 }, (x, i) => {
    const t = ini + i * 864e5, iso = hojeISO(t);
    return { iso, t, seg: ps.filter(q => hojeISO(q.em) === iso).reduce((a, q) => a + q.seg, 0) };
  });
  const teto = Math.max(...dias.map(d => d.seg), meta * 60 / 5);
  return `<ol class="gf-semana">${dias.map(d => {
    const nome = new Date(d.t).toLocaleDateString('pt-BR', { weekday: 'long' }), alt = d.seg ? Math.max(6, Math.round(d.seg / teto * 100)) : 0;
    return `<li class="${d.iso === hoje ? 'gf-hoje' : ''}${d.iso > hoje ? ' gf-futuro' : ''}"><span class="gf-so-leitor">${esc(nome)}: ${d.seg ? minTxt(d.seg) : 'sem treino'}</span>
      <span class="gf-semana-v" aria-hidden="true">${d.seg ? esc(String(Math.max(1, Math.round(d.seg / 60)))) : ''}</span>
      <span class="gf-semana-b" aria-hidden="true"><i style="height:${alt}%"></i></span><span class="gf-semana-d" aria-hidden="true">${esc(nome[0].toUpperCase())}</span></li>`;
  }).join('')}</ol>`;
}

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

const linhaIr = (attrs, ic, titulo, sub) => `<li><button type="button" class="gf-linha" ${attrs}><span class="gf-linha-ic">${ic}</span><span class="gf-linha-tx"><b>${esc(titulo)}</b><small>${esc(sub)}</small></span>${ICONE.seta}</button></li>`;

/* ================= Treinos: exercícios, músicas e ideias ================= */
/* três guias; os favoritos de cada uma ficam no alto dela. Competência só chega pelo Progresso (uma faixa mostra o filtro) */
const FILTRO = { texto: '', nivel: '', competencia: '', aba: 'exercicios', mostrar: 30 };
const favoritosDe = filtro => DADOS.favoritos().map(DADOS.buscar).filter(e => e && filtro(e));
const secaoFavoritos = lista => lista.length ? `<section class="gf-pilha" aria-labelledby="h-fav"><h2 class="gf-h" id="h-fav">Favoritos</h2>
  <ul class="gf-lista">${lista.map(e => linhaEx(e, { titulo: e.num ? undefined : e.nome })).join('')}</ul></section>` : '';
TELAS.treinos = {
  titulo: 'Todos os treinos', principal: true,
  sub: 'Os exercícios, as músicas de domínio público e as suas ideias.',
  html() {
    const abas = KitFacil.ui.abas({ itens: [['exercicios', 'Exercícios'], ['musicas', 'Músicas'], ['ideias', 'Ideias']], atual: FILTRO.aba, rotulo: 'Partes de Treinos', dado: 'aba-treinos' });
    if (FILTRO.aba === 'musicas') {
      const lista = (origem, titulo, apoio) => {
        const obras = BIBLIOTECA.OBRAS.filter(o => o.origem === origem).map(o => BIBLIOTECA.comoExercicio(o.id));
        return `<section class="gf-pilha" aria-labelledby="h-${origem}"><h2 class="gf-h" id="h-${origem}">${titulo}</h2><p class="gf-apoio">${apoio}</p>
          <ul class="gf-lista">${obras.map(e => linhaEx(e, { titulo: e.nome })).join('')}</ul></section>`;
      };
      return `${abas}${secaoFavoritos(favoritosDe(e => e.familia === 'biblioteca'))}
        ${lista('dominio', 'Domínio público', 'Temas de compositores e canções tradicionais, livres para tocar.')}
        ${lista('original', 'Riffs originais', 'Riffs criados para o app, cada um para uma técnica.')}
        ${KitFacil.ui.faixa({ tipo: 'dica', html: 'Tirou uma música de ouvido? Escreva em Ideias, só para você.', acao: '<button type="button" class="kf-btn kf-sec" data-ir-aba="ideias">Ir para Ideias</button>' })}`;
    }
    if (FILTRO.aba === 'ideias') return abas + ESTUDIO.listaHTML();
    const todos = CATALOGO.filtrar(FILTRO);
    return `${abas}${FILTRO.texto || FILTRO.nivel || FILTRO.competencia ? '' : secaoFavoritos(favoritosDe(e => e.num))}
      <div class="gf-pilha">
        <div class="gf-campo"><label class="kf-rotulo" for="busca">Buscar</label><input id="busca" class="kf-entrada" type="search" placeholder="Número ou objetivo, por exemplo: 0030 ou escala" value="${esc(FILTRO.texto)}" autocomplete="off"></div>
        ${segmento('nivel', 'Nível', [['', 'Todos'], [1, 'Iniciante'], [2, 'Interm.', 'Intermediário'], [3, 'Avançado']], FILTRO.nivel)}
        ${FILTRO.competencia ? KitFacil.ui.faixa({ tipo: 'info', html: `Só os exercícios de ${esc(CATALOGO.nomeCompetencia(FILTRO.competencia).toLowerCase())}.`, acao: '<button type="button" class="kf-btn kf-sec" id="todas-comp">Mostrar todos</button>' }) : ''}
        <p class="gf-apoio" role="status">${plural(todos.length, 'exercício encontrado', 'exercícios encontrados')}</p>
      </div>
      ${todos.length ? `<ul class="gf-lista" id="lista-treinos">${todos.slice(0, FILTRO.mostrar).map(e => linhaEx(e)).join('')}</ul>
        ${todos.length > FILTRO.mostrar ? '<button type="button" class="kf-btn kf-sec" id="mais-treinos">Mostrar mais</button>' : ''}`
        : KitFacil.ui.vazio({ titulo: 'Nenhum exercício com essa busca', texto: 'Apague a busca ou escolha outro nível.' })}`;
  },
  ligar(r) {
    const re = foco => { FILTRO.mostrar = 30; APP.redesenhar({ foco }); };
    r.querySelectorAll('[data-aba-treinos]').forEach(b => b.onclick = () => { FILTRO.aba = b.dataset.abaTreinos; APP.redesenhar(); });
    r.querySelectorAll('[data-ir-aba]').forEach(b => b.onclick = () => { FILTRO.aba = b.dataset.irAba; APP.redesenhar(); window.scrollTo(0, 0); });
    const busca = $('#busca', r);
    if (busca) { let t; busca.oninput = () => { clearTimeout(t); t = setTimeout(() => { FILTRO.texto = busca.value; re('#busca'); }, 250); }; }
    r.querySelectorAll('[data-seg-nivel]').forEach(b => b.onclick = () => { FILTRO.nivel = b.dataset.segNivel; re(); });
    const tc = $('#todas-comp', r); if (tc) tc.onclick = () => { FILTRO.competencia = ''; re(); };
    const mais = $('#mais-treinos', r); if (mais) mais.onclick = () => { FILTRO.mostrar += 30; APP.redesenhar(); };
  },
};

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

/* ================= Progresso ================= */
let ABA_PROG = 'semana';
TELAS.progresso = {
  titulo: 'Progresso', principal: true,
  sub: 'O que você praticou e o que marcou como limpo.',
  html() {
    const p = DADOS.perfil(), ps = DADOS.praticas();
    const aviso = KitFacil.ui.faixa({ tipo: 'info', html: 'O app registra o tempo que você toca e o que você marca como limpo. Ele não ouve nem avalia a sua execução.' });
    let corpo = '';
    if (ABA_PROG === 'semana') {
      const sem = DADOS.semana();
      corpo = `${semanaHTML()}${dados([['Tempo tocado', `${minTxt(sem.seg)} de ${p.metaSemana} min`], ['Dias com treino', `${sem.dias} de 7`], ['Dias seguidos', plural(DADOS.sequencia(), 'dia', 'dias')], ['Treinos', String(sem.treinos)], ['Saíram limpos', String(sem.limpos)]])}`;
    } else if (ABA_PROG === 'competencias') {
      const c = DADOS.competencias();
      corpo = `<ul class="gf-lista">${CATALOGO.COMPETENCIAS.map(([id, nome]) => {
        const x = c[id];
        return `<li><button type="button" class="gf-linha" data-comp="${id}"><span class="gf-linha-tx"><b>${esc(nome)}</b><small>${x.treinos ? `${minTxt(x.seg)} praticados · ${plural(x.limpos, 'treino limpo', 'treinos limpos')}` : 'Ainda não praticada'}</small></span>${ICONE.seta}</button></li>`;
      }).join('')}</ul>`;
    } else if (ABA_PROG === 'historico') {
      const vis = ps.filter(q => DADOS.buscar(q.ex));
      corpo = vis.length ? `<ul class="gf-lista">${vis.slice(0, 60).map(q => {
        const ex = DADOS.buscar(q.ex);
        const marca = q.limpo === true ? 'Saiu limpo' : q.limpo === false ? 'Ainda não saiu limpo' : 'Sem marcação';
        return `<li><button type="button" class="gf-linha" data-ir="treino/${esc(ex.id)}"><span class="gf-linha-tx"><b>${esc(ex.num ? CATALOGO.rotulo(ex) : ex.objetivo)}</b><small>${esc(dataCurta(q.em))} · ${esc(minTxt(q.seg))}${q.bpm ? ` · ${q.bpm} bpm` : ''} · ${marca}</small></span>${ICONE.seta}</button></li>`;
      }).join('')}</ul>` : KitFacil.ui.vazio({ titulo: 'Nenhum treino registrado', texto: 'Cada treino que você toca aparece aqui, com a data, o tempo e o andamento.', acao: '<button type="button" class="kf-btn kf-sec" data-ir="treinos">Ver os treinos</button>' });
    } else {
      const sem = DADOS.semana();
      corpo = `<div class="gf-pilha">
        ${escolhaHTML('meta-semana', 'Minutos por semana', [[30, '30 minutos'], [60, '1 hora'], [90, '1 h 30 min'], [120, '2 horas'], [180, '3 horas'], [300, '5 horas']], p.metaSemana)}
        <p class="gf-apoio">Nesta semana: ${minTxt(sem.seg)} de ${p.metaSemana} min.</p>
        <div class="gf-campo"><label class="kf-rotulo" for="meta-mes">Meta para este mês</label><input id="meta-mes" class="kf-entrada" maxlength="120" value="${esc(p.metaMes)}" placeholder="Por exemplo: tocar a #0030 a 90 bpm"></div>
        <div class="gf-campo"><label class="kf-rotulo" for="meta-tri">Meta para os próximos 3 meses</label><input id="meta-tri" class="kf-entrada" maxlength="120" value="${esc(p.metaTri)}" placeholder="Por exemplo: tocar Para Elisa inteira"></div>
        <button type="button" class="kf-btn kf-pri" id="salvar-metas">Salvar metas</button></div>`;
    }
    return `${KitFacil.ui.abas({ itens: [['semana', 'Semana'], ['competencias', 'Competências'], ['historico', 'Histórico'], ['metas', 'Metas']], atual: ABA_PROG, rotulo: 'Partes do Progresso', dado: 'aba-prog' })}
      ${ABA_PROG === 'metas' ? '' : aviso}${corpo}`;
  },
  ligar(r) {
    r.querySelectorAll('[data-aba-prog]').forEach(b => b.onclick = () => { ABA_PROG = b.dataset.abaProg; APP.redesenhar(); });
    r.querySelectorAll('[data-comp]').forEach(b => b.onclick = () => { Object.assign(FILTRO, { aba: 'exercicios', competencia: b.dataset.comp, texto: '', nivel: '' }); APP.ir('treinos'); });
    const s = $('#salvar-metas', r);
    if (s) s.onclick = () => { DADOS.mudarPerfil({ metaSemana: +$('#meta-semana', r).value, metaMes: $('#meta-mes', r).value.trim(), metaTri: $('#meta-tri', r).value.trim() }); KitFacil.avisar('Metas salvas.'); APP.redesenhar(); };
  },
};
