/* Guitarra Fácil · dados: o que fica guardado neste aparelho (prefixo guitarrafacil.) e a junção com a nuvem.
   Registros sincronizados, cada um com a hora da última mudança (t): prática, favoritos, ideias do Estúdio, andamento de
   cada treino, as playlists e o perfil (nível, mão, afinação, metas). As exclusões ficam marcadas em del, para não voltarem.
   Não sincronizam (Art. 34): os volumes deste aparelho e a sessão em andamento.
   Três estados, sempre separados: praticado (o app registrou o tempo tocado), concluído (a própria pessoa marcou "saiu
   limpo") e avaliado (não existe: o app não mede a execução). */
'use strict';

const DADOS = (() => {
  const PREFIXO = 'guitarrafacil.', CHAVE = PREFIXO + 'db', CHAVE_APARELHO = PREFIXO + 'aparelho';
  const COLECOES = ['pratica', 'fav', 'ideias', 'andamento', 'listas'];
  const PERFIL_PADRAO = { nivel: 1, mao: 'destro', afin: 'padrao', notacao: 'nomes', metronomo: true, contagem: true, voltas: 2, metaSemana: 60, metaMes: '', metaTri: '', t: 0 };
  const vazio = () => ({ v: 1, pratica: {}, fav: {}, ideias: {}, andamento: {}, listas: {}, perfil: { ...PERFIL_PADRAO }, del: {}, semente: {} });
  const lerLS = (k, padrao) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? padrao; } catch { return padrao; } };
  const gravarLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };

  /* dados das versões anteriores à reescrita (coleções em listas): o tempo tocado, as marcações de "saiu limpo" e as
     ideias do Estúdio continuam; os números dos exercícios antigos não existem mais, então esses treinos contam no
     tempo e nos dias, mas não aparecem no histórico. Ids fixos ("a-…"): dois aparelhos migram sem duplicar. */
  function migrar(d) {
    const o = vazio(), lista = x => (Array.isArray(x) ? x : []);
    lista(d.treinos).forEach(r => { if (!r || !r.id || !r.em) return; const id = 'a-' + r.id; o.pratica[id] = { id, ex: 'antigo', em: r.em, seg: Math.round((r.min || 0) * 60), bpm: r.bpm || 0, limpo: r.limpo ?? null, t: r.em }; });
    lista(d.praticas).forEach(r => { if (!r || !r.id || !r.em) return; const id = 'a-' + r.id; if (!o.pratica[id]) o.pratica[id] = { id, ex: 'antigo', em: r.em, seg: Math.round((r.min || 0) * 60), bpm: 0, limpo: null, t: r.em }; });
    lista(d.ideias).forEach(x => {
      if (!x || !x.id) return;
      const comp = Array.isArray(x.compasso) ? x.compasso[0] * (x.compasso[1] || 1) : x.compasso || 4;
      const evs = lista(x.evs).map(e => { const n = lista(e.n).map(([c, k, dd]) => [c, k, dd ?? null]); return e.t ? { d: e.d, n, t: String(e.t).split(' ')[0] } : { d: e.d, n }; });
      o.ideias[x.id] = { id: x.id, nome: String(x.nome || 'Ideia').slice(0, 60), bpm: x.bpm || 80, compasso: comp, evs, criada: x.em || agora(), t: x.em || 1 };
    });
    return o;
  }
  const antigo = d => d && (Array.isArray(d.praticas) || Array.isArray(d.treinos) || Array.isArray(d.ideias));
  /* playlist com os campos que as telas esperam: nome e textos como texto, músicas como lista de objetos */
  const SITS = ['quero', 'aprendendo', 'toco', 'nao'];
  /* afinação de cada música (0.15.0, pedido do Bruno: "eu quero poder colocar a afinação da música"); '' = não informada */
  const AFINS = ['', 'padrao', 'meio-tom', 'drop-d', 'um-tom', 'drop-cs', 'drop-c', 'drop-b', 'outra'];
  const texto = (v, n) => (typeof v === 'string' ? v : v == null ? '' : String(v)).slice(0, n);
  /* 0.14.2 (pedido do Bruno: "Marque todas as músicas por padrão com 'não quero' inclusive todas as atuais do app"):
     o padrão passou de "Quero tocar" para "Não quero". Playlist gravada antes da mudança (t < NAO_QUERO_T) tem as
     músicas em "Quero tocar" trocadas por "Não quero"; Aprendendo e Já toco ficam. A playlist convertida recebe a data
     fixa NAO_QUERO_T, igual em todo aparelho: a conversão de um aparelho não vence uma escolha feita depois em outro. */
  const NAO_QUERO_T = Date.UTC(2026, 11, 9, 2, 30);
  let convertidas = 0;
  function limparLista(l, id) {
    const ms = Array.isArray(l.musicas) ? l.musicas : [], antiga = (l.t || 0) < NAO_QUERO_T;
    let trocou = false;
    const o = { ...l, id: texto(l.id || id, 80), nome: texto(l.nome, 60) || 'Playlist', url: texto(l.url, 500),
      musicas: ms.filter(m => m && typeof m === 'object').map((m, i) => {
        let sit = SITS.includes(m.sit) ? m.sit : 'nao';
        if (antiga && sit === 'quero') { sit = 'nao'; trocou = true; }
        return { ...m, id: texto(m.id || `${id}-m${i}`, 80), titulo: texto(m.titulo, 120) || 'Sem nome', banda: texto(m.banda, 80), sit, nota: texto(m.nota, 140), afin: AFINS.includes(m.afin) ? m.afin : '' };
      }) };
    if (trocou) { o.t = NAO_QUERO_T; convertidas++; }
    return o;
  }
  function normalizar(d) {
    if (antigo(d)) return migrar(d);
    const o = vazio();
    if (!d || typeof d !== 'object') return o;
    COLECOES.forEach(c => { if (d[c] && typeof d[c] === 'object' && !Array.isArray(d[c])) o[c] = d[c]; });
    // registro que não é objeto (dado antigo, cópia editada à mão ou nuvem corrompida) sai, em vez de travar as telas
    COLECOES.forEach(c => Object.keys(o[c]).forEach(id => { if (!o[c][id] || typeof o[c][id] !== 'object') delete o[c][id]; }));
    Object.keys(o.listas).forEach(id => { o.listas[id] = limparLista(o.listas[id], id); });
    o.perfil = { ...PERFIL_PADRAO, ...(d.perfil || {}) };
    o.del = d.del && typeof d.del === 'object' ? d.del : {};
    o.semente = d.semente && typeof d.semente === 'object' && !Array.isArray(d.semente) ? d.semente : {};
    return o;
  }
  let db = normalizar(lerLS(CHAVE, null));
  if (convertidas) gravarLS(CHAVE, db); // a conversão para Não quero fica gravada (e vai para a nuvem na próxima junção)
  let real = null; // durante a demonstração do guia, os dados verdadeiros ficam guardados aqui
  let aoMudar = () => {};

  function salvar() {
    if (real) return; // demonstração: nada é salvo
    gravarLS(CHAVE, db);
    aoMudar();
  }
  const demo = {
    ligar() { if (!real) { real = db; db = JSON.parse(JSON.stringify(db)); } },
    desligar() { if (real) { db = real; real = null; } },
    ativa: () => !!real,
  };

  /* ---------- perfil ---------- */
  const perfil = () => db.perfil;
  function mudarPerfil(campos) { Object.assign(db.perfil, campos, { t: agora() }); salvar(); }

  /* ---------- aparelho (não sincroniza) ---------- */
  const APARELHO_PADRAO = { vol: { guitarra: .9, metronomo: .7, bateria: .8 }, sessao: null, ordemPl: 'playlist' };
  const aparelho = () => { const a = lerLS(CHAVE_APARELHO, {}); return { ...APARELHO_PADRAO, ...a, vol: { ...APARELHO_PADRAO.vol, ...(a.vol || {}) } }; };
  function mudarAparelho(campos) { if (real) return; gravarLS(CHAVE_APARELHO, { ...aparelho(), ...campos }); }

  /* ---------- prática ---------- */
  function registrarPratica({ ex, seg, bpm }) {
    const id = novoId(), t = agora();
    db.pratica[id] = { id, ex, em: t, seg: Math.round(seg), bpm: bpm || 0, limpo: null, t };
    if (bpm) db.andamento[ex] = { bpm, t };
    salvar(); return id;
  }
  function marcarLimpo(id, limpo) { const p = db.pratica[id]; if (!p) return; p.limpo = !!limpo; p.t = agora(); salvar(); }
  const praticas = () => Object.values(db.pratica).sort((a, b) => b.em - a.em);
  function andamento(exId) { return (db.andamento[exId] || {}).bpm || 0; }
  function guardarAndamento(exId, bpm) { db.andamento[exId] = { bpm, t: agora() }; salvar(); }
  /* resumo de um exercício: vezes praticado, vezes concluído limpo e último andamento */
  function estadoEx(exId) {
    const ps = praticas().filter(p => p.ex === exId);
    return { vezes: ps.length, limpos: ps.filter(p => p.limpo).length, ultimo: ps[0] || null, bpm: andamento(exId) };
  }
  function semana(t = agora()) {
    const ini = inicioSemana(t), ps = praticas().filter(p => p.em >= ini);
    return { seg: ps.reduce((s, p) => s + p.seg, 0), dias: new Set(ps.map(p => hojeISO(p.em))).size, treinos: ps.length, limpos: ps.filter(p => p.limpo).length };
  }
  /* dias seguidos com prática, até hoje (ou ontem) */
  function sequencia() {
    const dias = new Set(praticas().map(p => hojeISO(p.em)));
    let n = 0; const d = new Date(); d.setHours(12);
    if (!dias.has(hojeISO(d.getTime()))) d.setDate(d.getDate() - 1);
    while (dias.has(hojeISO(d.getTime()))) { n++; d.setDate(d.getDate() - 1); }
    return n;
  }
  /* prática por competência: tempo e concluídos (praticado ≠ concluído ≠ avaliado) */
  function competencias() {
    const r = Object.fromEntries(CATALOGO.COMPETENCIAS.map(([id]) => [id, { seg: 0, treinos: 0, limpos: 0 }]));
    praticas().forEach(p => { const e = buscar(p.ex); if (!e || !r[e.competencia]) return; r[e.competencia].seg += p.seg; r[e.competencia].treinos++; if (p.limpo) r[e.competencia].limpos++; });
    return r;
  }

  /* qualquer coisa que se treina: exercício do catálogo (0001), obra da biblioteca (b-…) ou ideia do Estúdio (i-…) */
  function buscar(id) {
    if (!id) return null;
    if (id.startsWith('b-')) return BIBLIOTECA.comoExercicio(id.slice(2));
    if (id.startsWith('i-')) return null; // as ideias saíram com o Estúdio na 0.16.0 (os dados ficam guardados)
    return CATALOGO.porId(id);
  }

  /* ---------- favoritos ---------- */
  const favorito = exId => !!db.fav[exId];
  function alternarFavorito(exId) {
    if (db.fav[exId]) { delete db.fav[exId]; db.del['fav:' + exId] = agora(); }
    else { db.fav[exId] = { t: agora() }; delete db.del['fav:' + exId]; }
    salvar(); return favorito(exId);
  }
  const favoritos = () => Object.entries(db.fav).sort((a, b) => b[1].t - a[1].t).map(([id]) => id);

  /* ---------- ideias do Estúdio ---------- */
  const ideias = () => Object.values(db.ideias).sort((a, b) => b.t - a.t);
  const ideia = id => db.ideias[id] || null;
  function salvarIdeia(i) { i.t = agora(); db.ideias[i.id] = i; delete db.del['ideias:' + i.id]; salvar(); return i; }
  function apagarIdeia(id) { delete db.ideias[id]; db.del['ideias:' + id] = agora(); salvar(); }

  /* ---------- playlists (desde a 0.9.0): { id, nome, url, musicas: [{ id, titulo, banda, sit, nota }], criada, t } ---------- */
  const listas = () => Object.values(db.listas).sort((a, b) => (b.criada || 0) - (a.criada || 0));
  const lista = id => db.listas[id] || null;
  function salvarLista(l) { l.t = agora(); db.listas[l.id] = l; delete db.del['listas:' + l.id]; salvar(); return l; }
  function apagarLista(id) { delete db.listas[id]; db.del['listas:' + id] = agora(); salvar(); }
  /* playlist que já vem no app (desde a 0.11.0): entra uma vez, com data antiga, para que qualquer mudança feita em
     outro aparelho vença na junção com a nuvem. Entra uma vez só por aparelho (marca em db.semente, que não vence como as
     marcas de exclusão de 400 dias): apagada, não volta. Restaurar os padrões de fábrica deixa o app como novo, e aí
     ela volta, como para quem instala (0.13.0) */
  const SEMENTE_T = Date.UTC(2026, 11, 8);
  function semearLista(base) {
    if (!base) return false;
    if (db.semente[base.id]) return false;
    db.semente[base.id] = agora(); // marca também quem já tinha a playlist (ou a apagou) antes da 0.13.0
    if (db.listas[base.id] || db.del['listas:' + base.id]) { salvar(); return false; }
    db.listas[base.id] = { id: base.id, nome: base.nome, url: base.url || '', criada: SEMENTE_T, t: SEMENTE_T,
      musicas: base.musicas.map(([titulo, banda], i) => ({ id: base.id + '-' + (i + 1), titulo, banda, sit: 'nao', nota: '', afin: '' })) };
    salvar(); return true;
  }

  /* 0.16.0 (pedido do Bruno: "Eu quero todas as músicas em uma única playlist"): o app tem uma playlist só, UNICA.
     Qualquer outra (a 384, a AKD, a Metal, as coladas antes e as que chegarem da nuvem de um aparelho ainda antigo) entra
     nela e sai, com marca de exclusão. A mesma música (nome e banda, sem diferença de acento nem de maiúscula) fica uma
     vez só: vale a situação escolhida (qualquer uma antes de Não quero), a primeira afinação informada e as anotações
     juntas. A junção leva a data mais recente das playlists juntadas: entre dois aparelhos, vence o que tinha a mudança
     mais nova, e a feita só de playlists que vieram no app guarda a data antiga (a apresentação continua para quem chega). */
  const UNICA = 'pl-todas', ORDEM_JUNTAR = ['pl-384', 'pl-akd', 'pl-metal'];
  const chaveMusica = m => [m.titulo, m.banda].map(x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim()).join('|');
  function juntarListas() {
    const outras = Object.values(db.listas).filter(l => l.id !== UNICA)
      .sort((a, b) => (ORDEM_JUNTAR.indexOf(a.id) + 1 || 99) - (ORDEM_JUNTAR.indexOf(b.id) + 1 || 99) || (a.criada || 0) - (b.criada || 0));
    const u = db.listas[UNICA];
    if (!outras.length && u) return false;
    const base = u ? [u] : [], fontes = [...base, ...outras];
    const mapa = new Map();
    fontes.forEach(l => (l.musicas || []).forEach(m => {
      const k = chaveMusica(m), x = mapa.get(k);
      if (!x) { mapa.set(k, { ...m }); return; }
      if (x.sit === 'nao' && m.sit !== 'nao') x.sit = m.sit;
      if (!x.afin && m.afin) x.afin = m.afin;
      if (m.nota && !String(x.nota || '').includes(m.nota)) x.nota = [x.nota, m.nota].filter(Boolean).join(' · ').slice(0, 140);
    }));
    db.listas[UNICA] = { id: UNICA, nome: u ? u.nome : 'Minha playlist', url: u ? u.url || '' : '', criada: Math.min(...fontes.map(l => l.criada || SEMENTE_T), SEMENTE_T),
      t: Math.max(SEMENTE_T, ...fontes.map(l => l.t || 0)), musicas: [...mapa.values()] };
    delete db.del['listas:' + UNICA];
    const t = agora();
    outras.forEach(l => { delete db.listas[l.id]; db.del['listas:' + l.id] = t; });
    salvar(); return true;
  }

  /* ---------- sincronização: junção registro a registro, a mudança mais recente vence ---------- */
  const pacote = () => ({ v: 1, pratica: db.pratica, fav: db.fav, ideias: db.ideias, andamento: db.andamento, listas: db.listas, perfil: db.perfil, del: db.del });
  function aplicar(remoto) {
    if (!remoto || typeof remoto !== 'object') return false;
    const antes = KitFacil.canon(pacote());
    const r = normalizar(remoto);
    Object.entries(r.del).forEach(([k, t]) => { if (!(db.del[k] >= t)) db.del[k] = t; });
    // exclusões com mais de 400 dias saem da lista
    const limite = agora() - 400 * 864e5;
    Object.keys(db.del).forEach(k => { if (db.del[k] < limite) delete db.del[k]; });
    COLECOES.forEach(c => {
      Object.entries(r[c]).forEach(([id, reg]) => { if (!db[c][id] || (reg.t || 0) > (db[c][id].t || 0)) db[c][id] = reg; });
      Object.keys(db[c]).forEach(id => { const tDel = db.del[c + ':' + id]; if (tDel && tDel >= (db[c][id].t || 0)) delete db[c][id]; });
    });
    if ((r.perfil.t || 0) > (db.perfil.t || 0)) db.perfil = r.perfil;
    if (Object.keys(db.listas).some(id => id !== UNICA) || !db.listas[UNICA]) juntarListas(); // a nuvem trouxe outra playlist: entra na única
    const mudou = antes !== KitFacil.canon(pacote());
    if (mudou) gravarLS(CHAVE, db);
    return mudou;
  }
  const igual = (a, r) => KitFacil.canon(a) === KitFacil.canon({ v: 1, pratica: r.pratica || {}, fav: r.fav || {}, ideias: r.ideias || {}, andamento: r.andamento || {}, listas: r.listas || {}, perfil: r.perfil || {}, del: r.del || {} });

  /* ---------- cópia de segurança ---------- */
  const copia = () => JSON.parse(JSON.stringify(pacote()));
  function restaurar(dados) { if (!dados || typeof dados !== 'object') return false; const sem = db.semente; db = normalizar(dados); db.semente = { ...sem, ...db.semente }; salvar(); return true; }
  const temDados = () => Object.keys(db.pratica).length > 0 || Object.keys(db.ideias).length > 0 || Object.keys(db.fav).length > 0 || Object.values(db.listas).some(l => l.t !== SEMENTE_T);

  return { PREFIXO, perfil, mudarPerfil, aparelho, mudarAparelho, registrarPratica, marcarLimpo, praticas, andamento, guardarAndamento,
    estadoEx, semana, sequencia, competencias, buscar, favorito, alternarFavorito, favoritos, ideias, ideia, salvarIdeia, apagarIdeia, listas, lista, salvarLista, apagarLista, semearLista, juntarListas, chaveMusica, UNICA,
    pacote, aplicar, igual, copia, restaurar, temDados, demo, lerLS, gravarLS, set aoMudar(f) { aoMudar = f; } };
})();
