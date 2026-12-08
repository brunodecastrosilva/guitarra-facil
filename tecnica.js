/* Guitarra Fácil · Técnica (Regras do app, Art. 7º): o aquecimento de hoje, com um toque, e as técnicas do catálogo,
   cada uma com o seu recorde: o maior andamento que a pessoa marcou como limpo ("Saiu limpo", no fim do treino). O
   app não ouve nem avalia a execução: o recorde é o que a própria pessoa marcou. Cada técnica abre a sua tela, com a
   evolução das últimas oito semanas e os exercícios, do iniciante ao avançado. */
'use strict';

const TECNICA = (() => {
  const COMPS = () => CATALOGO.COMPETENCIAS.filter(([id]) => id !== 'preparo');
  const limposDe = comp => DADOS.praticas().filter(p => p.limpo && p.bpm && (DADOS.buscar(p.ex) || {}).competencia === comp);
  const recorde = comp => limposDe(comp).reduce((m, p) => Math.max(m, p.bpm), 0);
  /* o recorde de cada uma das últimas oito semanas (0 quando a semana não teve treino limpo) */
  function semanas(comp) {
    const ps = limposDe(comp), ini = inicioSemana();
    return Array.from({ length: 8 }, (x, i) => {
      const de = ini - (7 - i) * 7 * 864e5, ate = de + 7 * 864e5;
      return { de, bpm: ps.filter(p => p.em >= de && p.em < ate).reduce((m, p) => Math.max(m, p.bpm), 0) };
    });
  }
  const exs = comp => CATALOGO.LISTA.filter(e => e.competencia === comp);

  function aquecimentoHTML() {
    const s = AGORA.sessao(), a = AGORA.atual(s), fila = SESSAO.fila(s), feitos = s.feitos || [];
    const itens = fila.map(id => DADOS.buscar(id)).filter(Boolean);
    return `<section class="gf-cena gf-aquecer" aria-labelledby="h-aquecer">
        <div class="gf-esc-cab"><h2 class="gf-h" id="h-aquecer">Aquecimento de hoje</h2><p class="gf-apoio">${a && a.feita ? 'Feito hoje. Toque de novo quando quiser.' : `${plural(itens.length, 'passo', 'passos')} · cerca de ${minTxt(SESSAO.duracao(s))}`}</p></div>
        <ol class="gf-passos-aq">${itens.map((ex, i) => `<li class="${feitos.includes(ex.id) ? 'gf-feito' : ''}"><b>${i + 1}. ${esc(ex.tipo === 'preparo' ? ex.objetivo : CATALOGO.nomeCompetencia(ex.competencia))}</b><small>${esc(ex.tipo === 'preparo' ? durPreparo(ex.seg) : `#${ex.id} · ${DADOS.andamento(ex.id) || ex.bpm.ini} bpm`)}</small></li>`).join('')}</ol>
        <div class="gf-esc-acoes"><button type="button" class="kf-btn kf-sec" data-ir="sessao">Ver e mudar</button><button type="button" class="kf-btn kf-comecar" id="aquecer">${ICONE.play}${a && a.feita ? 'Aquecer de novo' : feitos.length ? 'Continuar o aquecimento' : `Aquecer agora · ${s.minutos} min`}</button></div>
      </section>`;
  }

  TELAS.tecnica = {
    titulo: 'Técnica', principal: true,
    sub: 'Aqueça antes de tocar e suba o andamento de cada técnica aos poucos.',
    html() {
      return `${aquecimentoHTML()}
        <section class="gf-pilha" aria-labelledby="h-tecnicas"><h2 class="gf-h" id="h-tecnicas">Técnicas</h2>
          <ul class="gf-lista" id="lista-tecnicas">${COMPS().map(([id, nome]) => { const r = recorde(id), n = exs(id).length;
            return `<li><button type="button" class="gf-linha" data-ir="tec/${id}"><span class="gf-linha-tx"><b>${esc(nome)}</b><small>${plural(n, 'exercício', 'exercícios')}</small></span><span class="gf-recorde${r ? '' : ' gf-sem'}">${r ? `${r} bpm` : 'Sem recorde'}</span>${ICONE.seta}</button></li>`; }).join('')}</ul>
          <p class="gf-apoio">O recorde é o maior andamento que você marcou como limpo no fim de um treino.</p></section>`;
    },
    ligar(r) { const b = $('#aquecer', r); if (b) b.onclick = () => AGORA.tocar(); },
  };

  TELAS.tec = {
    principal: false,
    titulo: ([id]) => CATALOGO.nomeCompetencia(id),
    html([id]) {
      if (!COMPS().some(c => c[0] === id)) return KitFacil.ui.vazio({ titulo: 'Técnica não encontrada', texto: 'Escolha uma técnica na lista.', acao: '<button type="button" class="kf-btn kf-sec" data-ir="tecnica">Ver as técnicas</button>' });
      const r = recorde(id), sem = semanas(id), teto = Math.max(...sem.map(x => x.bpm), 1), piso = Math.min(...sem.filter(x => x.bpm).map(x => x.bpm), teto) * .8;
      const primeiro = sem.find(x => x.bpm), ultimo = [...sem].reverse().find(x => x.bpm);
      const grafico = r ? `<div class="gf-barras" role="img" aria-label="Recorde limpo por semana, nas últimas 8 semanas: ${sem.map(x => x.bpm ? x.bpm + ' bpm' : 'sem treino limpo').join(', ')}">
          ${sem.map((x, i) => `<div class="gf-barra${i === 7 ? ' gf-hoje' : ''}" aria-hidden="true"><span>${x.bpm || ''}</span><i style="height:${x.bpm ? Math.max(8, Math.round((x.bpm - piso) / (teto - piso || 1) * 100)) : 0}%"></i><small>${esc(dataCurta(x.de))}</small></div>`).join('')}</div>
        <p class="gf-apoio">${primeiro && ultimo && primeiro !== ultimo ? `De ${primeiro.bpm} para ${ultimo.bpm} bpm, limpo.` : 'Marque "Saiu limpo" no fim dos treinos para ver a evolução.'}</p>`
        : '<p class="gf-apoio">Ainda sem recorde. Toque um exercício e, no fim, marque "Saiu limpo": o andamento vira o seu recorde.</p>';
      const porNivel = [1, 2, 3].map(n => [n, exs(id).filter(e => e.nivel === n)]).filter(([, l]) => l.length);
      return `<section class="gf-cena gf-painel-tec" aria-labelledby="h-rec"><div class="gf-esc-cab"><h2 class="gf-h" id="h-rec">${r ? `Recorde: ${r} bpm` : 'Sem recorde ainda'}</h2></div>${grafico}</section>
        ${porNivel.map(([n, l]) => `<section class="gf-pilha" aria-labelledby="h-nv${n}"><h2 class="gf-h" id="h-nv${n}">${esc(CATALOGO.NIVEIS[n])}</h2><ul class="gf-lista">${l.map(e => linhaEx(e)).join('')}</ul></section>`).join('')}`;
    },
    ligar() {},
  };
  return { recorde, semanas };
})();
