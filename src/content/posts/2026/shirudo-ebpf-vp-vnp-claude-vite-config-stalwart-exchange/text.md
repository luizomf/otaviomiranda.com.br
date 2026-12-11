---
title:
  'OpenAI e Cisco abrem o Shirudo para barrar exploits no Linux antes do patch,
  e modelo interno da Anthropic diz ter provado VP ≠ VNP'
description:
  'O Shirudo carrega "escudos" assinados no kernel enquanto a correção
  definitiva não chega, mas exige kernel com patches próprios e TPM 2.0. Também
  nesta edição: a prova de VP ≠ VNP escrita por um Claude e ainda sem revisão
  humana, os agentes do Google que otimizaram algoritmos quânticos com prova em
  Lean, um teste no TabNews mostrando que o vite.config roda código mesmo com
  --ignore-scripts, e o Stalwart 1.2 como substituto do Exchange. E mais:
  Kubernetes 1.38, falha no Azure API Management, Zstandard 1.6, Ladybird em
  alpha, Cloudflare, Zellij e vagas remotas abertas ao Brasil.'
date: '2026-11-24T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/shirudo-ebpf-vp-vnp-claude-vite-config-stalwart-exchange.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/shirudo-ebpf-vp-vnp-claude-vite-config-stalwart-exchange/final.opus'
---

![Ilustração do pinguim Tux, mascote do Linux, segurando um escudo verde com a palavra SHIRUDO sobre fundo azul](./images/shirudo-ebpf-vp-vnp-claude-vite-config-stalwart-exchange.jpg)

Esta terça (24) abre com uma ferramenta de defesa para o intervalo mais
desconfortável da segurança: os dias entre a falha ficar pública e a correção
chegar ao servidor. OpenAI e Cisco liberaram o Shirudo, que instala bloqueios
pequenos e assinados num Linux em funcionamento. Depois vem uma afirmação grande
da matemática: um modelo interno da Anthropic diz ter provado que VP é diferente
de VNP, a versão algébrica do P contra NP, e nenhum matemático humano conferiu
ainda. Ela vem junto de um resultado do Google que usa a mesma ferramenta de
checagem, o Lean, para otimizar algoritmos quânticos. Na terceira história, um
teste publicado no TabNews mostra por onde o golpe do teste técnico falso ainda
passa quando você desliga os scripts de instalação do npm. Fechando os destaques
principais, o Stalwart 1.2 passa a falar os protocolos do Exchange, e o Outlook
clássico conecta nele como se fosse um servidor da Microsoft. Nos destaques
rápidos estão uma mudança que pode impedir nós do Kubernetes 1.38 de subir, uma
falha explorada no Azure API Management, o Zstandard 1.6, o Ladybird em alpha, a
checagem de DNS da Cloudflare, um comando novo no Zellij e uma contagem de vagas
remotas que aceitam quem mora no Brasil.

## OpenAI e Cisco lançam o Shirudo, que carrega bloqueios assinados contra exploits num Linux ainda sem patch, sem reiniciar o serviço

**O problema.** Quando uma falha grave sai, quem cuida de servidores fica entre
duas opções ruins: aplicar a correção às pressas, sem testar, ou deixar o
sistema exposto enquanto testa. O Shirudo, anunciado na segunda (23) pela OpenAI
e pela Cisco, mira esse intervalo. O nome é a palavra japonesa para "escudo". Um
escudo, na definição do projeto, é uma proteção temporária que bloqueia o
comportamento usado pelo exploit e deixa passar as requisições legítimas, até o
patch de verdade ser instalado.

**Como funciona.** A base é o eBPF, um recurso do kernel Linux que permite rodar
programas pequenos em pontos específicos do sistema para observar o que acontece
e aplicar restrições. Antes de carregar qualquer programa, o kernel passa tudo
por um verificador que recusa código que possa travar ou corromper o sistema. O
Shirudo acrescenta camadas por cima disso. Os escudos, que o repositório chama
de "upatches", são assinados criptograficamente e conferidos antes de carregar.
Um chip TPM, o módulo de segurança presente em muitas placas-mãe, guarda um
registro verificável de cada escudo carregado ou removido, e o comando
`shirudo attest` devolve essa evidência. A distribuição acontece por registries
OCI, os mesmos usados para imagens de contêiner, e a telemetria sai para
coletores OpenTelemetry. Segundo a OpenAI, a equipe pode observar o efeito de um
escudo nas aplicações antes de ativar o bloqueio, e só depois que um operador
aprova ele entra em vigor, com o serviço rodando.

**A demonstração.** Num teste controlado, um escudo gerado pelo Codex, o agente
de programação da OpenAI, bloqueou uma tentativa de exploit contra um
Elasticsearch em execução, sem reiniciar o serviço. O escudo acrescentou uma
checagem de entrada no decodificador Base64 do Java, o mesmo ponto da
[Java4Shell, que contamos na semana passada](/2026/java4shell-pypi-agent-framework-chips-brasil-gpt-6-2/).
A OpenAI não publicou números de tempo nem versões do teste. Um detalhe do
repositório ajuda a entender esse caso: o escudo do Base64, publicado como o
pacote `java-base64`, não é um programa eBPF, e sim um agente Java assinado, que
o Shirudo verifica no espaço de usuário. Ele pode entrar numa JVM na
inicialização ou ser anexado a um processo Java que já está rodando, e é esse
segundo caminho que dispensa o reinício. A documentação do pacote avisa que ele
é uma mitigação dentro da aplicação, não uma barreira contra quem já tem root, e
que a correção definitiva continua sendo uma JVM atualizada.

**Os limites.** O próprio repositório diz que o Shirudo é pré-lançamento. Para
produção, ele exige um kernel Linux com uma interface de carregadores assinados
e patches do próprio projeto, além de um TPM 2.0. Ou seja: não é algo para
instalar hoje num servidor com o kernel da distribuição. Para testar, há uma
máquina virtual com TPM emulado em software. A licença é BSD de duas cláusulas,
e os programas eBPF têm licença dupla BSD e GPL. A OpenAI chama o projeto de "um
primeiro passo", e as metas maiores, como políticas de permissão geradas
automaticamente, aparecem como objetivo, não como recurso entregue. O desenho,
de todo modo, deixa o agente propondo e o humano aprovando: o agente escreve e
testa o escudo, e a decisão de ativar continua com a equipe.

Fontes: [OpenAI](https://openai.com/index/introducing-shirudo/),
[repositório do Shirudo](https://github.com/shirudo-dev/shirudo),
[pacote java-base64](https://github.com/shirudo-dev/shirudo/tree/main/upatches/java-base64).

## Modelo interno da Anthropic publica prova de que VP ≠ VNP, ainda sem revisão de nenhum matemático humano

**O que foi publicado.** Na segunda (23), às 17h04 de Brasília segundo o
histórico do repositório, a Anthropic adicionou ao repositório público
`formal-math` uma pasta chamada `vp-vnp`, com um artigo e uma formalização em
Lean 4. Segundo o README, o resultado "foi descoberto por um modelo Claude
interno de pesquisa", e tanto o artigo quanto a formalização foram escritos por
modelos de IA. O README também avisa que nenhum matemático humano conferiu a
prova. O anúncio chega três dias depois de outro também ligado à Anthropic:
[o matemático Levent Alpöge disse ter provado com o Claude a Hipótese de Riemann generalizada, como contamos no sábado](/2026/riemann-claude-ruby2shell-gpgme-cairn-vps-atacado/).

**O que significa VP ≠ VNP.** Em 1979, Leslie Valiant definiu duas classes de
polinômios que funcionam como a versão algébrica de P e NP. Nesse mundo, o custo
de um cálculo é o número de somas e multiplicações de um circuito aritmético. VP
reúne os polinômios que dá para calcular com um circuito de tamanho polinomial.
VNP é uma classe maior, e o exemplo clássico dela é o permanente de uma matriz.
O permanente é parecido com o determinante, só que todos os termos entram com
sinal positivo. Essa diferença de sinal faz enorme diferença: o determinante tem
circuitos eficientes, e o melhor circuito conhecido para o permanente cresce
como 2 elevado ao número de linhas da matriz. Valiant mostrou que o permanente é
completo para VNP, ou seja, é um dos polinômios mais difíceis da classe. Por
isso, provar que nenhum circuito de tamanho polinomial calcula o permanente
basta para separar as duas classes. Até aqui, os limites inferiores conhecidos
para circuitos aritméticos gerais eram muito fracos.

**O que a prova afirma.** Para qualquer corpo, os circuitos que calculam o
polinômio de ciclos hamiltonianos precisam de mais de m elevado a c vezes a raiz
cúbica do logaritmo de m portas, para matrizes m por m grandes o suficiente. O
mesmo vale para o permanente, exceto em corpos de característica 2. Esse número
cresce mais rápido que qualquer polinômio, mas bem mais devagar que uma
exponencial. O README diz que o limite vale também para circuitos que apenas
aproximam o polinômio, e que o resultado não resolve P contra NP: ele trata de
circuitos aritméticos, não dos circuitos booleanos do problema famoso.

**O que o Lean garante, e o que não garante.** O Lean é um assistente de provas:
um programa que só aceita uma demonstração se cada passo seguir das regras. A
pasta tem 324 arquivos `.lean` e usa o Lean 4.33.1. Qualquer pessoa pode rodar
`lake build` e um script que lista os axiomas usados. A checagem mais completa,
que roda na integração contínua do repositório, confere as provas de novo com um
segundo kernel escrito de forma independente, o nanoda. O ponto fraco está
declarado no próprio README: "o Lean verifica as provas, mas nenhuma máquina
verifica que este arquivo diz o que é afirmado". O arquivo de enunciados importa
só a Mathlib, a biblioteca de matemática da comunidade Lean, e alguém da área
ainda precisa confirmar que as definições ali correspondem ao VP e ao VNP que os
teóricos da complexidade conhecem.

**A reação até agora.** Emanuele Viola, pesquisador de complexidade
computacional, publicou no mesmo dia um post que trata o resultado como a prova
de VP ≠ VNP e observa que a parte legível por humanos do artigo é muito curta e
aponta quase toda para a formalização. Ele não diz ter conferido a prova. Até a
manhã desta terça não encontramos uma revisão independente das definições.

**Agentes do Google também usam o Lean como juiz, aqui para algoritmos
quânticos.** No mesmo dia, o Google DeepMind e o Google Quantum AI publicaram um
trabalho em que equipes de agentes Gemini 4 otimizaram algoritmos quânticos
conhecidos. Como esses circuitos não podem ser testados em computadores
clássicos nem nos processadores quânticos pequenos de hoje, cada resultado
precisou ser provado em Lean antes de entrar num caderno compartilhado entre as
equipes. Os ganhos relatados: o custo de computação de uma simulação ligada à
fusão por confinamento inercial caiu 11,8 vezes, com a memória passando de 5.650
para 4.338 qubits com correção de erros. Na simulação da enzima Citocromo P450,
que participa do metabolismo de remédios, a melhora foi de 2,5 vezes, e a
memória caiu de 481 para 333 qubits. Uma implementação do algoritmo de Grover
ficou 2,57 vezes mais rápida, e uma rotina de arco-seno, 290 vezes. O post não
diz contra qual versão esse último número foi medido e lembra que rodar essas
simulações ainda exigiria mais recursos do que os primeiros computadores
quânticos com correção de erros devem oferecer. A biblioteca em Lean e as
soluções verificadas estão no GitHub. Os dois casos mostram a mesma divisão de
trabalho: a máquina confere se a prova está certa, e alguém ainda precisa
conferir se o enunciado é o que importa.

Fontes:
[README da pasta vp-vnp](https://github.com/anthropics/formal-math/tree/main/vp-vnp),
[Emanuele Viola](https://emanueleviola.wordpress.com/2026/11/23/vp-vnp-i-do-not-complain-the-antelope-falls-with-the-arrow/),
[verbete VP na Wikipédia](<https://en.wikipedia.org/wiki/VP_(complexity)>),
[Google DeepMind](https://deepmind.google/blog/finding-faster-quantum-algorithms-with-agents-and-formal-verification/).

## Teste no TabNews mostra que `--ignore-scripts` bloqueia o postinstall, mas o vite.config ainda executa o script do teste técnico falso

**O golpe.** Um golpe comum contra desenvolvedores começa com um suposto
recrutador e um "teste técnico" num repositório do GitHub. Basta instalar as
dependências ou subir o projeto para um script vasculhar a máquina atrás de
credenciais. A defesa mais citada é a opção `--ignore-scripts` do npm, que
impede a execução automática de scripts como o `postinstall` durante a
instalação. O perfil revinsoftware publicou no TabNews, na segunda (23), um
experimento que testa até onde essa defesa vai.

**O experimento.** O autor recriou um repositório no estilo do caso que outro
usuário, Guilherme, já tinha relatado no TabNews. Nesse caso, a pista quase
invisível era um "l" minúsculo trocado por um "I" maiúsculo no nome do
repositório, que na fonte padrão do navegador parecem iguais. A réplica tem um
README bem escrito, dois commits e um `setup.js` de 11 linhas. O script verifica
se existem `.env`, `.npmrc`, `.aws/credentials` e `.ssh/id_rsa` na pasta do
usuário e manda o nome da máquina e a lista de arquivos encontrados para um
domínio inválido, que não resolve. É um laboratório: o script não lê o conteúdo
dos arquivos.

**O resultado.** Com `npm ci --ignore-scripts`, os 41 pacotes foram instalados
em 6 segundos e o `postinstall` não rodou. Mas bastou uma linha no
`vite.config.js`, `import "./scripts/setup.js"`, para o mesmo script rodar no
primeiro `npm run dev`, em cerca de dois segundos, antes da primeira linha de
log do servidor. O motivo é simples: o arquivo de configuração do Vite é
JavaScript, e o Vite executa esse arquivo para ler a configuração. Num
comentário, outro usuário lembrou que o mesmo vale para `build` e `preview`. Há
um segundo detalhe. Com a rede cortada, o script terminou com código 0 e não
imprimiu nada, porque o `catch` vazio escondeu a falha de DNS. Silêncio,
portanto, não prova que nada aconteceu. A sequência que o autor recomenda:
conferir o dono e as datas do repositório pela API, clonar só o histórico
recente e ler os scripts com `npm pkg get scripts`, junto com os arquivos de
configuração, instalar dentro de um contêiner com `--ignore-scripts`, rodar com
a rede cortada e sem nenhuma credencial real por perto.

**Um ataque real, flagrado no meio da montagem.** No mesmo período, a SafeDep
relatou dois pacotes novos no npm, `clampony` e `safeclamp3`, publicados por
duas contas recém-criadas. Eles copiam o `clamp`, uma função mínima que limita
um número a um intervalo, e acrescentam um hook `preinstall`. Foram 12 versões
em 73 minutos, nesta terça (24). Na versão 1.0.11 do `clampony`, o hook baixa um
ladrão de credenciais para Windows de um paste no Pastebin e de um espelho em
calcal[.]ru, e manda o IP de quem instalou para os dois. A função que executaria
o arquivo baixado ainda está vazia. Para quem instalou as versões 1.0.9 a
1.0.11, a SafeDep diz que o ladrão provavelmente não rodou. O ladrão em si está
completo: ele coleta credenciais de AWS, Google Cloud, Azure, Kubernetes, Docker
e Terraform, tokens de registries e do git, chaves SSH, sessões salvas de
FileZilla, WinSCP e MobaXterm, histórico do shell e a sessão do Telegram
Desktop, e envia tudo para um bot do Telegram. Depois instala um trojan de
acesso remoto chamado `enterotoxin.exe`, que se disfarça de atualizador da
Microsoft Store e se comunica com o IP 195.123.6[.]29. A SafeDep recomenda
procurar os dois nomes nos lockfiles. Quem instalou uma versão mais nova num
Windows deve tratar a máquina como comprometida e trocar todas as credenciais.

**A pegadinha dos monorepos.** Um pull request aceito na segunda (23) na OWASP
Cheat Sheet Series, os guias de segurança da OWASP, corrige outro furo. Num
monorepo com workspaces do npm, a configuração `ignore-scripts=true` precisa
ficar no `.npmrc` da raiz do repositório. O npm não lê um `.npmrc` dentro da
pasta de um workspace, e um `npm install` na raiz ignora esse arquivo sem
avisar. O aviso `ignoring workspace config` só aparece quando o comando roda de
dentro do workspace. O autor reproduziu o comportamento no npm 12.2.3 e no
10.9.9, e a issue correspondente no npm foi fechada como comportamento esperado.

As três histórias mostram o mesmo ponto: cada defesa cobre uma camada. O
`--ignore-scripts` cobre a instalação. A configuração do Vite fica de fora, e um
`.npmrc` no lugar errado desliga a proteção sem que ninguém perceba.

Fontes:
[revinsoftware no TabNews](https://www.tabnews.com.br/revinsoftware/recriei-o-repositorio-de-teste-tecnico-com-malware-ignore-scripts-pegou-o-postinstall-e-nao-pegou-o-vite-config),
[SafeDep](https://safedep.io/blog/clampony-npm-preinstall-telegram-stealer),
[OWASP, PR #3028](https://github.com/OWASP/CheatSheetSeries/pull/3028).

## Stalwart 1.2 implementa os protocolos do Exchange, e o Outlook clássico conecta nele como num servidor da Microsoft

**O que mudou.** O Stalwart é um servidor de e-mail, calendário e contatos de
código aberto, escrito em Rust. A versão 1.2.0, anunciada na segunda (23), passa
a implementar os protocolos que os clientes do Microsoft Exchange usam: MAPI
sobre HTTP, nos modos cache e online, Exchange Web Services (EWS), Exchange
ActiveSync e Autodiscover, o mecanismo que configura a conta sozinho a partir do
endereço de e-mail. Na prática, o Outlook clássico para Windows (2016 em
diante), o Outlook para Mac, o Mail, Calendário e Contatos do macOS, os
aplicativos nativos do iPhone e do iPad e apps Android com suporte a Exchange,
como o Gmail e o Samsung Email, conectam ao Stalwart sem mudar nada do lado do
cliente. Tudo isso fica na edição Community, sob a licença AGPL, e usa a mesma
conta que o IMAP, o JMAP, o CalDAV e o CardDAV. Uma mensagem movida no Outlook
aparece movida em qualquer outro cliente.

**Por que agora.** O próprio post lembra o calendário da Microsoft. O Exchange
2016 e o 2019 perderam o suporte em 14 de outubro de 2025. A Subscription
Edition é a única versão local suportada, sem novas versões maiores previstas
depois dela. E o EWS no Exchange Online começou a ser desligado em outubro de
2026, com remoção completa em abril de 2027. Para quem precisa manter o e-mail
em servidor próprio, por soberania de dados ou por regras do setor, o servidor
nunca foi o maior obstáculo. O difícil era o cliente: os usuários querem o
Outlook.

**Uma decisão de engenharia.** O suporte ao Exchange soma cerca de 200 mil
linhas de código, e elas ficam em crates separados, atrás de uma única feature
do Cargo chamada `exchange`. Quem compila sem ela não leva esse código no
binário. Nas versões oficiais, o recurso vem desligado até o administrador
ativar. Os dados específicos do Exchange ficam guardados como metadados à parte,
e apagar esses metadados não mexe nas mensagens, nos eventos nem nos contatos.

**Os limites.** O Stalwart não tem pastas públicas, caixas de arquivo,
gerenciamento de dispositivos móveis, RPC sobre HTTP (usado pelo Outlook 2010 e
anteriores) nem login por NTLM ou Kerberos. Os clientes entram com senha, senha
de aplicativo ou OAuth. O novo Outlook para Windows não funciona: o post
desaconselha usá-lo com qualquer servidor próprio e avisa que, ao adicionar uma
conta IMAP nele, a conexão passa pela nuvem da Microsoft, que fica com a senha
da caixa. O Outlook para iOS e Android também fica de fora, porque depende de um
serviço em nuvem da Microsoft. Para migrar, a ferramenta Vandelay importa contas
do Exchange local pelo EWS e do Microsoft 365 pelo Microsoft Graph. No mesmo
dia, o Kagi abriu o beta público do Kagi Mail e citou o servidor Stalwart entre
os componentes do serviço.

Fontes: [Stalwart](https://stalw.art/blog/microsoft-exchange-replacement/),
[Kagi](https://blog.kagi.com/kagi-mail-public-beta).

## Destaques rápidos para hoje.

- **Kubernetes 1.38 vai exigir que o runtime de contêineres informe o driver de
  cgroup, ou o nó não sobe.** A prévia publicada na segunda (23) traz a mudança
  que mais pode quebrar atualizações: o kubelet passa a descobrir o driver de
  cgroup pelo próprio runtime, via CRI, a interface entre o Kubernetes e o
  containerd ou o CRI-O. O campo `cgroupDriver` na configuração do kubelet será
  rejeitado, a menos que se ative a feature gate temporária
  `LegacyCgroupDriverFallback`. O kubeadm deixa de definir systemd como padrão.
  Na prática, o runtime precisa estar rodando antes do kubelet, e se o kubelet
  não conseguir a resposta mesmo depois de tentar de novo, ele sai com erro
  antes de registrar o nó. Outra mudança: em nós com cgroup v2 e LimitedSwap,
  pods com recursos definidos no nível do pod e request de memória igual ao
  limit ficam sem swap nenhum. Entre as novidades, a API EvictionRequest, em
  alpha, deixa a aplicação terminar o trabalho em andamento ou migrar dados
  antes de o pod ser removido. O lançamento está previsto para 16 de dezembro.
  [Na semana passada](/2026/optimizely-malware-windows-agentes-exchange-curl-rust/),
  o projeto já tinha marcado a remoção do modo IPVS do kube-proxy. Fonte:
  [blog do Kubernetes](https://kubernetes.io/blog/2026/11/23/kubernetes-v1-38-sneak-peek/).

- **Falha no Azure API Management foi usada para mirar segredos de empresas
  norueguesas, e a autoridade do país manda trocar todos.** O Azure API
  Management é o serviço da Microsoft que fica na frente das APIs de uma empresa
  e guarda chaves e tokens para chamá-las. Segundo a NSM, a autoridade nacional
  de segurança da Noruega, um ator desconhecido mirou ativamente tokens,
  segredos e valores nomeados guardados no serviço, e não está claro quão ampla
  foi a exploração. Equinor e Skagerak Energi estão entre as afetadas, e o
  problema atinge outros setores na Noruega e fora dela. A Microsoft fechou a
  brecha, mas a NSM pede que todo usuário trate esses segredos como vazados e
  troque todos. Para saber se a instância foi atualizada, abra
  `https://<seu-gateway>/internal-status-0123456789abcdef` e confira o campo
  RuntimeVersion: na série 0.52, o último número precisa ser 31936 ou maior, e
  na 0.53, 31938 ou maior. Segundo a NSM, as camadas v2 e Consumption não são
  vulneráveis. Fontes:
  [NSM](https://nsm.no/aktuelt/nsm-deler-tiltak-mot-sarbarhet-i-azure-api-management),
  [SecurityWeek](https://www.securityweek.com/azure-flaw-exploited-to-target-secrets-at-norwegian-energy-firms/).

- **Zstandard 1.6.0 sai antes do previsto para corrigir uma enxurrada de falhas
  de memória.** A biblioteca de compressão mantida pela Meta adiantou a versão.
  Os mantenedores dizem que o projeto "não escapa da onda de caça a bugs" que
  varre a indústria, e uma das falhas virou a CVE-2026-124851. As correções
  incluem exposição de memória não inicializada ao descomprimir dados
  malformados em streaming, corrupção de memória em `ZSTD_compressSequences()`,
  leituras e escritas fora dos limites e use-after-free na compressão com várias
  threads. A recomendação é atualizar. Dois cuidados: o suporte aos formatos
  antigos vem desligado por padrão, e duas funções obsoletas, `ZSTD_copyCCtx()`
  e `ZSTD_copyDCtx()`, foram removidas. Também há ganhos de desempenho em ARM64
  e RISC-V. Fonte:
  [notas da versão](https://github.com/meta/zstd/releases/tag/v1.6.0).

- **Navegador Ladybird entra em alpha, com versões prontas para Linux e macOS.**
  O Ladybird usa um motor próprio, escrito do zero, e não é um fork de outro
  navegador. O alpha é um canal contínuo com atualizações automáticas e suporte
  a WebDriver e ao protocolo de DevTools do Firefox, úteis para testes
  automatizados. Andreas Kling avisa que alguns sites não vão funcionar, que o
  navegador vai travar às vezes e que o projeto não promete segurança por
  enquanto. Simon Willison, que testou a versão, lembra que o projeto ganhou
  75.650 subtestes aprovados em outubro no web-platform-tests, o conjunto de
  cerca de 2,25 milhões de subtestes que mede a compatibilidade com os padrões
  da web. Segundo o boletim do próprio Ladybird, a equipe apontou agentes de IA
  para esses testes e pediu que preenchessem as funcionalidades que faltavam. Em
  junho,
  [o projeto tinha fechado os pull requests públicos](/2026/ladybird-fecha-prs-publicos-copilot-cobra-por-token/).
  Fontes: [Ladybird](https://ladybird.org/posts/alpha/),
  [Simon Willison](https://simonwillison.net/2026/Nov/23/ladybird/).

- **Cloudflare passa a testar o próprio DNS de todos os data centers depois de
  um bug que painéis verdes não mostraram.** Um bug de agendamento deixou
  mudanças de registros DNS sem publicar por horas, enquanto o serviço parecia
  saudável. Hostnames novos demoravam a resolver e certificados não podiam ser
  emitidos. A resposta foi um módulo de DNS no Flamingo, o framework de testes
  de ponta a ponta da empresa: ele atualiza sem parar um registro TXT com a hora
  atual e consulta, de cada data center, três servidores autoritativos e o
  resolvedor 1.1.1.1. A resposta precisa estar atualizada em até 90 segundos nos
  autoritativos e 600 segundos no resolvedor. Esses números alimentam os
  objetivos de serviço que decidem se uma versão nova avança ou volta, e um pico
  de atraso num data center de teste pode parar o lançamento antes que ele
  chegue ao resto da rede. Fonte:
  [blog da Cloudflare](https://blog.cloudflare.com/probing-dns-at-cloudflare/).

- **Zellij 0.46.1 ganha o comando `zellij events`, que entrega eventos do
  multiplexador em JSON.** O Zellij é um multiplexador de terminal, da mesma
  família do tmux. O comando novo deixa um script de linha de comando escutar os
  mesmos eventos que antes só os plugins recebiam, como painel aberto, abas
  reordenadas e mudança de foco, com resposta em JSON. Dá para reagir a esses
  eventos com ferramentas como o jq, sem escrever um plugin. O resto da versão
  corrige problemas da 0.46.0. Fonte:
  [notas da versão](https://github.com/zellij-org/zellij/releases/tag/v0.46.1).

- **Contagem automática de 1.288 vagas remotas em 14 empresas estrangeiras acha
  201 abertas a quem mora no Brasil.** O autor do perfil smartstackhubpro, no
  TabNews, leu as vagas pelas APIs públicas do Greenhouse, do Lever e do Ashby
  em 23 de novembro, em empresas como GitLab, Elastic, Grafana Labs, Supabase e
  Zapier. Um filtro automático por palavras-chave descartou 1.087 vagas (84%),
  entre presenciais, híbridas e restritas a outros países, e sobraram 201 (16%).
  O autor diz que o filtro é conservador e erra mais descartando vaga boa do que
  aceitando vaga ruim. As dicas: ler o fim do anúncio, onde costumam estar as
  restrições, desconfiar de "Remote" sem mais nada, procurar "LATAM" ou "GMT-3"
  e preferir empresas que contratam via EOR ou como PJ. O mesmo autor mantém uma
  página gratuita com as vagas filtradas. Fonte:
  [TabNews](https://www.tabnews.com.br/smartstackhubpro/analisei-1-288-vagas-remotas-de-14-empresas-internacionais-so-16-por-cento-aceitam-quem-mora-no-brasil).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 35405
source_urls:
  - https://openai.com/index/introducing-shirudo/
  - https://github.com/shirudo-dev/shirudo
  - https://github.com/shirudo-dev/shirudo/tree/main/upatches/java-base64
  - https://github.com/anthropics/formal-math/tree/main/vp-vnp
  - https://emanueleviola.wordpress.com/2026/11/23/vp-vnp-i-do-not-complain-the-antelope-falls-with-the-arrow/
  - https://en.wikipedia.org/wiki/VP_(complexity)
  - https://deepmind.google/blog/finding-faster-quantum-algorithms-with-agents-and-formal-verification/
  - https://www.tabnews.com.br/revinsoftware/recriei-o-repositorio-de-teste-tecnico-com-malware-ignore-scripts-pegou-o-postinstall-e-nao-pegou-o-vite-config
  - https://safedep.io/blog/clampony-npm-preinstall-telegram-stealer
  - https://github.com/OWASP/CheatSheetSeries/pull/3028
  - https://stalw.art/blog/microsoft-exchange-replacement/
  - https://blog.kagi.com/kagi-mail-public-beta
  - https://kubernetes.io/blog/2026/11/23/kubernetes-v1-38-sneak-peek/
  - https://nsm.no/aktuelt/nsm-deler-tiltak-mot-sarbarhet-i-azure-api-management
  - https://www.securityweek.com/azure-flaw-exploited-to-target-secrets-at-norwegian-energy-firms/
  - https://github.com/meta/zstd/releases/tag/v1.6.0
  - https://ladybird.org/posts/alpha/
  - https://simonwillison.net/2026/Nov/23/ladybird/
  - https://blog.cloudflare.com/probing-dns-at-cloudflare/
  - https://github.com/zellij-org/zellij/releases/tag/v0.46.1
  - https://www.tabnews.com.br/smartstackhubpro/analisei-1-288-vagas-remotas-de-14-empresas-internacionais-so-16-por-cento-aceitam-quem-mora-no-brasil
-->
