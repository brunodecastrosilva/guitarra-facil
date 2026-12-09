# Guitarra Fácil

As suas playlists, todas as escalas no braço e a técnica em dia, com aquecimento e recorde de andamento (foco desde a
0.9.0). Identidade: pedal de efeito vermelho de cantos em quina sobre grafite de amplificador (logo da 0.10.0), ícones de traço fino, escuro de fábrica e títulos em Big Shoulders
Display. Ideia visual (0.7.0): o palco, um fundo escuro igual nos dois temas onde ficam todo braço, toda tablatura e o
painel das ferramentas, com a nota que soa acesa em vermelho. Cor de começar: a da válvula acesa, `#FF9A3C` com texto
`#1E1206`. O Aquecer, no centro da barra de baixo, começa o aquecimento de hoje com um toque.

**Fase de testes** · versão 0.14.2 · Kit Fácil 0.9.5 · <https://brunodecastrosilva.github.io/guitarra-facil/>

O app faz parte do Projeto Fácil. O [Código do Projeto Fácil](comum/CODIGO.md) e os [Anexos](comum/ANEXOS.md) têm
precedência sobre este README.

## Telas

| Navegação | Tela | Para quê |
|---|---|---|
| Barra de baixo | Playlists | as playlists da pessoa (o app abre aqui); nova playlist colando as músicas, uma por linha |
| Barra de baixo | Escalas | 57 escalas em oito grupos, em 12 tons, no braço inteiro; fórmula, notas, acordes, parentes, Ouvir, Improvisar com bateria, busca e Montar a sua |
| Barra de baixo, no centro | Aquecer | começa o aquecimento de hoje de qualquer tela (no computador, "Aquecer agora" no alto do trilho) |
| Barra de baixo | Técnica | o aquecimento de hoje e as técnicas, cada uma com o recorde limpo |
| Barra de baixo | Mais | Explorar, Tocar livre, Todos os treinos, Afinador, Metrônomo, Progresso e Ajustes, nessa ordem |
| Mais | Explorar | o braço como laboratório: Acordes (formas e janela de cada acorde), Notas (e intervalos) e Montar |
| Mais | Todos os treinos | Exercícios (busca e nível), Músicas (domínio público e riffs originais) e Ideias |
| Mais | Afinador, Metrônomo | ferramentas |
| Mais | Progresso | semana, competências, histórico e metas |
| Mais | Ajustes | as oito guias comuns e a guia própria Prática |
| Interna | Playlist | as músicas, com filtro por situação; cada música abre Ouvir (YouTube Music), Tablatura (Songsterr), situação e anotação; Colar músicas e opções (renomear, embaralhar, apagar) |
| Interna | Técnica (uma) | recorde, evolução das últimas 8 semanas e os exercícios por nível |
| Interna | Treino | o palco (tablatura que corre, braço em pista, andamento), as Partes (cada parte desenhada, com ouvir) e o fim na própria tela (saiu limpo?, subir 5 bpm, Próximo) |
| Interna | Aquecimento de hoje | o preparo e os treinos, editáveis, o tempo disponível (5 a 20 min) e o Começar no pé |
| Interna | Tocar livre | bateria e escala no braço, para improvisar |
| Interna | Ideia | o editor de ideias (o antigo Estúdio) |

Endereços de telas que saíram levam ao lugar novo: `#/inicio` a Técnica, `#/biblioteca` e `#/estudio` a Todos os
treinos (Músicas e Ideias), `#/acordes` ao Explorar (Acordes) e `#/bateria` ao Tocar livre.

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
| Afinador | Som analisado na memória; nada é gravado nem enviado |

## Desenvolvimento

```sh
npm install
npm start          # http://localhost:8080/guitarra-facil/
npm run verificar  # padrão do Código
npm test           # testes do Kit e do app, sem internet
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
| `app.js` | rotas (e os endereços antigos), navegação do Kit com o Tocar no centro, a tela Mais, Ajustes e ligação com o Kit |
| `comum/` | Kit Fácil (versão em `comum/LEIAME.md`), igual nos quatro apps |
| `tests/` | testes do app |

## Exceções ao padrão

Nenhuma. A exceção anterior (barra de baixo em pilha de amplificadores e fogo animado) foi retirada em 10/11/2026, por
decisão do Bruno.

## Publicação

Direto na `main`; o GitHub Pages serve a pasta raiz. Ao publicar, atualizar a versão em `package.json`, `base.js`,
`sw.js`, os `?v=` do `index.html`, o `CHANGELOG.md` e as novidades em `app.js`.

Os sons vêm do banco FluidR3 (licença MIT; veja `sons/LICENCA-FluidR3.txt`). Repositório público sem licença: todos os
direitos reservados a Bruno de Castro Silva.
