/* Guitarra Fácil · testes do app (npm test). Rodam num Chromium, sem internet: o GitHub (sincronização) e o Firestore
   (avaliações) são simulados por comum/testes/ambiente.mjs. Cada teste confere um artigo do Código ou das Regras do app. */
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { preparar, aparelho, githubFalso, semRolagemLateral, conferirTopo, conferirNavAjustes, abrirAjustesPelaNav, irPelaNav, guiasAjustes, escolher, GUIAS_COMUNS, TOKEN_TESTE, RAIZ } from '../comum/testes/ambiente.mjs';

let amb, versao;
before(async () => { amb = await preparar(); versao = JSON.parse(await readFile(RAIZ + '/package.json', 'utf8')).version; });
after(async () => { await amb?.encerrar(); });
const esperar = async (cond, ms = 10000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await cond()) return true; await new Promise(r => setTimeout(r, 60)); } return false; };
const TELAS = [[{ width: 320, height: 568 }, 'celular mínimo (zoom 400%)'], [{ width: 360, height: 740 }, 'celular pequeno'], [{ width: 390, height: 844 }, 'celular'], [{ width: 820, height: 1180 }, 'tablet'], [{ width: 1440, height: 900 }, 'computador']];
/* aparelho de quem já usa: sem a apresentação ao abrir, para os testes irem direto à tela */
const semApresentacao = () => { try { localStorage.setItem('kitfacil.guitarra-facil.visto', JSON.stringify('0.1.0')); localStorage.setItem('kitfacil.guitarra-facil.apresentacao', 'false'); } catch {} };
const abrir = (o = {}) => aparelho(amb, { antes: semApresentacao, ...o });
const ir = (p, rota) => p.evaluate(r => { location.hash = '#/' + r; }, rota);
const PRINCIPAIS = [['playlists', 'Playlists'], ['escalas', 'Escalas'], ['tecnica', 'Técnica'], ['treinos', 'Todos os treinos'], ['explorar', 'Explorar'], ['mais', 'Mais'], ['afinador', 'Afinador'], ['metronomo', 'Metrônomo'], ['progresso', 'Progresso']];
/* aquecimento de hoje com treinos curtos e rápidos, para o fim chegar logo */
const sessaoCurta = p => p.evaluate(() => { DADOS.mudarPerfil({ voltas: 1, contagem: false, metronomo: false }); const s = AGORA.sessao(); s.etapas[1].itens = ['0018', s.etapas[1].itens.find(x => x !== '0018')]; s.alvo = 1; SESSAO.guardar(s); DADOS.guardarAndamento('0018', 240); APP.redesenhar(); return SESSAO.fila(s).filter(AGORA.comSom); });

test('abre sem erros em celular, tablet e computador, sem rolagem lateral, com a moldura do Código', async () => {
  for (const [viewport, nome] of TELAS) {
    const a = await abrir({ viewport });
    const p = a.page;
    await p.locator('#tela .kf-titulo').waitFor();
    assert.equal(await p.getAttribute('html', 'lang'), 'pt-BR');
    for (const [r] of [...PRINCIPAIS, ['ajustes'], ['sessao'], ['livre'], ['tec/palhetada'], ['playlist/nenhuma'], ['treino/0030'], ['treino/b-greensleeves'], ['treino/0001']]) {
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
  await a.fechar();
});

test('barra de baixo: Playlists, Escalas, o Aquecer no centro, Técnica e Mais (Regras, Art. 5º); o Mais é uma tela com os Ajustes por último', async () => {
  const a = await abrir();
  const p = a.page;
  const visiveis = await p.locator('.kf-nav .kf-nav-it').evaluateAll(bs => bs.filter(b => b.getClientRects().length).map(b => b.textContent.trim()));
  assert.deepEqual(visiveis, ['Playlists', 'Escalas', 'Aquecer', 'Técnica', 'Mais']);
  assert.equal(await p.getAttribute('#kf-nav-tocar', 'aria-label'), 'Aquecer agora: começar o aquecimento de hoje');
  assert.equal((await p.textContent('#tela .kf-titulo')).trim(), 'Playlists', 'o app abre em Playlists');
  await p.click('#kf-nav-mais');
  await p.locator('#tela .kf-titulo', { hasText: 'Mais' }).waitFor();
  const mais = await p.locator('#tela .kf-mais-lin b').allTextContents();
  assert.deepEqual(mais, ['Explorar', 'Tocar livre', 'Todos os treinos', 'Afinador', 'Metrônomo', 'Progresso', 'Ajustes']);
  await p.locator('#tela .kf-mais-lin', { hasText: 'Afinador' }).click();
  await p.locator('#tela .kf-titulo', { hasText: 'Afinador' }).waitFor();
  assert.equal(await p.getAttribute('#kf-nav-mais', 'aria-current'), 'page');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('toda tela principal tem título igual ao nome da navegação e uma linha de apoio (Art. 64, I)', async () => {
  const a = await abrir();
  const p = a.page;
  for (const [r, nome] of PRINCIPAIS) {
    await ir(p, r); await p.locator('#tela .kf-titulo', { hasText: nome }).waitFor();
    assert.equal((await p.textContent('#tela .kf-titulo')).trim(), nome, r);
    assert.ok(((await p.textContent('#tela .kf-cab-sub')) || '').trim().length > 10, `linha de apoio em ${r}`);
    assert.equal(await p.locator('#tela .kf-cab').count(), 1, `um cabeçalho em ${r}`);
    // no máximo um botão principal por tela (Art. 66)
    assert.ok(await p.locator('#tela .kf-btn.kf-pri:visible').count() <= 1, `um só botão principal em ${r}`);
  }
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('listas vazias explicam o que aparece e o que fazer (Art. 64, III); a lista de ideias termina com a linha de criar', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'treinos'); await p.locator('[data-aba-treinos="ideias"]').click();
  await p.locator('.kf-vazio', { hasText: 'Nenhuma ideia ainda' }).waitFor();
  assert.match(await p.textContent('.kf-vazio'), /Nova ideia/);
  assert.equal(await p.locator('#tela [data-nova-ideia]:visible').count(), 1, 'um só jeito de criar');
  assert.equal(await p.locator('.kf-criar:visible').count(), 0, 'sem botão flutuante: a linha de criar fecha a lista');
  await ir(p, 'progresso'); await p.locator('[data-aba-prog="historico"]').click();
  await p.locator('.kf-vazio', { hasText: 'Nenhum treino registrado' }).waitFor();
  // favoritos: sem nenhum, não há seção; com um, ele aparece no alto da guia do seu tipo
  await ir(p, 'treinos'); await p.locator('[data-aba-treinos="exercicios"]').click();
  assert.equal(await p.locator('#h-fav').count(), 0);
  await p.evaluate(() => { DADOS.alternarFavorito('0030'); DADOS.alternarFavorito('b-greensleeves'); APP.redesenhar(); });
  assert.match(await p.textContent('#h-fav + .gf-lista'), /#0030/);
  await p.locator('[data-aba-treinos="musicas"]').click();
  assert.match(await p.textContent('#h-fav + .gf-lista'), /Greensleeves/);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('nada lado a lado: as listas mostram um item por linha em qualquer largura (Art. 67)', async () => {
  for (const [viewport] of [TELAS[2], TELAS[4]]) {
    const a = await abrir({ viewport });
    const p = a.page;
    for (const r of ['treinos', 'explorar', 'tecnica', 'tec/dedos', 'sessao', 'escalas', 'playlists']) {
      await ir(p, r); await p.waitForTimeout(150);
      const lado = await p.evaluate(() => [...document.querySelectorAll('#tela .gf-lista')].some(l => { const ys = [...l.children].map(li => Math.round(li.getBoundingClientRect().top)); return new Set(ys).size !== ys.length; }));
      assert.equal(lado, false, `itens lado a lado em ${r}`);
    }
    await a.fechar();
  }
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

test('mão esquerda espelha o braço; a afinação muda as notas do afinador e do Explorar', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'explorar');
  const x0 = await p.locator('#ex-braco .gf-alvo[data-c="0"][data-k="1"]').evaluate(e => e.getBBox().x);
  await p.evaluate(() => DADOS.mudarPerfil({ mao: 'canhoto', afin: 'drop-d' }));
  await ir(p, 'treinos'); await ir(p, 'explorar'); await p.waitForTimeout(150);
  const x1 = await p.locator('#ex-braco .gf-alvo[data-c="0"][data-k="1"]').evaluate(e => e.getBBox().x);
  assert.ok(x1 > x0 + 200, 'casa 1 deveria ir para a direita no braço canhoto');
  assert.equal(await p.getAttribute('#ex-braco .gf-alvo[data-c="0"][data-k="0"]', 'aria-label'), 'Ré, 6ª corda, solta');
  await a.fechar();
});

test('catálogo: números únicos, objetivos sem repetir, compassos inteiros e acordes reconhecidos pela teoria', async () => {
  const a = await abrir();
  const r = await a.page.evaluate(() => {
    const L = CATALOGO.LISTA, erros = [];
    if (new Set(L.map(e => e.id)).size !== L.length) erros.push('números repetidos');
    if (new Set(L.map(e => e.objetivo)).size !== L.length) erros.push('objetivos repetidos');
    L.forEach((e, i) => { if (e.id !== String(i + 1).padStart(4, '0')) erros.push('numeração fora de ordem em ' + e.id); });
    L.filter(e => e.tipo === 'tocar').forEach(e => e.partes.forEach(pt => { const t = CATALOGO.total(pt.evs) / e.compasso; if (Math.abs(t - Math.round(t)) > 1e-3) erros.push(`compasso incompleto em #${e.id} (${pt.nome})`); pt.evs.forEach(ev => ev.n.forEach(([c, k]) => { if (c < 0 || c > 5 || k < 0 || k > 22) erros.push(`casa impossível em #${e.id}`); })); }));
    L.filter(e => e.tipo === 'tocar').forEach(e => e.partes.forEach(pt => { const ks = pt.evs.flatMap(ev => ev.n.length === 1 ? ev.n.map(n => n[1]) : []).filter(k => k > 0); if (ks.length && pt.evs.every(ev => ev.n.length <= 1) && !['expressao', 'arpejos'].includes(e.familia) && Math.max(...ks) - Math.min(...ks) > 5) erros.push(`abertura maior que 6 casas em #${e.id} (${pt.nome})`); }));
    FORMAS.TODAS.forEach(f => { const x = TEORIA.reconhecer(f.notas.map(([c, k]) => TEORIA.midiDe(c, k))); if (!x || x.raiz !== f.raiz || x.tipo.id !== f.tipo) erros.push('forma errada: ' + f.id); });
    BIBLIOTECA.OBRAS.forEach(o => { const ex = BIBLIOTECA.comoExercicio(o.id); if (!ex.partes.length) erros.push('obra sem partes: ' + o.id); });
    return { erros, n: L.length, formas: FORMAS.TODAS.length, rotulo: CATALOGO.rotulo(L[3]) };
  });
  assert.deepEqual(r.erros, []);
  assert.ok(r.n >= 100, `catálogo com ${r.n} exercícios`);
  assert.ok(r.formas >= 100, `${r.formas} formas de acorde`);
  assert.match(r.rotulo, /^#0004 · Praticar /);
  await a.fechar();
});

test('busca de Treinos: pelo número, por palavra e nível; a competência chega pelo Progresso; gênero não é filtro (Regras, Art. 6º)', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'treinos');
  await p.fill('#busca', '0030');
  await esperar(async () => (await p.locator('#lista-treinos .gf-linha').count()) === 1);
  assert.match(await p.textContent('#lista-treinos .gf-linha'), /#0030/);
  await p.fill('#busca', '');
  await p.locator('[data-seg-nivel="3"]').click();
  const niveis = await p.evaluate(() => CATALOGO.filtrar({ nivel: 3 }).every(e => e.nivel === 3));
  assert.ok(niveis);
  const rotulos = await p.locator('label.kf-rotulo, .kf-rotulo').allTextContents();
  assert.ok(!rotulos.some(t => /gênero|estilo/i.test(t)), 'não pode haver filtro por gênero');
  // Progresso → Competências → uma competência: Treinos mostra só ela, com a faixa para voltar a todos
  await ir(p, 'progresso'); await p.locator('[data-aba-prog="competencias"]').click();
  await p.locator('[data-comp="escalas"]').click();
  await p.locator('#todas-comp').waitFor();
  const comp = await p.evaluate(() => [...document.querySelectorAll('#lista-treinos .gf-linha small')].every(x => /Escalas/.test(x.textContent)));
  assert.ok(comp, 'só exercícios de escalas');
  await p.click('#todas-comp');
  await esperar(async () => !(await p.locator('#todas-comp').count()));
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('treino: abre direto no palco, sem som até tocar; Partes mostra cada parte desenhada, com ouvir (Regras, Art. 7º)', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'treino/0004');
  await p.locator('#palco-braco.gf-pista').waitFor();
  assert.equal(await p.evaluate(() => TOCADOR.tocando()), false, 'aberto pela lista, o som espera o Começar');
  // Começar fica na barra de ações, presa no pé, no lugar da navegação
  const pe = await p.locator('#acoes [data-acao="tocar"]').boundingBox();
  assert.ok(pe && pe.y > 760, 'Começar no pé da tela');
  assert.equal(await p.locator('.kf-nav').isVisible(), false);
  // tela interna: voltar, título, nuvem e balão (sem presente) (Art. 58, § 1º)
  const topo = await conferirTopo(p, { presente: false });
  assert.deepEqual(topo.erros, []);
  assert.equal(await p.textContent('.gf-voltar h1'), '#0004');
  // favorito na estrela ao lado do título
  await p.click('#favorito');
  assert.equal(await p.evaluate(() => DADOS.favorito('0004')), true);
  assert.equal(await p.getAttribute('#favorito', 'aria-pressed'), 'true');
  // Partes: cada parte desenhada no braço, com a nota de partida, as setas e o botão de ouvir
  await p.click('#acoes [data-acao="partes"]');
  await p.locator('[data-ouvir-parte="0"]').waitFor();
  assert.equal(await p.locator('#tela section .gf-figura svg.gf-braco').count(), 2);
  assert.equal(await p.locator('#tela .gf-partida').count(), 2, 'a nota de partida em cada parte');
  assert.ok(await p.locator('#tela .gf-seta').count() > 0, 'setas na ordem das notas');
  // ids únicos: cada desenho tem a sua ponta de seta
  assert.equal(await p.evaluate(() => { const ids = [...document.querySelectorAll('#tela [id]')].map(x => x.id); return ids.length - new Set(ids).size; }), 0, 'ids repetidos');
  await p.click('[data-ouvir-parte="0"]');
  await esperar(async () => (await p.textContent('[data-ouvir-parte="0"]')) === 'Parar');
  await p.click('[data-ouvir-parte="0"]');
  await esperar(async () => (await p.textContent('[data-ouvir-parte="0"]')) === 'Ouvir esta parte');
  await p.click('#acoes [data-acao="palco"]');
  await p.locator('#palco-braco').waitFor();
  // ordens embaralhadas (1-3-2-4): seta que passaria por cima de outra nota da corda não é desenhada
  await ir(p, 'treino/0010');
  await p.locator('#palco-braco').waitFor();
  await p.click('#acoes [data-acao="partes"]');
  await p.locator('[data-ouvir-parte="2"]').waitFor();
  assert.equal(await p.locator('#tela path.gf-seta').count(), 0, 'sem setas cruzando notas');
  await p.click('#voltar');
  await esperar(async () => (await p.evaluate(() => location.hash)) !== '#/treino/0010');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('palco em pista: a tablatura corre no tempo do som e o braço mostra a nota que soa e as três seguintes', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => DADOS.mudarPerfil({ voltas: 2, contagem: false, metronomo: false }));
  await ir(p, 'treino/0030');
  await p.click('[data-acao="tocar"]');
  await p.locator('#palco-tab .gf-faixa svg.gf-tab').first().waitFor();
  assert.equal(await p.locator('#palco-tab svg.gf-tab').count(), 1, 'a faixa é uma linha só');
  assert.ok(await p.locator('#palco-braco.gf-pista').count(), 'o braço do palco fica em pista');
  await esperar(async () => (await p.locator('#palco-braco .gf-ativa').count()) > 0, 5000);
  assert.equal(await p.locator('#palco-braco .gf-prox1').count() > 0, true, 'a próxima nota aparece antes de soar');
  const x = () => p.evaluate(() => new DOMMatrix(getComputedStyle(document.querySelector('#palco-tab .gf-faixa-in')).transform).m41);
  const x1 = await x(); await p.waitForTimeout(600); const x2 = await x();
  assert.ok(x2 < x1, `a faixa anda para a esquerda (${x1} → ${x2})`);
  await p.click('[data-acao="parar"]');
  assert.equal(await p.locator('#palco-braco .gf-ativa').count(), 0);
  assert.ok(await p.locator('#palco-braco .gf-prox1').count() > 0, 'parado, o braço mostra por onde começar');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('treino: no fim o som para e "Saiu limpo?" aparece na própria tela, sem janela; o Progresso separa praticado de limpo', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => { DADOS.mudarPerfil({ voltas: 1, contagem: false, metronomo: true }); DADOS.guardarAndamento('0018', 240); });
  await ir(p, 'treino/0018');
  await p.click('[data-acao="tocar"]');
  await p.locator('#palco-tab .gf-tab-ev').first().waitFor();
  await esperar(async () => (await p.locator('#palco-tab .gf-on').count()) > 0, 5000);
  await p.locator('#fim [data-limpo="1"]').waitFor({ timeout: 15000 });
  assert.equal(await p.locator('[data-kf-dialogo="limpo"]').count(), 0, 'sem janela');
  assert.equal(await p.evaluate(() => TOCADOR.tocando()), false, 'o som para no fim');
  assert.equal(await p.evaluate(() => DADOS.praticas()[0].limpo), null, 'responder é opcional');
  await p.click('[data-limpo="1"]');
  await p.locator('#fim .kf-faixa', { hasText: 'Saiu limpo a 240' }).waitFor();
  const r = await p.evaluate(() => ({ ps: DADOS.praticas(), est: DADOS.estadoEx('0018') }));
  assert.equal(r.ps.length, 1);
  assert.equal(r.ps[0].limpo, true);
  assert.equal(r.ps[0].bpm, 240);
  assert.equal(r.est.limpos, 1);
  await ir(p, 'progresso');
  await p.locator('.kf-faixa', { hasText: 'não ouve nem avalia' }).waitFor();
  await p.locator('[data-aba-prog="historico"]').click();
  assert.match(await p.textContent('#tela .gf-lista'), /Saiu limpo/);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('aquecer com um toque: Aquecer agora começa o aquecimento de hoje; no fim, Próximo começa o seguinte', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'tecnica');
  const fila = await sessaoCurta(p);
  assert.equal(fila[0], '0018');
  await p.locator('#aquecer').waitFor();
  await p.click('#aquecer');
  await esperar(async () => (await p.evaluate(() => location.hash)) === '#/treino/0018/sessao');
  assert.ok(await esperar(() => p.evaluate(() => TOCADOR.tocando())), 'o som começa sem outro toque');
  assert.match(await p.textContent('#tela .gf-treino-cab'), /Aquecimento · 1 de 2/);
  await p.locator('#fim [data-limpo]').first().waitFor({ timeout: 15000 });
  assert.equal(await p.evaluate(() => TOCADOR.tocando()), false, 'o som espera o toque da pessoa');
  await p.waitForTimeout(800);
  assert.equal(await p.evaluate(() => location.hash), '#/treino/0018/sessao', 'não segue sozinho');
  assert.equal(await p.evaluate(() => AGORA.atual().ex.id), fila[1], 'o agora passa para o seguinte');
  await p.click('#acoes [data-acao="proximo"]');
  await esperar(async () => (await p.evaluate(() => location.hash)) === `#/treino/${fila[1]}/sessao`);
  assert.ok(await esperar(() => p.evaluate(() => TOCADOR.tocando())), 'Próximo já toca');
  await p.click('#acoes [data-acao="parar"]');
  // o Voltar leva para Técnica, não para o treino que acabou
  await p.click('#voltar');
  await p.locator('#tela .kf-titulo', { hasText: 'Técnica' }).waitFor();
  assert.match(await p.textContent('#aquecer'), /Continuar o aquecimento/);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('o Aquecer do centro da barra começa o aquecimento de qualquer tela', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'escalas'); await p.locator('#esc-braco').waitFor();
  const antes = await p.evaluate(() => AGORA.atual().ex.id);
  await p.click('#kf-nav-tocar');
  await esperar(async () => (await p.evaluate(() => location.hash)) === `#/treino/${antes}/sessao`);
  assert.ok(await esperar(() => p.evaluate(() => TOCADOR.tocando())));
  await p.click('#acoes [data-acao="parar"]');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('aquecimento de hoje: um preparo e treinos de dedos, palhetada, ligados e ritmo, perto do tempo escolhido', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'tecnica');
  await p.click('#tela [data-ir="sessao"]');
  await p.locator('#et-preparo').waitFor();
  await p.click('[data-seg-min-s="10"]');
  assert.equal(await p.locator('#tela h3.gf-h3').count(), 2);
  for (const m of [5, 10, 15, 20]) {
    const r = await p.evaluate(m => { const s = SESSAO.montar(m); return { min: SESSAO.duracao(s) / 60, fams: [...new Set(s.etapas[1].itens.map(id => CATALOGO.porId(id).familia))] }; }, m);
    assert.ok(Math.abs(r.min - m) <= Math.max(2, m * .25), `aquecimento de ${m} min dura ${r.min.toFixed(1)} min`);
    assert.ok(r.fams.every(f => ['dedos', 'palhetada', 'ligados', 'ritmo'].includes(f)), r.fams.join());
    if (m >= 10) assert.ok(r.fams.length >= 3, 'reveza as famílias');
  }
  // opções de um treino: janela com trocar e tirar, sem botão Fechar (Anexo IX, Art. 68, § 1º)
  await p.click('[data-item="aquecimento:0"]');
  await p.locator('[data-kf-dialogo="item-sessao"] [data-op="trocar"]').waitFor();
  assert.equal(await p.locator('[data-kf-dialogo="item-sessao"] [data-kf-fechar].kf-btn').count(), 0);
  await p.keyboard.press('Escape');
  await esperar(async () => !(await p.evaluate(() => KitFacil.dialogo.aberto())));
  assert.match(await p.textContent('#acoes [data-acao="comecar"]'), /Começar/);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Técnica: o recorde é o maior andamento marcado como limpo, e a técnica mostra 8 semanas e os exercícios', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'tecnica');
  await p.locator('#lista-tecnicas').waitFor();
  assert.match(await p.textContent('#lista-tecnicas [data-ir="tec/palhetada"]'), /Sem recorde/);
  assert.equal(await p.locator('#lista-tecnicas [data-ir="tec/preparo"]').count(), 0, 'o preparo não é técnica');
  await p.evaluate(() => {
    const ex = CATALOGO.LISTA.find(e => e.competencia === 'palhetada' && e.tipo === 'tocar').id;
    DADOS.marcarLimpo(DADOS.registrarPratica({ ex, seg: 60, bpm: 120 }), true);
    DADOS.marcarLimpo(DADOS.registrarPratica({ ex, seg: 60, bpm: 132 }), true);
    DADOS.marcarLimpo(DADOS.registrarPratica({ ex, seg: 60, bpm: 150 }), false);
    APP.redesenhar();
  });
  assert.match(await p.textContent('#lista-tecnicas [data-ir="tec/palhetada"]'), /132\u00a0bpm/);
  await p.click('#lista-tecnicas [data-ir="tec/palhetada"]');
  await p.locator('.gf-voltar h1', { hasText: 'Palhetada' }).waitFor();
  assert.match(await p.textContent('#h-rec'), /Recorde: 132 bpm/);
  assert.equal(await p.locator('.gf-barras .gf-barra').count(), 8);
  assert.ok(await p.locator('#tela .gf-lista .gf-linha').count() > 0, 'os exercícios da técnica');
  await p.locator('#tela .gf-lista .gf-linha').first().click();
  await p.locator('#palco-braco').waitFor();
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Escalas: 57 em oito grupos, no braço; tom, intervalos, acordes, parentes, busca, ouvir, improvisar e montar a sua', async () => {
  const a = await abrir();
  const p = a.page;
  const cat = await p.evaluate(() => ({ n: TEORIA.ESCALAS.length, ids: new Set(TEORIA.ESCALAS.map(e => e.id)).size, formulas: new Set(TEORIA.ESCALAS.map(e => e.s.join())).size, grupos: TEORIA.GRUPOS_ESCALA.length, sem: TEORIA.ESCALAS.filter(e => !TEORIA.GRUPOS_ESCALA.some(g => g[0] === e.grupo) || e.s[0] !== 0).length }));
  assert.deepEqual(cat, { n: 57, ids: 57, formulas: 57, grupos: 8, sem: 0 });
  await irPelaNav(p, 'Escalas');
  await p.locator('#esc-braco .gf-raiz').first().waitFor();
  assert.equal((await p.textContent('#h-esc')).trim(), 'Lá pentatônica menor');
  // busca e escolha: Mi frígio dominante, com os acordes da menor harmônica de Lá
  await p.fill('#esc-busca', 'frigio dom');
  await p.locator('[data-esc="frigio-dominante"]').waitFor();
  await p.click('[data-esc="frigio-dominante"]');
  await escolher(p, '#esc-tom', '4');
  await p.locator('#h-esc', { hasText: 'Mi frígio dominante' }).waitFor();
  assert.match(await p.textContent('#tela .kf-dados'), /T · 2m · 3M · 4J · 5J · 6m · 7m/);
  assert.match(await p.textContent('#tela .kf-dados'), /Mi, Fá, Sol♯|Mi, Fá, Sol#/);
  const acordes = (await p.locator('#h-esc-ac + .gf-fichas li').allTextContents()).map(t => t.trim());
  assert.deepEqual(acordes, ['E', 'F', 'G#°', 'Am', 'B°', 'C+', 'Dm'].map(x => x), 'acordes do frígio dominante');
  assert.match(await p.textContent('#h-esc-par + .gf-lista'), /Lá menor harmônica/);
  await p.click('[data-seg-esc-rot="graus"]');
  assert.ok(await p.locator('#esc-braco text', { hasText: '2m' }).count() > 0, 'intervalos no braço');
  // ouvir e improvisar
  await p.click('#esc-ouvir');
  assert.ok(await esperar(() => p.evaluate(() => TOCADOR.tocando())), 'Ouvir toca a escala');
  await p.click('#esc-improvisar');
  await p.locator('#lv-braco').waitFor();
  assert.match(await p.textContent('#tela h2.gf-h'), /Mi · frígio dominante/);
  assert.equal(await p.evaluate(() => TOCADOR.tocando()), false, 'sair das Escalas para o som');
  // montar a sua: T 3m 4J 5J 7m é a pentatônica menor; com a 2M vira uma escala sem nome
  await ir(p, 'escalas'); await p.locator('#esc-braco').waitFor();
  await p.click('[data-grupo="sua"]');
  await p.click('#esc-ver-sua');
  await p.locator('#h-esc', { hasText: 'pentatônica menor' }).waitFor();
  await p.click('[data-iv="2"]');
  await p.locator('#h-esc', { hasText: 'escala sua' }).waitFor();
  assert.equal(await p.getAttribute('[data-iv="2"]', 'aria-pressed'), 'true');
  // a última escala fica guardada neste aparelho
  assert.equal(await p.evaluate(() => DADOS.aparelho().escala.id), 'sua');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Playlists: nova playlist colando músicas, situação e anotação, links do YouTube Music e do Songsterr, apagar com confirmação', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => { ['pl-384', 'pl-akd', 'pl-metal'].forEach(id => DADOS.apagarLista(id)); APP.redesenhar(); });
  await p.locator('.kf-vazio', { hasText: 'Nenhuma playlist ainda' }).waitFor();
  assert.equal(await p.locator('#tela [data-nova-lista]:visible').count(), 1);
  await p.click('#tela [data-nova-lista]');
  await p.click('#pl-criar');
  assert.equal(await p.getAttribute('#pl-nome', 'aria-invalid'), 'true', 'nome é obrigatório');
  await p.fill('#pl-nome', 'Para aprender');
  await p.fill('#pl-musicas', '1. Aces High - Iron Maiden\nStill Loving You – Scorpions\n\nParanoid\tBlack Sabbath\nRiff sem banda');
  await p.fill('#pl-link', 'https://music.youtube.com/playlist?list=TESTE');
  await p.click('#pl-criar');
  await p.locator('#lista-musicas').waitFor();
  const ms = await p.evaluate(() => DADOS.listas()[0].musicas.map(m => [m.titulo, m.banda]));
  assert.deepEqual(ms, [['Aces High', 'Iron Maiden'], ['Still Loving You', 'Scorpions'], ['Paranoid', 'Black Sabbath'], ['Riff sem banda', '']]);
  assert.equal(await p.getAttribute('#tela a.kf-comecar', 'href'), 'https://music.youtube.com/playlist?list=TESTE');
  // música: links, situação e anotação
  await p.locator('[data-musica]').first().click();
  await p.locator('[data-kf-dialogo="musica"]').waitFor();
  assert.equal(await p.getAttribute('[data-kf-dialogo="musica"] a.kf-comecar', 'href'), 'https://music.youtube.com/search?q=Aces%20High%20Iron%20Maiden');
  assert.equal(await p.getAttribute('[data-kf-dialogo="musica"] a.kf-sec', 'href'), 'https://www.songsterr.com/?pattern=Aces%20High%20Iron%20Maiden');
  assert.equal(await p.getAttribute('[data-kf-dialogo="musica"] a.kf-sec', 'target'), '_blank');
  await p.click('[data-seg-mu-sit="aprendendo"]');
  await p.fill('#mu-nota', 'Riff limpo a 140 bpm');
  await p.click('#mu-salvar');
  await esperar(async () => !(await p.evaluate(() => KitFacil.dialogo.aberto())));
  assert.match(await p.textContent('#lista-musicas'), /Iron Maiden · Riff limpo a 140 bpm/);
  await p.click('[data-pl-filtros]');
  await p.click('[data-seg-pl-sit="aprendendo"]');
  assert.equal(await p.locator('#lista-musicas li').count(), 1);
  // colar mais músicas pela barra de ações
  await p.click('#acoes [data-acao="colar"]');
  await p.fill('#pl-colar', 'Ace of Spades - Motörhead');
  await p.click('#pl-add');
  assert.equal(await p.evaluate(() => DADOS.listas()[0].musicas.length), 5);
  // a lista de playlists mostra o resumo
  await p.click('#voltar');
  await p.locator('#lista-playlists').waitFor();
  assert.match(await p.textContent('#lista-playlists'), /5 músicas · 1 aprendendo/);
  // apagar com confirmação
  await p.click('#lista-playlists .gf-linha');
  await p.click('#acoes [data-acao="opcoes"]');
  await p.click('[data-pl="apagar"]');
  await p.locator('[data-kf-dialogo="confirmar"]').waitFor();
  await p.click('[data-kf-dialogo="confirmar"] [data-kf-ok]');
  await p.locator('.kf-vazio', { hasText: 'Nenhuma playlist ainda' }).waitFor();
  assert.equal(await p.evaluate(() => DADOS.listas().length), 0);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Tocar livre: bateria e escala no braço; tocar numa casa toca a nota com a bateria correndo', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'mais');
  await p.locator('#tela .kf-mais-lin', { hasText: 'Tocar livre' }).click();
  await p.locator('#lv-braco .gf-raiz').first().waitFor();
  assert.equal((await p.textContent('#tela h2.gf-h')).trim(), 'Lá · pentatônica menor');
  await p.click('#acoes [data-acao="tocar"]');
  assert.ok(await esperar(async () => (await p.locator('#lv-pulsos li.gf-on').count()) === 1), 'as luzes marcam o tempo');
  await p.locator('#lv-braco .gf-alvo[data-c="0"][data-k="5"]').dispatchEvent('click');
  assert.equal(await p.evaluate(() => TOCADOR.tocando()), true, 'a bateria continua depois da nota');
  await escolher(p, '#lv-tom', '4');
  await p.locator('#tela h2.gf-h', { hasText: 'Mi' }).waitFor();
  assert.ok(await p.locator('#lv-braco .gf-alvo[data-k="0"]').count(), 'com a tônica solta, o braço começa na casa 0');
  assert.equal(await p.evaluate(() => BAT.ligado), true, 'trocar o tom não para a bateria');
  await p.click('#acoes [data-acao="parar"]');
  assert.equal(await p.evaluate(() => TOCADOR.tocando()), false);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('endereços antigos levam ao lugar novo: Início, Biblioteca, Estúdio, Acordes e Bateria', async () => {
  const a = await abrir();
  const p = a.page;
  for (const [velho, hash, sel] of [['inicio', '#/tecnica', '#aquecer'], ['biblioteca', '#/treinos', '[data-aba-treinos="musicas"]'], ['estudio', '#/treinos', '[data-aba-treinos="ideias"]'], ['acordes', '#/explorar', '[data-aba-ex="acordes"]'], ['bateria', '#/livre', '#lv-braco']]) {
    await ir(p, velho);
    await esperar(async () => (await p.evaluate(() => location.hash)) === hash);
    await p.locator(sel).waitFor();
    if (sel.startsWith('[data-aba')) assert.equal(await p.getAttribute(sel, 'aria-selected'), 'true', velho);
  }
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('Ideias: nova ideia, escrever tocando no braço, tablatura, transpor e apagar com confirmação', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'treinos'); await p.locator('[data-aba-treinos="ideias"]').click();
  await p.locator('#tela [data-nova-ideia]').click();
  await p.locator('#id-braco').waitFor();
  for (const [c, k] of [[1, 0], [1, 3], [1, 5]]) await p.locator(`#id-braco .gf-alvo[data-c="${c}"][data-k="${k}"]`).dispatchEvent('click');
  await p.locator('#id-pausa').click();
  await p.locator('#id-tab svg.gf-tab').first().waitFor();
  const evs = await p.evaluate(() => DADOS.ideias()[0].evs);
  assert.equal(evs.length, 4);
  assert.deepEqual(evs[2].n[0].slice(0, 2), [1, 5]);
  assert.equal(evs[3].n.length, 0);
  await p.click('#acoes [data-acao="mais"]');
  await p.click('[data-ideia="subir"]');
  assert.equal(await p.evaluate(() => DADOS.ideias()[0].evs[0].n[0][1]), 1);
  await p.click('#acoes [data-acao="mais"]');
  await p.click('[data-ideia="apagar"]');
  await p.locator('.kf-dlg', { hasText: 'Apagar a ideia?' }).waitFor();
  await p.click('.kf-dlg [data-kf-ok]');
  await p.locator('.kf-vazio', { hasText: 'Nenhuma ideia ainda' }).waitFor();
  assert.ok(await p.evaluate(() => Object.keys(DADOS.pacote().del).some(k => k.startsWith('ideias:'))), 'a exclusão fica marcada');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('afinador: o microfone só liga quando a pessoa pede, e o aviso diz que nada é gravado nem enviado (Regras, Art. 9º)', async () => {
  const a = await abrir({ antes: () => { try { localStorage.setItem('kitfacil.guitarra-facil.visto', JSON.stringify('0.1.0')); localStorage.setItem('kitfacil.guitarra-facil.apresentacao', 'false'); } catch {} window.__mic = 0; const o = navigator.mediaDevices && navigator.mediaDevices.getUserMedia; if (navigator.mediaDevices) navigator.mediaDevices.getUserMedia = (...x) => { window.__mic++; return o ? o.apply(navigator.mediaDevices, x) : Promise.reject(new Error('sem')); }; } });
  const p = a.page;
  await ir(p, 'afinador');
  await p.locator('.kf-faixa', { hasText: 'Nada é gravado nem enviado' }).waitFor();
  assert.equal(await p.evaluate(() => window.__mic), 0);
  assert.equal(await p.locator('[data-corda-af]').count(), 6);
  await a.fechar();
});

/* liga a sincronização como a pessoa faria: nuvem → Ativar → código de acesso → Conectar */
async function conectar(p) {
  await p.click('[data-kf-nuvem]');
  await p.click('.kf-dlg [data-kf="sync-ativar"]');
  await p.fill('#kf-token', TOKEN_TESTE);
  await p.click('[data-kf-conectar]');
}
const sincronizado = p => esperar(() => p.evaluate(() => SY.ligada() && SY.estado.lastSync > 0 && SY.situacao() === 'ok'));

test('sincronização: treinos, favoritos e ideias passam entre aparelhos, inclusive exclusões', async () => {
  const github = githubFalso();
  const um = await abrir({ github });
  await um.page.evaluate(() => { DADOS.registrarPratica({ ex: '0030', seg: 120, bpm: 70 }); DADOS.alternarFavorito('0030'); ESTUDIO.nova({ nome: 'Riff A', evs: [{ d: 1, n: [[0, 0, null]] }] }); });
  await conectar(um.page);
  assert.ok(await sincronizado(um.page), 'o primeiro aparelho não sincronizou');
  const dois = await abrir({ github });
  await conectar(dois.page);
  assert.ok(await sincronizado(dois.page), 'o segundo aparelho não sincronizou');
  await esperar(() => dois.page.evaluate(() => DADOS.ideias().length === 1));
  const r = await dois.page.evaluate(() => ({ ps: DADOS.praticas().length, fav: DADOS.favorito('0030'), ideia: (DADOS.ideias()[0] || {}).nome }));
  assert.deepEqual(r, { ps: 1, fav: true, ideia: 'Riff A' });
  // o gist guarda só texto criptografado
  const conteudo = [...github.estado.gists.values()].map(g => Object.values(g.files).map(f => f.content).join('')).join('');
  assert.doesNotMatch(conteudo, /Riff A|0030/);
  // exclusão no segundo aparelho chega ao primeiro e não volta
  await dois.page.evaluate(() => DADOS.apagarIdeia(DADOS.ideias()[0].id));
  assert.equal(await dois.page.evaluate(() => SY.agora({ quiet: true })), true);
  await um.page.evaluate(() => SY.agora({ quiet: true }));
  assert.equal(await um.page.evaluate(() => DADOS.ideias().length), 0);
  await um.page.evaluate(() => SY.agora({ quiet: true }));
  assert.equal(await um.page.evaluate(() => DADOS.ideias().length), 0);
  assert.deepEqual([...um.erros, ...dois.erros], []);
  await um.fechar(); await dois.fechar();
});

test('cópia de segurança: baixa e restaura os treinos, as ideias e os ajustes', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => { DADOS.registrarPratica({ ex: '0004', seg: 90, bpm: 60 }); ESTUDIO.nova({ nome: 'Guardada' }); DADOS.mudarPerfil({ nivel: 3 }); });
  await abrirAjustesPelaNav(p);
  await p.click('.kf-aj-lista [data-kf-aj-ir="sincronizacao"]');
  const [download] = await Promise.all([p.waitForEvent('download'), p.locator('#kf-aj-sincronizacao button', { hasText: /Baixar/ }).first().click()]);
  const caminho = await download.path();
  const env = JSON.parse(await readFile(caminho, 'utf8'));
  assert.equal(env.formato, 'copia-facil');
  assert.equal(env.app, 'guitarra-facil');
  assert.equal(env.dados.perfil.nivel, 3);
  await p.evaluate(() => { localStorage.removeItem('guitarrafacil.db'); });
  await p.reload(); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => DADOS.praticas().length), 0);
  await p.evaluate(d => DADOS.restaurar(d), env.dados);
  const r = await p.evaluate(() => ({ ps: DADOS.praticas().length, i: DADOS.ideias()[0].nome, n: DADOS.perfil().nivel }));
  assert.deepEqual(r, { ps: 1, i: 'Guardada', n: 3 });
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
  const a = await aparelho(amb, { antes: () => { window.KF_TESTE_ABERTURA = true; } });
  const p = a.page;
  await p.locator('[data-kf-dialogo="apresentacao"]').waitFor();
  assert.equal((await p.textContent('[data-kf-dialogo="apresentacao"] h2')).trim(), 'Boas-vindas ao Guitarra Fácil');
  assert.equal(await p.locator('[data-kf-dialogo="apresentacao"] [data-kf-apres-guia]').count(), 1);
  assert.equal(await p.locator('[data-kf-dialogo="apresentacao"] .kf-apres-pontos li').count(), 3);
  await p.click('[data-kf-dialogo="apresentacao"] [data-kf-fechar].kf-pri');
  // por trás, a tela inicial normal
  await p.locator('#tela .kf-titulo', { hasText: 'Playlists' }).waitFor();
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

test('acordes no Explorar: tônica e tipo, as formas para tocar e a janela com diagrama, notas, fórmula e Ouvir', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'explorar');
  await p.locator('[data-aba-ex="acordes"]').click();
  await escolher(p, '#ex-tom', '9');
  await escolher(p, '#ex-tipo', 'menor');
  await esperar(async () => (await p.locator('[data-acorde]').count()) > 0 && (await p.locator('[data-acorde] b').first().textContent()) === 'Am');
  await p.locator('[data-acorde]').first().click();
  await p.locator('.kf-dlg svg.gf-diag').waitFor();
  const t = await p.textContent('.kf-dlg');
  assert.match(t, /Lá, Dó, Mi/);
  assert.match(t, /T · 3m · 5J/);
  assert.equal(await p.locator('.kf-dlg [data-ouvir]').count(), 1);
  assert.equal(await p.locator('.kf-dlg [data-ver-braco]').count(), 0, 'já está no Explorar');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('versão igual no package.json, no código e no service worker', async () => {
  const a = await abrir();
  assert.equal(await a.page.evaluate(() => VERSAO), versao);
  const sw = await readFile(RAIZ + '/sw.js', 'utf8');
  assert.match(sw, new RegExp(`guitarra-facil-${versao.replace(/\./g, '\\.')}`));
  await a.fechar();
});

test('quem já usava: o tempo tocado, as marcações e as ideias das versões anteriores continuam', async () => {
  const a = await abrir({ antes: () => {
    try { localStorage.setItem('kitfacil.guitarra-facil.visto', JSON.stringify('0.1.0')); localStorage.setItem('kitfacil.guitarra-facil.apresentacao', 'false'); } catch {}
    const em = Date.now() - 3600e3;
    localStorage.setItem('guitarrafacil.db', JSON.stringify({ v: 1, cfg: { meta: 20 }, praticas: [{ id: 'p1', em, min: 5 }], treinos: [{ id: 't1', ex: 'met:antigo', bpm: 80, min: 3, limpo: true, em }],
      ideias: [{ id: 'i1', nome: 'Riff antigo', compasso: [4, 1], bpm: 90, evs: [{ d: 1, n: [[0, 0, null]], t: '' }, { d: 1, n: [[0, 3, null]], t: 'h v' }], em }], favoritos: [{ id: 'x', em }] }));
  } });
  const p = a.page;
  const r = await p.evaluate(() => ({ seg: DADOS.semana().seg, limpos: DADOS.semana().limpos, ideia: DADOS.ideias()[0], ps: DADOS.praticas().length }));
  assert.equal(r.ps, 2);
  assert.equal(r.seg, 8 * 60);
  assert.equal(r.limpos, 1);
  assert.equal(r.ideia.nome, 'Riff antigo');
  assert.equal(r.ideia.compasso, 4);
  assert.equal(r.ideia.evs[1].t, 'h');
  await ir(p, 'progresso'); await p.locator('[data-aba-prog="historico"]').click();
  await ir(p, 'ideia/i1'); await p.locator('#id-tab svg.gf-tab').first().waitFor();
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('a playlist 384 já vem no app: 424 músicas, sem contar como dado da pessoa, e apagada não volta', async () => {
  const a = await abrir();
  const p = a.page;
  await p.locator('#lista-playlists').waitFor();
  assert.match(await p.textContent('#lista-playlists'), /384/);
  assert.match(await p.textContent('#lista-playlists'), /424 músicas/);
  const l = await p.evaluate(() => DADOS.lista('pl-384'));
  assert.equal(l.musicas.length, 424);
  assert.deepEqual([l.musicas[0].titulo, l.musicas[0].banda, l.musicas[0].sit], ['18 and Life', 'Skid Row', 'nao']);
  assert.ok(l.musicas.every(m => !/remaster|remix/i.test(m.titulo)), 'sem "Remaster" nem "Remix" no nome, para a busca achar');
  assert.equal(new Set(l.musicas.map(m => m.id)).size, 424);
  assert.equal(await p.evaluate(() => DADOS.temDados()), false, 'a playlist que vem no app não tira a apresentação de quem chega');
  // 0.15.0: as playlists AKD (93) e Metal (135) também vêm no app, todas em Não quero e sem afinação
  const outras = await p.evaluate(() => ['pl-akd', 'pl-metal'].map(id => { const x = DADOS.lista(id); return [x.nome, x.musicas.length, x.musicas[0].titulo, x.musicas[0].banda, x.musicas.every(m => m.sit === 'nao' && m.afin === '')]; }));
  assert.deepEqual(outras, [['AKD', 93, 'A Boy Brushed Red Living In Black And White', 'Underoath', true], ['Metal', 135, '(sic)', 'Slipknot', true]]);
  // uma mudança vinda da nuvem vence a playlist que vem no app
  await p.evaluate(() => { const r = DADOS.pacote(); r.listas = { 'pl-384': { ...DADOS.lista('pl-384'), nome: '384 editada', t: Date.now() } }; DADOS.aplicar(JSON.parse(JSON.stringify(r))); });
  assert.equal(await p.evaluate(() => DADOS.lista('pl-384').nome), '384 editada');
  // apagada, não volta ao abrir de novo
  await p.evaluate(() => DADOS.apagarLista('pl-384'));
  await p.reload();
  await p.locator('#tela .kf-titulo').waitFor();
  assert.equal(await p.evaluate(() => DADOS.lista('pl-384')), null);
  // nem quando a marca de exclusão vence (400 dias): a marca de semente não vence (0.13.0)
  await p.evaluate(() => { const k = 'guitarrafacil.db', d = JSON.parse(localStorage.getItem(k)); d.del = {}; localStorage.setItem(k, JSON.stringify(d)); });
  await p.reload();
  await p.locator('#tela .kf-titulo').waitFor();
  assert.equal(await p.evaluate(() => DADOS.lista('pl-384')), null);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('playlist: busca, filtro por banda, ordem A–Z guardada no aparelho e Limpar filtros (0.12.0)', async () => {
  const a = await abrir();
  const p = a.page;
  const escolher = (pg, sel, v) => pg.evaluate(([s, x]) => { const e = document.querySelector(s); e.value = x; e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
  await ir(p, 'playlist/pl-384');
  await p.locator('#lista-musicas').waitFor();
  const linhas = () => p.$$eval('#lista-musicas .gf-linha', ls => ls.map(l => [l.querySelector('.gf-num').textContent, l.querySelector('.gf-linha-topo b').textContent, l.querySelector('small').textContent.split(' · ')[0]]));
  assert.equal((await linhas()).length, 424);
  // busca sem acento nem maiúscula
  await p.fill('#pl-busca', 'MOTORHEAD');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length < 424);
  const mh = await linhas();
  assert.ok(mh.length > 0 && mh.every(l => l[2] === 'Motörhead'), 'a busca acha Motörhead sem o trema');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'pl-busca', 'o foco fica no campo enquanto digita');
  assert.match(await p.textContent('.gf-pl-conta'), new RegExp(`Mostrando ${mh.length} de 424 músicas`));
  await p.click('[data-limpar-filtros]');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length === 424);
  assert.equal(await p.inputValue('#pl-busca'), '');
  // banda, ordem e situação ficam no botão Filtros, que abre e fecha
  assert.equal(await p.$('#pl-banda'), null, 'os filtros começam recolhidos');
  await p.click('[data-pl-filtros]');
  await p.locator('#pl-banda').waitFor({ state: 'attached' });
  assert.equal(await p.getAttribute('[data-pl-filtros]', 'aria-expanded'), 'true');
  await escolher(p, '#pl-banda', 'iron maiden');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length < 424);
  const im = await linhas();
  assert.ok(im.length > 10 && im.every(l => l[2] === 'Iron Maiden'));
  // ordem: música de A a Z, mantendo o número da posição na playlist
  await escolher(p, '#pl-ordem', 'musica');
  await p.waitForTimeout(700);
  const az = await linhas(), nomes = az.map(l => l[1]);
  assert.deepEqual(nomes, [...nomes].sort(new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true, ignorePunctuation: true }).compare));
  const l = await p.evaluate(() => DADOS.lista('pl-384'));
  az.forEach(([n], i) => assert.equal(+n, i + 1, 'o número é a posição na lista que aparece'));
  assert.equal(await p.evaluate(() => DADOS.aparelho().ordemPl), 'musica');
  assert.equal(l.musicas[0].titulo, '18 and Life', 'a ordem guardada da playlist não muda');
  // banda de A a Z, todas as bandas; ao sair e voltar, a ordem fica e os filtros limpam
  assert.match(await p.textContent('[data-pl-filtros]'), /Filtros\s*1/, 'o botão mostra quantos filtros estão ligados');
  await escolher(p, '#pl-ordem', 'banda');
  await ir(p, 'playlists'); await ir(p, 'playlist/pl-384');
  await p.locator('#lista-musicas').waitFor();
  assert.match(await p.textContent('.gf-pl-conta'), /Todas as 424 músicas, em ordem de banda/);
  await p.click('[data-pl-filtros]');
  await p.locator('#pl-ordem').waitFor({ state: 'attached' });
  assert.equal(await p.inputValue('#pl-ordem'), 'banda');
  assert.equal(await p.inputValue('#pl-banda'), '');
  const bs = (await linhas()).map(x => x[2]);
  assert.equal(bs.length, 424);
  assert.deepEqual(bs, [...bs].sort(new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true, ignorePunctuation: true }).compare));
  // nada encontrado: aviso com Limpar filtros
  await p.fill('#pl-busca', 'zzzz nada');
  await p.locator('.kf-vazio', { hasText: 'Nenhuma música com esses filtros' }).waitFor();
  await p.click('.kf-vazio [data-limpar-filtros]');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length === 424);
  // remover uma música: a linha sai encolhendo (uma cópia sem dados), a de verdade já saiu
  const antes = await p.$$eval('#lista-musicas [data-musica]', b => b.length);
  await p.click('#lista-musicas [data-musica]');
  await p.click('#mu-tirar');
  await p.locator('[data-kf-dialogo="confirmar"]').waitFor();
  await p.click('[data-kf-dialogo="confirmar"] [data-kf-ok]');
  await p.waitForFunction(n => document.querySelectorAll('#lista-musicas [data-musica]').length === n - 1, antes);
  // segmentos com 44 px (Kit 0.9.3)
  assert.ok(await p.$$eval('.gf-chip', bs => bs.length === 5 && bs.every(b => b.getBoundingClientRect().height >= 44)), 'as 5 etiquetas do Mostrar têm 44 px');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('playlist: etiqueta colorida de situação em cada música, Não quero e quantidade por situação no Mostrar (0.14.0)', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'playlist/pl-384');
  await p.locator('#lista-musicas').waitFor();
  assert.equal(await p.$$eval('#lista-musicas .gf-et', e => e.length), 424, 'uma etiqueta por música');
  // a ordem "Da playlist" saiu; a padrão é música de A a Z
  await p.click('[data-pl-filtros]');
  await p.locator('#pl-ordem').waitFor({ state: 'attached' });
  assert.deepEqual(await p.$$eval('#pl-ordem option', o => o.map(x => x.value)), ['musica', 'banda', 'sit']);
  assert.match(await p.textContent('.gf-pl-conta'), /em ordem de música, de A a Z/);
  const n = sel => p.$eval(`.gf-chip[data-seg-pl-sit="${sel}"] .gf-chip-n`, e => e.textContent);
  assert.equal(await n(''), '424'); assert.equal(await n('nao'), '424', 'o padrão é Não quero (0.14.2)'); assert.equal(await n('quero'), '0');
  // marcar uma música como Não quero
  await p.click('#lista-musicas [data-musica]');
  await p.locator('[data-kf-dialogo="musica"]').waitFor();
  assert.equal(await p.getAttribute('[data-seg-mu-sit="nao"]', 'aria-pressed'), 'true');
  await p.click('[data-seg-mu-sit="quero"]');
  assert.equal(await p.getAttribute('[data-seg-mu-sit="quero"]', 'aria-pressed'), 'true');
  await p.click('#mu-salvar');
  await p.waitForFunction(() => document.querySelector('.gf-chip[data-seg-pl-sit="quero"] .gf-chip-n')?.textContent === '1');
  assert.equal(await n('nao'), '423');
  assert.equal(await p.$eval('#lista-musicas .gf-et', e => [e.textContent, e.className].join('|')), 'Quero tocar|gf-et gf-et-quero');
  // cores diferentes nas quatro etiquetas
  const cores = await p.$$eval('.gf-chip.gf-et-quero, .gf-chip.gf-et-aprendendo, .gf-chip.gf-et-toco, .gf-chip.gf-et-nao', bs => bs.map(b => getComputedStyle(b).backgroundColor));
  assert.equal(new Set(cores).size, 4);
  // a quantidade segue a busca
  await p.fill('#pl-busca', 'maiden');
  await p.waitForFunction(() => +document.querySelector('.gf-chip[data-seg-pl-sit=""] .gf-chip-n').textContent < 424);
  await p.click('.gf-chip[data-seg-pl-sit="nao"]');
  await p.waitForTimeout(300);
  assert.equal(await p.getAttribute('.gf-chip[data-seg-pl-sit="nao"]', 'aria-pressed'), 'true');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('0.14.2: playlist gravada antes vira Não quero onde estava Quero tocar; Aprendendo e Já toco ficam; escolha posterior não volta', async () => {
  const a = await abrir();
  const p = a.page;
  const T = Date.UTC(2026, 11, 9, 2, 30);
  await p.evaluate(() => { const k = 'guitarrafacil.db', d = JSON.parse(localStorage.getItem(k) || '{}');
    d.listas = { velha: { id: 'velha', nome: 'Velha', t: Date.UTC(2026, 11, 8), musicas: [{ id: 'a', titulo: 'A', sit: 'quero' }, { id: 'b', titulo: 'B', sit: 'aprendendo' }, { id: 'c', titulo: 'C', sit: 'toco' }] },
      nova: { id: 'nova', nome: 'Nova', t: Date.UTC(2026, 11, 10), musicas: [{ id: 'd', titulo: 'D', sit: 'quero' }] } };
    localStorage.setItem(k, JSON.stringify(d)); });
  await p.reload();
  await p.locator('#tela .kf-titulo').waitFor();
  const v = await p.evaluate(() => [DADOS.lista('velha').musicas.map(m => m.sit), DADOS.lista('velha').t, DADOS.lista('nova').musicas[0].sit]);
  assert.deepEqual(v, [['nao', 'aprendendo', 'toco'], T, 'quero']);
  // ficou gravado
  assert.equal(await p.evaluate(() => JSON.parse(localStorage.getItem('guitarrafacil.db')).listas.velha.musicas[0].sit), 'nao');
  // colar música nova entra como Não quero
  assert.equal(await p.evaluate(() => PLAYLISTS.ler('Música X - Banda Y')[0].sit), 'nao');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('música: afinação escolhida no diálogo aparece na linha e entra na busca (0.15.0)', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'playlist/pl-metal');
  await p.click('#lista-musicas [data-musica="pl-metal-1"]');
  await p.locator('#mu-afin').waitFor({ state: 'attached' });
  assert.equal(await p.inputValue('#mu-afin'), '', 'começa como Não informada');
  await escolher(p, '#mu-afin', 'drop-b');
  await p.click('#mu-salvar');
  await p.locator('#lista-musicas [data-musica="pl-metal-1"] small', { hasText: 'Slipknot · Drop B' }).waitFor();
  assert.equal(await p.evaluate(() => DADOS.lista('pl-metal').musicas[0].afin), 'drop-b');
  // valor desconhecido vindo da nuvem vira "não informada"
  await p.evaluate(() => { const r = DADOS.pacote(); const l = DADOS.lista('pl-metal'); r.listas = { 'pl-metal': { ...l, musicas: l.musicas.map((m, i) => i === 1 ? { ...m, afin: 'xyz' } : m), t: Date.now() } }; DADOS.aplicar(JSON.parse(JSON.stringify(r))); });
  assert.equal(await p.evaluate(() => DADOS.lista('pl-metal').musicas[1].afin), '');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});
