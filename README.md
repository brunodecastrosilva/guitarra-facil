# Guitarra Fácil

Treinos de guitarra elétrica do primeiro contato ao estudo avançado, com o braço virtual, a tablatura e o som
trabalhando juntos. Identidade: pedal de efeito vermelho sobre grafite de amplificador, escuro de fábrica e títulos em
Big Shoulders Display. Ideia visual (0.7.0): o palco, um fundo escuro igual nos dois temas onde ficam todo braço, toda
tablatura e o painel das ferramentas, com a nota que soa acesa em vermelho; no treino, o braço inclinado em pista e a
tablatura correndo por baixo da linha de leitura. Cor de começar: a da válvula acesa, `#FF9A3C` com texto `#1E1206`.
Fluxo (0.8.0): abra e toque. O Início mostra o treino de agora no braço, e um toque no Tocar (no Início ou no centro da
barra de baixo) abre o palco com o som já começando.

**Fase de testes** · versão 0.8.1 · Kit Fácil 0.9.2 · <https://brunodecastrosilva.github.io/guitarra-facil/>

O app faz parte do Projeto Fácil. O [Código do Projeto Fácil](comum/CODIGO.md) e os [Anexos](comum/ANEXOS.md) têm
precedência sobre este README.

## Telas

| Navegação | Tela | Para quê |
|---|---|---|
| Barra de baixo | Início | o treino de agora, no braço, com Tocar e Outro; Tocar livre, Sessão de hoje e Esta semana |
| Barra de baixo, no centro | Tocar | começa o treino de agora de qualquer tela (no computador, "Tocar agora" no alto do trilho) |
| Barra de baixo | Treinos | Exercícios (busca e nível), Músicas (domínio público e riffs originais) e Ideias; favoritos no alto de cada guia |
| Barra de baixo | Explorar | o braço como laboratório: Notas (e intervalos), Escalas, Acordes (formas e janela de cada acorde) e Montar |
| Barra de baixo | Mais | Afinador, Metrônomo, Progresso e Ajustes, nessa ordem |
| Mais | Afinador, Metrônomo | ferramentas |
| Mais | Progresso | semana, competências, histórico e metas |
| Mais | Ajustes | as oito guias comuns e a guia própria Prática |
| Interna | Treino | o palco (tablatura que corre, braço em pista, andamento), as Partes (cada parte desenhada, com ouvir) e o fim na própria tela (saiu limpo?, subir 5 bpm, Próximo) |
| Interna | Sessão de hoje | as cinco etapas, editáveis, o tempo disponível e o Começar no pé |
| Interna | Tocar livre | bateria e escala no braço, para improvisar |
| Interna | Ideia | o editor de ideias (o antigo Estúdio) |

Endereços das telas que saíram na 0.8.0 levam ao lugar novo: `#/biblioteca` e `#/estudio` a Treinos (Músicas e
Ideias), `#/acordes` ao Explorar (Acordes) e `#/bateria` ao Tocar livre.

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
