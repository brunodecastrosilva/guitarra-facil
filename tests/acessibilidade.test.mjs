/* Guitarra Fácil · varredura de acessibilidade (Código, Art. 16; Anexo VII): axe-core, WCAG 2.2 A e AA,
   na apresentação, nas telas principais e nos Ajustes, no tema claro e no escuro. Faz no npm test o papel da varredura
   do Kit, com as telas do app. Sem o @axe-core/playwright, o teste é pulado. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { abrir, ir, ambiente, aparelho, abrirAjustesPelaNav } from './apoio.mjs';

const ETIQUETAS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
let AxeBuilder = null;
for (const m of [process.env.AXE_MODULE, '@axe-core/playwright'].filter(Boolean)) {
  try { const x = await import(m); AxeBuilder = x.AxeBuilder || x.default; break; } catch {}
}
const resumo = vs => vs.map(v => `${v.id} (${v.impact}): ${v.help} → ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`).join('\n');
async function varrer(page, onde) {
  const r = await new AxeBuilder({ page }).withTags(ETIQUETAS).analyze();
  assert.equal(r.violations.length, 0, `acessibilidade em ${onde}:\n${resumo(r.violations)}`);
}

for (const tema of ['light', 'dark']) {
  test(`acessibilidade (WCAG 2.2 AA): apresentação, Playlist, Escalas, Técnica e Ajustes, tema ${tema === 'light' ? 'claro' : 'escuro'}`, async t => {
    if (!AxeBuilder) { t.skip('axe não instalado: rode npm install (pacote @axe-core/playwright)'); return; }
    const ap = await aparelho(ambiente(), { viewport: { width: 390, height: 844 }, antes: () => { window.KF_TESTE_ABERTURA = true; } });
    await ap.page.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    await ap.page.locator('[data-kf-dialogo="apresentacao"]').waitFor();
    await varrer(ap.page, `apresentação (${tema})`);
    await ap.fechar();
    const a = await abrir({ viewport: { width: 390, height: 844 } });
    const p = a.page;
    await p.emulateMedia({ colorScheme: tema, reducedMotion: 'reduce' });
    for (const [r, nome] of [['playlists', 'Playlist'], ['escalas', 'Escalas'], ['tecnica', 'Técnica']]) {
      await ir(p, r); await p.locator('#tela .kf-titulo', { hasText: nome }).waitFor(); await p.waitForTimeout(200);
      await varrer(p, `${nome} (${tema})`);
    }
    await abrirAjustesPelaNav(p); await p.locator('.kf-aj-h').waitFor();
    await varrer(p, `Ajustes (${tema})`);
    await a.fechar();
  });
}
