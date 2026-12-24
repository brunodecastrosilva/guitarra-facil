# Mudanças

Formato: versão, data e o que muda para quem usa. Versões no formato `maior.menor.correção`; enquanto a versão começar
com `0.`, o app está em fase de testes (rascunho).

## 0.18.3 · 2026-12-24

- **Sobre o aplicativo:** o Elétrica Fácil saiu do Projeto Fácil e não aparece mais em "Outros apps da família".
- **Sincronização:** nada muda. Quem já sincroniza o Elétrica Fácil neste aparelho continua podendo usar a mesma chave aqui.
- Kit Fácil 0.9.6 e Código 0.15.3, iguais nos três apps.

## 0.18.2 · 2026-12-15

Pedido do Bruno: "Tire essas formas mais claras das extremidades".

- **Logo sem as cantoneiras**: saem os quatro cantos mais claros da caixa do combo.

## 0.18.1 · 2026-12-15

Pedido do Bruno: "Eu quero que a logo cubra toda a área da logo. Eu não quero fundo." (aprovado na prévia)

- **Logo sem fundo**: o combo ocupa o ícone inteiro, de borda a borda, com as cantoneiras nos cantos e a alça no alto.
  Sai o fundo vermelho da 0.18.0, que o Claude tinha posto sem pedir.

## 0.18.0 · 2026-12-15

Pedido do Bruno: logo nova "parecido à silhueta e detalhes do cubo Marshall"; escolheu o modelo E, "sem essa silhueta
de diamante".

- **Logo nova**: um combo de amplificador preto, com cantoneiras, alça, painel e friso dourados, cinco botões e a luz
  vermelha, sobre o vermelho do app. Sem letreiro e sem palheta. Vale no ícone do app (192, 512, maskable, Apple e
  favicon) e no alto das telas.
- Exceção às Regras do app, Art. 4º, § 1º, aprovada pelo Bruno: preto com dourado lembra a identidade da Marshall.

## 0.17.2 · 2026-12-15

Correção do Bruno: "Quando eu me referia a tirar Ajustes, não era a guia toda, mas apenas a sessão Prática. Se tirar a
guia Ajustes toda, o Guitarra Fácil sai do padrão do Projeto Fácil!"

- **Mais e Ajustes voltaram** à barra de baixo e ao trilho, como na 0.16.0.
- **A guia Prática saiu dos Ajustes** (nível, mão, afinação, notação, repetições, metrônomo, contagem e volumes). A
  afinação continua nas Escalas; o resto fica no padrão de fábrica ou no que já estava guardado.

## 0.17.1 · 2026-12-15

Pedido do Bruno: "Essa vista isométrica ficou péssima. Deixe o braço plano mesmo."

- **Braço plano** nas Escalas, visto de frente, com a 6ª corda embaixo, como na tablatura. Continuam as 24 casas, os
  trastes na régua de verdade e a tela sem rolar no computador.

## 0.17.0 · 2026-12-15

Pedidos do Bruno: "Ajustes pode sumir. Está obsoleto. A afinação eu quero etiqueta. A página de Escala deve ser
refeita. Eu quero todas as informações visíveis sem precisar rolar a tela e quero o braço da guitarra completo com 24
casas e em vista isométrica".

- **Ajustes e Mais saíram** da barra de baixo e do trilho lateral. A sincronização continua no ícone da nuvem e o
  apoio no balão do alto; `#/mais` leva à Playlist. Exceção pedida pelo Bruno ao Anexo, Art. 60, II.
- **Afinação em etiqueta**: na linha da música, ao lado da etiqueta da situação, no canto direito.
- **Escalas refeitas**: braço inteiro, da corda solta à casa 24, em vista isométrica (projeção paralela); escala, tom,
  afinação, Mostrar e Ouvir numa barra só; fórmula, notas, som, acordes e até seis parentes em três colunas. No
  computador cabe tudo sem rolar; no celular o braço rola para o lado. As 57 escalas, a busca e Montar a sua abrem
  numa janela ao tocar no nome da escala. Toque numa nota do braço para ouvir.
- Testes: a varredura de acessibilidade do app (tests/acessibilidade.test.mjs) entra no lugar da do Kit, que passa
  pelos Ajustes.

## 0.16.0 · 2026-12-15

Pedidos do Bruno: "Tudo isso pode sumir. Eu não uso. Eu quero todas as músicas em uma única playlist." (sobre a tela
Mais) e "Faça um retrofit do código e otimize as runs."

- **Saíram** Explorar, Tocar livre, Todos os treinos (com as Ideias), Afinador, Metrônomo e Progresso, e o botão
  Improvisar com bateria das Escalas. O Mais ficou só com os Ajustes (a tela continua, pelo Anexo, Art. 60, II); no
  computador, o Mais some do trilho, que já tem Ajustes. Endereços antigos levam ao lugar novo.
- **Uma playlist só:** as playlists 384, AKD, Metal e qualquer outra (inclusive as que chegarem da nuvem de um
  aparelho ainda antigo) viram a "Minha playlist", com 589 músicas que vêm no app. Música repetida (mesmo nome e banda,
  sem diferença de acento e maiúscula) fica uma vez: vale a situação escolhida, a primeira afinação e as anotações
  juntas. A junção leva a data mais recente das playlists juntadas. A playlist é a própria tela principal (nav
  "Playlist"); não há mais Nova playlist nem Apagar. Colar músicas pula as que já estão.
- **Retrofit:** apagados `explorar.js`, `ferramentas.js` e `estudio.js`, as telas Todos os treinos e Progresso de
  `telas.js`, a função de nova playlist e 29 regras de CSS sem uso. Os dados de ideias e metas continuam gravados.
- **Testes:** de 36 testes do app num arquivo para 25 em três arquivos que rodam em paralelo (`tests/moldura`,
  `tests/pratica`, `tests/playlist`), mais os de acessibilidade. Os 59 testes do Kit saíram do `npm test` deste app
  (`npm run testar-kit`; rodam a cada envio no Conta Fácil, que tem o mesmo `comum/`). No GitHub, o navegador da
  máquina é usado em vez de baixar o Chromium a cada execução, e a revisão visual tira 2 larguras em vez de 4.
  Aqui, a bateria caiu de cerca de 10 minutos para cerca de 1.

## 0.15.0 · 2026-12-15

Pedido do Bruno: "eu quero poder colocar a afinação da música. Além disso, eu quero que inclua todas as músicas" das três playlists dele no YouTube Music.

- **Afinação por música:** na janela da música, a escolha Afinação (Não informada, Padrão, Meio tom abaixo, Drop D, Um tom abaixo, Drop C#, Drop C, Drop B, Outra). Aparece na linha, depois da banda, e entra na busca. Guardada em `afin`; valor desconhecido vira não informada.
- **Playlists que vêm no app:** AKD (93 músicas) e Metal (135), em `playlists-base.js`, semeadas uma vez por aparelho como a 384 (data antiga, a nuvem vence; apagada não volta), todas em Não quero.
- A primeira das três links (hoje chamada "421" no YouTube Music, 424 faixas) é a mesma playlist 384 que já vem no app desde a 0.11.0, com o mesmo número de faixas; não foi lida de novo faixa a faixa.

## 0.14.2 · 2026-12-08

Pedido do Bruno: "Marque todas as músicas por padrão com 'não quero' inclusive todas as atuais do app".

- Música colada, música da playlist 384 que vem no app e situação inválida entram como **Não quero** (antes, Quero tocar).
- **As atuais:** playlist gravada antes desta versão tem as músicas em Quero tocar trocadas por Não quero (o padrão antigo). Aprendendo e Já toco, que foram escolhas da pessoa, ficam. A playlist convertida recebe uma data fixa (09/12/2026, 02h30 UTC), a mesma em todo aparelho, para que a conversão feita num aparelho não desfaça uma escolha feita depois em outro.

## 0.14.1 · 2026-12-08

Pedido do Bruno: "'não quero' em vermelho. Ponha a etiqueta na linha do nome da música, mas no canto direito."

- A etiqueta de situação saiu da linha da banda e fica no canto direito da linha do nome; nome comprido quebra antes dela.
- Não quero é vermelha (`#A81C14` sobre `#FBE0DE` no claro; `#FF8A80` sobre `#3D1715` no escuro), com contraste AA. Não é botão de excluir: é etiqueta, sempre com o nome escrito.

## 0.14.0 · 2026-12-08

Pedido do Bruno: "Quero etiquetas de não quero, quero, aprendendo e já toco e cada etiqueta aparece na linha de cada música. Cada etiqueta com uma cor diferente. Em 'Mostrar' uma etiqueta com a quantidade de músicas naquele filtro. Tire a ordem 'Da playlist'".

- **Situação nova, Não quero** (`nao` em `dados.js`, SITS).
- **Etiquetas coloridas:** cada música mostra a situação numa etiqueta (Quero tocar azul, Aprendendo âmbar, Já toco verde, Não quero cinza), sempre com o nome escrito; contraste AA nos dois temas. A janela da música escolhe a situação pelas mesmas etiquetas.
- **Mostrar com quantidade:** o filtro virou etiquetas da mesma cor, com 44 px, cada uma com quantas músicas tem; a conta segue a busca e a banda.
- **Sem a ordem Da playlist:** a padrão é música de A a Z. O número da linha é a posição na lista que aparece. "Embaralhar a ordem" saiu das opções, porque mexia só na ordem que não aparece mais.

## 0.13.1 · 2026-12-08

Kit Fácil 0.9.5: o Conta Fácil 1.14.13 e o Elétrica Fácil 5.17.0 publicaram, no mesmo dia, um Kit "0.9.4" diferente deste. A 0.9.5 junta os três e fica igual nos quatro apps. O que chega ao Guitarra: voltar do aparelho com uma janela aberta fecha só a janela (antes, a janela fechava junto com a troca de tela); textos da avaliação, do Apagar tudo e do Presente sem "opcional" nem "se quiser"; botões de mais e menos com 44 px abaixo de 360 px; campo de dinheiro que respeita a seleção.

## 0.13.0 · 2026-12-08

Pedido do Bruno: "Faça todas as correções e melhorias apontadas" (pendências 4 a 8 da auditoria da 0.11.1 e os riscos da 0.12.0).

- **Filtros da playlist recolhidos:** a busca fica à vista; banda, ordem e situação abrem no botão Filtros, que mostra quantos estão ligados. No celular, a lista começava na metade da tela; agora começa logo abaixo da busca. Com uma ordem que não é a da playlist, a linha de cima diz qual é.
- **Movimento:** trocar filtro, busca ou ordem faz a lista entrar com o movimento do Kit (600 ms), de uma vez (animar 424 linhas uma a uma travaria). A música removida sai encolhendo no lugar dela.
- **Casas do braço de tocar (Anexos, Art. 16, IV):** eram 45 × 24 px; agora têm pelo menos 56 × 44 px nas Escalas, no Explorar e no estúdio, e 57 × 44 no Tocar livre (braço inclinado). O braço fica no tamanho real e a figura rola para o lado.
- **Fontes sem internet:** o service worker guarda as fontes (só as partes latinas) já na instalação; antes, só a partir da segunda abertura.
- **Playlist 384:** apagada, não voltava só enquanto existisse a marca de exclusão, que vence em 400 dias. Agora há uma marca de semente por aparelho, que não vence. Restaurar os padrões de fábrica deixa o app como novo e a 384 volta, como para quem instala.
- **Kit Fácil 0.9.4:** resumos dos Ajustes quebram a linha em vez de cortar; barra de guias que rola esmaece a borda por onde continua.

## 0.12.0 · 2026-12-08

Pedido do Bruno: corrigir os 3 pontos da auditoria e pôr filtros e ordem nas músicas.

- **Filtros da playlist:** busca pelo nome da música, da banda ou da anotação (sem diferença de acento nem de maiúscula), filtro por banda (cada banda com quantas músicas tem) e o filtro de situação que já existia. Com algum filtro ligado, aparece "Mostrando N de M músicas" e o botão Limpar filtros. Os filtros valem enquanto a pessoa está na playlist.
- **Ordem da playlist:** da playlist, música de A a Z, banda de A a Z (e música dentro da banda) ou situação (aprendendo, quero tocar, já toco). Só muda a vista: a ordem guardada da playlist não muda, e o número de cada música continua o da posição dela. A ordem escolhida fica guardada neste aparelho.
- **Kit Fácil 0.9.3:** segmentos com 44 px de altura (Código pede 44 px de alvo) e o resumo novo do Guitarra Fácil na família.
- **Código 0.15.2:** o Art. 1º § 2º não diz mais que o Guitarra Fácil está em espera, e o Anexo I registra a cor de começar dele (válvula `#FF9A3C`).

## 0.11.1 · 2026-12-08

Auditoria do banco de prompts (G-1 a G-11), pedida pelo Bruno. Correções:

- **Animação (Anexos, Art. 72):** os grupos do catálogo de escalas abriam e fechavam num corte, porque a tela era redesenhada inteira. Agora o trecho que abre ou recolhe numa mesma tela usa o movimento do Kit (600 ms). A transição da seta, que nunca rodava, saiu.
- **Músicas coladas:** com um filtro ligado, as músicas coladas (que entram como "Quero tocar") ficavam escondidas. Agora o filtro volta a Todas, a tela rola até a primeira nova e ela pisca. Colando mais de 2.000 de uma vez, o app avisa quantas entraram.
- **320 px:** a guia Metas do Progresso ficava fora da tela, sem sinal de que a barra rola; a guia Competências passou a se chamar Técnicas e as guias ficaram mais juntas em tela estreita. O título "Aquecimento de hoje" na barra de cima era cortado: agora é "Aquecimento".
- **Textos:** saíram os "(opcional)" da nova playlist (Código, preâmbulo); "competências" virou "técnicas" no Mais.
- **Leitor de tela:** o botão Aquecer agora tem nome que contém o texto visível ("Aquecer agora: começar o aquecimento de hoje"); a logo tinha um id repetido em toda tela; os grupos de escala só apontam aria-controls para a lista quando ela existe.
- **Desempenho:** a playlist de 424 músicas abre em cerca de metade do tempo (só as linhas perto da tela são desenhadas).
- **Dados estragados:** playlist ou música que não fosse objeto (cópia editada à mão, nuvem corrompida) travava as telas; agora é corrigida ao carregar.
- **Voltar com janela aberta:** a janela ficava aberta sobre a tela anterior; agora fecha junto.
- **Sem internet:** o favicon entrou na lista do que fica guardado.

## 0.11.0 · 2026-12-08

Pedido do Bruno: "Inclua a lista de todas as músicas no app".

- **A playlist "384" já vem no app:** as 424 músicas da playlist do Bruno no YouTube Music, lidas em 08/12/2026, com o link da original. Só o nome e a banda, como em qualquer playlist (Regras do app, Art. 8º). Os sufixos "Remaster" e "Remix" e as participações saíram do nome, para a busca no YouTube Music e no Songsterr achar a música.
- Entra uma vez, com data antiga: uma mudança feita em outro aparelho vence na junção com a nuvem, e, se for apagada, não volta. Ela não conta como dado da pessoa, então quem chega ainda vê a apresentação.

## 0.10.0 · 2026-12-08

Pedido do Bruno: "Modernize a logo atual, mantenha cores e fontes agressivas. Os ícones são com a linha grossa e nada
intuitivos."

- **Logo modernizada:** o mesmo pedal vermelho sobre grafite, agora com cantos em quina, três botões com ponteiro, o LED aceso na cor da válvula e o pisante numa base mais escura, cortada em diagonal. Ícone do app, favicon e marca da barra de cima trocados. As cores e o Big Shoulders Display ficam.
- **Ícones de traço fino (1,5 px)** em todo o app, inclusive os do Kit, como exceção do Guitarra ao traço de 2 px (Regras do app, Art. 4º).
- **Desenhos novos onde não se reconhecia a ideia:** Playlists (lista com nota), Escalas (braço com notas cheias), Técnica (palheta), Aquecer (chama, no lugar do triângulo de tocar), Explorar (diagrama de acorde), Todos os treinos (lista com marcas de feito) e Afinador (mostrador com marcas).

## 0.9.0 · 2026-12-08

Mudança de foco, pedida pelo Bruno: "Eu quero o Guitarra Fácil para salvar minhas playlists, conhecer e explorar TODAS
as escalas e manter exercícios de aquecimento e aperfeiçoamento de técnicas." O desenho foi aprovado no canvas
"Guitarra Fácil: playlists, escalas e técnica" e publicado com "Publique". A tablatura de músicas fica fora do app: o
Songsterr faz isso melhor, e cada música abre lá.

- **Navegação nova:** Playlists, Escalas, o Aquecer no centro, Técnica e Mais (Regras do app, Art. 5º, novo texto). O app abre em Playlists. O Início saiu; o endereço antigo leva a Técnica. Explorar, Tocar livre, Todos os treinos (exercícios, músicas de domínio público e ideias), Afinador, Metrônomo e Progresso ficam em Mais.
- **Playlists:** listas da própria pessoa, guardadas no aparelho e na nuvem dela. Para trazer uma playlist, cola-se as músicas, uma por linha ("Música - Banda"). Cada música guarda a situação (quero tocar, aprendendo, já toco) e uma anotação, e abre a busca no YouTube Music (Ouvir) e no Songsterr (Tablatura), em outra aba. A playlist pode guardar o link da original. Renomear, embaralhar e apagar (com confirmação) ficam no botão de opções.
- **Escalas:** tela própria, com 57 escalas em oito grupos (escala maior e modos, pentatônicas e blues, menor harmônica, menor melódica e maior harmônica com os modos, simétricas, bebop e do mundo), em 12 tons, no braço inteiro, por notas ou intervalos. Cada uma mostra a fórmula, as notas, o som, os acordes (nas de sete notas, cada um abre o diagrama) e as parentes. Ouvir toca a escala subindo e descendo; Improvisar leva a escala para o Tocar livre, com a bateria. Busca pelo nome e "Montar a sua": marque os intervalos e o app diz o nome, se ela existir. A última escala vista fica guardada neste aparelho. A guia Escalas do Explorar saiu.
- **Técnica:** o aquecimento de hoje no alto, com um toque (Aquecer agora, o mesmo do centro da barra), e as técnicas do catálogo, cada uma com o recorde: o maior andamento marcado como limpo. Cada técnica abre a evolução das últimas 8 semanas e os exercícios por nível.
- **Aquecimento no lugar da sessão de cinco etapas:** um preparo do corpo e treinos curtos de dedos, palhetada, ligados e ritmo, revezados, em 5, 10, 15 ou 20 minutos (10 de fábrica). Muda a cada dia; "Ver e mudar" troca, sobe ou tira um treino.
- **Dados:** as playlists entram na sincronização, na cópia de segurança e na privacidade.

## 0.8.1 · 2026-12-06

- No fim do treino, "Ainda não" e "Saiu limpo" estavam colados um no outro; agora têm 8 px entre si, para não tocar
  num querendo o outro (crítica das telas depois de prontas).

## 0.8.0 · 2026-12-06

Remodelagem do fluxo inteiro, pedida pelo Bruno: "E se eu quiser só abrir o app e tocar qualquer coisa? Tem muitos
botões e muitos caminhos." Do app aberto ao som, eram 3 a 4 toques e uma escolha; agora é um toque. A navegação caiu de
10 destinos para 6 (sem contar os Ajustes), com o Tocar no centro, e cada função ficou num lugar só (Anexo IX, Art. 64-B).

- **Abra e toque:** o Início mostra o treino de agora, o primeiro da sessão de hoje que ainda não foi tocado, desenhado no braço em pista, com o botão Tocar. Um toque abre o palco e o som começa (com a contagem, se estiver ligada). "Outro" troca o treino de agora por outro da mesma etapa. A sessão de hoje se monta sozinha ao abrir o app; antes era preciso tocar em "Ver a sessão de hoje", depois em Começar, e o primeiro item era um alongamento de 2 minutos sem som.
- **Tocar no centro da barra:** a barra de baixo passa a ser a do Kit (KitFacil.nav.barra), com Início, Treinos, o Tocar no centro, Explorar e Mais (Regras do app, Art. 5º, novo texto). No computador, "Tocar agora" fica no alto do trilho, e Mais e Ajustes, no pé. O Mais é uma tela: Afinador, Metrônomo, Progresso e os Ajustes por último.
- **Tocar livre (no lugar da Bateria):** bateria e escala no braço, para improvisar. Escolha o tom, a escala e o ritmo; as notas da escala ficam marcadas em seis casas a partir da tônica, sem rolar de lado, e tocar numa casa toca a nota com a bateria correndo.
- **Treino direto no palco:** o treino abre na tablatura que corre e no braço em pista, com Começar, o andamento e Partes na barra. As partes desenhadas, com "Ouvir esta parte", ficam em Partes (Regras do app, Art. 7º, novo texto). Antes, todo treino abria no roteiro e só depois de Começar ia ao palco. O favorito virou a estrela ao lado do título.
- **Fim do treino sem janela:** quando o som para, "Saiu limpo?" aparece na própria tela, com Ainda não e Saiu limpo; responder é opcional. Saiu limpo abaixo da meta, o mesmo lugar oferece subir 5 bpm. Na sessão, Próximo começa o treino seguinte, e o Voltar leva ao Início. Antes, uma janela perguntava, a tela trocava para uma tela de fim e o próximo abria no roteiro.
- **Treinos em três guias:** Exercícios (busca e nível), Músicas (a antiga Biblioteca) e Ideias (o antigo Estúdio, com a linha Nova ideia no fim da lista). Os favoritos aparecem no alto da guia do seu tipo. Os filtros de competência e de mão saíram da tela; a competência chega pelo Progresso, com uma faixa para mostrar todos.
- **Explorar em quatro guias, que cabem no celular:** Notas (com os intervalos), Escalas, Acordes (com as formas para tocar e a janela de cada acorde, que antes tinham tela própria) e Montar (o antigo Livre: marque as casas e o app diz o acorde). Antes eram cinco guias, e a última ficava escondida em 390 px.
- **Início enxuto:** saíram Próximo passo, Continuar, Favoritos, a semana em barras e o Caminho do iniciante, que repetiam a sessão, Treinos e o Progresso. Ficam três linhas: Tocar livre, Sessão de hoje e Esta semana.
- **Endereços antigos:** Biblioteca, Estúdio, Acordes e Bateria levam ao lugar novo; atalhos e links guardados continuam valendo.
- **Guia novo:** os passos do Completo apontavam para botões que não existiam mais desde a 0.6.0 (o tempo de 20 min no Início, as etapas fechadas da sessão); o guia foi reescrito para o fluxo novo, e a apresentação também.
- **Kit Fácil 0.9.2** (a janela que fecha mantém o realce de marcado e escolhido).

## 0.7.0 · 2026-12-06

O app ganha um visual próprio, pedido pelo Bruno: o palco. A ideia veio do estudo de vídeos de solos tocados num braço em
3D, refeita com as cores e o desenho do Guitarra Fácil.

- **Palco em todas as telas:** todo braço (roteiro, palco, Explorar, Estúdio e Início), toda tablatura e o painel do Metrônomo, da Bateria e do Afinador ficam num palco escuro, igual no tema claro e no escuro (Anexo IX, Art. 56, V). A nota que soa acende em vermelho com brilho, como o LED do pedal; as luzes do Metrônomo e da Bateria também acendem assim.
- **Palco do treino em pista:** o braço fica inclinado, com a região tocada na frente; a tablatura vira uma faixa numa linha só que corre por baixo de uma linha vermelha, no tempo do som; e as três notas seguintes aparecem no braço antes de soar, a próxima com anel vermelho. Antes, só a nota que soava acendia e a tablatura pulava de linha em linha. Com movimento reduzido, a faixa anda nota a nota e o braço não se move.
- **Técnicas desenhadas na tablatura:** ligadura entre as notas do hammer-on e do pull-off, traço do slide, seta do bend (um tom, como o som) e onda do vibrato pela duração da nota. Antes eram só letras em cima.
- **Início:** a Sessão de hoje vira o palco da tela, com a primeira parte do próximo treino desenhada no braço inclinado.
- **Cor de começar:** Começar, Tocar de novo, Ouvir, Ligar o microfone e Ver a sessão de hoje ficam na cor da válvula acesa (`#FF9A3C`, texto `#1E1206`). O vermelho continua só para excluir nos botões (Anexo IX, Art. 66, § 1º) e para a nota acesa nos desenhos.

## 0.6.0 · 2026-12-01

Revisão a fundo, tela por tela, pedida pelo Bruno. O app sai da espera.

- **Desenho das partes:** nos treinos de ordem dos dedos (1-3-2-4 e parecidos), cada seta passava por cima da nota do meio e o braço virava um emaranhado que não mostrava a ordem. Agora, na corda em que uma seta cruzaria outra nota, não há seta: a ordem fica no nome da parte e os dedos, nas bolinhas. Escalas e ligados continuam com as setas.
- **Palco do treino:** as notas apagadas mostram o dedo de cada uma (corda solta sem dedo); a contagem aparece por cima do braço, em vez de empurrar a tela para baixo e de volta; o texto deixa de dizer "Toque em Começar" durante a contagem e depois de Parar; as marcas do braço que ficavam embaixo de uma nota (duas bolinhas encavaladas) não são mais desenhadas.
- **Tablatura com ritmo de verdade:** colcheias e semicolcheias do mesmo tempo ligadas por barras (em 3/8, pelo compasso), bandeirola só na nota sozinha, tercinas com o 3, mínima com meia haste, semibreve sem haste e ponto de aumento. Antes, cada nota tinha um risco em forma de L. O abafamento virou um "P.M." só por trecho, com linha tracejada, em vez de um "PM" em cima de cada nota.
- **Sessão de hoje:** a de 20 min dava 16, porque os preparos (tempo fixo) contavam como se repetissem; agora o resto do tempo se divide só entre os treinos tocados. As cinco etapas ficam abertas, e cada treino tem os três pontos ao lado para trocar, subir ou tirar; antes, as etapas vinham fechadas e cada treino tinha três botões empilhados na largura toda.
- **Fim do treino:** quem marca "Saiu limpo" abaixo da meta vê "Próximo andamento" e pode subir 5 bpm. Antes, nada no app levava o andamento até a meta.
- **Início:** sem o seletor de tempo repetido (ele fica na sessão) e com a semana em barras, de segunda a domingo, no lugar de cinco linhas de zero; o botão vira "Continuar a sessão de hoje" quando ela já começou. **Progresso:** o "Dia a dia" de sete linhas com traço virou as mesmas barras.
- **Biblioteca:** duas listas, Domínio público e Riffs originais, com o nome da obra sem o "Tocar" na frente; cada riff original dizia "Original do app" duas vezes, e o filtro quebrava "Domínio público" em duas linhas.
- **Afinador:** com o microfone desligado, o ponteiro parava no meio, sobre a marca verde, como se a corda estivesse afinada; agora fica apagado. Escala de 10 em 10 cents, "baixa" e "alta" nas pontas, ponteiro verde quando afinada; as cordas do meio não têm mais a palavra "corda" sozinha embaixo.
- **Estúdio:** tocar em Nova ideia e sair sem escrever nada não deixa mais uma ideia vazia na lista; nomes novos não repetem os de ideias apagadas; a janela de ações da ideia fecha pelo X, sem o botão Fechar (Anexo IX, Art. 68, § 1º).
- **Textos:** preparos com a duração exata ("1 min 30 s"; antes "cerca de 2 min" com o relógio marcando 1:30); tempos curtos em segundos; sequências como 1-3-2-4 não se partem no fim da linha; Metas sem a palavra "opcional" (Código, Art. 6º, parágrafo único); Bateria com "Começar", como o Metrônomo; o texto do Bater o tempo diz o que o botão faz (acompanha do segundo toque em diante).
- **Por dentro:** cada desenho tem a sua ponta de seta (ids repetidos na página); a pasta `comum/` recebe o Código 0.15.1.

## 0.5.1 · 2026-11-15

- **Kit Fácil 0.9.0 (Código 0.9, Proposta 4 do Conta Fácil):** para quem usa este app, muda:
  - **Avaliação e feedback:** as duas opções ("Avaliar o app" e "Relatar um problema") são linhas com ícone, título, apoio e seta. Antes saíam amassadas, com borda de pílula e o apoio em negrito.
  - **Janelas sem "Fechar" sozinho no pé:** Avaliação e feedback, Sobre o aplicativo, Mensagem enviada e Mais fecham pelo X (Código, Art. 68, § 1º).
  - **"O que é enviado e para onde":** a linha abre com a seta do Kit.
- **Por dentro:** o CSS do Kit perdeu 184 regras repetidas (19 kB a menos), sem mudar o desenho, e a verificação passou a acusá-las. O guia único do Kit ganhou o que o Conta Fácil pediu (alvo à vista dentro da janela, janela aberta de um passo para o outro, destaque de área e tela cheia); este app passa a usá-lo na sua vez (Art. 93, § 2º).

## 0.5.0 · 2026-11-15

- **Kit Fácil 0.8.0 (Código 0.8, Proposta 3 do Conta Fácil):** para quem usa este app, muda:
  - **Puxar a janela:** no celular e no tablet, a janela tem uma barrinha no alto; puxe pelo cabeçalho para fechar, ou solte antes e ela volta. Arrastar no meio da janela não move mais a página por trás. O X e o Esc continuam.
  - **Teclado:** com o teclado aberto, o pé da janela se recolhe (nenhum botão sobe para cima dele) e o cursor só aparece com a janela parada.
  - **Excluir em vermelho:** os botões de perigo do Kit (como Restaurar padrões de fábrica e Desconectar) e toda confirmação que exclui, remove ou apaga são cheios e vermelhos, com texto branco. No modo escuro, antes o contraste era perto de 2,5:1; agora é 5,9:1.
  - **Janela que fecha:** com lista de escolha, data ou hora, a janela não dá mais um pulo para cima antes de descer.
  - **Avaliação:** em Relatar um problema, sem descrição o campo fica marcado, sem abrir o teclado sozinho.
- **Ainda não muda (a vez deste app, Art. 93, § 2º):** focos automáticos próprios do app em caixas de texto e botões de excluir próprios do app que não usam o Kit.

## 0.4.0 · 2026-11-15

- **Kit Fácil 0.7.0 (Código 0.7, Art. 93):** o Kit trouxe as peças do Conta Fácil. Para quem usa este app, muda:
  - **um relógio só:** tudo o que o Kit abre ou fecha dura 600 ms, na mesma curva (janelas, fundo escuro, seções, listas de escolha, calendário, relógio, avisos, troca de tela e de guia);
  - **janelas:** um mecanismo só para nascer, acompanhar o teclado, mudar de altura e trocar de janela; a janela que fecha desce pelo pé da tela e o fundo clareia junto; nenhuma janela abre com a caixa de texto selecionada;
  - **presente:** na barra de cima, o ícone de traço, da cor da nuvem e do balão (antes, o presente colorido que girava); a janela do apoio mostra o presente em 3D, que gira com o dedo, nas cores do app, e diz "É opcional: o Guitarra Fácil continua igual para todos, com presente ou sem.";
  - **medidas:** cantos um pouco maiores (botões e campos 14 px, cartões 20 px, janelas 28 px) e barra de baixo mais baixa (54 px).
- **Ainda não muda (Art. 93, § 2º):** a navegação, o guia em níveis, a apresentação e o resto do desenho continuam os de antes até a vez deste app seguir o Conta Fácil (D14). A verificação do padrão avisa disso.

## 0.3.0 · 2026-11-12

- **Presente no lugar do chopp (Kit Fácil 0.6.0, Código 0.5):** o convite de apoio agora é "Gostando do app? Mande um presente para o criador!". O ícone é um presente colorido, em 3D, que dá uma volta quando o app abre e ao ser tocado; quem pede menos movimento no aparelho vê o presente parado. A janela do Pix e *Sobre o aplicativo* mostram o presente maior, com papel de bolinhas e laço.

## 0.2.1 · 2026-11-11

- **Aviso rápido (Kit Fácil 0.5.0, Código 0.4):** o aviso com Desfazer não some enquanto tem o foco ou o ponteiro em cima; ao sair, a contagem recomeça.
- **Por dentro:** varredura automática de acessibilidade (WCAG 2.2 AA) e tela de 320 px nos testes.

## 0.2.0 · 2026-11-11

- **Janelas mais confortáveis (Kit Fácil 0.4.0, Código 0.3):** com o teclado aberto num campo de janela, no celular e no tablet, a janela fica acima do teclado; quando muda de lugar, desliza em 240 ms em vez de pular; o aviso rápido aparece acima dos botões do pé da janela aberta; a linha de apoio da janela vem abaixo do título.
- **Kit Fácil 0.4.0, peças novas para os próximos desenhos:** linha de adicionar no fim da lista, botão de fato (pago, feito) com Desfazer, item novo que a tela mostra e que pisca, carrossel de cartões, arrastar e soltar, texto só para leitor de tela e escala única de letras nas listas. Seções que abrem descontam o cabeçalho fixo do app.
- **Kit Fácil 0.2.0 e 0.3.0:** o app sai do Kit 0.1.0. No guia, o dedo fica na ponta direita dos campos de texto e o cartão não cobre a parte que a pessoa está conhecendo; o guia em vídeo do Kit fica disponível, mas o app continua com o guia em dois níveis.

## 0.1.0 · 2026-11-10

- **App refeito do zero, dentro do Código do Projeto Fácil, sem exceções:** barra de cima, navegação, Ajustes, janelas,
  avisos, listas de escolha e seções são as do Kit, iguais aos outros apps da família.
- **Telas principais:** Início, Treinos, Explorar e Estúdio na barra de baixo; Afinador, Metrônomo, Bateria, Biblioteca,
  Acordes, Progresso e Ajustes em Mais. Toda tela principal tem título e uma linha dizendo para que serve, e as listas
  mostram um item por linha.
- **Treinos:** 106 exercícios gerados por regras musicais, cada um com número e objetivo (`#0001 · Preparar as mãos e os
  punhos`), em 10 competências e 3 níveis, com busca e filtros. Todo treino abre no roteiro: cada parte desenhada no
  braço, com a nota de partida, a ordem das notas e os dedos, e um botão para ouvir só a parte. No palco, o braço e a
  tablatura (com o ritmo embaixo) acompanham o som. No fim, o som para e você diz se saiu limpo.
- **Sessão de hoje:** preparação, aquecimento, treino principal, aplicação e encerramento no tempo escolhido (10 a 45
  min). Cada etapa abre para trocar, tirar ou subir treinos; entre um treino e outro, o app espera o seu toque em Ver o
  próximo.
- **Explorar:** notas, escalas (com os acordes da escala), acordes, intervalos e modo livre (que dá o nome do acorde), em
  quatro afinações, sempre com som.
- **Estúdio:** ideias escritas tocando no braço, com duração, pausas, acordes e técnicas; ouvir, treinar, duplicar,
  transpor e tocar ao contrário.
- **Acordes:** 161 formas, abertas e com pestana (forma de Mi e forma de Lá), com diagrama, notas, fórmula e som.
- **Progresso:** semana, competências, histórico e metas. O app separa o que foi praticado do que você marcou como limpo;
  ele não avalia a execução.
- **Guia em dois níveis:** Simplificado (só destaques) e Completo (o app faz cada ação na tela, numa demonstração que não
  salva nada), em Ajustes → Preferências gerais.
- **Ajustes → Prática:** nível, mão (o braço e os diagramas espelham para canhotos), afinação, nome das notas,
  repetições, metrônomo, contagem e volumes deste aparelho.
- **Saíram:** o fogo animado e a barra de amplificadores (exceção que deixou de existir), o baixo e as cordas de fundo, o
  gravador de treino, as demonstrações animadas de técnicas e o plano de quatro semanas.
- **Kit Fácil 0.3.0:** a pasta `comum/` veio do Conta Fácil (Art. 30). O guia em vídeo do Kit não é usado aqui: o guia
  fica em dois níveis, como manda o Art. 77.
- **Recomeço da numeração (08/11/2026):** o Guitarra Fácil e o Kit Fácil recomeçaram em 0.1.0, junto com o Código do
  Projeto Fácil.
