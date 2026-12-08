/* Guitarra Fácil · guia do app em dois níveis (Código, Arts. 77 a 80):
   Simplificado: poucos passos, só com destaque. Completo: o app faz cada ação na tela, ao vivo, numa demonstração que
   não salva nada (os dados verdadeiros ficam guardados até o guia terminar). Toda troca de tela é feita tocando na
   navegação, como a pessoa faria. */
'use strict';

const GUIA = (() => {
  const visivel = q => $$(q).find(e => e.getClientRects().length);
  /* item da navegação visível agora: a barra de baixo no celular, o trilho no computador */
  const naNav = id => visivel(`#kf-nav-${id}, #kf-trilho-${id}`);
  /* troca de tela pelo guia ao vivo: toca na navegação; o que fica no Mais, abre o Mais e toca na linha */
  async function irVia(m, id) {
    // numa tela interna a barra de baixo dá lugar às ações: primeiro volta, como a pessoa faria
    for (let i = 0; i < 4 && document.body.classList.contains('gf-interna') && visivel('#voltar'); i++) { await m.tocar('#voltar'); await m.esperar(400); }
    if (naNav(id)) { await m.tocar(naNav(id)); return; }
    await m.tocar(naNav('mais')); await m.esperar(500);
    const b = visivel(id === 'ajustes' ? '.kf-mais [data-kf="ajustes"]' : `.kf-mais [data-kf-ir="${id}"]`);
    if (b) await m.tocar(b);
  }
  /* o braço é desenho (SVG): o dedo aponta e o toque é entregue ao braço */
  async function tocarCasa(m, raiz, c, k) {
    const sel = `${raiz} .gf-alvo[data-c="${c}"][data-k="${k}"]`;
    if (!$(sel)) return;
    const el = await m.apontar(sel);
    if (el) { el.dispatchEvent(new MouseEvent('click', { bubbles: true })); await m.esperar(700); }
  }
  const PASSOS = [
    /* ---- Simplificado ---- */
    { niveis: [1], t: 'Suas playlists', d: 'Crie uma playlist e cole as músicas, uma por linha. Cada música abre no YouTube Music e a tablatura no Songsterr.', sel: '[data-nova-lista]', ir: () => APP.ir('playlists') },
    { niveis: [1], t: 'Todas as escalas', d: 'Escolha o tom e a escala: ela aparece no braço inteiro. Toque numa casa para ouvir a nota.', sel: '#esc-braco', ir: () => APP.ir('escalas') },
    { niveis: [1], t: 'Ouça ou improvise', d: 'Ouvir toca a escala subindo e descendo. Improvisar leva a escala para o Tocar livre, com a bateria.', sel: '#esc-ouvir', ir: () => APP.ir('escalas') },
    { niveis: [1], t: 'Aqueça com um toque', d: 'O botão Aquecer, no centro da barra, começa o aquecimento de hoje de qualquer tela. No computador, ele fica no alto do menu ao lado.', sel: () => naNav('tocar'), ir: () => APP.ir('tecnica') },
    { niveis: [1], t: 'O recorde de cada técnica', d: 'No fim de cada treino, marque "Saiu limpo": o andamento vira o seu recorde e entra no gráfico da técnica.', sel: '#lista-tecnicas', ir: () => APP.ir('tecnica') },
    { niveis: [1], t: 'Ferramentas e ajustes', d: 'Explorar, Tocar livre, os outros treinos, o Afinador, o Metrônomo e o Progresso ficam em Mais. Em Ajustes → Prática: nível, mão, afinação e volumes.', sel: () => naNav('mais'), ir: () => APP.ir('tecnica') },

    /* ---- Completo: ações ao vivo ---- */
    { niveis: [2], t: 'Ouça uma escala', d: 'Em Escalas, troque o tom e toque em Ouvir.', sel: () => naNav('escalas') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'escalas'); await m.esperar(500); await m.apontar('#esc-tom'); await m.tocar('#esc-ouvir'); await m.esperar(2500); TOCADOR.parar(); await tocarCasa(m, '#esc-braco', 0, 5); } },
    { niveis: [2], t: 'Busque uma escala', d: 'Digite parte do nome, como frígio ou húngara.', sel: '#esc-busca',
      acao: async m => { await m.digitar('#esc-busca', 'frigio'); await m.esperar(800); await m.apontar('[data-esc="frigio-dominante"]'); } },
    { niveis: [2], t: 'Aqueça', d: 'Toque em Aquecer agora. O metrônomo conta um compasso e o braço e a tablatura acompanham o som. Na demonstração, nada é registrado.', sel: () => naNav('tecnica') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'tecnica'); await m.esperar(500); await m.tocar('#aquecer'); await m.esperar(3500); await m.apontar('[data-acao="mais-rapido"]'); await m.esperar(1200); if (visivel('[data-acao="parar"]')) await m.tocar('[data-acao="parar"]'); } },
    { niveis: [2], t: 'Veja uma técnica', d: 'Em Técnica, toque numa técnica para ver o recorde, a evolução e os exercícios.', sel: () => naNav('tecnica') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'tecnica'); await m.esperar(500); await m.tocar('#lista-tecnicas [data-ir="tec/palhetada"]'); await m.esperar(800); } },
    { niveis: [2], t: 'Crie uma playlist', d: 'Em Playlists, toque em Nova playlist, dê um nome e cole as músicas.', sel: () => naNav('playlists') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'playlists'); await m.esperar(500); await m.tocar(visivel('[data-nova-lista]')); await m.esperar(600); await m.digitar('#pl-nome', 'Para aprender'); await m.digitar('#pl-musicas', 'Aces High - Iron Maiden'); await m.esperar(600); await m.tocar('#pl-criar'); await m.esperar(800); } },
    { niveis: [2], t: 'Afine a guitarra', d: 'Em Mais → Afinador, ligue o microfone ou ouça a nota de cada corda.', sel: () => naNav('mais') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'afinador'); await m.apontar('#af-mic'); await m.tocar('[data-corda-af="5"]'); } },
    { niveis: [2], t: 'Reveja este guia em Ajustes', d: 'Em Ajustes → Preferências gerais, o guia e a apresentação ao abrir o app.', sel: () => naNav('ajustes') || naNav('mais'),
      acao: async m => { await irVia(m, 'ajustes'); await m.esperar(500); await m.tocar('[data-kf-aj-ir="preferencias"]'); await m.esperar(500); await m.apontar('.kf-guia-lista'); } },
  ];
  return {
    niveis: [{ nome: 'Simplificado' }, { nome: 'Completo' }],
    explicacao: 'O Simplificado mostra onde fica cada coisa. No Completo, o app faz cada ação na tela, numa demonstração que não salva nada.',
    passos: PASSOS,
    preparar: () => { TOCADOR.parar(); DADOS.demo.ligar(); APP.ir('playlists'); },
    fim: () => {
      TOCADOR.parar(); DADOS.demo.desligar();
      // a ideia da demonstração não existe fora dela
      const { nome, args } = APP.rota();
      if (nome === 'ideia' && !DADOS.ideia(args[0])) { FILTRO.aba = 'ideias'; APP.ir('treinos'); }
      else if (nome === 'playlist' && !DADOS.lista(args[0])) APP.ir('playlists');
      else APP.redesenhar();
    },
    ocupado: () => false,
  };
})();
