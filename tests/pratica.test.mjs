/* Guitarra Fácil · prática: treinos, aquecimento, técnica, escalas, sincronização e cópia. Cada teste confere um artigo do Código ou das Regras do app. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { abrir, ir, esperar, conferirTopo, sessaoCurta, conectar, sincronizado, githubFalso, irPelaNav, escolher } from './apoio.mjs';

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

test('Escalas: braço inteiro de 24 casas em vista isométrica; a afinação muda as notas (0.17.0)', async () => {
  const a = await abrir();
  const p = a.page;
  await ir(p, 'escalas'); await p.locator('#esc-braco .gf-iso-nota').first().waitFor();
  const casas = await p.evaluate(() => Math.max(...[...document.querySelectorAll('#esc-braco .gf-iso-nota')].map(g => +g.dataset.k)));
  assert.ok(casas >= 22, `notas até a casa ${casas}`);
  const mapa = () => p.evaluate(() => [...document.querySelectorAll('#esc-braco .gf-iso-nota')].map(g => g.dataset.c + ':' + g.dataset.k).join());
  const m0 = await mapa();
  await escolher(p, '#esc-afin', 'drop-d');
  await esperar(async () => (await mapa()) !== m0);
  assert.equal(await p.evaluate(() => DADOS.perfil().afin), 'drop-d');
  assert.notEqual(await mapa(), m0, 'Drop D muda as notas da 6ª corda');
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

test('treino: no fim o som para e "Saiu limpo?" aparece na própria tela, sem janela', async () => {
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

test('Escalas: 57 em oito grupos, no braço; tom, intervalos, acordes, parentes, busca, ouvir e montar a sua', async () => {
  const a = await abrir();
  const p = a.page;
  const cat = await p.evaluate(() => ({ n: TEORIA.ESCALAS.length, ids: new Set(TEORIA.ESCALAS.map(e => e.id)).size, formulas: new Set(TEORIA.ESCALAS.map(e => e.s.join())).size, grupos: TEORIA.GRUPOS_ESCALA.length, sem: TEORIA.ESCALAS.filter(e => !TEORIA.GRUPOS_ESCALA.some(g => g[0] === e.grupo) || e.s[0] !== 0).length }));
  assert.deepEqual(cat, { n: 57, ids: 57, formulas: 57, grupos: 8, sem: 0 });
  await irPelaNav(p, 'Escalas');
  await p.locator('#esc-braco .gf-iso-raiz').first().waitFor();
  assert.equal((await p.textContent('#h-esc')).trim(), 'Lá pentatônica menor');
  // busca e escolha: Mi frígio dominante, com os acordes da menor harmônica de Lá
  await p.click('#esc-abrir');
  await p.fill('[data-kf-dialogo="escalas"] #esc-busca', 'frigio dom');
  await p.locator('[data-kf-dialogo="escalas"] [data-esc="frigio-dominante"]').waitFor();
  await p.click('[data-kf-dialogo="escalas"] [data-esc="frigio-dominante"]');
  await escolher(p, '#esc-tom', '4');
  await p.locator('#h-esc', { hasText: 'Mi frígio dominante' }).waitFor();
  assert.match(await p.textContent('#tela .kf-dados'), /T · 2m · 3M · 4J · 5J · 6m · 7m/);
  assert.match(await p.textContent('#tela .kf-dados'), /Mi, Fá, Sol♯|Mi, Fá, Sol#/);
  const acordes = (await p.locator('#h-esc-ac + .gf-fichas li').allTextContents()).map(t => t.trim());
  assert.deepEqual(acordes, ['E', 'F', 'G#°', 'Am', 'B°', 'C+', 'Dm'].map(x => x), 'acordes do frígio dominante');
  assert.match(await p.textContent('#h-esc-par + .gf-fichas'), /Lá menor harmônica/);
  await p.click('[data-seg-esc-rot="graus"]');
  assert.ok(await p.locator('#esc-braco text', { hasText: '2m' }).count() > 0, 'intervalos no braço');
  await p.click('#esc-ouvir');
  assert.ok(await esperar(() => p.evaluate(() => TOCADOR.tocando())), 'Ouvir toca a escala');
  assert.equal(await p.locator('#esc-improvisar').count(), 0, 'o Tocar livre saiu na 0.16.0');
  // montar a sua: T 3m 4J 5J 7m é a pentatônica menor; com a 2M vira uma escala sem nome
  await ir(p, 'escalas'); await p.locator('#esc-braco').waitFor();
  await p.click('#esc-abrir');
  await p.click('[data-kf-dialogo="escalas"] [data-grupo="sua"]');
  await p.click('[data-kf-dialogo="escalas"] #esc-ver-sua');
  await p.locator('#h-esc', { hasText: 'pentatônica menor' }).waitFor();
  await p.click('#esc-abrir');
  await p.click('[data-kf-dialogo="escalas"] [data-iv="2"]');
  await p.locator('#h-esc', { hasText: 'escala sua' }).waitFor();
  assert.equal(await p.getAttribute('[data-kf-dialogo="escalas"] [data-iv="2"]', 'aria-pressed'), 'true');
  // a última escala fica guardada neste aparelho
  assert.equal(await p.evaluate(() => DADOS.aparelho().escala.id), 'sua');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('sincronização: treinos, favoritos e a playlist passam entre aparelhos', async () => {
  const github = githubFalso();
  const um = await abrir({ github });
  await um.page.evaluate(() => { DADOS.registrarPratica({ ex: '0030', seg: 120, bpm: 70 }); DADOS.alternarFavorito('0030'); const l = DADOS.lista(DADOS.UNICA); l.musicas[0].sit = 'toco'; DADOS.salvarLista(l); });
  await conectar(um.page);
  assert.ok(await sincronizado(um.page), 'o primeiro aparelho não sincronizou');
  const dois = await abrir({ github });
  await conectar(dois.page);
  assert.ok(await sincronizado(dois.page), 'o segundo aparelho não sincronizou');
  await esperar(() => dois.page.evaluate(() => DADOS.praticas().length === 1));
  const r = await dois.page.evaluate(() => ({ ps: DADOS.praticas().length, fav: DADOS.favorito('0030'), toco: DADOS.lista(DADOS.UNICA).musicas.filter(m => m.sit === 'toco').length, listas: DADOS.listas().length }));
  assert.deepEqual(r, { ps: 1, fav: true, toco: 1, listas: 1 });
  // o gist guarda só texto criptografado
  const conteudo = [...github.estado.gists.values()].map(g => Object.values(g.files).map(f => f.content).join('')).join('');
  assert.doesNotMatch(conteudo, /Skid Row|0030/);
  assert.deepEqual([...um.erros, ...dois.erros], []);
  await um.fechar(); await dois.fechar();
});

test('cópia de segurança: o pacote guarda e restaura os treinos e o perfil (sem a tela de Ajustes desde a 0.17.0)', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => { DADOS.registrarPratica({ ex: '0004', seg: 90, bpm: 60 }); DADOS.mudarPerfil({ nivel: 3 }); });
  const env = await p.evaluate(() => ({ formato: 'copia-facil', app: 'guitarra-facil', dados: DADOS.pacote() }));
  assert.equal(env.formato, 'copia-facil');
  assert.equal(env.app, 'guitarra-facil');
  assert.equal(env.dados.perfil.nivel, 3);
  await p.evaluate(() => { localStorage.removeItem('guitarrafacil.db'); });
  await p.reload(); await p.waitForTimeout(300);
  assert.equal(await p.evaluate(() => DADOS.praticas().length), 0);
  await p.evaluate(d => DADOS.restaurar(d), env.dados);
  const r = await p.evaluate(() => ({ ps: DADOS.praticas().length, n: DADOS.perfil().nivel }));
  assert.deepEqual(r, { ps: 1, n: 3 });
  await a.fechar();
});

test('quem já usava: o tempo tocado e as marcações das versões anteriores continuam', async () => {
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
  assert.deepEqual(a.erros, []);
  await a.fechar();
});
