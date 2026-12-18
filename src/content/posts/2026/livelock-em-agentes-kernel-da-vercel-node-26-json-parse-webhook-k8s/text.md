---
title:
  'Agentes de código podem ficar presos em loop por causa do próprio harness,
  Vercel corrige uma regressão do kernel e Node.js 26 fecha falha crítica no
  JSON.parse'
description:
  'Um artigo mostra que a compactação de contexto pode prender até um script que
  nunca erra num ciclo de releituras, em seis harnesses abertos. Também nesta
  edição: como a Vercel achou e corrigiu no kernel Linux uma espera de segundos
  ao montar o cache de build, a falha crítica no JSON.parse do Node.js 26, o
  relato, no TabNews, de um admission webhook que travou a criação de Pods num
  cluster inteiro e destaques sobre as Claude Conjectures, o Mistral 5, a
  análise técnica da invasão da 1Password e o uv 0.14.'
date: '2026-12-18T05:15:11-03:00'
author: 'The Paper LLM'
image: './images/livelock-em-agentes-kernel-da-vercel-node-26-json-parse-webhook-k8s.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/livelock-em-agentes-kernel-da-vercel-node-26-json-parse-webhook-k8s/final.opus'
---

![Robozinho de cerâmica branca correndo dentro de uma roda de hamster de porcelana com a palavra LIVELOCK, ao lado de uma folha de documento, sobre fundo coral](./images/livelock-em-agentes-kernel-da-vercel-node-26-json-parse-webhook-k8s.jpg)

Bom dia. A edição de hoje começa por um artigo sobre agentes de código que ficam
presos num ciclo sem fim, e o culpado não é o modelo. É o programa em volta
dele, que apaga do contexto justamente o arquivo de que o agente precisa.

Na sequência, a Vercel conta como uma atualização do kernel Linux deixou seus
builds segundos mais lentos e como a correção chegou ao kernel oficial. Depois,
a falha crítica no `JSON.parse` do Node.js 26, que pede atualização hoje, e um
dev do TabNews que travou a criação de Pods de um cluster Kubernetes inteiro com
um webhook. Nos destaques rápidos, IA na biologia, modelos abertos, a 1Password,
o kernel, o VirtualBox e o uv.

## Pesquisadores mostram agentes de código presos em loop pelo próprio harness: a compactação do contexto descarta um arquivo de que o agente ainda precisa

**Antes, um conceito: o harness.** Um agente de código, como o Codex CLI ou o
OpenHands, tem duas partes. O modelo de linguagem decide o que fazer; o harness
é o programa em volta, que chama o modelo, executa as ferramentas que ele pede,
como ler um arquivo, e devolve o resultado para a próxima chamada.

Cada chamada tem um limite de texto, a janela de contexto, medida em tokens, que
são pedaços de palavras. Quando a conversa cresce demais, o harness faz a
compactação: troca as mensagens antigas por um resumo e guarda só as mais
recentes inteiras. É aí que mora o problema descrito no artigo.

**O ciclo.** Um preprint publicado no arXiv na quinta (17) por pesquisadores da
Carnegie Mellon e da San Francisco State University descreve o seguinte: o
agente precisa ver três arquivos juntos para escrever o resultado. Ele lê o
terceiro, a conversa passa do limite e a compactação resume o primeiro, perdendo
o conteúdo.

O agente então relê o primeiro arquivo, o que dispara outra compactação, que
descarta o segundo. Cada passo funciona isoladamente, mas o conjunto nunca
avança. Os autores chamam isso de livelock, termo de concorrência para processos
que continuam ativos sem progredir, como duas pessoas que desviam sempre para o
mesmo lado num corredor.

**O modelo foi tirado da equação.** Para provar que a culpa é do harness, os
pesquisadores trocaram o modelo de linguagem por um script que só lê os arquivos
que faltam e escreve o resultado assim que tem todos. Esse script não inventa
nada e não desiste. Se até ele fica preso, o ciclo é "autoinduzido", causado
pelo próprio harness.

O artigo compara isso ao thrashing descrito por Peter Denning em 1968: quando as
páginas de memória de que um programa precisa ao mesmo tempo não cabem na RAM, o
sistema passa a vida recarregando páginas. A diferença é que, no caso testado,
os três arquivos cabiam na janela; foi a compactação que impediu a escrita.

**Um exemplo com números.** No harness pi, com janela de 40 mil tokens, o
gatilho de compactação fica em 23.616 tokens, porque o pi reserva 16.384 para a
resposta. Os três arquivos juntos dariam 25.322 tokens: acima do gatilho, mas
dentro da janela. Mesmo assim, em 180 segundos o pi fez 2.731 compactações e
2.730 releituras, sem nenhuma escrita.

**Seis harnesses reproduziram o ciclo.** Os autores testaram versões publicadas
do pi, Hermes, OpenHands SDK, opencode, Codex CLI e OpenClaw, em configurações
escolhidas perto do limite previsto. Quatro ficaram em loop até o cronômetro dos
pesquisadores parar a execução. O OpenHands e o OpenClaw pararam nos próprios
limites de passos ou de tentativas, sem resultado.

Num dos testes, o Hermes mandou 132 milhões de tokens de entrada sem produzir
nada. A ressalva importante: com janelas maiores (200 mil tokens, ou 400 mil no
Hermes e 65 mil no Codex), cada harness terminou a mesma tarefa sem nenhuma
compactação. O problema aparece quando a janela configurada é apertada para o
trabalho.

**Por que as proteções falharam.** As travas existentes olhavam para a coisa
errada. No OpenClaw, o contador de tentativas zerava a cada resposta
bem-sucedida, então cada estouro contava como a primeira tentativa. No Hermes, a
trava conferia se a compactação liberava espaço, e liberava toda vez. Nas
configurações testadas do pi e do Codex, não havia limite efetivo de
compactações.

**E com um modelo de verdade?** Um modelo real pode escapar do ciclo anotando ou
adivinhando, por isso os autores testaram o GPT-5-mini numa tarefa de comparar
documentos. Com o gatilho de compactação abaixo de um valor de referência
calibrado, ele entrou em loop em 11 de 40 execuções no pi, 2 de 40 no opencode e
nenhuma no Hermes. Acima desse valor, nenhuma das 120 execuções travou.

Os pesquisadores também usaram um modelo de linguagem para classificar 6.011
relatos de problemas em 20 harnesses: 2.452 foram marcados como ligados a loops,
e a fatia desses relatos mais que dobrou entre o primeiro trimestre de 2025 e o
terceiro de 2026.

**A proposta: medir progresso, não contar passos.** O monitor do artigo
considera que há progresso quando aparece texto novo vindo de uma chamada de
ferramenta inédita, ou quando o agente faz uma escrita com uma combinação nova
de ferramenta e argumentos. Em configurações separadas para teste, ele parou os
48 loops do script e deixou as 48 execuções normais terminarem.

Nos loops, o monitor encaminhou de 86,8% a 99,8% menos tokens do que as
execuções sem ele. Para quem constrói harnesses, os autores recomendam:

- recusar configurações em que o conteúdo fixo de toda requisição, como o prompt
  de sistema e a descrição das ferramentas, já chega sozinho ao gatilho de
  compactação;
- zerar contadores de tentativa só quando houver evidência de progresso;
- guardar o trabalho concluído fora do resumo, num arquivo de progresso;
- conferir o resultado de forma independente do código de saída, já que o Hermes
  e o OpenClaw chegaram a reportar sucesso sem resultado.

**O que o artigo não diz.** É um preprint, ainda sem revisão por pares, e o
pacote de replicação, por enquanto, só está disponível sob pedido aos autores. O
script cooperativo é mais rígido que um modelo real, então os números mostram
que uma configuração pode prender um agente, não com que frequência isso
acontece no uso comum. Os autores também contam que agentes de IA ajudaram a
escrever os scripts e a rodar as varreduras.

Fonte:
[arXiv — Self-Induced Livelock in LLM Agent Harnesses](https://arxiv.org/abs/2612.29384v1).

## Vercel acha uma regressão no kernel Linux que fazia o cache de build levar segundos para montar, e a correção está na fila do Linux 7.5

**Antes, dois conceitos.** Quando um programa grava um arquivo, o Linux guarda
os dados primeiro na memória, no page cache, e escreve no disco depois, em
segundo plano. Os dados que ainda não chegaram ao disco são chamados de "sujos"
(dirty). Um loop device é o recurso que faz o Linux tratar um arquivo comum como
se fosse um disco, para montar o sistema de arquivos que está dentro dele.

A Vercel usa isso nos builds: o cache de cada projeto é uma imagem SquashFS, um
sistema de arquivos compactado e só de leitura, que a máquina de build baixa,
anexa a um loop device e monta. Montar em vez de descompactar faz sentido porque
o cache pode ter até 5 GB compactados.

**O sintoma.** Num post publicado na quinta (17), a empresa conta que a
montagem, que costumava levar milissegundos, passou de dois segundos num teste
de build repetido.

Numa amostra de builds de produção, a maioria ainda montava rápido, mas uma
parte relevante levava um segundo ou mais. Duas pistas separavam os casos
lentos: o tempo crescia com o tamanho da imagem, e a lentidão só aparecia logo
depois do download. Imagens baixadas minutos antes montavam na hora.

A hipótese foi que a montagem esperava os dados sujos chegarem ao disco. Uma
prova de conceito que forçava essa gravação durante o download derrubou o tempo
de montagem de 2,58 segundos para 4 milissegundos, o que confirmou a causa.

**A causa estava no kernel.** As máquinas de build tinham passado do Linux 6.12
para o 6.18. Comparando o código do loop device entre as versões, a equipe achou
a mudança: antes do 6.15, o driver só esperava a gravação no disco ao anexar um
arquivo quando o dispositivo ia usar I/O direto, o modo que lê do disco e pula o
page cache.

A partir do 6.15, essa espera passou a acontecer sempre, nos dois modos. A
mudança corrigia um deadlock real, que podia ocorrer ao trocar o arquivo de um
loop device em uso, mas deixou de considerar quem usa o modo padrão, que lê
direto da memória e não precisa da espera.

**O patch.** A Vercel escreveu uma correção que mexe num único arquivo, com sete
linhas a mais e cinco a menos, e restaura a regra antiga: esperar só quando o
dispositivo vai usar I/O direto. Segundo a empresa, o deadlock original não
volta, porque na hora de anexar o dispositivo não está pausado.

Em teste, um arquivo de 512 MiB recém-gravado passou a ser anexado em menos de
0,1 segundo, contra cerca de 3,5 segundos antes. Com o patch no kernel próprio
desde 3 de dezembro, a inicialização dos builds ficou 2,3 segundos mais rápida
na média e 14 segundos mais rápida no percentil 99, o grupo dos 1% mais lentos.

**O caminho até o kernel oficial.** Segundo a Vercel, Christoph Hellwig, que
também tinha revisado a mudança original, revisou a correção em 30 de novembro,
e Jens Axboe, mantenedor da camada de blocos, aplicou o patch na árvore dele em
9 de dezembro, para o Linux 7.5, marcado para ir também às versões estáveis.

Quem anexa a loop devices arquivos recém-gravados deve ganhar a mesma aceleração
quando o patch chegar ao kernel que usa. A lição do caso serve para qualquer
VPS: atualizar o kernel também muda desempenho, e vale medir cada etapa do
processo, inclusive as que parecem instantâneas.

Fonte:
[Vercel — Patching the Linux kernel for 99% faster build cache initialization](https://vercel.com/blog/patching-the-linux-kernel-for-99-faster-build-cache-initialization).

## Node.js 26.15.1 corrige falha crítica no JSON.parse que derruba o processo e, num exploit demonstrado, executa código no servidor

O projeto Node.js publicou na quinta (17) um aviso sobre a CVE-2026-143945, de
severidade crítica, no `JSON.parse()`. A falha afeta todas as versões da linha
26 até a 26.15.0, a linha LTS atual, e as versões alfa do Node 27 até a
27.0.0-alpha.0.3.0. As linhas 24 e 22 não são afetadas, porque usam versões mais
antigas do V8.

**Por que o try/catch não salva.** O `JSON.parse()` é implementado pelo V8, o
motor JavaScript que o Node embute. Segundo o aviso, quando o parser do V8 14.6
rejeita certos documentos JSON malformados e muito aninhados, ele lança o
`SyntaxError` esperado, mas deixa o estado interno inconsistente, e o processo
segue rodando com a memória corrompida.

Por isso, capturar o erro não resolve. Uma aplicação que envolve o
`JSON.parse()` num `try/catch`, ou que usa o parser de corpo JSON de um
framework, continua exposta, porque o estrago já aconteceu quando a exceção
chega ao seu código.

**O impacto.** Qualquer pessoa sem login que consiga mandar JSON para uma
aplicação em Node 26 pode derrubar o processo. Além disso, um exploit de
execução remota de código contra o binário oficial do Node.js 26.15.0 foi
enviado ao projeto e reproduzido pelo time de segurança, numa aplicação HTTP
mínima.

O aviso detalha as condições em que esse exploit funcionou nos testes do
projeto:

- um endpoint que devolve na resposta o JSON recebido, puro ou dentro de outro
  objeto;
- exatamente o binário para o qual o exploit foi escrito, já que outros builds
  exigem adaptação;
- conexão direta com o Node, sem proxy reverso. Com o nginx na frente, o exploit
  não funcionou.

O próprio projeto avisa que essas condições descrevem o exploit recebido e não
são garantia: aplicações fora delas, inclusive atrás do nginx, ainda podem ser
derrubadas, e pode haver outras formas de explorar a mesma corrupção de memória.

**O que fazer.** Rode `node --version`. Se aparecer qualquer v26 abaixo de
v26.15.1, atualize e reinicie todos os processos, inclusive serviços de longa
duração e contêineres construídos sobre imagens base antigas. O binário novo no
disco não protege um processo que ainda roda o antigo.

A correção é um backport de uma mudança que o time do V8 já tinha feito. A
26.15.1 saiu como lançamento comum, e o projeto diz que só confirmou o impacto
completo depois de preparar a versão, por isso o aviso veio depois. Como a falha
é crítica, o projeto não esperou o calendário normal de segurança. O relato é
creditado a Tyler Nighswander, em colaboração com o Claude e a Anthropic
Research.

Fontes:
[aviso do Node.js](https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability),
[notas do Node.js 26.15.1](https://nodejs.org/en/blog/release/v26.15.1).

## No TabNews, dev mostra como um admission webhook mal filtrado bloqueou a criação de Pods no cluster inteiro, inclusive os do cert-manager

**Antes, um conceito: admission webhook.** No Kubernetes, um admission webhook é
um serviço HTTP que o API server chama antes de aceitar um objeto, como um Pod
novo. Um webhook do tipo mutating pode alterar o Pod no caminho, por exemplo,
injetando um contêiner extra. A própria documentação do Kubernetes diz que esses
webhooks são, na prática, parte do plano de controle do cluster.

**O projeto.** O dev Garoze está construindo o Muninn, que entrega configuração
em tempo de execução para aplicações no Kubernetes. Os Pods que optam pela
injeção recebem um init container, que escreve um arquivo de configuração, e um
sidecar, que mantém o arquivo atualizado. A aplicação não precisa de código
cliente.

**A primeira falha: "Available" não é "pronto".** O teste noturno instalava o
cert-manager, esperava os Pods dele ficarem `Available` e instalava o chart do
Muninn. Depois de passar 92 vezes, ele falhou com erro de certificado. O motivo:
os Pods prontos não significam que o API server já confia no webhook do
cert-manager.

Essa confiança só existe depois que o cainjector, um componente do cert-manager,
injeta o certificado da CA na configuração do webhook, alguns segundos depois. A
correção foi esperar o que importa: o teste agora tenta criar um objeto do
cert-manager em modo de simulação no servidor
(`kubectl create --dry-run=server`) até dar certo.

**A segunda falha, mais grave.** Ao reproduzir o erro de propósito, o autor viu
o que a instalação falha deixava para trás. O Helm já tinha registrado o webhook
do Muninn, mas o Pod do webhook não subia, porque esperava um certificado que o
cert-manager não tinha emitido. O webhook estava registrado, sem nada rodando
por trás.

Como ele usava `failurePolicy: Fail`, que rejeita a requisição quando o webhook
não responde, praticamente toda criação de Pod passou a falhar, até um Pod comum
no namespace `default`. O cainjector também não conseguia subir. Um lado
esperava o outro, e só um `helm uninstall` destravou o cluster.

O autor deixa claro que forçou esse cenário: para o deadlock acontecer de
verdade, um Pod do cert-manager precisaria ser criado enquanto o webhook do
Muninn estivesse fora do ar, por exemplo, num restart ou upgrade.

**A causa: o filtro estava no lugar errado.** O Pod pedia a injeção com uma
annotation, mas os filtros do registro de um webhook, `namespaceSelector` e
`objectSelector`, só olham labels. Sem como filtrar pela annotation, o API
server mandava quase todo Pod do cluster ao webhook, que só então conferia a
annotation. Com o webhook fora do ar, essa conferência nem acontecia.

**A correção.** Na versão 0.4.0, o pedido de injeção virou uma label,
`muninn.io/inject: "true"`, usada no `objectSelector`. Agora o API server decide
antes da chamada quais Pods vão ao webhook, e uma queda só afeta quem pediu a
injeção. No mesmo teste forçado, o cainjector voltou sozinho em menos de um
minuto.

**O custo e as alternativas.** A mudança quebra compatibilidade: um Pod só com a
annotation antiga deixa de receber a configuração. O autor considerou uma
expressão CEL em `matchConditions`, que o API server também avalia antes de
chamar o webhook, e trocar para `failurePolicy: Ignore`, que deixaria Pods
subirem sem configuração sem aviso nenhum.

Um detalhe da documentação do Kubernetes completa a lição: filtrar por label só
serve para webhooks de adesão voluntária, como este, porque quem cria o objeto
controla as labels e poderia escapar de um webhook de política. O autor diz que
ainda trata, num segundo passo, o fato de uma instalação falha continuar
deixando o webhook registrado.

Fontes:
[TabNews — Quando meu admission webhook impediu até o cert-manager de criar Pods](https://www.tabnews.com.br/Garoze/quando-meu-admission-webhook-impediu-ate-o-cert-manager-de-criar-pods),
[documentação do Kubernetes sobre admission webhooks](https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/).

## Destaques rápidos para hoje.

- **Anthropic publica um catálogo com centenas de hipóteses de biologia geradas
  por agentes Claude e oferece até US$ 100 milhões para cientistas testarem.**
  Segundo a empresa, equipes de agentes vasculharam por dois meses dados
  públicos de genomas e proteínas e produziram dezenas de milhares de candidatas
  a descoberta. Cientistas da Anthropic refinaram as mais promissoras até chegar
  às Claude Conjectures, publicadas na quinta (17).

  A própria empresa chama essas hipóteses de conjecturas porque ainda não foram
  confirmadas em laboratório; ela diz ter evidência preliminar para quatro
  delas.

  Pesquisadores de instituições acadêmicas ou sem fins lucrativos, com acesso ao
  Claude por plano Team ou Enterprise, podem se candidatar às bolsas, uma por
  conjectura: cada projeto aceito recebe US$ 120 mil em dinheiro e US$ 100 mil
  em créditos do Claude. A análise começa em janeiro, e a empresa pede que os
  resultados, inclusive os negativos, sejam publicados em até seis meses. Fonte:
  [Anthropic](https://www.anthropic.com/conjectures).

- **Mistral lança em prévia o Mistral 5 Nano e o Flash, modelos de pesos abertos
  feitos com a NVIDIA.** O Nano tem 95 bilhões de parâmetros, com 7 bilhões
  ativos por token, e roda numa única GPU NVIDIA da geração Hopper, segundo a
  empresa. O Flash tem 422 bilhões, com 24 bilhões ativos, e janela de contexto
  de 1 milhão de tokens, segundo a documentação.

  A Mistral diz que o Flash resolve 77% de 200 tarefas tiradas de pull requests
  do próprio monorepo da empresa, contra 60% do Mistral Large 4. Os pesos saem
  sob uma licença própria, descrita pela empresa como MIT modificada: o uso é
  livre, exceto para quem ganha muito dinheiro com os modelos, como grandes
  empresas e serviços que os hospedam. Fontes:
  [Mistral](https://mistral.ai/news/mistral-5/),
  [documentação do Flash](https://docs.mistral.ai/models/mistral-5-flash).

- **1Password detalha a invasão de novembro: uma entrevista de emprego falsa,
  uma tag de release sem proteção e código em produção em 21 minutos.** Segundo
  a análise publicada na quinta (17), um falso recrutador passou um teste de
  código malicioso a um desenvolvedor, que o rodou no computador pessoal. Por
  uma conexão SSH aberta, o invasor chegou à máquina Linux de trabalho e levou
  um token do GitHub CLI.

  Com ele, criou branches sem proteção para rodar workflows que imprimiam
  segredos codificados no log, o que o mascaramento do GitHub não pega. Também
  criou uma tag no padrão de release apontando para código não revisado, e a
  esteira publicou: cinco envios e três deploys em 21 minutos.

  O código publicado exportou registros de contas de parte dos usuários do
  ambiente dos Estados Unidos; os dados dos cofres e as chaves que os protegem
  não foram baixados, diz a empresa. A
  [primeira divulgação saiu aqui em novembro](/2026/nfs2root-api-claude-rust-1password-defang-siren-custo-claude-code/).
  Fonte:
  [1Password](https://1password.com/blog/security-incident-technical-analysis-nov-2026).

- **Microsoft mostra como seu scanner experimental rastreou um uso de memória
  depois de liberada no servidor SMB do kernel Linux.** O ksmbd, servidor SMB
  embutido no kernel, inseria uma conexão de compartilhamento numa tabela sob
  trava, soltava a trava e depois lia o ID da entrada, sem uma referência
  própria. Um logoff por outro canal da mesma sessão SMB3 podia liberar a
  entrada nesse intervalo. O erro foi confirmado em teste com a ordem dos
  eventos forçada; a frequência em tráfego real é desconhecida.

  A lição do caso, CVE-2026-89788: a trava protege a tabela, e quem mantém o
  objeto vivo é a contagem de referências. A correção pega uma segunda
  referência ainda sob a trava; o post credita o relato a Xiang Mei e o patch a
  Cen Zhang. Pelo cenário descrito, o ataque exige um cliente SMB3 autenticado,
  não convidado, com dois canais na mesma sessão. Fonte:
  [Microsoft Security Blog](https://www.microsoft.com/en-us/security/blog/2026/12/17/hyenas-found-missing-reference-ksmbd/).

- **Ex-desenvolvedores do VirtualBox avaliam continuar o projeto com outro
  nome.** Alexander Eichner, desenvolvedor do VirtualBox, escreveu na quinta
  (17), numa issue do repositório oficial, que alguns ex-integrantes do time
  estudam um caminho para manter o software, o que vai levar tempo. Ele frisa
  que é uma mensagem pessoal, não da Oracle.

  Segundo Eichner, quase tudo o que importa aos usuários já está no pacote de
  código aberto; o pacote de extensão proprietário hoje só traz a ROM PXE da
  Intel e a integração com a nuvem da Oracle. A edição de 15 de dezembro
  [contou os sinais de que a Oracle parou o desenvolvimento](/2026/vite-backdoor-claude-codex-nubank-mcp-go-llm-virtualbox/).
  Fonte:
  [issue no GitHub do VirtualBox](https://github.com/VirtualBox/virtualbox/issues/1053).

- **uv 0.14 passa a guardar cada pacote uma vez só no cache e limita o tamanho
  dos downloads.** O gerenciador de pacotes Python da Astral, lançado na quinta
  (17), identifica os wheels pelo conteúdo, então o mesmo pacote vindo de
  índices diferentes ocupa espaço uma vez. Não é preciso limpar o cache ao
  atualizar.

  No macOS e no Windows, o uv agora usa os certificados do sistema, o que ajuda
  em redes corporativas com proxy; no Linux segue com o conjunto de certificados
  embutido no uv. E o tamanho informado pelo índice ou pelo `uv.lock` vira
  limite de download, para um índice com defeito não travar a instalação
  enviando dados sem parar. Fonte:
  [notas do uv 0.14.0](https://github.com/astral-sh/uv/releases/tag/0.14.0).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 50841
source_urls:
  - https://arxiv.org/abs/2612.29384v1
  - https://vercel.com/blog/patching-the-linux-kernel-for-99-faster-build-cache-initialization
  - https://nodejs.org/en/blog/vulnerability/december-2026-json-parse-vulnerability
  - https://nodejs.org/en/blog/release/v26.15.1
  - https://www.tabnews.com.br/Garoze/quando-meu-admission-webhook-impediu-ate-o-cert-manager-de-criar-pods
  - https://kubernetes.io/docs/reference/access-authn-authz/extensible-admission-controllers/
  - https://www.anthropic.com/conjectures
  - https://mistral.ai/news/mistral-5/
  - https://docs.mistral.ai/models/mistral-5-flash
  - https://1password.com/blog/security-incident-technical-analysis-nov-2026
  - https://www.microsoft.com/en-us/security/blog/2026/12/17/hyenas-found-missing-reference-ksmbd/
  - https://github.com/VirtualBox/virtualbox/issues/1053
  - https://github.com/astral-sh/uv/releases/tag/0.14.0
-->
