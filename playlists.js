/* Guitarra Fácil · Playlists (Regras do app, Art. 8º): as listas de músicas da própria pessoa, guardadas no aparelho
   e na nuvem dela. O app guarda só o nome da música, a banda, a situação (quero tocar, aprendendo, já toco, não quero; cada uma com a sua etiqueta colorida) e uma
   anotação; nenhum áudio e nenhuma tablatura. Ouvir abre a busca da música no YouTube Music e Tablatura abre a busca
   no Songsterr, em outra aba. Para trazer uma playlist, a pessoa cola as músicas, uma por linha. */
'use strict';

const PLAYLISTS = (() => {
  const SIT = [['quero', 'Quero tocar'], ['aprendendo', 'Aprendendo'], ['toco', 'Já toco'], ['nao', 'Não quero']];
  /* escolha da situação em etiquetas coloridas (o filtro Mostrar, com a quantidade, e a janela da música) */
  const etiquetasHTML = (nome, rotulo, opcoes, atual, contagem) => `<div class="gf-campo gf-pl-sit"><span class="kf-rotulo" id="seg-${nome}">${esc(rotulo)}</span><div class="gf-chips" role="group" aria-labelledby="seg-${nome}">${opcoes.map(([v, t]) =>
    `<button type="button" class="gf-chip${v ? ` gf-et-${v}` : ''}" data-seg-${nome}="${v}" aria-pressed="${atual === v}">${esc(t)}${contagem ? `<span class="gf-chip-n" aria-label="${plural(contagem[v] || 0, 'música', 'músicas')}">${(contagem[v] || 0).toLocaleString('pt-BR')}</span>` : ''}</button>`).join('')}</div></div>`;
  const etiqueta = sit => `<span class="gf-et gf-et-${esc(sit)}">${esc(nomeSit(sit))}</span>`;
  const nomeSit = id => (SIT.find(s => s[0] === id) || SIT[0])[1];
  /* filtros da tela da playlist: valem enquanto a pessoa fica nela; a ordem escolhida fica guardada no aparelho */
  const FILTRO_PL = { sit: '', banda: '', q: '', aberto: false };
  const limparFiltros = () => { FILTRO_PL.sit = ''; FILTRO_PL.banda = ''; FILTRO_PL.q = ''; };
  /* a lista que mude por filtro, busca ou ordem chega com o movimento do Kit (Anexos, Art. 72); 424 linhas animadas
     uma a uma travariam, então a lista inteira entra de uma vez */
  let animarLista = false;
  const mudarVista = f => { f(); animarLista = true; APP.redesenhar(); };
  const ORDENS = [['musica', 'Música, de A a Z'], ['banda', 'Banda, de A a Z'], ['sit', 'Situação']]; // "Da playlist" saiu na 0.14.0, a pedido do Bruno
  const ordemAtual = () => { const o = DADOS.aparelho().ordemPl; return ORDENS.some(x => x[0] === o) ? o : 'musica'; };
  const ABC = new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true, ignorePunctuation: true });
  const semAcento = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const chaveBanda = m => semAcento(m.banda).trim();
  const PESO_SIT = { aprendendo: 0, quero: 1, toco: 2, nao: 3 };
  function bandas(ms) { // [chave, nome, quantas], de A a Z; "Sem banda" no fim
    const mapa = new Map();
    for (const m of ms) { const k = chaveBanda(m); const b = mapa.get(k); if (b) b[2]++; else mapa.set(k, [k, (m.banda || '').trim() || 'Sem banda', 1]); }
    return [...mapa.values()].sort((a, b) => (!a[0]) - (!b[0]) || ABC.compare(a[1], b[1]));
  }
  function visiveis(ms) {
    const q = semAcento(FILTRO_PL.q).trim(), pos = new Map(ms.map((m, i) => [m, i]));
    const base = ms.filter(m => (FILTRO_PL.banda === '' || chaveBanda(m) === FILTRO_PL.banda) && (!q || semAcento(`${m.titulo} ${m.banda || ''} ${AFIN_CURTA[m.afin] || ''} ${m.nota || ''}`).includes(q)));
    const contagem = { '': base.length }; SIT.forEach(([id]) => { contagem[id] = 0; }); base.forEach(m => { contagem[m.sit] = (contagem[m.sit] || 0) + 1; });
    let vis = FILTRO_PL.sit ? base.filter(m => m.sit === FILTRO_PL.sit) : base;
    const o = ordemAtual(), porPos = (a, b) => pos.get(a) - pos.get(b);
    if (o === 'musica') vis = [...vis].sort((a, b) => ABC.compare(a.titulo, b.titulo) || ABC.compare(a.banda || '', b.banda || '') || porPos(a, b));
    if (o === 'banda') vis = [...vis].sort((a, b) => (!a.banda) - (!b.banda) || ABC.compare(a.banda || '', b.banda || '') || ABC.compare(a.titulo, b.titulo) || porPos(a, b));
    if (o === 'sit') vis = [...vis].sort((a, b) => (PESO_SIT[a.sit] ?? 1) - (PESO_SIT[b.sit] ?? 1) || ABC.compare(a.titulo, b.titulo) || porPos(a, b));
    return { vis, pos, contagem };
  }
  const busca = m => encodeURIComponent(`${m.titulo} ${m.banda || ''}`.trim());
  const linkOuvir = m => `https://music.youtube.com/search?q=${busca(m)}`;
  const linkTab = m => `https://www.songsterr.com/?pattern=${busca(m)}`;
  const linkValido = u => /^https:\/\/[^\s/$.?#][^\s]*$/i.test(String(u || '').trim());

  /* uma música por linha: "Música - Banda" (também com –, —, ·, | ou tabulação). Sem separador, a linha é o nome */
  const LIMITE = 2000; // músicas por colagem
  function ler(texto) {
    const linhas = String(texto || '').split(/\r?\n/).map(l => l.replace(/^\s*(\d+[.)]|[-*•])\s+/, '').trim()).filter(Boolean);
    if (linhas.length > LIMITE) KitFacil.avisar(`Entraram as primeiras ${LIMITE.toLocaleString('pt-BR')} músicas. Cole o resto em seguida.`);
    return linhas.slice(0, LIMITE).map(l => {
      const m = /^(.+?)\s*(?:\t|\s[-–—·|]\s)\s*(.+)$/.exec(l);
      return { id: novoId(), titulo: (m ? m[1] : l).trim().slice(0, 120), banda: (m ? m[2] : '').trim().slice(0, 80), sit: 'nao', nota: '', afin: '' }; // padrão: Não quero (0.14.2)
    });
  }
  const resumo = l => { const ms = l.musicas || [], ap = ms.filter(m => m.sit === 'aprendendo').length, tc = ms.filter(m => m.sit === 'toco').length;
    return [plural(ms.length, 'música', 'músicas'), ap ? `${ap} aprendendo` : '', tc ? `${tc} você já toca` : ''].filter(Boolean).join(' · '); };

  const campoMusicas = (id, rotulo) => `<div class="gf-campo"><label class="kf-rotulo" for="${id}">${esc(rotulo)}</label>
    <textarea id="${id}" class="kf-entrada gf-colar" rows="7" placeholder="Uma por linha, assim:&#10;Aces High - Iron Maiden&#10;Still Loving You - Scorpions"></textarea>
    <p class="kf-ajuda">Uma música por linha: o nome, um traço e a banda.</p></div>`;

  function nova() {
    KitFacil.dialogo.abrir({ titulo: 'Nova playlist', nome: 'nova-playlist',
      corpo: `<div class="gf-pilha"><div class="gf-campo"><label class="kf-rotulo" for="pl-nome">Nome</label><input id="pl-nome" class="kf-entrada" maxlength="60" placeholder="Por exemplo: Para aprender"></div>
        ${campoMusicas('pl-musicas', 'Músicas')}
        <div class="gf-campo"><label class="kf-rotulo" for="pl-link">Link da playlist original</label><input id="pl-link" class="kf-entrada" type="url" inputmode="url" placeholder="https://music.youtube.com/playlist?list=…"></div></div>`,
      pe: '<button type="button" class="kf-btn kf-sec" data-kf-fechar>Cancelar</button><button type="button" class="kf-btn kf-pri" id="pl-criar">Criar playlist</button>',
      aoMontar: d => { $('#pl-criar', d).onclick = () => {
        const nome = $('#pl-nome', d).value.trim(), link = $('#pl-link', d).value.trim();
        if (!nome) { $('#pl-nome', d).setAttribute('aria-invalid', 'true'); KitFacil.avisar('Dê um nome à playlist.'); return; }
        if (link && !linkValido(link)) { KitFacil.avisar('O link precisa começar com https://.'); return; }
        const l = DADOS.salvarLista({ id: novoId(), nome: nome.slice(0, 60), url: link, musicas: ler($('#pl-musicas', d).value), criada: agora() });
        KitFacil.dialogo.fechar(true); APP.ir('playlist/' + l.id);
      }; } });
  }
  function colar(l) {
    KitFacil.dialogo.abrir({ titulo: 'Colar músicas', sub: l.nome, nome: 'colar-musicas',
      corpo: campoMusicas('pl-colar', 'Músicas'),
      pe: '<button type="button" class="kf-btn kf-sec" data-kf-fechar>Cancelar</button><button type="button" class="kf-btn kf-pri" id="pl-add">Adicionar</button>',
      aoMontar: d => { $('#pl-add', d).onclick = () => {
        const novas = ler($('#pl-colar', d).value);
        if (!novas.length) { KitFacil.avisar('Cole pelo menos uma música.'); return; }
        l.musicas = [...(l.musicas || []), ...novas]; DADOS.salvarLista(l); KitFacil.dialogo.fechar(true);
        limparFiltros(); APP.redesenhar();
        KitFacil.destacar($(`[data-musica="${novas[0].id}"]`)); // a tela rola até a primeira nova e ela pisca (Anexos, Art. 72)
        KitFacil.avisar(`${plural(novas.length, 'música adicionada', 'músicas adicionadas')}.`);
      }; } });
  }
  /* afinação da música (0.15.0): as de costume no rock e no metal; "Outra" para o resto, com o detalhe na anotação */
  const AFIN = [['', 'Não informada'], ['padrao', 'Padrão (E)'], ['meio-tom', 'Meio tom abaixo (Eb)'], ['drop-d', 'Drop D'], ['um-tom', 'Um tom abaixo (D)'],
    ['drop-cs', 'Drop C#'], ['drop-c', 'Drop C'], ['drop-b', 'Drop B'], ['outra', 'Outra (diga na anotação)']];
  const AFIN_CURTA = { padrao: 'Padrão', 'meio-tom': 'Eb', 'drop-d': 'Drop D', 'um-tom': 'Um tom abaixo', 'drop-cs': 'Drop C#', 'drop-c': 'Drop C', 'drop-b': 'Drop B', outra: 'Outra afinação' };
  const detalhe = m => [m.banda, AFIN_CURTA[m.afin], m.nota].filter(Boolean).join(' · ');
  function musica(l, mid) {
    const m = (l.musicas || []).find(x => x.id === mid); if (!m) return;
    KitFacil.dialogo.abrir({ titulo: m.titulo, sub: m.banda || 'Música', nome: 'musica',
      corpo: `<div class="gf-pilha"><div class="gf-esc-acoes"><a class="kf-btn kf-comecar" href="${linkOuvir(m)}" target="_blank" rel="noopener noreferrer">${ICONE.ouvir}Ouvir</a>
          <a class="kf-btn kf-sec" href="${linkTab(m)}" target="_blank" rel="noopener noreferrer">${ICONE.roteiro}Tablatura</a></div>
        <p class="kf-ajuda">Ouvir abre o YouTube Music e Tablatura abre o Songsterr, em outra aba.</p>
        ${etiquetasHTML('mu-sit', 'Situação', SIT, m.sit)}
        ${escolhaHTML('mu-afin', 'Afinação', AFIN, m.afin || '')}
        <div class="gf-campo"><label class="kf-rotulo" for="mu-nota">Sua anotação</label><input id="mu-nota" class="kf-entrada" maxlength="140" value="${esc(m.nota)}" placeholder="Por exemplo: riff limpo a 140 bpm; timbre Judas Priest"></div></div>`,
      pe: '<button type="button" class="kf-btn kf-perigo" id="mu-tirar">Remover</button><button type="button" class="kf-btn kf-pri" id="mu-salvar">Salvar</button>',
      aoMontar: d => {
        let sit = m.sit;
        d.querySelectorAll('[data-seg-mu-sit]').forEach(b => b.onclick = () => { sit = b.dataset.segMuSit; d.querySelectorAll('[data-seg-mu-sit]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
        $('#mu-salvar', d).onclick = () => { m.sit = sit; m.afin = $('#mu-afin', d).value; m.nota = $('#mu-nota', d).value.trim().slice(0, 140); DADOS.salvarLista(l); KitFacil.dialogo.fechar(true); APP.redesenhar(); };
        $('#mu-tirar', d).onclick = () => KitFacil.dialogo.confirmar({ titulo: 'Remover a música?', texto: `"${m.titulo}" sai da playlist ${l.nome}.`, ok: 'Remover', desfaz: 'Dá para colar de novo depois.',
          aoConfirmar: () => { const li = $(`#lista-musicas [data-musica="${CSS.escape(m.id)}"]`), linha = li && li.closest('li');
            const prox = linha && linha.nextElementSibling && $('[data-musica]', linha.nextElementSibling), copia = linha && linha.cloneNode(true);
            l.musicas = l.musicas.filter(x => x.id !== m.id); DADOS.salvarLista(l); APP.redesenhar(); recolher(copia, prox && prox.dataset.musica); KitFacil.avisar('Música removida.'); } });
      } });
  }
  /* a linha removida sai encolhendo no lugar dela: uma cópia sem ids nem dados, que some sozinha (o código e os testes
     não esperam a animação) */
  function recolher(copia, idProx) {
    const ul = $('#lista-musicas'); if (!copia || !ul || !copia.animate || KitFacil.movimento.reduzido()) return;
    [copia, ...copia.querySelectorAll('*')].forEach(n => { n.removeAttribute('id'); Object.keys(n.dataset || {}).forEach(k => delete n.dataset[k]); });
    copia.setAttribute('aria-hidden', 'true'); copia.inert = true; copia.style.overflow = 'hidden'; copia.style.contentVisibility = 'visible';
    const prox = idProx && $(`[data-musica="${CSS.escape(idProx)}"]`, ul);
    ul.insertBefore(copia, prox ? prox.closest('li') : null);
    const h = copia.getBoundingClientRect().height;
    const a = copia.animate([{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: KitFacil.movimento.ms, easing: KitFacil.movimento.css, fill: 'forwards' });
    a.onfinish = a.oncancel = () => copia.remove();
  }
  function opcoes(l) {
    KitFacil.dialogo.abrir({ titulo: l.nome, sub: 'Playlist', classe: 'kf-curto', nome: 'playlist-mais',
      corpo: `<ul class="kf-mais-lista">${[['renomear', 'Renomear e mudar o link'], ['apagar', 'Apagar a playlist']].map(([a, t]) => `<li><button type="button" class="kf-aj-item" data-pl="${a}"><span class="kf-aj-tx"><b>${t}</b></span></button></li>`).join('')}</ul>`,
      aoMontar: d => d.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => {
        const a = b.dataset.pl;
        if (a === 'apagar') { KitFacil.dialogo.confirmar({ titulo: 'Apagar a playlist?', texto: `"${l.nome}" e as ${plural((l.musicas || []).length, 'música', 'músicas')} dela saem deste aparelho e da nuvem. Não dá para desfazer.`, ok: 'Apagar', perigo: true,
          aoConfirmar: () => { DADOS.apagarLista(l.id); KitFacil.avisar('Playlist apagada.'); APP.ir('playlists', { trocar: true }); } }); return; }
        KitFacil.dialogo.abrir({ titulo: 'Renomear', sub: l.nome, nome: 'renomear-playlist',
          corpo: `<div class="gf-pilha"><div class="gf-campo"><label class="kf-rotulo" for="pl-nome2">Nome</label><input id="pl-nome2" class="kf-entrada" maxlength="60" value="${esc(l.nome)}"></div>
            <div class="gf-campo"><label class="kf-rotulo" for="pl-link2">Link da playlist</label><input id="pl-link2" class="kf-entrada" type="url" inputmode="url" value="${esc(l.url || '')}" placeholder="https://music.youtube.com/playlist?list=…"></div></div>`,
          pe: '<button type="button" class="kf-btn kf-sec" data-kf-fechar>Cancelar</button><button type="button" class="kf-btn kf-pri" id="pl-salvar2">Salvar</button>',
          aoMontar: d2 => { $('#pl-salvar2', d2).onclick = () => {
            const nome = $('#pl-nome2', d2).value.trim(), link = $('#pl-link2', d2).value.trim();
            if (!nome) { KitFacil.avisar('Dê um nome à playlist.'); return; }
            if (link && !linkValido(link)) { KitFacil.avisar('O link precisa começar com https://.'); return; }
            l.nome = nome.slice(0, 60); l.url = link; DADOS.salvarLista(l); KitFacil.dialogo.fechar(true); APP.redesenhar(); APP.redesenharBarra();
          }; } });
      }) });
  }

  TELAS.playlists = {
    titulo: 'Playlists', principal: true,
    sub: 'As suas listas de músicas, com um toque para ouvir e para ver a tablatura.',
    html() {
      const L = DADOS.listas(), criar = KitFacil.ui.adicionar({ rotulo: 'Nova playlist', attrs: 'data-nova-lista' });
      return L.length ? `<ul class="gf-lista" id="lista-playlists">${L.map(l => `<li><button type="button" class="gf-linha" data-ir="playlist/${esc(l.id)}"><span class="gf-linha-tx"><b>${esc(l.nome)}</b><small>${esc(resumo(l))}</small></span>${ICONE.seta}</button></li>`).join('')}</ul>${criar}`
        : KitFacil.ui.vazio({ titulo: 'Nenhuma playlist ainda', texto: 'Toque em <b>Nova playlist</b> e cole as suas músicas, uma por linha. Cada música abre no YouTube Music e no Songsterr.' }) + criar;
    },
    ligar(r) { r.querySelectorAll('[data-nova-lista]').forEach(b => b.onclick = nova); },
  };

  TELAS.playlist = {
    principal: false,
    titulo: ([id]) => { const l = DADOS.lista(id); return l ? l.nome : 'Playlist'; },
    html([id]) {
      const l = DADOS.lista(id);
      if (!l) return KitFacil.ui.vazio({ titulo: 'Playlist não encontrada', texto: 'Ela pode ter sido apagada em outro aparelho.', acao: '<button type="button" class="kf-btn kf-sec" data-ir="playlists">Ver as playlists</button>' });
      const ms = l.musicas || [], { vis, contagem } = visiveis(ms), filtrando = !!(FILTRO_PL.sit || FILTRO_PL.banda !== '' || FILTRO_PL.q.trim());
      const limpar = '<button type="button" class="kf-btn kf-sec kf-p" data-limpar-filtros>Limpar filtros</button>';
      const lista = vis.length ? `<ul class="gf-lista" id="lista-musicas">${vis.map((m, i) => `<li><button type="button" class="gf-linha" data-musica="${esc(m.id)}"><span class="gf-num">${i + 1}</span><span class="gf-linha-tx"><span class="gf-linha-topo"><b>${esc(m.titulo)}</b>${etiqueta(m.sit)}</span><small>${esc(detalhe(m))}</small></span>${ICONE.seta}</button></li>`).join('')}</ul>`
        : ms.length ? KitFacil.ui.vazio({ titulo: 'Nenhuma música com esses filtros', texto: 'Mude a busca, a banda ou a situação, ou limpe os filtros para ver a playlist inteira.', acao: limpar })
          : KitFacil.ui.vazio({ titulo: 'Playlist vazia', texto: 'Toque em <b>Colar músicas</b> e cole as músicas, uma por linha.' });
      const bs = bandas(ms);
      const ativos = (FILTRO_PL.sit ? 1 : 0) + (FILTRO_PL.banda !== '' ? 1 : 0), ordem = ordemAtual();
      const vista = `${vis.length === ms.length ? 'Todas as' : `Mostrando ${vis.length.toLocaleString('pt-BR')} de`} ${plural(ms.length, 'música', 'músicas')}, em ordem de ${{ musica: 'música, de A a Z', banda: 'banda, de A a Z', sit: 'situação' }[ordem]}`;
      const filtros = ms.length ? `<div class="gf-pl-filtros">
          <div class="gf-pl-busca-linha"><div class="gf-campo gf-pl-busca"><label class="kf-rotulo" for="pl-busca">Buscar música ou banda</label><input id="pl-busca" class="kf-entrada" type="search" placeholder="Por exemplo: Hallowed, Maiden" value="${esc(FILTRO_PL.q)}" autocomplete="off" enterkeyhint="search"></div>
            <button type="button" class="kf-btn kf-sec gf-pl-mais-filtros" data-pl-filtros aria-expanded="${FILTRO_PL.aberto}" aria-controls="pl-painel">${ICONE.filtro}Filtros${ativos ? ` <span class="gf-pl-n" aria-label="${plural(ativos, 'filtro ligado', 'filtros ligados')}">${ativos}</span>` : ''}</button></div>
          ${FILTRO_PL.aberto ? `<div class="gf-pl-painel" id="pl-painel" data-kf-exp="pl-painel">
            ${escolhaHTML('pl-banda', 'Banda', [['', `Todas (${bs.length})`], ...bs.map(([k, n, q]) => [k, `${n} (${q})`])], FILTRO_PL.banda)}
            ${escolhaHTML('pl-ordem', 'Ordem', ORDENS, ordem)}
            ${etiquetasHTML('pl-sit', 'Mostrar', [['', 'Todas'], ...SIT], FILTRO_PL.sit, contagem)}
          </div>` : ''}
        </div>
        ${vista && vis.length ? `<div class="gf-pl-conta"><p class="kf-ajuda" role="status">${esc(vista)}.</p>${filtrando ? limpar : ''}</div>` : ''}` : '';
      return `<header class="gf-pilha"><p class="gf-apoio">${esc(resumo(l))}. Toque numa música para ouvir, ver a tablatura ou anotar.</p>
          ${l.url ? `<a class="kf-btn kf-comecar gf-largo" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${ICONE.play}Abrir a playlist</a>` : ''}</header>
        ${filtros}
        ${lista}`;
    },
    ligar(r, [id]) {
      const l = DADOS.lista(id); if (!l) return;
      r.querySelectorAll('[data-seg-pl-sit]').forEach(b => b.onclick = () => mudarVista(() => { FILTRO_PL.sit = b.dataset.segPlSit; }));
      r.querySelectorAll('[data-limpar-filtros]').forEach(b => b.onclick = () => mudarVista(limparFiltros));
      r.querySelectorAll('[data-pl-filtros]').forEach(b => b.onclick = () => { FILTRO_PL.aberto = !FILTRO_PL.aberto; APP.redesenhar({ foco: '[data-pl-filtros]' }); });
      const banda = $('#pl-banda', r), ordem = $('#pl-ordem', r), busca = $('#pl-busca', r);
      if (banda) banda.onchange = () => mudarVista(() => { FILTRO_PL.banda = banda.value; });
      if (ordem) ordem.onchange = () => mudarVista(() => DADOS.mudarAparelho({ ordemPl: ordem.value }));
      if (busca) { let t; busca.oninput = () => { clearTimeout(t); t = setTimeout(() => { FILTRO_PL.q = busca.value.slice(0, 80); animarLista = true; APP.redesenhar({ foco: '#pl-busca' }); }, 250); }; }
      if (animarLista) { animarLista = false; const alvo = $('#lista-musicas', r) || $('.kf-vazio', r); if (alvo) KitFacil.movimento.entrar(alvo); }
      r.querySelectorAll('[data-musica]').forEach(b => b.onclick = () => musica(l, b.dataset.musica));
    },
    preparar(args, novo) { if (novo) { limparFiltros(); FILTRO_PL.aberto = false; animarLista = false; } },
    acoes([id]) {
      if (!DADOS.lista(id)) return '';
      return `<button type="button" class="kf-btn kf-sec gf-icone" data-acao="opcoes" aria-label="Opções da playlist">${ICONE.reticencias}</button>
        <button type="button" class="kf-btn kf-pri" data-acao="colar">${ICONE.mais}Colar músicas</button>`;
    },
    acao(nome, [id]) { const l = DADOS.lista(id); if (!l) return; if (nome === 'colar') colar(l); if (nome === 'opcoes') opcoes(l); },
  };
  return { ler, linkOuvir, linkTab, visiveis };
})();
