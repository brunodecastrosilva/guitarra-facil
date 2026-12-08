/* Guitarra Fácil · teoria musical: notas, afinações, intervalos, escalas e acordes.
   Só cálculo, sem tela. As cordas são numeradas de 0 (a mais grossa, 6ª corda) a 5 (a mais fina, 1ª corda). */
'use strict';

const TEORIA = (() => {
  const NOMES = ['Dó', 'Dó#', 'Ré', 'Ré#', 'Mi', 'Fá', 'Fá#', 'Sol', 'Sol#', 'Lá', 'Lá#', 'Si'];
  const CIFRAS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
  const CIFRAS_B = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B'];
  const NOMES_B = ['Dó', 'Réb', 'Ré', 'Mib', 'Mi', 'Fá', 'Solb', 'Sol', 'Láb', 'Lá', 'Sib', 'Si'];

  /* afinações: nota MIDI de cada corda solta, da 6ª à 1ª */
  const AFINACOES = [
    { id: 'padrao', nome: 'Padrão (Mi Lá Ré Sol Si Mi)', midi: [40, 45, 50, 55, 59, 64] },
    { id: 'meio-tom', nome: 'Meio tom abaixo (Mib)', midi: [39, 44, 49, 54, 58, 63] },
    { id: 'drop-d', nome: 'Drop D (Ré Lá Ré Sol Si Mi)', midi: [38, 45, 50, 55, 59, 64] },
    { id: 'um-tom', nome: 'Um tom abaixo (Ré)', midi: [38, 43, 48, 53, 57, 62] },
  ];
  const afinacao = id => AFINACOES.find(a => a.id === id) || AFINACOES[0];

  const INTERVALOS = [
    { s: 0, sigla: 'T', nome: 'Tônica', cor: 'a mesma nota, o ponto de partida' },
    { s: 1, sigla: '2m', nome: 'Segunda menor', cor: 'meio tom: tensão e suspense' },
    { s: 2, sigla: '2M', nome: 'Segunda maior', cor: 'um tom: o passo da escala' },
    { s: 3, sigla: '3m', nome: 'Terça menor', cor: 'a cor do acorde menor' },
    { s: 4, sigla: '3M', nome: 'Terça maior', cor: 'a cor do acorde maior' },
    { s: 5, sigla: '4J', nome: 'Quarta justa', cor: 'aberta, de hino' },
    { s: 6, sigla: '4A', nome: 'Trítono', cor: 'instável, pede resolução' },
    { s: 7, sigla: '5J', nome: 'Quinta justa', cor: 'firme: a base do power chord' },
    { s: 8, sigla: '6m', nome: 'Sexta menor', cor: 'melancólica' },
    { s: 9, sigla: '6M', nome: 'Sexta maior', cor: 'doce e aberta' },
    { s: 10, sigla: '7m', nome: 'Sétima menor', cor: 'tensão suave, do blues' },
    { s: 11, sigla: '7M', nome: 'Sétima maior', cor: 'sofisticada, quer subir' },
  ];

  /* escalas (Regras do app, Art. 8º-A): 57, em oito grupos, cada uma com a fórmula em semitons a partir da tônica.
     As dez primeiras ids são as de antes da 0.9.0 (os exercícios e o Tocar livre usam essas ids). */
  const GRUPOS_ESCALA = [
    ['maior', 'Escala maior e modos'], ['penta', 'Pentatônicas e blues'], ['harm-menor', 'Menor harmônica e modos'],
    ['mel-menor', 'Menor melódica e modos'], ['harm-maior', 'Maior harmônica e modos'], ['simetricas', 'Simétricas'],
    ['bebop', 'Bebop'], ['mundo', 'Do mundo'],
  ];
  const E = (id, nome, grupo, s, sobre) => ({ id, nome, grupo, s, sobre });
  const ESCALAS = [
    E('maior', 'Maior', 'maior', [0, 2, 4, 5, 7, 9, 11], 'Alegre e estável. A base da harmonia; também chamada de modo jônio.'),
    E('dorico', 'Dórico', 'maior', [0, 2, 3, 5, 7, 9, 10], 'Menor com a sexta maior: um menor com brilho.'),
    E('frigio', 'Frígio', 'maior', [0, 1, 3, 5, 7, 8, 10], 'Menor com a segunda menor: tenso e escuro.'),
    E('lidio', 'Lídio', 'maior', [0, 2, 4, 6, 7, 9, 11], 'Maior com a quarta aumentada: som de trilha de filme.'),
    E('mixolidio', 'Mixolídio', 'maior', [0, 2, 4, 5, 7, 9, 10], 'Maior com a sétima menor: aberto e direto.'),
    E('menor', 'Menor natural', 'maior', [0, 2, 3, 5, 7, 8, 10], 'Triste e escura. Relativa da maior, uma terça menor abaixo; também chamada de modo eólio.'),
    E('locrio', 'Lócrio', 'maior', [0, 1, 3, 5, 6, 8, 10], 'A mais instável dos modos: a quinta é diminuta.'),
    E('penta-maior', 'Pentatônica maior', 'penta', [0, 2, 4, 7, 9], 'Cinco notas para melodias abertas.'),
    E('penta-menor', 'Pentatônica menor', 'penta', [0, 3, 5, 7, 10], 'Cinco notas para riffs, frases e improviso.'),
    E('blues', 'Blues', 'penta', [0, 3, 5, 6, 7, 10], 'Pentatônica menor com a nota de passagem do blues.'),
    E('blues-maior', 'Blues maior', 'penta', [0, 2, 3, 4, 7, 9], 'Pentatônica maior com a terça menor de passagem.'),
    E('egipcia', 'Pentatônica suspensa', 'penta', [0, 2, 5, 7, 10], 'Sem terça: nem maior nem menor. Também chamada de egípcia.'),
    E('penta-dominante', 'Pentatônica dominante', 'penta', [0, 2, 4, 7, 10], 'Pentatônica maior com a sétima menor no lugar da sexta.'),
    E('menor-harmonica', 'Menor harmônica', 'harm-menor', [0, 2, 3, 5, 7, 8, 11], 'Som neoclássico, com a sétima maior.'),
    E('locrio-6', 'Lócrio ♮6', 'harm-menor', [0, 1, 3, 5, 6, 9, 10], 'Lócrio com a sexta maior. 2º modo da menor harmônica.'),
    E('jonio-5', 'Jônio #5', 'harm-menor', [0, 2, 4, 5, 8, 9, 11], 'Maior com a quinta aumentada. 3º modo da menor harmônica.'),
    E('dorico-4', 'Dórico #4', 'harm-menor', [0, 2, 3, 6, 7, 9, 10], 'Dórico com a quarta aumentada; também chamada de menor romena.'),
    E('frigio-dominante', 'Frígio dominante', 'harm-menor', [0, 1, 4, 5, 7, 8, 10], 'Frígio com a terça maior: som espanhol e árabe, muito usado no metal. 5º modo da menor harmônica.'),
    E('lidio-2', 'Lídio #2', 'harm-menor', [0, 3, 4, 6, 7, 9, 11], 'Lídio com a segunda aumentada. 6º modo da menor harmônica.'),
    E('superlocrio-bb7', 'Superlócrio ♭♭7', 'harm-menor', [0, 1, 3, 4, 6, 8, 9], 'O som do acorde diminuto com tensões. 7º modo da menor harmônica.'),
    E('menor-melodica', 'Menor melódica', 'mel-menor', [0, 2, 3, 5, 7, 9, 11], 'Menor com a sexta e a sétima maiores: a menor do jazz.'),
    E('dorico-b2', 'Dórico ♭2', 'mel-menor', [0, 1, 3, 5, 7, 9, 10], 'Dórico com a segunda menor. 2º modo da menor melódica.'),
    E('lidio-aumentado', 'Lídio aumentado', 'mel-menor', [0, 2, 4, 6, 8, 9, 11], 'Lídio com a quinta aumentada. 3º modo da menor melódica.'),
    E('lidio-dominante', 'Lídio dominante', 'mel-menor', [0, 2, 4, 6, 7, 9, 10], 'Mixolídio com a quarta aumentada. 4º modo da menor melódica.'),
    E('mixolidio-b6', 'Mixolídio ♭6', 'mel-menor', [0, 2, 4, 5, 7, 8, 10], 'Mixolídio com a sexta menor. 5º modo da menor melódica.'),
    E('locrio-2', 'Lócrio ♮2', 'mel-menor', [0, 2, 3, 5, 6, 8, 10], 'Lócrio com a segunda maior. 6º modo da menor melódica.'),
    E('alterada', 'Alterada', 'mel-menor', [0, 1, 3, 4, 6, 8, 10], 'Todas as tensões do acorde dominante. 7º modo da menor melódica.'),
    E('maior-harmonica', 'Maior harmônica', 'harm-maior', [0, 2, 4, 5, 7, 8, 11], 'Maior com a sexta menor: claro com uma sombra.'),
    E('dorico-b5', 'Dórico ♭5', 'harm-maior', [0, 2, 3, 5, 6, 9, 10], 'Dórico com a quinta diminuta. 2º modo da maior harmônica.'),
    E('frigio-b4', 'Frígio ♭4', 'harm-maior', [0, 1, 3, 4, 7, 8, 10], 'Frígio com a quarta diminuta. 3º modo da maior harmônica.'),
    E('lidio-b3', 'Lídio ♭3', 'harm-maior', [0, 2, 3, 6, 7, 9, 11], 'Lídio com a terça menor. 4º modo da maior harmônica.'),
    E('mixolidio-b2', 'Mixolídio ♭2', 'harm-maior', [0, 1, 4, 5, 7, 9, 10], 'Mixolídio com a segunda menor. 5º modo da maior harmônica.'),
    E('lidio-aumentado-2', 'Lídio aumentado #2', 'harm-maior', [0, 3, 4, 6, 8, 9, 11], 'Lídio com a segunda e a quinta aumentadas. 6º modo da maior harmônica.'),
    E('locrio-bb7', 'Lócrio ♭♭7', 'harm-maior', [0, 1, 3, 5, 6, 8, 9], 'Lócrio com a sétima diminuta. 7º modo da maior harmônica.'),
    E('cromatica', 'Cromática', 'simetricas', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'As doze notas, de meio em meio tom.'),
    E('tons-inteiros', 'Tons inteiros', 'simetricas', [0, 2, 4, 6, 8, 10], 'Só tons inteiros: som de sonho, sem chão.'),
    E('dim-tom-semitom', 'Diminuta (tom e semitom)', 'simetricas', [0, 2, 3, 5, 6, 8, 9, 11], 'Tom, meio tom, tom: para o acorde diminuto.'),
    E('dim-semitom-tom', 'Diminuta (semitom e tom)', 'simetricas', [0, 1, 3, 4, 6, 7, 9, 10], 'Meio tom, tom, meio tom: para o acorde dominante.'),
    E('aumentada', 'Aumentada', 'simetricas', [0, 3, 4, 7, 8, 11], 'Terça menor e meio tom, alternados.'),
    E('bebop-dominante', 'Bebop dominante', 'bebop', [0, 2, 4, 5, 7, 9, 10, 11], 'Mixolídio com a sétima maior de passagem.'),
    E('bebop-maior', 'Bebop maior', 'bebop', [0, 2, 4, 5, 7, 8, 9, 11], 'Maior com a sexta menor de passagem.'),
    E('bebop-dorica', 'Bebop dórica', 'bebop', [0, 2, 3, 4, 5, 7, 9, 10], 'Dórico com a terça maior de passagem.'),
    E('bebop-melodica', 'Bebop menor melódica', 'bebop', [0, 2, 3, 5, 7, 8, 9, 11], 'Menor melódica com a sexta menor de passagem.'),
    E('hungara-menor', 'Húngara menor', 'mundo', [0, 2, 3, 6, 7, 8, 11], 'Menor harmônica com a quarta aumentada: dramática.'),
    E('dupla-harmonica', 'Dupla harmônica', 'mundo', [0, 1, 4, 5, 7, 8, 11], 'Duas segundas aumentadas: também chamada de árabe ou bizantina.'),
    E('napolitana-menor', 'Napolitana menor', 'mundo', [0, 1, 3, 5, 7, 8, 11], 'Menor harmônica com a segunda menor.'),
    E('napolitana-maior', 'Napolitana maior', 'mundo', [0, 1, 3, 5, 7, 9, 11], 'Menor melódica com a segunda menor.'),
    E('persa', 'Persa', 'mundo', [0, 1, 4, 5, 6, 8, 11], 'Segunda menor, quinta diminuta e sétima maior: muito exótica.'),
    E('enigmatica', 'Enigmática', 'mundo', [0, 1, 4, 6, 8, 10, 11], 'Escala de Verdi: tons inteiros entre duas notas vizinhas da tônica.'),
    E('espanhola-8', 'Espanhola de 8 notas', 'mundo', [0, 1, 3, 4, 5, 6, 8, 10], 'Frígio com as duas terças, menor e maior.'),
    E('hungara-maior', 'Húngara maior', 'mundo', [0, 3, 4, 6, 7, 9, 10], 'Segunda aumentada e quarta aumentada sobre um acorde maior.'),
    E('prometeu', 'Prometeu', 'mundo', [0, 2, 4, 6, 9, 10], 'Escala de Scriabin, de seis notas, quase de tons inteiros.'),
    E('hirajoshi', 'Hirajoshi', 'mundo', [0, 2, 3, 7, 8], 'Pentatônica japonesa, delicada e melancólica.'),
    E('in-sen', 'In-sen', 'mundo', [0, 1, 5, 7, 10], 'Pentatônica japonesa com a segunda menor.'),
    E('iwato', 'Iwato', 'mundo', [0, 1, 5, 6, 10], 'Pentatônica japonesa sombria, com a quinta diminuta.'),
    E('kumoi', 'Kumoi', 'mundo', [0, 2, 3, 7, 9], 'Pentatônica japonesa: menor com a sexta maior.'),
    E('pelog', 'Pelog', 'mundo', [0, 1, 3, 7, 8], 'Pentatônica de Bali e Java, de intervalos desiguais.'),
  ];
  const escala = id => ESCALAS.find(e => e.id === id) || ESCALAS[0];

  /* tipos de acorde: sufixo da cifra, nome em português e intervalos */
  const ACORDES = [
    { id: 'maior', suf: '', nome: 'maior', s: [0, 4, 7], familia: 'maiores' },
    { id: 'menor', suf: 'm', nome: 'menor', s: [0, 3, 7], familia: 'menores' },
    { id: '7', suf: '7', nome: 'com sétima', s: [0, 4, 7, 10], familia: 'setima' },
    { id: 'm7', suf: 'm7', nome: 'menor com sétima', s: [0, 3, 7, 10], familia: 'setima' },
    { id: 'maj7', suf: '7M', nome: 'com sétima maior', s: [0, 4, 7, 11], familia: 'setima' },
    { id: 'sus2', suf: 'sus2', nome: 'suspenso com segunda', s: [0, 2, 7], familia: 'outros' },
    { id: 'sus4', suf: 'sus4', nome: 'suspenso com quarta', s: [0, 5, 7], familia: 'outros' },
    { id: '5', suf: '5', nome: 'power chord', s: [0, 7], familia: 'outros' },
    { id: 'dim', suf: '°', nome: 'diminuto', s: [0, 3, 6], familia: 'outros' },
    { id: 'aum', suf: '+', nome: 'aumentado', s: [0, 4, 8], familia: 'outros' },
    { id: '6', suf: '6', nome: 'com sexta', s: [0, 4, 7, 9], familia: 'outros' },
    { id: 'm6', suf: 'm6', nome: 'menor com sexta', s: [0, 3, 7, 9], familia: 'outros' },
    { id: '9', suf: '9', nome: 'com nona', s: [0, 4, 7, 10, 14], familia: 'outros' },
  ];
  const tipoAcorde = id => ACORDES.find(a => a.id === id) || ACORDES[0];

  const mod = n => ((n % 12) + 12) % 12;
  /* nome de uma classe de nota (0 = Dó), na notação escolhida; bemol quando o contexto pede */
  function nome(pc, { cifra = false, bemol = false } = {}) {
    const i = mod(pc);
    return cifra ? (bemol ? CIFRAS_B : CIFRAS)[i] : (bemol ? NOMES_B : NOMES)[i];
  }
  /* tons que se escrevem com bemol (Fá, Sib, Mib, Láb, Réb e os menores relativos) */
  const usaBemol = (raiz, menor) => (menor ? [2, 7, 0, 5, 10, 3] : [5, 10, 3, 8, 1]).includes(mod(raiz));
  const midiDe = (corda, casa, afin = 'padrao') => afinacao(afin).midi[corda] + casa;
  const pcDe = (corda, casa, afin) => mod(midiDe(corda, casa, afin));
  const oitava = midi => Math.floor(midi / 12) - 1;
  const freq = midi => 440 * Math.pow(2, (midi - 69) / 12);
  const intervalo = s => INTERVALOS[mod(s)];

  /* todas as posições (corda, casa) de um conjunto de classes de nota, entre duas casas */
  function posicoes(pcs, { de = 0, ate = 12, afin = 'padrao' } = {}) {
    const set = new Set(pcs.map(mod)), out = [];
    for (let c = 0; c < 6; c++) for (let k = de; k <= ate; k++) if (set.has(pcDe(c, k, afin))) out.push([c, k]);
    return out;
  }

  /* reconhece o acorde de um conjunto de notas (a mais grave decide a inversão) */
  function reconhecer(midis) {
    const pcs = [...new Set(midis.map(mod))];
    if (pcs.length < 2) return null;
    const grave = mod(Math.min(...midis));
    const candidatos = [];
    for (const r of pcs) for (const t of ACORDES) {
      const alvo = [...new Set(t.s.map(x => mod(r + x)))];
      // em acordes de quatro notas ou mais, a quinta pode ficar de fora
      const semQuinta = alvo.length >= 4 ? alvo.filter(x => x !== mod(r + 7)) : null;
      const bate = a => a && a.length === pcs.length && a.every(x => pcs.includes(x));
      if (bate(alvo) || bate(semQuinta)) candidatos.push({ raiz: r, tipo: t, inversao: r !== grave, completo: bate(alvo) });
    }
    if (!candidatos.length) return null;
    candidatos.sort((a, b) => b.completo - a.completo || a.inversao - b.inversao);
    const c = candidatos[0];
    return { ...c, baixo: grave };
  }
  const cifraAcorde = (raiz, tipoId, baixo = null) => {
    const t = tipoAcorde(tipoId), bem = usaBemol(raiz, t.id === 'menor' || t.id === 'm7');
    return nome(raiz, { cifra: true, bemol: bem }) + t.suf + (baixo != null && mod(baixo) !== mod(raiz) ? '/' + nome(baixo, { cifra: true, bemol: bem }) : '');
  };

  /* campo harmônico da escala maior ou menor natural: graus, acordes e funções */
  function campo(raiz, menor = false) {
    const s = menor ? escala('menor').s : escala('maior').s;
    const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
    return s.map((x, i) => {
      const t = mod(s[(i + 2) % 7] - x), q = mod(s[(i + 4) % 7] - x);
      const tipo = t === 4 && q === 7 ? 'maior' : t === 3 && q === 7 ? 'menor' : 'dim';
      const grau = tipo === 'maior' ? ROMANOS[i] : tipo === 'menor' ? ROMANOS[i].toLowerCase() : ROMANOS[i].toLowerCase() + '°';
      return { grau, raiz: mod(raiz + x), tipo };
    });
  }

  /* acordes de três notas sobre cada grau de uma escala de sete notas (terças empilhadas) */
  const TRIADE = { '4,7': 'maior', '3,7': 'menor', '3,6': 'dim', '4,8': 'aum' };
  function acordesDaEscala(raiz, id) {
    const s = escala(id).s; if (s.length !== 7) return [];
    return s.map((x, i) => { const tipo = TRIADE[`${mod(s[(i + 2) % 7] - x)},${mod(s[(i + 4) % 7] - x)}`]; return { raiz: mod(raiz + x), tipo: tipo || null }; });
  }
  /* parentes de uma escala: as que têm as mesmas notas a partir de outra tônica e as que mudam uma nota só */
  function parentes(raiz, id) {
    const es = escala(id), meu = new Set(es.s.map(x => mod(raiz + x))), out = [];
    ESCALAS.forEach(o => {
      if (o.id === es.id || o.s.length !== es.s.length) return;
      for (const x of es.s) {
        const r = mod(raiz + x), dele = new Set(o.s.map(y => mod(r + y)));
        if ([...dele].every(n => meu.has(n))) { out.push({ id: o.id, raiz: r, tipo: 'mesmas' }); return; }
      }
      const dif = o.s.filter(y => !es.s.includes(y)).length;
      if (dif === 1) out.push({ id: o.id, raiz: mod(raiz), tipo: 'uma' });
    });
    return out;
  }
  /* reconhece uma escala por um conjunto de intervalos a partir da tônica (Montar a sua) */
  const reconhecerEscala = ivs => { const k = [...new Set(ivs.map(mod))].sort((a, b) => a - b).join(','); return ESCALAS.find(e => e.s.join(',') === k) || null; };

  return { NOMES, CIFRAS, AFINACOES, INTERVALOS, ESCALAS, GRUPOS_ESCALA, ACORDES, acordesDaEscala, parentes, reconhecerEscala, afinacao, escala, tipoAcorde, nome, usaBemol, mod,
    midiDe, pcDe, oitava, freq, intervalo, posicoes, reconhecer, cifraAcorde, campo };
})();
