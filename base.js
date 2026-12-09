/* Guitarra Fácil · base: versão, atalhos de página, texto e ícones. Carregado antes de todos os outros arquivos do app. */
'use strict';
const VERSAO = '0.14.0';
const $ = (q, r = document) => r.querySelector(q);
const $$ = (q, r = document) => [...r.querySelectorAll(q)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
const limitar = (v, a, b) => Math.max(a, Math.min(b, v));
const agora = () => Date.now();
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const minutos = seg => Math.round((seg || 0) / 60);
const dataCurta = t => new Date(t).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
const hojeISO = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
/* início da semana (segunda-feira, 0 h) de uma data */
function inicioSemana(t = Date.now()) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); }

/* ícones de traço (24 × 24, traço fino de 1,5 px no Guitarra: Regras, Art. 4º; .gf-ch = ponto cheio) */
const svgI = p => `<svg class="kf-i" viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICONE = {
  inicio: svgI('<path d="M4 11 12 4l8 7"/><path d="M6 10v10h12V10"/><path d="M10 20v-6h4v6"/>'),
  treinos: svgI('<path d="M12 21c-3.2-3-7-8-7-12.2C5 5.6 8 4 12 4s7 1.6 7 4.8C19 13 15.2 18 12 21z"/><path d="M9.5 9.5h5M10.5 13h3"/>'),
  explorar: svgI('<rect x="2" y="7" width="20" height="10" rx="1.5"/><path d="M8 7v10M14 7v10M2 12h20" stroke-opacity=".45"/><circle class="gf-ch" cx="5" cy="9.5" r="1.4"/><circle class="gf-ch" cx="11" cy="14.5" r="1.4"/><circle class="gf-ch" cx="17" cy="9.5" r="1.4"/>'),
  estudio: svgI('<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>'),
  afinador: svgI('<path d="M3.5 17a8.5 8.5 0 0 1 17 0"/><path d="M12 8.5v2M6 11l1.4 1.4M18 11l-1.4 1.4"/><path d="m12 17 3.5-5"/><circle class="gf-ch" cx="12" cy="17" r="1.5"/>'),
  metronomo: svgI('<path d="M8 3h8l3 18H5z"/><path d="m12 15 5-8"/><path d="M8 17h8"/>'),
  bateria: svgI('<ellipse cx="12" cy="9" rx="8" ry="3"/><path d="M4 9v7c0 1.7 3.6 3 8 3s8-1.3 8-3V9"/><path d="m7 3 4 5M17 3l-4 5"/>'),
  biblioteca: svgI('<path d="M3 6h12M3 11h12M3 16h7"/><circle cx="16.5" cy="18" r="2.5"/><path d="M19 18V7.5l2.5-1"/>'),
  acordes: svgI('<rect x="6" y="3" width="12" height="18" rx="1.5"/><path d="M10 3v18M14 3v18M6 9h12M6 15h12" stroke-opacity=".45"/><circle class="gf-ch" cx="10" cy="12" r="1.6"/><circle class="gf-ch" cx="14" cy="6" r="1.6"/>'),
  progresso: svgI('<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>'),
  play: svgI('<path d="M7 4v16l13-8z"/>'),
  parar: svgI('<rect x="6" y="6" width="12" height="12" rx="1.5"/>'),
  ouvir: svgI('<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>'),
  mais: svgI('<path d="M12 5v14M5 12h14"/>'),
  menos: svgI('<path d="M5 12h14"/>'),
  voltar: svgI('<path d="m14.5 6-6 6 6 6"/>'),
  estrela: svgI('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'),
  check: svgI('<path d="m5 12 4 4 10-10"/>'),
  roteiro: svgI('<path d="M10 6h10M10 12h10M10 18h10"/><path d="m3.5 6 1.5 1.5L7.5 5M3.5 12l1.5 1.5L7.5 11M3.5 18l1.5 1.5L7.5 17"/>'),
  desfazer: svgI('<path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/>'),
  pausa: svgI('<path d="M9 5v14M15 5v14"/>'),
  lixo: svgI('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'),
  reticencias: svgI('<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'),
  mic: svgI('<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>'),
  seta: svgI('<path d="m9 6 6 6-6 6"/>'),
  filtro: svgI('<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>'),
  sortear: svgI('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>'),
  sessao: svgI('<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/><path d="m9 15 2 2 4-4"/>'),
  chama: svgI('<path d="M12 2.5c1.2 3.2 5.5 5.6 5.5 10.6a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4.4 2.8-5.6.3 1.8 1.3 2.9 2.7 3.3 0-3.2-1.1-5.7 0-8.3z"/>'),
  repetir: svgI('<path d="M17 2l3 3-3 3"/><path d="M4 11V9a4 4 0 0 1 4-4h12M7 22l-3-3 3-3"/><path d="M20 13v2a4 4 0 0 1-4 4H4"/>'),
};
/* marca: pedal de efeito vermelho de cantos em quina, três botões, LED e pisante (o mesmo desenho do ícone do app) */
const MARCA_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.2 2h9.6L19.5 4.7v14.6L16.8 22H7.2L4.5 19.3V4.7z" fill="#D42A1F"/><path d="M7.2 2h9.6L19.5 4.7V8H4.5V4.7z" fill="#E8352A"/><path d="M4.5 13.6 19.5 11v8.3L16.8 22H7.2L4.5 19.3z" fill="#8E150E"/><circle cx="7.9" cy="6.4" r="1.7" fill="#141418"/><path d="M7.9 6.4 6.9 5.2" stroke="#F2F2F5" stroke-width=".8" stroke-linecap="round"/><circle cx="12" cy="6.4" r="1.7" fill="#141418"/><path d="M12 6.4V4.8" stroke="#F2F2F5" stroke-width=".8" stroke-linecap="round"/><circle cx="16.1" cy="6.4" r="1.7" fill="#141418"/><path d="M16.1 6.4 17.3 5.3" stroke="#F2F2F5" stroke-width=".8" stroke-linecap="round"/><circle cx="16.3" cy="10.1" r=".85" fill="#FF9A3C"/><circle cx="12" cy="17.2" r="2.4" fill="#D9D9DE"/><circle cx="12" cy="17.2" r="1.3" fill="#A6A6B0"/></svg>';
