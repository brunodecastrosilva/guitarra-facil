# Guitarra Fácil

As suas playlists, todas as escalas no braço e a técnica em dia, com aquecimento e recorde de andamento (foco desde a
0.9.0). Identidade: combo de amplificador preto com painel e friso dourados, de borda a borda, sem fundo (logo da 0.18.1), ícones de traço fino, escuro de fábrica e títulos em Big Shoulders
Display. Ideia visual (0.7.0): o palco, um fundo escuro igual nos dois temas onde ficam todo braço, toda tablatura e o
painel das ferramentas, com a nota que soa acesa em vermelho. Cor de começar: a da válvula acesa, `#FF9A3C` com texto
`#1E1206`. O Aquecer, no centro da barra de baixo, começa o aquecimento de hoje com um toque.

**Fase de testes** · versão 0.18.2 · Kit Fácil 0.9.5 · <https://brunodecastrosilva.github.io/guitarra-facil/>

O app faz parte do Projeto Fácil. O [Código do Projeto Fácil](comum/CODIGO.md) e os [Anexos](comum/ANEXOS.md) têm
precedência sobre este README.

## Telas

| Navegação | Tela | Para quê |
|---|---|---|
| Barra de baixo | Playlist | todas as músicas da pessoa numa playlist só (o app abre aqui), com busca, filtros, ordem, situação, afinação e anotação; cada música abre Ouvir (YouTube Music) e Tablatura (Songsterr); Colar músicas e Renomear |
| Barra de baixo | Escalas | braço inteiro de 24 casas, plano, tudo à vista sem rolar no computador; escala, tom, afinação e Mostrar numa barra; fórmula, notas, som, acordes e parentes; as 57 escalas, a busca e Montar a sua numa janela |
| Barra de baixo | Mais | só os Ajustes |
| Mais | Ajustes | as oito guias comuns do Kit; a guia Prática saiu na 0.17.2 |
| Barra de baixo, no centro | Aquecer | começa o aquecimento de hoje de qualquer tela (no computador, "Aquecer agora" no alto do trilho) |
| Barra de baixo | Técnica | o aquecimento de hoje e as técnicas, cada uma com o recorde limpo |
| Interna | Técnica (uma) | recorde, evolução das últimas 8 semanas e os exercícios por nível |
| Interna | Treino | o palco (tablatura que corre, braço em pista, andamento), as Partes (cada parte desenhada, com ouvir) e o fim na própria tela (saiu limpo?, subir 5 bpm, Próximo) |
| Interna | Aquecimento de hoje | o preparo e os treinos, editáveis, o tempo disponível (5 a 20 min) e o Começar no pé |

Na 0.16.0 saíram, a pedido do Bruno, Explorar, Tocar livre, Todos os treinos (com as Ideias), Afinador, Metrônomo e
Progresso. Os endereços antigos levam ao lugar novo: `#/explorar`, `#/livre`, `#/acordes` e `#/bateria` às Escalas;
`#/inicio`, `#/treinos`, `#/ideia`, `#/progresso`, `#/biblioteca` e `#/estudio` à Técnica; `#/afinador`,
`#/metronomo` e `#/playlist/…` à Playlist. As ideias e as metas já gravadas continuam nos dados (e na sincronização).

Nas telas internas, a barra de cima tem voltar, título, nuvem e balão, e as ações ficam na barra de baixo da tela, no
lugar da navegação (Código, Arts. 58 e 64).

## Exercícios

Gerados em `exercicios.js` por regras musicais (afinação, métrica, posição e dedilhado), numerados de `#0001` em diante e
identificados por objetivo. Modelo: `{ id, num, objetivo, familia, tecnica, competencia, nivel, mao, bpm: { ini, meta },
compasso, partes: [{ nome, evs }], dica, tipo }`. Evento: `{ d: tempos, n: [[corda, casa, dedo]], t: técnica }`, com a
corda 0 sendo a 6ª. Os testes conferem números únicos, compassos inteiros, casas possíveis e que toda forma de acorde é
reconhecida pela teoria.

Três estados da prática, sempre separados: **praticado** (o app registra o tempo tocado), **concluído** (a pessoa marca
"Saiu limpo") e **avaliado** (não existe: o app não ouve nem avalia a execução).

## Privacidade e dados

| Dado | Onde fica |
|---|---|
| Treinos registrados, andamentos, favoritos, ideias, metas e ajustes de prática | Neste aparelho (`guitarrafacil.db`) |
| Os mesmos dados, com a sincronização ligada | Gist secreto da própria pessoa, criptografado no aparelho |
| Volumes e sessão do dia | Só neste aparelho (`guitarrafacil.aparelho`) |

## Desenvolvimento

```sh
npm install
npm start          # http://localhost:8080/guitarra-facil/
npm run verificar  # padrão do Código
npm test           # testes do app e de acessibilidade, em paralelo, sem internet (cerca de 1 minuto)
npm run testar-kit # testes do Kit (comum/), que rodam a cada envio no Conta Fácil
```

Não há etapa de build: HTML, CSS e JavaScript clássicos, carregados em ordem pelo `index.html`.

## Estrutura

| Arquivo | Responsabilidade |
|---|---|
| `index.html`, `estilo.css` | moldura e cores do app |
| `base.js` | versão, atalhos e ícones |
| `teoria.js`, `formas.js` | notas, afinações, intervalos, escalas, acordes e formas de acorde |
| `som.js`, `tocador.js` | gravações FluidR3 e o tempo (trechos, metrônomo e bateria do Tocar livre) |
| `braco.js` | desenhos: braço, parte com setas e dedos, tablatura com ritmo e diagrama de acorde |
| `exercicios.js`, `biblioteca.js` | catálogo e obras |
| `dados.js` | o que fica guardado e a junção com a nuvem |
| `telas.js` | Início (o treino de agora), Treinos, Progresso, a sessão de hoje e as peças comuns |
| `treino.js`, `explorar.js`, `estudio.js`, `ferramentas.js` | palco do treino e sessão, Explorar, ideias, e Afinador, Metrônomo e Tocar livre |
| `guia.js` | guia em dois níveis |
| `app.js` | rotas (e os endereços antigos), navegação do Kit com o Tocar no centro, a tela Mais, os Ajustes (só as guias comuns desde a 0.17.2) e ligação com o Kit |
| `comum/` | Kit Fácil (versão em `comum/LEIAME.md`), igual nos quatro apps |
| `tests/` | testes do app |

## Exceções ao padrão

- **Logo (0.18.0):** combo de amplificador preto com painel e friso dourados, escolhido pelo Bruno em 15/12/2026 a
  partir da foto de um combo Marshall, sabendo que preto com dourado lembra a identidade visual dessa marca. Exceção às
  Regras do app, Art. 4º, § 1º ("não se usam desenhos de marcas"). O desenho não tem nome, letreiro nem emblema de
  marca. Registrada no Painel (seção 4).

A exceção anterior (barra de baixo em pilha de amplificadores e fogo animado) foi retirada em 10/11/2026, por
decisão do Bruno.

## Publicação

Direto na `main`; o GitHub Pages serve a pasta raiz. Ao publicar, atualizar a versão em `package.json`, `base.js`,
`sw.js`, os `?v=` do `index.html`, o `CHANGELOG.md` e as novidades em `app.js`.

Os sons vêm do banco FluidR3 (licença MIT; veja `sons/LICENCA-FluidR3.txt`). Repositório público sem licença: todos os
direitos reservados a Bruno de Castro Silva.
