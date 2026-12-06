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
    { niveis: [1], t: 'Abra e toque', d: 'O Início mostra o treino de agora, desenhado no braço. Toque em Tocar: o braço e a tablatura acompanham o som.', sel: '#agora-tocar', ir: () => APP.ir('inicio') },
    { niveis: [1], t: 'O Tocar de qualquer tela', d: 'O botão do centro da barra começa o treino de agora. No computador, ele fica no alto do menu ao lado.', sel: () => naNav('tocar'), ir: () => APP.ir('inicio') },
    { niveis: [1], t: 'Tocar livre', d: 'Bateria e escala no braço, para improvisar. Toque numa casa para ouvir a nota.', sel: '#caminhos [data-ir="livre"]', ir: () => APP.ir('inicio') },
    { niveis: [1], t: 'Todos os treinos', d: 'Exercícios, músicas e suas ideias. Busque um exercício pelo número ou por uma palavra.', sel: '#busca', ir: () => { FILTRO.aba = 'exercicios'; APP.ir('treinos'); } },
    { niveis: [1], t: 'Explore o braço', d: 'Notas, escalas, acordes e intervalos. Toque numa casa para ouvir a nota.', sel: '#ex-braco', ir: () => APP.ir('explorar') },
    { niveis: [1], t: 'Afinador, metrônomo e ajustes', d: 'Ficam em Mais. Em Ajustes → Prática: nível, mão, afinação, metrônomo nos treinos e volumes.', sel: () => naNav('mais'), ir: () => APP.ir('inicio') },

    /* ---- Completo: ações ao vivo ---- */
    { niveis: [2], t: 'Toque o treino de agora', d: 'Toque em Tocar. O metrônomo conta um compasso e o braço e a tablatura acompanham o som. Na demonstração, nada é registrado.', sel: '#agora-tocar',
      acao: async m => { await m.tocar('#agora-tocar'); await m.esperar(3500); await m.apontar('[data-acao="mais-rapido"]'); await m.esperar(1500); if (visivel('[data-acao="parar"]')) await m.tocar('[data-acao="parar"]'); } },
    { niveis: [2], t: 'Veja as partes', d: 'Toque em Partes: cada trecho aparece desenhado no braço. Ouça só uma parte.', sel: '[data-acao="partes"]',
      acao: async m => { await m.tocar('[data-acao="partes"]'); await m.esperar(600); await m.tocar('[data-ouvir-parte="0"]'); await m.esperar(2500); await m.tocar('[data-ouvir-parte="0"]'); } },
    { niveis: [2], t: 'Toque livre', d: 'No Início, toque em Tocar livre e em Tocar: a bateria entra. Toque nas notas marcadas.', sel: () => naNav('inicio') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'inicio'); await m.esperar(500); await m.tocar('#caminhos [data-ir="livre"]'); await m.esperar(600); await m.tocar('[data-acao="tocar"]'); await m.esperar(1500); await tocarCasa(m, '#lv-braco', 0, 5); await tocarCasa(m, '#lv-braco', 0, 8); await m.esperar(800); if (visivel('[data-acao="parar"]')) await m.tocar('[data-acao="parar"]'); } },
    { niveis: [2], t: 'Busque um treino', d: 'Em Treinos, digite um número ou uma palavra.', sel: () => naNav('treinos') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'treinos'); await m.esperar(500); if (!visivel('#busca')) { await m.tocar('[data-aba-treinos="exercicios"]'); await m.esperar(400); } await m.digitar('#busca', 'escala'); await m.esperar(600); await m.apontar('#lista-treinos .gf-linha'); } },
    { niveis: [2], t: 'Escreva uma ideia', d: 'Na guia Ideias, toque em Nova ideia e nas casas do braço. Depois, em Ouvir.', sel: '[data-aba-treinos="ideias"]',
      acao: async m => { await m.tocar('[data-aba-treinos="ideias"]'); await m.esperar(500); await m.tocar(visivel('[data-nova-ideia]')); await m.esperar(600); for (const [c, k] of [[1, 0], [1, 3], [1, 5], [2, 2]]) await tocarCasa(m, '#id-braco', c, k); await m.tocar('[data-acao="ouvir"]'); await m.esperar(2500); } },
    { niveis: [2], t: 'Explore um acorde no braço', d: 'Em Explorar, escolha Acordes e toque numa casa para ouvir.', sel: () => naNav('explorar') || visivel('#voltar'),
      acao: async m => { await irVia(m, 'explorar'); await m.tocar('[data-aba-ex="acordes"]'); await tocarCasa(m, '#ex-braco', 1, 0); await tocarCasa(m, '#ex-braco', 2, 2); await m.apontar('#ex-tom'); } },
    { niveis: [2], t: 'Afine a guitarra', d: 'Em Mais → Afinador, ligue o microfone ou ouça a nota de cada corda.', sel: () => naNav('mais'),
      acao: async m => { await irVia(m, 'afinador'); await m.apontar('#af-mic'); await m.tocar('[data-corda-af="5"]'); } },
    { niveis: [2], t: 'Reveja este guia em Ajustes', d: 'Em Ajustes → Preferências gerais, o guia e a apresentação ao abrir o app.', sel: () => naNav('ajustes') || naNav('mais'),
      acao: async m => { await irVia(m, 'ajustes'); await m.esperar(500); await m.tocar('[data-kf-aj-ir="preferencias"]'); await m.esperar(500); await m.apontar('.kf-guia-lista'); } },
  ];
  return {
    niveis: [{ nome: 'Simplificado' }, { nome: 'Completo' }],
    explicacao: 'O Simplificado mostra onde fica cada coisa. No Completo, o app faz cada ação na tela, numa demonstração que não salva nada.',
    passos: PASSOS,
    preparar: () => { TOCADOR.parar(); DADOS.demo.ligar(); APP.ir('inicio'); },
    fim: () => {
      TOCADOR.parar(); DADOS.demo.desligar();
      // a ideia da demonstração não existe fora dela
      const { nome, args } = APP.rota();
      if (nome === 'ideia' && !DADOS.ideia(args[0])) { FILTRO.aba = 'ideias'; APP.ir('treinos'); } else APP.redesenhar();
    },
    ocupado: () => false,
  };
})();
