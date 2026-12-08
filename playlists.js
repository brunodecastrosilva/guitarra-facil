/* Guitarra Fácil · Playlists (Regras do app, Art. 8º): as listas de músicas da própria pessoa, guardadas no aparelho
   e na nuvem dela. O app guarda só o nome da música, a banda, a situação (quero tocar, aprendendo, já toco) e uma
   anotação; nenhum áudio e nenhuma tablatura. Ouvir abre a busca da música no YouTube Music e Tablatura abre a busca
   no Songsterr, em outra aba. Para trazer uma playlist, a pessoa cola as músicas, uma por linha. */
'use strict';

const PLAYLISTS = (() => {
  const SIT = [['quero', 'Quero tocar'], ['aprendendo', 'Aprendendo'], ['toco', 'Já toco']];
  const nomeSit = id => (SIT.find(s => s[0] === id) || SIT[0])[1];
  const FILTRO_PL = { sit: '' };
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
      return { id: novoId(), titulo: (m ? m[1] : l).trim().slice(0, 120), banda: (m ? m[2] : '').trim().slice(0, 80), sit: 'quero', nota: '' };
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
        FILTRO_PL.sit = ''; APP.redesenhar();
        KitFacil.destacar($(`[data-musica="${novas[0].id}"]`)); // a tela rola até a primeira nova e ela pisca (Anexos, Art. 72)
        KitFacil.avisar(`${plural(novas.length, 'música adicionada', 'músicas adicionadas')}.`);
      }; } });
  }
  function musica(l, mid) {
    const m = (l.musicas || []).find(x => x.id === mid); if (!m) return;
    KitFacil.dialogo.abrir({ titulo: m.titulo, sub: m.banda || 'Música', nome: 'musica',
      corpo: `<div class="gf-pilha"><div class="gf-esc-acoes"><a class="kf-btn kf-comecar" href="${linkOuvir(m)}" target="_blank" rel="noopener noreferrer">${ICONE.ouvir}Ouvir</a>
          <a class="kf-btn kf-sec" href="${linkTab(m)}" target="_blank" rel="noopener noreferrer">${ICONE.roteiro}Tablatura</a></div>
        <p class="kf-ajuda">Ouvir abre o YouTube Music e Tablatura abre o Songsterr, em outra aba.</p>
        ${segmento('mu-sit', 'Situação', SIT, m.sit)}
        <div class="gf-campo"><label class="kf-rotulo" for="mu-nota">Sua anotação</label><input id="mu-nota" class="kf-entrada" maxlength="140" value="${esc(m.nota)}" placeholder="Por exemplo: riff limpo a 140 bpm; timbre Judas Priest"></div></div>`,
      pe: '<button type="button" class="kf-btn kf-perigo" id="mu-tirar">Remover</button><button type="button" class="kf-btn kf-pri" id="mu-salvar">Salvar</button>',
      aoMontar: d => {
        let sit = m.sit;
        d.querySelectorAll('[data-seg-mu-sit]').forEach(b => b.onclick = () => { sit = b.dataset.segMuSit; d.querySelectorAll('[data-seg-mu-sit]').forEach(x => x.setAttribute('aria-pressed', String(x === b))); });
        $('#mu-salvar', d).onclick = () => { m.sit = sit; m.nota = $('#mu-nota', d).value.trim().slice(0, 140); DADOS.salvarLista(l); KitFacil.dialogo.fechar(true); APP.redesenhar(); };
        $('#mu-tirar', d).onclick = () => KitFacil.dialogo.confirmar({ titulo: 'Remover a música?', texto: `"${m.titulo}" sai da playlist ${l.nome}.`, ok: 'Remover', desfaz: 'Dá para colar de novo depois.',
          aoConfirmar: () => { l.musicas = l.musicas.filter(x => x.id !== m.id); DADOS.salvarLista(l); APP.redesenhar(); KitFacil.avisar('Música removida.'); } });
      } });
  }
  function opcoes(l) {
    KitFacil.dialogo.abrir({ titulo: l.nome, sub: 'Playlist', classe: 'kf-curto', nome: 'playlist-mais',
      corpo: `<ul class="kf-mais-lista">${[['renomear', 'Renomear e mudar o link'], ['embaralhar', 'Embaralhar a ordem'], ['apagar', 'Apagar a playlist']].map(([a, t]) => `<li><button type="button" class="kf-aj-item" data-pl="${a}"><span class="kf-aj-tx"><b>${t}</b></span></button></li>`).join('')}</ul>`,
      aoMontar: d => d.querySelectorAll('[data-pl]').forEach(b => b.onclick = () => {
        const a = b.dataset.pl;
        if (a === 'apagar') { KitFacil.dialogo.confirmar({ titulo: 'Apagar a playlist?', texto: `"${l.nome}" e as ${plural((l.musicas || []).length, 'música', 'músicas')} dela saem deste aparelho e da nuvem. Não dá para desfazer.`, ok: 'Apagar', perigo: true,
          aoConfirmar: () => { DADOS.apagarLista(l.id); KitFacil.avisar('Playlist apagada.'); APP.ir('playlists', { trocar: true }); } }); return; }
        if (a === 'embaralhar') { const ms = [...(l.musicas || [])]; for (let i = ms.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [ms[i], ms[j]] = [ms[j], ms[i]]; } l.musicas = ms; DADOS.salvarLista(l); KitFacil.dialogo.fechar(true); APP.redesenhar(); KitFacil.avisar('Ordem embaralhada.'); return; }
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
      const ms = l.musicas || [], vis = FILTRO_PL.sit ? ms.filter(m => m.sit === FILTRO_PL.sit) : ms;
      const lista = vis.length ? `<ul class="gf-lista" id="lista-musicas">${vis.map(m => `<li><button type="button" class="gf-linha" data-musica="${esc(m.id)}"><span class="gf-num">${ms.indexOf(m) + 1}</span><span class="gf-linha-tx"><b>${esc(m.titulo)}</b><small>${esc([m.banda, nomeSit(m.sit), m.nota].filter(Boolean).join(' · '))}</small></span>${ICONE.seta}</button></li>`).join('')}</ul>`
        : ms.length ? KitFacil.ui.vazio({ titulo: 'Nenhuma música nesta situação', texto: 'Escolha Todas para ver a playlist inteira.' })
          : KitFacil.ui.vazio({ titulo: 'Playlist vazia', texto: 'Toque em <b>Colar músicas</b> e cole as músicas, uma por linha.' });
      return `<header class="gf-pilha"><p class="gf-apoio">${esc(resumo(l))}. Toque numa música para ouvir, ver a tablatura ou anotar.</p>
          ${l.url ? `<a class="kf-btn kf-comecar gf-largo" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${ICONE.play}Abrir a playlist</a>` : ''}</header>
        ${ms.length ? segmento('pl-sit', 'Mostrar', [['', 'Todas'], ['quero', 'Quero', 'Quero tocar'], ['aprendendo', 'Aprendendo'], ['toco', 'Já toco']], FILTRO_PL.sit) : ''}
        ${lista}`;
    },
    ligar(r, [id]) {
      const l = DADOS.lista(id); if (!l) return;
      r.querySelectorAll('[data-seg-pl-sit]').forEach(b => b.onclick = () => { FILTRO_PL.sit = b.dataset.segPlSit; APP.redesenhar(); });
      r.querySelectorAll('[data-musica]').forEach(b => b.onclick = () => musica(l, b.dataset.musica));
    },
    preparar(args, novo) { if (novo) FILTRO_PL.sit = ''; },
    acoes([id]) {
      if (!DADOS.lista(id)) return '';
      return `<button type="button" class="kf-btn kf-sec gf-icone" data-acao="opcoes" aria-label="Opções da playlist">${ICONE.reticencias}</button>
        <button type="button" class="kf-btn kf-pri" data-acao="colar">${ICONE.mais}Colar músicas</button>`;
    },
    acao(nome, [id]) { const l = DADOS.lista(id); if (!l) return; if (nome === 'colar') colar(l); if (nome === 'opcoes') opcoes(l); },
  };
  return { ler, linkOuvir, linkTab };
})();
