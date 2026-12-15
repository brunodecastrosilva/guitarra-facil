/* Guitarra Fácil · a playlist: uma só, com todas as músicas (0.16.0), busca, filtros, ordem, situação e afinação.
   Cada teste confere um artigo das Regras do app (Art. 8º). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrir, ir, esperar, escolher } from './apoio.mjs';

test('uma playlist só, já no app: as 589 músicas das playlists 384, AKD e Metal, sem repetir e sem contar como dado da pessoa (0.16.0)', async () => {
  const a = await abrir();
  const p = a.page;
  await p.locator('#lista-musicas').waitFor();
  const r = await p.evaluate(() => { const l = DADOS.lista(DADOS.UNICA); return { listas: DADOS.listas().map(x => x.id), nome: l.nome, n: l.musicas.length, ids: new Set(l.musicas.map(m => m.id)).size, chaves: new Set(l.musicas.map(DADOS.chaveMusica)).size,
    nao: l.musicas.every(m => m.sit === 'nao' && m.afin === ''), remaster: l.musicas.some(m => /remaster|remix/i.test(m.titulo)), primeira: [l.musicas[0].titulo, l.musicas[0].banda], sic: l.musicas.some(m => m.titulo === '(sic)'), akd: l.musicas.some(m => m.titulo === 'Papercut') }; });
  assert.deepEqual(r, { listas: ['pl-todas'], nome: 'Minha playlist', n: 589, ids: 589, chaves: 589, nao: true, remaster: false, primeira: ['18 and Life', 'Skid Row'], sic: true, akd: true });
  assert.equal(await p.evaluate(() => DADOS.temDados()), false, 'a playlist que vem no app não tira a apresentação de quem chega');
  assert.equal(await p.locator('#tela [data-nova-lista]').count(), 0, 'sem Nova playlist');
  await p.click('#acoes [data-acao="opcoes"]');
  assert.deepEqual(await p.locator('[data-pl]').evaluateAll(bs => bs.map(b => b.dataset.pl)), ['renomear'], 'a playlist não se apaga');
  await p.keyboard.press('Escape');
  // uma playlist que chega da nuvem (de um aparelho ainda antigo) entra na única: a escolha vale e a repetida não duplica
  await p.evaluate(() => { const r = DADOS.pacote(); r.listas = { 'pl-akd': { id: 'pl-akd', nome: 'AKD', t: Date.now(), musicas: [{ id: 'x1', titulo: 'Papercut', banda: 'Linkin Park', sit: 'toco', afin: 'drop-d', nota: 'solo' }, { id: 'x2', titulo: 'Nova Faixa', banda: 'Banda Nova', sit: 'nao' }] } }; DADOS.aplicar(JSON.parse(JSON.stringify(r))); });
  const j = await p.evaluate(() => { const l = DADOS.lista(DADOS.UNICA), pc = l.musicas.filter(m => m.titulo === 'Papercut'); return { listas: DADOS.listas().length, n: l.musicas.length, pc: pc.map(m => [m.sit, m.afin, m.nota]), del: !!DADOS.pacote().del['listas:pl-akd'] }; });
  assert.deepEqual(j, { listas: 1, n: 590, pc: [['toco', 'drop-d', 'solo']], del: true });
  // apagada a marca de exclusão, a playlist que veio no app não volta: a semente fica marcada
  await p.reload(); await p.locator('#lista-musicas').waitFor();
  assert.equal(await p.evaluate(() => DADOS.listas().length), 1);
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('quem tinha várias playlists: tudo entra na única, com situação, afinação e anotação; a 0.14.2 ainda converte Quero tocar das antigas', async () => {
  const a = await abrir();
  const p = a.page;
  await p.evaluate(() => { const k = 'guitarrafacil.db', d = JSON.parse(localStorage.getItem(k) || '{}');
    d.listas = { velha: { id: 'velha', nome: 'Velha', t: Date.UTC(2026, 11, 8, 12), musicas: [{ id: 'a', titulo: 'Aces High', banda: 'Iron Maiden', sit: 'quero' }, { id: 'b', titulo: 'B', sit: 'aprendendo', nota: 'riff' }, { id: 'c', titulo: 'C', sit: 'toco' }] },
      nova: { id: 'nova', nome: 'Nova', t: Date.UTC(2026, 11, 10), musicas: [{ id: 'd', titulo: 'D', sit: 'quero', afin: 'drop-c' }, { id: 'e', titulo: 'aces high', banda: 'IRON MAIDEN', sit: 'nao', nota: 'solo' }] } };
    localStorage.setItem(k, JSON.stringify(d)); });
  await p.reload();
  await p.locator('#lista-musicas').waitFor();
  const v = await p.evaluate(() => { const l = DADOS.lista(DADOS.UNICA); const s = t => { const m = l.musicas.filter(x => x.titulo.toLowerCase() === t.toLowerCase()); return m.map(x => [x.sit, x.afin, x.nota]); };
    return { listas: DADOS.listas().length, aces: s('Aces High'), b: s('B'), c: s('C'), d: s('D'), t: l.t }; });
  assert.deepEqual(v, { listas: 1, aces: [['nao', '', 'solo']], b: [['aprendendo', '', 'riff']], c: [['toco', '', '']], d: [['quero', 'drop-c', '']], t: Date.UTC(2026, 11, 10) });
  // colar música nova entra como Não quero; a que já está na playlist não entra de novo
  assert.equal(await p.evaluate(() => PLAYLISTS.ler('Música X - Banda Y')[0].sit), 'nao');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('música: colar, links do YouTube Music e do Songsterr, situação, afinação e anotação (0.15.0)', async () => {
  const a = await abrir();
  const p = a.page;
  await p.locator('#lista-musicas').waitFor();
  const n0 = await p.evaluate(() => DADOS.lista(DADOS.UNICA).musicas.length);
  await p.click('#acoes [data-acao="colar"]');
  await p.fill('#pl-colar', '1. Faixa Nova - Banda Teste\nAces High – Iron Maiden\n\nOutra Nova\tBanda Teste');
  await p.click('#pl-add');
  await esperar(async () => !(await p.evaluate(() => KitFacil.dialogo.aberto())));
  const ms = await p.evaluate(n => DADOS.lista(DADOS.UNICA).musicas.slice(n).map(m => [m.titulo, m.banda]), n0);
  assert.deepEqual(ms, [['Faixa Nova', 'Banda Teste'], ['Outra Nova', 'Banda Teste']], 'Aces High já estava');
  await p.fill('#pl-busca', 'banda teste');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length === 2);
  await p.locator('[data-musica]').first().click();
  await p.locator('[data-kf-dialogo="musica"]').waitFor();
  assert.equal(await p.getAttribute('[data-kf-dialogo="musica"] a.kf-comecar', 'href'), 'https://music.youtube.com/search?q=Faixa%20Nova%20Banda%20Teste');
  assert.equal(await p.getAttribute('[data-kf-dialogo="musica"] a.kf-sec', 'href'), 'https://www.songsterr.com/?pattern=Faixa%20Nova%20Banda%20Teste');
  assert.equal(await p.getAttribute('[data-kf-dialogo="musica"] a.kf-sec', 'target'), '_blank');
  await p.locator('#mu-afin').waitFor({ state: 'attached' });
  assert.equal(await p.inputValue('#mu-afin'), '', 'começa como Não informada');
  await p.click('[data-seg-mu-sit="aprendendo"]');
  await escolher(p, '#mu-afin', 'drop-b');
  await p.fill('#mu-nota', 'Riff limpo a 140 bpm');
  await p.click('#mu-salvar');
  await p.locator('#lista-musicas small', { hasText: 'Banda Teste · Riff limpo a 140 bpm' }).waitFor();
  assert.equal((await p.locator('#lista-musicas .gf-et-afin').first().textContent()).trim(), 'Drop B', 'afinação em etiqueta (0.17.0)');
  // a afinação entra na busca
  await p.fill('#pl-busca', 'drop b');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length === 1);
  // valor desconhecido vindo da nuvem vira "não informada"
  await p.evaluate(() => { const r = DADOS.pacote(); const l = DADOS.lista(DADOS.UNICA); r.listas = { [l.id]: { ...l, musicas: l.musicas.map((m, i) => i === 1 ? { ...m, afin: 'xyz' } : m), t: Date.now() } }; DADOS.aplicar(JSON.parse(JSON.stringify(r))); });
  assert.equal(await p.evaluate(() => DADOS.lista(DADOS.UNICA).musicas[1].afin), '');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});

test('playlist: busca, filtro por banda, ordem A–Z guardada no aparelho e Limpar filtros (0.12.0)', async () => {
  const a = await abrir();
  const p = a.page;
  const escolher = (pg, sel, v) => pg.evaluate(([s, x]) => { const e = document.querySelector(s); e.value = x; e.dispatchEvent(new Event('change', { bubbles: true })); }, [sel, v]);
  await ir(p, 'playlists');
  await p.locator('#lista-musicas').waitFor();
  const linhas = () => p.$$eval('#lista-musicas .gf-linha', ls => ls.map(l => [l.querySelector('.gf-num').textContent, l.querySelector('.gf-linha-topo b').textContent, l.querySelector('small').textContent.split(' · ')[0]]));
  assert.equal((await linhas()).length, 589);
  // busca sem acento nem maiúscula
  await p.fill('#pl-busca', 'MOTORHEAD');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length < 589);
  const mh = await linhas();
  assert.ok(mh.length > 0 && mh.every(l => l[2] === 'Motörhead'), 'a busca acha Motörhead sem o trema');
  assert.equal(await p.evaluate(() => document.activeElement.id), 'pl-busca', 'o foco fica no campo enquanto digita');
  assert.match(await p.textContent('.gf-pl-conta'), new RegExp(`Mostrando ${mh.length} de 589 músicas`));
  await p.click('[data-limpar-filtros]');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length === 589);
  assert.equal(await p.inputValue('#pl-busca'), '');
  // banda, ordem e situação ficam no botão Filtros, que abre e fecha
  assert.equal(await p.$('#pl-banda'), null, 'os filtros começam recolhidos');
  await p.click('[data-pl-filtros]');
  await p.locator('#pl-banda').waitFor({ state: 'attached' });
  assert.equal(await p.getAttribute('[data-pl-filtros]', 'aria-expanded'), 'true');
  await escolher(p, '#pl-banda', 'iron maiden');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length < 589);
  const im = await linhas();
  assert.ok(im.length > 10 && im.every(l => l[2] === 'Iron Maiden'));
  // ordem: música de A a Z, mantendo o número da posição na playlist
  await escolher(p, '#pl-ordem', 'musica');
  await p.waitForTimeout(700);
  const az = await linhas(), nomes = az.map(l => l[1]);
  assert.deepEqual(nomes, [...nomes].sort(new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true, ignorePunctuation: true }).compare));
  const l = await p.evaluate(() => DADOS.lista(DADOS.UNICA));
  az.forEach(([n], i) => assert.equal(+n, i + 1, 'o número é a posição na lista que aparece'));
  assert.equal(await p.evaluate(() => DADOS.aparelho().ordemPl), 'musica');
  assert.equal(l.musicas[0].titulo, '18 and Life', 'a ordem guardada da playlist não muda');
  // banda de A a Z, todas as bandas; ao sair e voltar, a ordem fica e os filtros limpam
  assert.match(await p.textContent('[data-pl-filtros]'), /Filtros\s*1/, 'o botão mostra quantos filtros estão ligados');
  await escolher(p, '#pl-ordem', 'banda');
  await ir(p, 'tecnica'); await ir(p, 'playlists');
  await p.locator('#lista-musicas').waitFor();
  assert.match(await p.textContent('.gf-pl-conta'), /Todas as 589 músicas, em ordem de banda/);
  await p.click('[data-pl-filtros]');
  await p.locator('#pl-ordem').waitFor({ state: 'attached' });
  assert.equal(await p.inputValue('#pl-ordem'), 'banda');
  assert.equal(await p.inputValue('#pl-banda'), '');
  const bs = (await linhas()).map(x => x[2]);
  assert.equal(bs.length, 589);
  assert.deepEqual(bs, [...bs].sort(new Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true, ignorePunctuation: true }).compare));
  // nada encontrado: aviso com Limpar filtros
  await p.fill('#pl-busca', 'zzzz nada');
  await p.locator('.kf-vazio', { hasText: 'Nenhuma música com esses filtros' }).waitFor();
  await p.click('.kf-vazio [data-limpar-filtros]');
  await p.waitForFunction(() => document.querySelectorAll('#lista-musicas .gf-linha').length === 589);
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
  await ir(p, 'playlists');
  await p.locator('#lista-musicas').waitFor();
  assert.equal(await p.$$eval('#lista-musicas .gf-et', e => e.length), 589, 'uma etiqueta por música');
  // a ordem "Da playlist" saiu; a padrão é música de A a Z
  await p.click('[data-pl-filtros]');
  await p.locator('#pl-ordem').waitFor({ state: 'attached' });
  assert.deepEqual(await p.$$eval('#pl-ordem option', o => o.map(x => x.value)), ['musica', 'banda', 'sit']);
  assert.match(await p.textContent('.gf-pl-conta'), /em ordem de música, de A a Z/);
  const n = sel => p.$eval(`.gf-chip[data-seg-pl-sit="${sel}"] .gf-chip-n`, e => e.textContent);
  assert.equal(await n(''), '589'); assert.equal(await n('nao'), '589', 'o padrão é Não quero (0.14.2)'); assert.equal(await n('quero'), '0');
  // marcar uma música como Não quero
  await p.click('#lista-musicas [data-musica]');
  await p.locator('[data-kf-dialogo="musica"]').waitFor();
  assert.equal(await p.getAttribute('[data-seg-mu-sit="nao"]', 'aria-pressed'), 'true');
  await p.click('[data-seg-mu-sit="quero"]');
  assert.equal(await p.getAttribute('[data-seg-mu-sit="quero"]', 'aria-pressed'), 'true');
  await p.click('#mu-salvar');
  await p.waitForFunction(() => document.querySelector('.gf-chip[data-seg-pl-sit="quero"] .gf-chip-n')?.textContent === '1');
  assert.equal(await n('nao'), '588');
  assert.equal(await p.$eval('#lista-musicas .gf-et', e => [e.textContent, e.className].join('|')), 'Quero tocar|gf-et gf-et-quero');
  // cores diferentes nas quatro etiquetas
  const cores = await p.$$eval('.gf-chip.gf-et-quero, .gf-chip.gf-et-aprendendo, .gf-chip.gf-et-toco, .gf-chip.gf-et-nao', bs => bs.map(b => getComputedStyle(b).backgroundColor));
  assert.equal(new Set(cores).size, 4);
  // a quantidade segue a busca
  await p.fill('#pl-busca', 'maiden');
  await p.waitForFunction(() => +document.querySelector('.gf-chip[data-seg-pl-sit=""] .gf-chip-n').textContent < 589);
  await p.click('.gf-chip[data-seg-pl-sit="nao"]');
  await p.waitForTimeout(300);
  assert.equal(await p.getAttribute('.gf-chip[data-seg-pl-sit="nao"]', 'aria-pressed'), 'true');
  assert.deepEqual(a.erros, []);
  await a.fechar();
});
