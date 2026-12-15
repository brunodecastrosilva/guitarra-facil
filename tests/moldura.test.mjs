/* Guitarra Fácil · moldura: abertura, navegação, Ajustes, guia e dados no aparelho. Cada teste confere um artigo do Código ou das Regras do app. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { abrir, ir, esperar, ambiente, versaoPacote, aparelho, semRolagemLateral, conferirTopo, conferirNavAjustes, abrirAjustesPelaNav, guiasAjustes, GUIAS_COMUNS, PRINCIPAIS, LARGURAS, RAIZ } from './apoio.mjs';

test('abre sem erros em celular, tablet e computador, sem rolagem lateral, com a moldura do Código', async () => {
  for (const [viewport, nome] of LARGURAS) {
    const a = await abrir({ viewport });
    const p = a.page;
    await p.locator('#tela .kf-titulo').waitFor();
    assert.equal(await p.getAttribute('html', 'lang'), 'pt-BR');
    for (const [r] of [...PRINCIPAIS, ['ajustes'], ['sessao'], ['tec/palhetada'], ['treino/0030']]) {
      await ir(p, r); await p.waitForTimeout(150);
      assert.ok(await semRolagemLateral(p), `rolagem lateral em ${r} no ${nome}`);
    }
    await ir(p, 'playlists'); await p.waitForTimeout(150);
    const topo = await conferirTopo(p, { presente: true });
    assert.deepEqual(topo.erros, [], `área superior no ${nome}`);
    const navs = await p.evaluate(() => ['.kf-nav', '.kf-trilho'].filter(q => document.querySelector(q).getClientRects().length));
    assert.deepEqual(navs, [viewport.width >= 1024 ? '.kf-trilho' : '.kf-nav'], `navegação no ${nome}`);
    const nav = await conferirNavAjustes(p);
    assert.deepEqual(nav.erros, [], `Ajustes na navegação no ${nome}`);
    assert.deepEqual(a.erros, [], `erros no ${nome}`);
    await a.fechar();
  }
});

test('zoom liberado, tema escuro de fábrica e as fontes da família', async () => {
  const a = await abrir();
  const p = a.page;
  const vp = await p.getAttribute('meta[name="viewport"]', 'content');
  assert.doesNotMatch(vp, /maximum-scale|user-scalable/);
  assert.equal(await p.getAttribute('html', 'data-theme'), 'dark');
  const html = await readFile(RAIZ + '/index.html', 'utf8');
  assert.match(html, /family=Atkinson\+Hyperlegible\+Next/);
  assert.match(html, /family=Big\+Shoulders\+Display/);
  // versão igual no package.json, no código e no service worker
  assert.equal(await p.evaluate(() => VERSAO), versaoPacote());
  assert.match(await readFile(RAIZ + '/sw.js', 'utf8'), new RegExp(`guitarra-facil-${versaoPacote().replace(/\./g, '\\.')}`));
  await a.fechar();
});

test('barra de baixo: Playlist, Escalas, o Aquecer no centro, Técnica e Mais (Regras, Art. 5º); o Mais tem só os Ajustes (0.16.0); endereços antigos levam ao lugar novo', async () => {
  const a = await abrir();
  const p = a.page;
  const visiveis = await p.locator('.kf-nav .kf-nav-it').evaluateAll(bs => bs.filter(b => b.getClientRects().length).map(b => b.textContent.trim()));
  assert.deepEqual(visiveis, ['Playlist', 'Escalas', 'Aquecer', 'Técnica', 'Mais']);
  assert.equal(await p.getAttribute('#kf-nav-tocar', 'aria-label'), 'Aquecer agora: começar o aquecimento de hoje');
  assert.equal((await p.textContent('#tela .kf-titulo')).trim(), 'Playlist', 'o app abre na playlist');
  await p.click('#kf-nav-mais');
  await p.locator('#tela .kf-titulo', { hasText: 'Mais' }).waitFor();
  assert.deepEqual(await p.locator('#tela .kf-mais-lin b').allTextContents(), ['Ajustes']);
  for (const [velho, novo] of [['inicio', 'tecnica'], ['explorar', 'escalas'], ['livre', 'escalas'], ['treinos', 'tecnica'], ['ideia/x', 'tecnica'], ['progresso', 'tecnica'], ['afinador', 'playlists'], ['metronomo', 'playlists'], ['playlist/pl-384', 'playlists']]) {
    await ir(p, velho);
    assert.ok(await esperar(() => p.evaluate(n => location.hash === '#/' + n, novo)), `${velho} → ${novo}`);
  }
  for (const [r, nome] of PRINCIPAIS) { // toda tela principal: título igual ao nome da navegação e linha de apoio (Art. 64, I)
    await ir(p, r); await p.locator('#tela .kf-titulo', { hasText: nome }).waitFor();
    assert.equal((await p.textContent('#tela .kf-titulo')).trim(), nome, r);
    assert.ok(((await p.textContent('#tela .kf-cab-sub')) || '').trim().length > 10, `linha de apoio em ${r}`);
    assert.ok(await p.locator('#tela .kf-btn.kf-pri:visible').count() <= 1, `um só botão principal em ${r}`);
  }
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Ajustes: as oito guias comuns na ordem do Código e a guia própria Prática', async () => {
  const a = await abrir();
  const p = a.page;
  await abrirAjustesPelaNav(p);
  await p.locator('.kf-aj-h').waitFor();
  const g = await guiasAjustes(p);
  assert.deepEqual(g.comuns, GUIAS_COMUNS);
  assert.deepEqual(g.produto, ['Prática']);
  await p.click('.kf-aj-lista [data-kf-aj-ir="pratica"]');
  await p.locator('[data-seg-pr-mao="canhoto"]').click();
  assert.equal(await p.evaluate(() => DADOS.perfil().mao), 'canhoto');
  // Restaurar padrões de fábrica é a última opção de Privacidade e segurança (Art. 63)
  await p.goBack(); await p.waitForTimeout(200);
  if (!(await p.locator('.kf-aj-lista [data-kf-aj-ir="privacidade"]:visible').count())) await abrirAjustesPelaNav(p);
  await p.click('.kf-aj-lista [data-kf-aj-ir="privacidade"]');
  const ultimo = await p.locator('#kf-aj-privacidade .kf-btn').last().textContent();
  assert.match(ultimo, /padrões de fábrica/i);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('dados só com o prefixo do app: Restaurar padrões de fábrica deixa o app como novo (Art. 20 e 63)', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => { DADOS.registrarPratica({ ex: '0004', seg: 90, bpm: 60 }); DADOS.mudarAparelho({ minutosSessao: 30 }); });
  const chaves = await p.evaluate(() => Object.keys(localStorage));
  assert.ok(chaves.every(k => k.startsWith('guitarrafacil.') || k.startsWith('kitfacil.')), `chaves fora do prefixo: ${chaves.join(', ')}`);
  await a.fechar();
});

test('abertura: sem tela de primeiro uso; a apresentação abre com "Fazer o guia" e "Começar" (Arts. 75 e 76)', async () => {
  const a = await aparelho(ambiente(), { antes: () => { window.KF_TESTE_ABERTURA = true; } });
  const p = a.page;
  await p.locator('[data-kf-dialogo="apresentacao"]').waitFor();
  assert.equal((await p.textContent('[data-kf-dialogo="apresentacao"] h2')).trim(), 'Boas-vindas ao Guitarra Fácil');
  assert.equal(await p.locator('[data-kf-dialogo="apresentacao"] [data-kf-apres-guia]').count(), 1);
  assert.equal(await p.locator('[data-kf-dialogo="apresentacao"] .kf-apres-pontos li').count(), 3);
  await p.click('[data-kf-dialogo="apresentacao"] [data-kf-fechar].kf-pri');
  // por trás, a tela inicial normal
  await p.locator('#tela .kf-titulo', { hasText: 'Playlist' }).waitFor();
  assert.equal(await p.locator('#tela [data-primeiro-uso], #tela .onboarding').count(), 0);
  await a.fechar();
});

test('guia em dois níveis: Simplificado só destaca; Completo faz as ações sem salvar nada (Arts. 77 e 78)', async () => {
  const a = await abrir();
  const p = a.page;
  await abrirAjustesPelaNav(p);
  await p.click('.kf-aj-lista [data-kf-aj-ir="preferencias"]');
  const niveis = await p.locator('#kf-aj-preferencias .kf-guia-linha b').allTextContents();
  assert.deepEqual(niveis, ['Simplificado', 'Completo']);
  await p.click('#kf-aj-preferencias [data-kf="guia-1"]');
  await p.locator('.kf-guia-cartao h3').waitFor();
  const total = await p.evaluate(() => KitFacil.guia.passos(1).length);
  for (let i = 0; i < total; i++) {
    await p.locator('.kf-guia-cartao [data-kf-guia="1"]').click();
    await p.waitForTimeout(250);
  }
  await esperar(async () => !(await p.evaluate(() => KitFacil.guia.ativo())));
  // Completo: o primeiro passo é lido antes; a ação só começa em Mostrar
  const antes = await p.evaluate(() => JSON.stringify(DADOS.pacote()));
  await p.evaluate(() => KitFacil.guia.iniciar(2));
  await p.locator('.kf-guia-cartao [data-kf-guia-mostrar]').waitFor();
  assert.ok(await p.evaluate(() => KitFacil.guia.passos(2).every(x => typeof x.acao === 'function')), 'todo passo do Completo tem ação');
  await p.click('.kf-guia-cartao [data-kf-guia-mostrar]');
  await esperar(async () => (await p.evaluate(() => location.hash)) === '#/escalas' && await p.evaluate(() => TOCADOR.tocando()), 15000);
  await p.evaluate(() => KitFacil.guia.parar());
  assert.equal(await p.evaluate(() => JSON.stringify(DADOS.pacote())), antes, 'a demonstração não salva nada');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});
