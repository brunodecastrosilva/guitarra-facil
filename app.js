/* Guitarra Fácil · moldura e rotas: barra de cima, navegação (barra de baixo no celular e no tablet, trilho no
   computador), telas principais e internas, Ajustes, sincronização e a ligação com o Kit Fácil (comum/). */
'use strict';

/* navegação (Regras do app, Art. 5º, desde a 0.9.0): Playlists, Escalas, o Aquecer no centro, Técnica e Mais. O Aquecer
   começa o aquecimento de hoje com um toque; o Mais é uma tela, com Explorar, Tocar livre, Todos os treinos, Afinador,
   Metrônomo, Progresso e os Ajustes por último. */
const NAV = [['playlists', 'Playlists', ICONE.biblioteca], ['escalas', 'Escalas', ICONE.explorar], ['tecnica', 'Técnica', ICONE.treinos]];
/* tela "pai" de cada tela interna, para o Voltar quando não há histórico */
const PAI = { treino: 'tecnica', sessao: 'tecnica', tec: 'tecnica', ideia: 'treinos', livre: 'escalas', playlist: 'playlists' };
/* item da navegação marcado em cada tela: o palco do treino é do Aquecer; as ferramentas e os outros treinos, do Mais */
const MARCA_NAV = { sessao: 'tocar', treino: 'tocar', tec: 'tecnica', playlist: 'playlists', livre: 'escalas', ideia: 'mais', treinos: 'mais', explorar: 'mais', afinador: 'mais', metronomo: 'mais', progresso: 'mais', ajustes: 'mais' };
/* telas que saíram: o endereço antigo leva ao lugar novo (links e atalhos guardados continuam valendo) */
const APELIDOS = {
  inicio: ['tecnica'],
  biblioteca: ['treinos', () => { FILTRO.aba = 'musicas'; }],
  estudio: ['treinos', () => { FILTRO.aba = 'ideias'; }],
  acordes: ['explorar', () => EXPLORAR.aba('acordes')],
  bateria: ['livre'],
};

const APP = (() => {
  let atual = null, chaveAtual = '', navegou = false;
  function rota() {
    const partes = (location.hash || '').replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    const nome = partes[0] && (TELAS[partes[0]] || partes[0] === 'ajustes') ? partes[0] : 'playlists';
    return { nome, args: partes.slice(1) };
  }
  const telaDe = nome => nome === 'ajustes' ? AJUSTES : TELAS[nome];

  function barra(t, args) {
    const esq = $('#barra-esq');
    if (t.principal) {
      esq.className = 'kf-marca';
      esq.innerHTML = `<span class="kf-marca-ic">${MARCA_SVG}</span><span class="kf-marca-nome">Guitarra Fácil</span>`;
    } else {
      const tt = typeof t.titulo === 'function' ? t.titulo(args) : t.titulo;
      esq.className = 'gf-voltar';
      esq.innerHTML = `<button type="button" id="voltar" aria-label="Voltar">${ICONE.voltar}</button><h1>${esc(tt)}</h1>`;
    }
    // telas principais: nuvem, presente e balão; telas internas: só nuvem e balão (Art. 58)
    $('#topo').innerHTML = t.principal ? KitFacil.topo.html({ principal: true }) : KitFacil.topo.html({ principal: false });
    KitFacil.topo.atualizar();
  }
  /* a barra de baixo e o trilho são os do Kit (KitFacil.nav.barra e .trilho), redesenhados só quando mudam */
  function navegacao(nome) {
    const ativo = MARCA_NAV[nome] || nome;
    const it = ([id, rotulo, icone]) => ({ id, rotulo, icone, atual: ativo === id });
    const centro = { id: 'tocar', rotulo: 'Aquecer', nome: 'Aquecer agora: começar o aquecimento de hoje', icone: ICONE.chama, atual: ativo === 'tocar' };
    const baixo = KitFacil.nav.barra({ itens: NAV.map(it), centro, mais: { atual: ativo === 'mais' } });
    const lado = KitFacil.nav.trilho({ destaque: { ...centro, rotulo: 'Aquecer agora' }, itens: NAV.map(it), mais: { atual: ativo === 'mais' && nome !== 'ajustes' } });
    const pinta = (el, h) => { if (el.dataset.h !== h) { el.innerHTML = h; el.dataset.h = h; } };
    pinta($('#nav'), baixo); pinta($('#trilho'), lado);
  }
  function acoes() {
    const t = atual, { args } = rota(), box = $('#acoes');
    const h = t && t.acoes ? t.acoes(args) : '';
    box.hidden = !h; $('#acoes-in').innerHTML = h || '';
  }
  function render({ foco, manterRolagem } = {}) {
    const velho = (location.hash || '').replace(/^#\/?/, '').split('/')[0];
    if (APELIDOS[velho]) { const [alvo, antes] = APELIDOS[velho]; if (antes) antes(); location.replace('#/' + alvo); return; }
    const { nome, args } = rota(), chave = nome + '/' + args.join('/');
    const t = telaDe(nome);
    const trocou = chave !== chaveAtual;
    if (trocou && atual && atual.sair) try { atual.sair(); } catch (e) { console.warn(e); }
    // voltar (botão do aparelho ou do navegador) com uma janela aberta: a janela fecha junto, não fica sobre a outra tela
    if (trocou && KitFacil.dialogo.aberto() && !KitFacil.guia.ativo()) KitFacil.dialogo.fechar(true);
    atual = t; chaveAtual = chave;
    if (t.preparar) t.preparar(args, trocou);
    document.body.classList.toggle('gf-interna', !t.principal);
    barra(t, args);
    const main = $('#tela'), y = scrollY;
    if (nome === 'ajustes') { main.innerHTML = AJUSTES.html(); AJUSTES.ligar(main); }
    else {
      const cab = t.principal ? KitFacil.ui.cabecalho({ titulo: t.titulo, sub: esc(t.sub || ''), criar: t.criar || null }) : '';
      const pintar = () => { main.innerHTML = cab + t.html(args); t.ligar(main, args); };
      // na mesma tela, o trecho que abre ou recolhe ([data-kf-exp]) tem o movimento do Kit (Anexos, Art. 72)
      if (trocou) pintar(); else KitFacil.movimento.redesenhar(main, pintar);
    }
    acoes(); navegacao(nome);
    if (trocou) { KitFacil.movimento.entrar(main, { de: 'tela' }); window.scrollTo(0, 0); if (navegou && !foco) main.focus({ preventScroll: true }); }
    else if (manterRolagem !== false) window.scrollTo(0, y);
    if (foco) { const el = $(foco); if (el) { el.focus({ preventScroll: true }); if (el.setSelectionRange && typeof el.value === 'string') try { el.setSelectionRange(el.value.length, el.value.length); } catch {} } }
  }
  function ir(r, { trocar } = {}) {
    navegou = true;
    const alvo = '#/' + r;
    if (location.hash === alvo) { render(); return; }
    if (trocar || (history.state && history.state.kfAjPush)) location.replace(alvo); else location.hash = alvo;
  }
  function voltar() {
    const { nome, args } = rota();
    if (navegou && history.length > 1) { history.back(); return; }
    ir(PAI[nome] || 'playlists');
  }
  return { rota, render, ir, voltar, redesenhar: o => render(o), redesenharAcoes: acoes, redesenharBarra: () => { const { args } = rota(); barra(atual, args); }, tela: () => atual };
})();

/* ================= Ajustes (guias comuns do Kit e a guia própria Prática) ================= */
const AJUSTES = {
  principal: true, titulo: 'Ajustes',
  html() {
    const p = DADOS.perfil(), v = DADOS.aparelho().vol;
    const vol = (id, nome, val) => `<div class="gf-campo"><label class="kf-rotulo" for="vol-${id}">${nome}</label><input type="range" class="gf-faixa-range" id="vol-${id}" data-vol="${id}" min="0" max="100" value="${Math.round(val * 100)}"></div>`;
    const pratica = `<div class="kf-bloco"><h3>Treinos</h3>
        ${segmento('pr-nivel', 'Seu nível', [[1, 'Iniciante'], [2, 'Intermediário'], [3, 'Avançado']], p.nivel)}
        <p class="kf-ajuda">O nível escolhe os treinos do aquecimento de hoje. Todos os exercícios continuam abertos em Técnica.</p>
        ${segmento('pr-mao', 'Mão que segura a palheta', [['destro', 'Direita'], ['canhoto', 'Esquerda']], p.mao)}
        <p class="kf-ajuda">Com a esquerda, o braço e os diagramas aparecem espelhados, como você vê a sua guitarra.</p>
        ${escolhaHTML('pr-afin', 'Afinação', TEORIA.AFINACOES.map(a => [a.id, a.nome]), p.afin)}
        ${segmento('pr-notacao', 'Nome das notas', [['nomes', 'Dó Ré Mi'], ['cifras', 'C D E']], p.notacao)}
        ${segmento('pr-voltas', 'Repetições de cada treino', [[1, '1'], [2, '2'], [4, '4'], [8, '8']], p.voltas)}
        <label class="kf-check"><input type="checkbox" id="pr-metro" ${p.metronomo ? 'checked' : ''}><span>Metrônomo durante os treinos</span></label>
        <label class="kf-check"><input type="checkbox" id="pr-conta" ${p.contagem ? 'checked' : ''}><span>Contar um compasso antes de começar</span></label></div>
      <div class="kf-bloco"><h3>Volumes neste aparelho</h3>${vol('guitarra', 'Guitarra', v.guitarra)}${vol('metronomo', 'Metrônomo', v.metronomo)}${vol('bateria', 'Bateria', v.bateria)}
        <button type="button" class="kf-btn kf-sec" id="vol-testar">Ouvir</button></div>`;
    const nv = CATALOGO.NIVEIS[p.nivel];
    return KitFacil.ajustes.html({
      produto: [{ id: 'pratica', titulo: 'Prática', icone: '<path d="m14 4 6 6"/><path d="M17 7l-6.5 6.5"/><path d="M11.4 12.6a4 4 0 1 0-2.9 5.6 3 3 0 0 0 3.3-2.2 4 4 0 0 0-.4-3.4z"/>', resumo: `${nv} · ${p.mao === 'canhoto' ? 'canhoto' : 'destro'} · ${TEORIA.afinacao(p.afin).nome.split(' (')[0]}`, html: pratica }],
    });
  },
  ligar(r) {
    KitFacil.ajustes.ligar(r);
    const resumo = () => { const p = DADOS.perfil(); KitFacil.ajustes.resumo('pratica', `${CATALOGO.NIVEIS[p.nivel]} · ${p.mao === 'canhoto' ? 'canhoto' : 'destro'} · ${TEORIA.afinacao(p.afin).nome.split(' (')[0]}`); };
    const seg = (nome, campo, num) => r.querySelectorAll(`[data-seg-${nome}]`).forEach(b => b.onclick = () => {
      const v = b.dataset[('seg-' + nome).replace(/-(\w)/g, (x, c) => c.toUpperCase())];
      DADOS.mudarPerfil({ [campo]: num ? +v : v });
      r.querySelectorAll(`[data-seg-${nome}]`).forEach(x => x.setAttribute('aria-pressed', String(x === b))); resumo();
    });
    seg('pr-nivel', 'nivel', true); seg('pr-mao', 'mao'); seg('pr-notacao', 'notacao'); seg('pr-voltas', 'voltas', true);
    const af = $('#pr-afin', r); if (af) af.onchange = () => { DADOS.mudarPerfil({ afin: af.value }); resumo(); };
    const me = $('#pr-metro', r); if (me) me.onchange = () => DADOS.mudarPerfil({ metronomo: me.checked });
    const co = $('#pr-conta', r); if (co) co.onchange = () => DADOS.mudarPerfil({ contagem: co.checked });
    r.querySelectorAll('[data-vol]').forEach(x => x.oninput = () => { const vol = { ...DADOS.aparelho().vol, [x.dataset.vol]: +x.value / 100 }; DADOS.mudarAparelho({ vol }); SOM.volumes(vol); });
    const t = $('#vol-testar', r);
    if (t) t.onclick = () => { if (!SOM.audio()) return; SOM.preparar([45, 52, 57], ['metronomo-forte', 'bumbo', 'caixa']).then(() => { const q = SOM.tempo() + .05; SOM.peca('metronomo-forte', q); SOM.peca('bumbo', q + .5); SOM.peca('caixa', q + 1); [45, 52, 57].forEach((m, i) => SOM.nota(m, q + 1.5 + i * .03, 1.2, .8)); }); };
  },
};

/* ================= Mais: o que não cabe na barra, com os Ajustes por último (Art. 60, II) ================= */
TELAS.mais = {
  titulo: 'Mais', principal: true, sub: 'Ferramentas, os outros treinos, o progresso e os ajustes.',
  html: () => KitFacil.nav.mais({ linhas: [
    { id: 'explorar', titulo: 'Explorar', texto: 'Notas, acordes e intervalos no braço, com som', icone: ICONE.acordes },
    { id: 'livre', titulo: 'Tocar livre', texto: 'Bateria e escala no braço, para improvisar', icone: ICONE.bateria },
    { id: 'treinos', titulo: 'Todos os treinos', texto: 'Exercícios, músicas de domínio público e as suas ideias', icone: ICONE.roteiro },
    { id: 'afinador', titulo: 'Afinador', texto: 'Pelo microfone ou de ouvido, corda por corda', icone: ICONE.afinador },
    { id: 'metronomo', titulo: 'Metrônomo', texto: 'O pulso para tocar no tempo', icone: ICONE.metronomo },
    { id: 'progresso', titulo: 'Progresso', texto: 'A semana, as técnicas, o histórico e as metas', icone: ICONE.progresso },
  ] }),
  ligar() {},
};

/* ================= início do app ================= */
KitFacil.iniciar({
  app: 'guitarra-facil', nome: 'Guitarra Fácil', versao: VERSAO, icone: 'icons/icon-192.png',
  resumo: 'As suas playlists, todas as escalas no braço e a técnica em dia, com aquecimento e recorde de andamento.',
  tela: () => APP.rota().nome,
  exemploDados: 'as playlists, os treinos, as ideias, os favoritos e as metas',
  abrirAjustes: secao => { if (secao || APP.rota().nome !== 'ajustes') APP.ir('ajustes'); else APP.voltar(); },
  emAjustes: () => APP.rota().nome === 'ajustes',
  novidades: [{ versao: '0.15.0', itens: ['Cada música guarda a afinação: Padrão, Eb, Drop D, Um tom abaixo, Drop C#, Drop C, Drop B ou Outra. Ela aparece na linha da música, ao lado da banda, e a busca acha por ela.', 'As suas playlists AKD, com 93 músicas, e Metal, com 135, já estão em Playlists, todas em Não quero.'] }, { versao: '0.14.2', itens: ['Toda música entra como Não quero. As que estavam em Quero tocar passaram para Não quero; as que você marcou como Aprendendo ou Já toco ficaram como estavam.'] }, { versao: '0.14.1', itens: ['A etiqueta da situação fica no canto direito, na linha do nome da música.', 'Não quero agora é vermelha.'] }, { versao: '0.14.0', itens: ['Cada música mostra a sua situação numa etiqueta colorida: Quero tocar em azul, Aprendendo em amarelo, Já toco em verde e Não quero em cinza. Não quero é nova.', 'Em Mostrar, cada etiqueta traz quantas músicas há nela, e a conta segue a busca e a banda.', 'A ordem Da playlist saiu: a lista vem de A a Z, e o número de cada música é a posição dela na lista que aparece.'] }, { versao: '0.13.1', itens: ['Voltar pelo botão do celular com uma janela aberta fecha só a janela, e a tela fica onde estava.', 'Os textos da avaliação e do Apagar tudo ficaram mais diretos, e os botões de mais e menos ficaram maiores em tela estreita.'] }, { versao: '0.13.0', itens: ['Na playlist, a busca fica à vista e a banda, a ordem e a situação abrem no botão Filtros, que mostra quantos estão ligados. A lista começa mais no alto da tela.', 'Trocar o filtro ou a ordem e remover uma música agora têm movimento.', 'No braço de tocar, cada casa ficou maior, mais fácil de acertar com o dedo. O braço rola para o lado.', 'As fontes do app ficam guardadas já na instalação, para usar sem internet.', 'A playlist 384, depois de apagada, não volta mais.'] }, { versao: '0.12.0', itens: ['Na playlist, busque pelo nome da música ou da banda, filtre por banda e escolha a ordem: a da playlist, música de A a Z, banda de A a Z ou situação. A ordem escolhida fica guardada.', 'Os botões de escolha, como Todas, Quero, Aprendendo e Já toco, ficaram mais altos, mais fáceis de tocar.'] }, { versao: '0.11.1', itens: ['Os grupos de escalas abrem e fecham deslizando.', 'Músicas coladas aparecem na hora, com a tela rolando até elas.', 'Voltar com uma janela aberta fecha a janela.', 'A playlist grande abre mais rápido.'] }, { versao: '0.11.0', itens: ['A sua playlist 384 já está em Playlists, com as 424 músicas. Cada uma abre no YouTube Music e a tablatura no Songsterr.'] }, { versao: '0.10.0', itens: ['Logo nova: o pedal vermelho ficou mais moderno, com cantos em quina, três botões e o LED aceso.', 'Ícones novos, de traço fino e mais fáceis de reconhecer: a lista com nota nas Playlists, o braço com as notas nas Escalas, a palheta na Técnica e a chama no Aquecer.'] }, { versao: '0.9.0', itens: ['O app mudou de foco: as suas playlists, todas as escalas e a técnica em dia.', 'Playlists: cole as suas músicas, uma por linha. Cada música abre no YouTube Music e a tablatura no Songsterr, e guarda a situação e uma anotação sua.', 'Escalas: 57 escalas em 12 tons, no braço inteiro, com fórmula, acordes e parentes. A que faltar, você monta marcando os intervalos.', 'Técnica: o aquecimento de hoje com um toque, no botão Aquecer do centro da barra, e cada técnica com o seu recorde limpo e a evolução das últimas 8 semanas.', 'Explorar, Tocar livre, os outros treinos, o Afinador, o Metrônomo e o Progresso ficam em Mais.'] }, { versao: '0.8.1', itens: ['No fim do treino, os botões Ainda não e Saiu limpo ficaram separados, para não tocar num querendo o outro.'] }, { versao: '0.8.0', itens: ['Abra e toque: o Início já mostra o treino de agora desenhado no braço. Toque em Tocar e o som começa.', 'O botão Tocar, no centro da barra de baixo, começa o treino de agora de qualquer tela.', 'Tocar livre: bateria e escala no braço, para improvisar do seu jeito. Ela substitui a tela Bateria.', 'O treino abre direto no palco. As partes desenhadas, com o botão de ouvir, ficam em Partes.', 'No fim do treino, "Saiu limpo?" aparece na própria tela, só se você quiser responder. Na sessão, Próximo já começa o treino seguinte.', 'Menos telas: Treinos reúne exercícios, músicas e suas ideias; os acordes ficam no Explorar; Afinador, Metrônomo e Progresso ficam em Mais.'] }, { versao: '0.7.0', itens: ['Novo visual: o palco. Todo braço, tablatura e painel de ferramenta fica num palco escuro, e a nota que soa acende em vermelho, como o LED de um pedal.', 'No treino, o braço fica inclinado, a tablatura corre por baixo de uma linha vermelha e as próximas três notas aparecem no braço antes de soar.', 'Na tablatura, o ligado, o slide, o bend e o vibrato aparecem desenhados junto da nota.', 'Os botões de começar e de tocar têm a cor da válvula acesa do amplificador.'] }, { versao: '0.6.0', itens: ['Nos treinos de ordem dos dedos, as setas que se cruzavam saíram do desenho: a ordem está no nome da parte, e os dedos, nas bolinhas.', 'Durante o treino, o braço mostra o dedo de cada nota, e a contagem aparece por cima do braço, sem empurrar a tela.', 'A tablatura ganhou o ritmo de verdade: colcheias e semicolcheias ligadas por barras, tercinas com o 3 e um P.M. só por trecho abafado.', 'A sessão de hoje mostra as cinco etapas abertas e chega perto do tempo escolhido. Para trocar, subir ou tirar um treino, toque nos três pontos ao lado.', 'Saiu limpo abaixo da meta? O fim do treino oferece subir 5 bpm.', 'Início com a semana em barras; o tempo da sessão se escolhe na própria sessão.', 'Afinador com o ponteiro apagado enquanto não há nota, e a Biblioteca em duas listas.'] }, { versao: '0.5.1', itens: ['A janela de Avaliação e feedback ficou mais clara: cada opção é uma linha, com seta.', 'Janelas que só precisam ser fechadas não têm mais o botão Fechar: o X fecha.'] }, { versao: '0.5.0', itens: ['Puxe a janela para baixo pela barrinha do alto: ela fecha, ou volta se você soltar antes.', 'Com o teclado aberto, os botões do pé da janela não sobem mais para cima dele.', 'Os botões de excluir, remover e apagar ficaram vermelhos e cheios, também no modo escuro, e mais fáceis de ler.', 'Campo que falta preencher fica marcado em vermelho, sem abrir o teclado sozinho.'] }, { versao: '0.4.0', itens: ['O presente no alto da tela agora é um ícone de traço, da cor da nuvem e do balão. Tocar nele abre a janela com o presente em 3D, que gira com o dedo.', 'Tudo o que abre e fecha tem o mesmo ritmo, mais calmo: janelas, listas, calendário, avisos e troca de tela.', 'As janelas fecham descendo pelo pé da tela, do mesmo jeito que abrem, e nenhuma abre com o teclado: ele só sobe quando você toca no campo.'] }, { versao: '0.3.0', itens: ['O ícone de apoio no alto da tela agora é um presente, que gira uma vez. Tocar nele abre o Pix para mandar um presente ao criador. É opcional.'] }, { versao: '0.2.1', itens: ['O aviso com Desfazer não some enquanto você está com o dedo, o mouse ou o teclado nele.'] }, { versao: '0.2.0', itens: ['Com o teclado aberto, a janela fica acima dele, e o campo em que você digita não fica escondido.', 'Quando uma janela muda de tamanho ou de lugar, ela desliza até a nova posição, em vez de pular.', 'Os avisos rápidos não cobrem mais os botões de uma janela aberta.', 'Nas janelas, a explicação curta vem logo abaixo do título.', 'No guia, o dedo não cobre o que você está digitando, e o cartão do guia não cobre a parte que você está conhecendo.'] }, { versao: '0.1.0', itens: [
    'O app foi refeito do zero, no padrão dos apps da família: barra de cima, Ajustes, janelas e avisos iguais aos outros.',
    'Toda tela principal tem título e uma linha dizendo para que serve; as listas mostram um item por linha.',
    'Treinos com roteiro antes de tocar, braço e tablatura juntos no palco e a pergunta "Saiu limpo?" no fim. Na sessão, o próximo só começa quando você toca.',
    'Guia em dois níveis, Simplificado e Completo, em Ajustes → Preferências gerais.',
    'Saíram o fogo e a barra de amplificadores, o baixo e as cordas de fundo e o gravador de treino. Ajustes do app agora ficam na guia Prática.',
  ] }],
  apresentacao: { frase: 'As suas playlists, todas as escalas e a técnica em dia.', pontos: [
    ['Suas playlists', 'Cole as músicas. Cada uma abre no YouTube Music e a tablatura no Songsterr.'],
    ['Todas as escalas', '57 escalas em 12 tons, no braço inteiro, para ouvir e improvisar com bateria.'],
    ['Técnica em dia', 'Aquecimento com um toque e o recorde de andamento de cada técnica.'] ] },
  guia: GUIA,
  boasVindas: { novo: () => !DADOS.temDados() },
  copia: { descricao: 'Baixe um arquivo com as playlists, os treinos registrados, os favoritos, as ideias, as metas e os ajustes de prática.',
    baixar: () => KitFacil.copia.baixar(DADOS.copia(), 1),
    restaurar: async f => {
      const env = await KitFacil.copia.ler(f, { antigos: false });
      if (!env || !env.dados) { KitFacil.avisar('Este arquivo não é uma cópia do Guitarra Fácil. Escolha o arquivo baixado em Cópia de segurança.'); return; }
      KitFacil.dialogo.confirmar({ titulo: 'Restaurar a cópia?', texto: 'Os dados deste aparelho serão trocados pelos da cópia.', ok: 'Restaurar', aoConfirmar: () => { DADOS.restaurar(env.dados); SY.agendar(); APP.redesenhar(); KitFacil.avisar('Cópia restaurada.'); } });
    } },
  privacidade: [
    'As playlists, os treinos registrados, o andamento de cada exercício, os favoritos, as ideias, as metas e os ajustes ficam neste aparelho.',
    'Ouvir e Tablatura abrem o YouTube Music e o Songsterr em outra aba, com o nome da música na busca. O app não manda mais nada para esses sites.',
    'Com a sincronização ligada, os mesmos dados vão criptografados para um gist secreto na sua conta do GitHub. Os volumes e a sessão do dia ficam só neste aparelho.',
    'O afinador usa o microfone só quando você liga e analisa o som na memória do aparelho. Nada é gravado nem enviado, e o app não dá nota à sua execução.',
  ],
  textos: { notificacoes: 'O Guitarra Fácil não envia notificações. Para lembrar de treinar, use o alarme do aparelho.' },
});
KitFacil.tema.iniciar({ chave: 'guitarrafacil.pref', cores: { claro: '#EDEDF0', escuro: '#0B0B0D' }, padrao: 'escuro' });
const SY = KitFacil.sync.criar({
  app: 'guitarra-facil', nome: 'Guitarra Fácil', chave: 'guitarrafacil.sync',
  dados: 'as playlists, os treinos, as ideias, os favoritos e as metas',
  aplicar: r => DADOS.aplicar(r), pacote: () => DADOS.pacote(), mesmo: (a, r) => DADOS.igual(a, r),
  redesenhar: () => APP.redesenhar(),
  ocupado: () => KitFacil.dialogo.aberto() || KitFacil.guia.ativo() || TREINO.ativo || /^(INPUT|TEXTAREA|SELECT)$/.test((document.activeElement || {}).tagName || ''),
  textoLigada: () => `Sincronização ligada. ${plural(DADOS.praticas().length, 'treino registrado', 'treinos registrados')} neste aparelho.`,
});
if (typeof PLAYLIST_384 !== 'undefined') DADOS.semearLista(PLAYLIST_384);
if (typeof PLAYLIST_AKD !== 'undefined') DADOS.semearLista(PLAYLIST_AKD); // 0.15.0: as playlists AKD e Metal
if (typeof PLAYLIST_METAL !== 'undefined') DADOS.semearLista(PLAYLIST_METAL);
DADOS.aoMudar = () => SY.agendar();
SOM.volumes(DADOS.aparelho().vol);

$$('.kf-marca-ic').forEach(el => { el.innerHTML = MARCA_SVG; });
document.addEventListener('click', e => {
  const k = e.target.closest('[data-kf-ir]'); if (k && !k.disabled) { e.preventDefault(); if (k.dataset.kfIr === 'tocar') AGORA.tocar(); else APP.ir(k.dataset.kfIr); return; }
  const ir = e.target.closest('[data-ir]'); if (ir && !ir.disabled) { e.preventDefault(); APP.ir(ir.dataset.ir); return; }
  if (e.target.closest('#voltar')) { APP.voltar(); return; }
  const a = e.target.closest('#acoes [data-acao]'); if (a && !a.disabled) { const t = APP.tela(); if (t && t.acao) t.acao(a.dataset.acao, APP.rota().args); }
});
window.addEventListener('hashchange', () => APP.render());
const linkSync = SY.tokenDoLink();
if (linkSync) try { history.replaceState(null, '', location.pathname + location.search); } catch {}
APP.render();
SY.iniciar({ token: linkSync, silencioso: true, textoConfirmar: 'As playlists, os treinos, as ideias e os favoritos deste aparelho se juntam aos da nuvem.' });
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(e => console.warn('sw', e));
