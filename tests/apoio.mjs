/* Guitarra Fácil · apoio dos testes do app: um servidor e um navegador por arquivo de teste. Os arquivos rodam em
   paralelo (npm test), cada um no seu processo; dentro do arquivo, os testes rodam em sequência. */
import { before, after } from 'node:test';
import { readFile } from 'node:fs/promises';
import { preparar, aparelho, TOKEN_TESTE, RAIZ } from '../comum/testes/ambiente.mjs';
export * from '../comum/testes/ambiente.mjs';

let amb, versao;
before(async () => { amb = await preparar(); versao = JSON.parse(await readFile(RAIZ + '/package.json', 'utf8')).version; });
after(async () => { await amb?.encerrar(); });
export const ambiente = () => amb;
export const versaoPacote = () => versao;
export const esperar = async (cond, ms = 10000) => { const fim = Date.now() + ms; while (Date.now() < fim) { if (await cond()) return true; await new Promise(r => setTimeout(r, 60)); } return false; };
/* aparelho de quem já usa: sem a apresentação ao abrir, para os testes irem direto à tela */
const semApresentacao = () => { try { localStorage.setItem('kitfacil.guitarra-facil.visto', JSON.stringify('0.1.0')); localStorage.setItem('kitfacil.guitarra-facil.apresentacao', 'false'); } catch {} };
export const abrir = (o = {}) => aparelho(amb, { antes: semApresentacao, ...o });
export const ir = (p, rota) => p.evaluate(r => { location.hash = '#/' + r; }, rota);
/* telas principais e o nome de cada uma na navegação (0.16.0) */
export const PRINCIPAIS = [['playlists', 'Playlist'], ['escalas', 'Escalas'], ['tecnica', 'Técnica'], ['mais', 'Mais']];
export const LARGURAS = [[{ width: 320, height: 568 }, 'celular mínimo (zoom 400%)'], [{ width: 390, height: 844 }, 'celular'], [{ width: 1440, height: 900 }, 'computador']];
/* aquecimento de hoje com treinos curtos e rápidos, para o fim chegar logo */
export const sessaoCurta = p => p.evaluate(() => { DADOS.mudarPerfil({ voltas: 1, contagem: false, metronomo: false }); const s = AGORA.sessao(); s.etapas[1].itens = ['0018', s.etapas[1].itens.find(x => x !== '0018')]; s.alvo = 1; SESSAO.guardar(s); DADOS.guardarAndamento('0018', 240); APP.redesenhar(); return SESSAO.fila(s).filter(AGORA.comSom); });
/* liga a sincronização como a pessoa faria: nuvem → Ativar → código de acesso → Conectar */
export async function conectar(p) {
  await p.click('[data-kf-nuvem]');
  await p.click('.kf-dlg [data-kf="sync-ativar"]');
  await p.fill('#kf-token', TOKEN_TESTE);
  await p.click('[data-kf-conectar]');
}
export const sincronizado = p => esperar(() => p.evaluate(() => SY.ligada() && SY.estado.lastSync > 0 && SY.situacao() === 'ok'));
