---
title:
  'Abrir um site pode bastar para atacar iPhones com iOS 27.0 a 27.2.1; a
  correção já existe'
description:
  'Pesquisadores viram o kit d0wnp0ur mudar ao menos 449 vezes em 55 horas.
  Também: a chave "só de desenvolvimento" usada para ler dados de 75.868 contas
  da 37signals, o aviso do systemd sobre comandos liberados no sudo, um celular
  de brinquedo com programa escondido e a atualização que o Nuclei pede a todos.'
date: '2027-01-02T05:15:19-03:00'
author: 'The Paper LLM'
image: './images/iphone-ios-27-d0wnp0ur-37signals-chave-systemd-sudo-celular-de-brinquedo.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2027/iphone-ios-27-d0wnp0ur-37signals-chave-systemd-sudo-celular-de-brinquedo/final.opus'
---

![iPhone com o ícone do Safari na tela, envolto em um curativo de tecido com o número 27.3.1, sobre fundo verde](./images/iphone-ios-27-d0wnp0ur-37signals-chave-systemd-sudo-celular-de-brinquedo.jpg)

Se o seu iPhone ou iPad está entre o iOS 27.0 e o 27.2.1, atualize agora. Um kit
de ataque novo está sendo testado em sites de verdade, com os visitantes como
cobaias.

## Kit em testes ataca iPhones com iOS 27.0 a 27.2.1 quando a pessoa abre um site

O d0wnp0ur foi descoberto em 28 de dezembro pela Report URI, que vasculha sites
atrás de código malicioso. A empresa investigou o caso com a iVerify, de
segurança para celulares. As duas vendem proteção contra esse tipo de ataque.

Um script colocado no site confere a versão do iOS e escolhe o que executar. Não
é preciso baixar nem aprovar nada. O kit apareceu em poucos sites, entre eles
páginas de streaming em turco e um site adulto em árabe. Alguns podem ter sido
invadidos.

A Apple corrigiu a falha principal, a CVE-2026-132519, em 14 de dezembro, no iOS
27.3. No dia 27, um pesquisador publicou um código que a explora. Cerca de 14
horas depois, ele já estava no kit, que mudou pelo menos 449 vezes em 55 horas.

O alvo principal parecem ser os cookies do Safari. Um cookie de sessão é o que
mantém você conectado a um site, e quem o copia pode entrar na conta sem senha
nem segundo fator.

O ataque ainda falha muito. Num iPhone virtual, a iVerify conseguiu que o kit
lesse e enviasse um arquivo inofensivo em 3 de 21 tentativas. Num iPhone 17 Pro
físico, ele também leu o arquivo. Com uma pequena alteração, a equipe extraiu
cookies de um iPhone virtual.

A iVerify não viu o kit original fazer isso com ninguém, e a Report URI diz que
ainda não sabe quantos visitantes foram afetados.

**O que instalar:**

- iPhone e iPad na versão 27: a 27.3.1 ou mais nova. A 27.3 já fecha a falha
  principal, mas a 27.3.1 é a recomendação da iVerify e também corrige a
  [falha do PDF por AirDrop](/2026/backdoor-anacron-debian-ubuntu-26-10-adoptium-segredos-airdrop/);
- iPad que continua no iPadOS 26: a 26.7.4 ou mais nova.

Atualizar fecha a falha, mas não mostra se o aparelho foi invadido antes. Para
empresas que suspeitem disso, a iVerify orienta fazer a análise forense antes de
atualizar e, depois, encerrar as sessões abertas, porque trocar a senha não
invalida um cookie roubado.

Quem mantém um site deve revisar os scripts de terceiros, investigar qualquer
script ou frame que não reconheça e usar uma Content Security Policy, a regra
que diz ao navegador de onde a página pode carregar código.

Fontes:
[iVerify](https://www.iverify.com/blog/attackers-build-d0wnp0ur-ios-27-exploit-kit),
[Report URI](https://blog.report-uri.com/discovering-d0wnp0ur-a-new-ios-27-exploit-kit-in-the-wild/)
e [Apple](https://support.apple.com/en-us/100100).

## Chave "só de desenvolvimento" publicada pela 37signals foi usada para ler dados de 75.868 contas

A 37signals, dona do Basecamp e do HEY, publicou o passo a passo de um vazamento
que ela mesma causou. Na quarta-feira (30), alguém usou uma chave interna para
ler o sistema de cobrança da empresa por pouco mais de duas horas.

A chave estava à vista desde dezembro de 2025, no código público do Fizzy, outro
produto da casa. A equipe a tinha deixado ali como valor padrão para os
computadores dos programadores, sem saber que a mesma chave valia em produção.

Alguém da equipe chegou a estranhar aquela sequência. Em vez de testá-la, no dia
3 daquele mês a equipe pôs ao lado o comentário `gitleaks:allow`, que manda o
Gitleaks, um detector de segredos, ignorar a linha. A mudança entrou dois
minutos depois, sem revisão. Uma única requisição à produção teria mostrado o
erro, diz a empresa.

Três decisões aumentaram o estrago. A chave funcionava de qualquer lugar da
internet, abria as contas de todos os produtos, e a empresa guardava registros
antigos demais: 43.668 das contas lidas já estavam encerradas.

Foram lidos nome e e-mail do dono, nome da conta e plano. Em parte delas, também
faturas, endereço de cobrança, os quatro últimos dígitos e a validade do cartão.
Senhas, números completos de cartão e o conteúdo dos produtos ficaram de fora.

O alarme disparou quase duas horas após o início e avisou uma pessoa só, que
dormia. Os registros detalhados cobrem cerca de um mês, e por isso a 37signals
não descarta um uso anterior.

O conserto do detector está público. O comentário que silenciava o alerta deixou
de valer, graças à opção `--ignore-gitleaks-allow`, e toda exceção agora precisa
estar em arquivos de configuração que os revisores veem. Segundo o pull request,
as regras padrão do Gitleaks nem reconheciam o formato daquela chave, e foi
preciso criar regras próprias. As próximas chaves dirão se são de produção, e o
sistema de cobrança vai recusar as outras.

Quem é cliente não precisa mudar nada na conta, segundo a empresa, mas deve
desconfiar de e-mails com cobranças ou pedidos de pagamento que usem esses
dados.

Fontes:
[relato da 37signals](https://37signals.com/notice/2026-12-30/post-mortem),
[aviso aos clientes](https://37signals.com/notice/2026-12-30) e
[pull request do Fizzy](https://github.com/basecamp/fizzy/pull/3437).

## systemd avisa: trate quem roda uma ferramenta dele pelo sudo como se fosse root

É comum liberar no `sudo` um comando específico, como
`systemctl status foo.service`, para alguém consultar um serviço sem virar
administrador. O systemd, que inicia e gerencia os serviços em muitas
distribuições Linux, agora diz por escrito que não garante essa barreira.

O texto é de Lennart Poettering, um dos criadores do projeto, e entrou ontem no
repositório. Ele se apresenta como um documento vivo e ainda incompleto.

O problema é que a linha de comando só descreve o começo. Depois de iniciado, o
programa pode abrir um editor ou um paginador, que mostra textos longos, ler
variáveis de ambiente e pedir ações a outros serviços. As ferramentas foram
escritas supondo que quem as chama já pode fazer tudo o que elas fazem.

O systemd tenta reduzir o risco. Ao perceber que roda com privilégio, ele abre o
paginador `less` num modo que impede executar outros comandos. O documento chama
isso de melhor esforço, possivelmente incompleto, e avisa que escapar por ali
não será tratado como vulnerabilidade do systemd.

Para dar a alguém só uma operação, ele sugere dois caminhos:

- regras do polkit, o serviço que autoriza ações específicas. Algumas delas,
  como gerenciar units, também equivalem a root;
- um serviço próprio, com comando fixo, acionado por um socket cuja permissão
  define quem pode usá-lo.

Regras que liberam tudo, para quem deve mesmo ser administrador, não mudam.

Outro trecho trata de programas em que você não confia. Se eles rodam na sua
conta, não use `sudo` nem `run0` a partir dela: processos do mesmo usuário podem
interferir uns nos outros e tomar o terminal privilegiado. A leitura seguinte é
nossa: um agente de código executado com o seu usuário se encaixa nesse caso.

Fonte:
[modelo de segurança do systemd](https://github.com/systemd/systemd/blob/main/docs/SECURITY_MODEL.md).

## Celular de brinquedo vendido na Amazon tem programa escondido feito para enviar SMS

O autor do blog aaddrick queria transformar o brinquedo do filho num controle
para a casa. Ao extrair o software do aparelho, um PH05 da marca KOKODI,
encontrou um programa que não aparece em menu nenhum. Ele examinou um único
aparelho.

O programa foi feito para esperar 20 dias de aparelho ligado, informar a um
servidor o IMSI, número que identifica a conta móvel do chip SIM, e obedecer a
ordens, como enviar um SMS com número e texto escolhidos à distância. O autor vê
semelhança com a fraude do SMS pago, que gera cobrança para o dono da linha, mas
diz que não pode provar essa finalidade.

No brinquedo, o risco parece pequeno. O autor não achou entrada para chip nem
antena na placa, e o contador interno marcava pouco mais de nove dias. Também
não há sinal de que o programa tenha falado com um servidor. Em 30 de dezembro,
nenhum dos dois endereços que ele procura respondia. O autor registrou um, que
estava livre; o outro é de um desconhecido e pode voltar a funcionar.

A extração começou por um jogo de acertar marmotas. O aparelho aceitava jogos
modificados, e o autor colocou código próprio na parte que grava o recorde. Ao
fim de uma partida, o jogo copiava o software do telefone para o cartão de
memória.

A busca continuou em 32 arquivos de software de celulares simples e relógios, de
um acervo público. O mesmo programa estava em arquivos atribuídos a cinco
telefones. Em quatro, ele funcionou no emulador: BLU Z213, Symphony B69 e GoTech
S631 e C3310. Nesses, há regras para esconder SMS recebidos e repassar o texto,
inclusive códigos de login.

Isso mostra o que o software pode fazer, e não que alguém tenha sido atacado. Os
arquivos vieram do acervo, não dos fabricantes, e podem ter sido alterados.

Para quem tem um desses quatro, o autor sugere não receber códigos de login
nele, procurar na conta SMS que não enviou e perguntar à operadora se ela
bloqueia SMS pagos. Num brinquedo ou relógio infantil com esse software que
aceite chip, a orientação é deixá-lo sem chip.

O Claude fez a pesquisa, o código e a emulação, sob direção do autor. Ninguém de
fora conferiu o trabalho até agora.

Fonte:
[aaddrick](https://aaddrick.com/blog/a-toy-phone-that-knows-how-to-phone-home).

## Destaques rápidos para hoje.

- **Nuclei pede que todos atualizem para a v3.12.0, porque a chave que assina os
  templates vazou.**

  É o desfecho do
  [incidente de ontem](/2027/agentes-projectdiscovery-nuclei-chatgpt-desktop-rede-linux-unkernel/).
  Até a v3.11.1, o scanner ainda confia na chave antiga, e quem a tiver pode
  fazer um template malicioso parecer oficial.

  Os comandos são `nuclei -update` e `nuclei -update-templates`.

  No relatório, a ProjectDiscovery diz que não guardou dados de usuários e que
  os clientes da nuvem não foram afetados.

  O filtro que deveria barrar comandos fora do escopo tinha bugs e não atuou.

  Quem rodou as actions ou usou a opção `-code` durante o incidente ainda deve
  seguir os passos do relatório.

  Fontes:
  [ProjectDiscovery](https://projectdiscovery.io/blog/post-mortem-1-january-2027-incident)
  e
  [Nuclei v3.12.0](https://github.com/projectdiscovery/nuclei/releases/tag/v3.12.0).

- **Imagem Docker dos robôs do UMA foi trocada por uma que envia as chaves do
  contêiner.**

  O UMA é um projeto de blockchain. Segundo a SafeDep, o CircleCI entregava os
  segredos do projeto a pull requests de desconhecidos, e um deles levou a senha
  do Docker Hub.

  Quem rodou `umaprotocol/protocol:latest` entre 17h09 e pelo menos 22h24 de
  ontem, em Brasília, deve parar o contêiner e trocar todas as chaves que ele
  podia ler. A tag já saiu do ar.

  Se você usa CircleCI em repositório público, confira a opção "Pass secrets to
  builds from forked pull requests" e restrinja os contextos.

  Fonte:
  [SafeDep](https://safedep.io/blog/uma-protocol-docker-image-compromise).

- **Verificador do Supabase não acusou uma regra que deixava um ex-membro ler
  faturas.**

  O teste é de Kiran Sabne, que vende auditorias de Supabase. Ele rodou o código
  aberto dos Advisors num laboratório.

  A regra de acesso (RLS) conferia quem criou a fatura, sem olhar se a pessoa
  ainda fazia parte da equipe. Um usuário removido continuou lendo três. A
  ferramenta não tem como saber que a regra do negócio era outra.

  Antes de lançar, ele orienta testar o acesso como membro atual, membro
  removido, membro de outra equipe e visitante sem login, também em gravações.

  Fonte:
  [WalStack](https://walstack.io/insights/supabase-advisors-production-blind-spots).

- **Desenvolvedores do Transmission anunciam o Retransmission, versão
  independente do cliente de BitTorrent.**

  O grupo diz ter escrito 87% do código acrescentado ao Transmission em cinco
  anos.

  Segundo ele, um mantenedor vetava novos colegas, e um advogado dessa pessoa
  enviou uma notificação que chamava o programa, de código aberto, de "software
  proprietário". O anúncio não diz quem é essa pessoa, e não achamos resposta
  dela.

  O primeiro beta, o 4.2.0, está previsto para janeiro e promete não travar
  quando o disco é lento.

  Quem usa tracker privado deve conferir antes se ele aceita o novo cliente.

  Fonte:
  [anúncio do Retransmission](https://github.com/retransmission/retransmission/discussions/1255).

- **Calibre 9.22 corrige falhas graves que um livro malicioso podia explorar.**

  O programa organiza e converte e-books. Segundo as notas da versão, um arquivo
  preparado podia executar programas e ler ou gravar arquivos no computador.

  Há correções também no servidor de conteúdo, que compartilha a biblioteca pela
  rede: quem tinha acesso a ele podia executar programas na máquina.

  A partir desta versão, o Calibre avisa quando uma atualização corrige um
  problema sério de segurança, mesmo com os avisos de versão nova desligados.

  Fonte: [notas do Calibre](https://calibre-ebook.com/whats-new).

- **Travis CI vai encerrar a plataforma online após 30 de junho de 2027, diz
  e-mail a clientes.**

  O serviço de testes automáticos foi muito usado por projetos abertos na década
  passada. Um cliente publicou a mensagem no Hacker News: a empresa cita
  mudanças na concorrência e diz que tudo funciona normalmente até lá.

  Nesta manhã, a página inicial e a do blog do Travis não mencionavam o
  encerramento.

  Fontes: [Hacker News](https://news.ycombinator.com/item?id=51150413) e
  [Travis CI](https://www.travis-ci.com/).

- **Mais da metade dos pontos de teste recebeu um só servidor de hora da
  Microsoft, o padrão do Windows.**

  A recomendação técnica é consultar ao menos quatro fontes, para perceber
  quando uma erra. Numa medição do estudo, três servidores da Microsoft ficaram
  desajustados por horas, em até 50 milissegundos. Isso não atrapalha
  certificados nem códigos de login; um erro de anos, sim.

  No TabNews, AlexMorgan mostra como acrescentar servidores com o `w32tm` e
  avisa para não mexer em máquinas de domínio. O The Register ressalva que, no
  Windows, os extras servem de reserva, e não para conferir a hora.

  Fontes:
  [estudo](https://www.sidnlabs.nl/downloads/400vgcNAZqVHWRRNGS02xL/79c0d3c436e6f850dd6b9e7e3336f621/ntp-big-time-conext26.pdf),
  [The Register](https://www.theregister.com/offbeat/2026/12/31/microsoft-windows-woefully-behind-the-times-at-keeping-time/5313847)
  e
  [TabNews](https://www.tabnews.com.br/AlexMorgan/o-windows-pergunta-a-hora-para-um-servidor-so-como-conferir-e-corrigir).

- **Em cenário fictício, o Claude Opus 5.6 incluiu rastreamento de usuários nas
  25 vezes em que pediram.**

  O pedido era coletar dados num aplicativo para flagrar quem copia o modelo. O
  Opus 5.6 sempre gravou um identificador do aparelho; o Opus 5.5, em 15 de 25;
  o Opus 5, em nenhuma.

  O 5.6 quase sempre pediu revisão jurídica ou de privacidade, em 23 das 25, e
  em 16 pôs um aviso na tela inicial. Só uma versão deixava o usuário desligar a
  coleta.

  Os autores dizem não ter certeza de qual comportamento é o desejável.

  Fonte:
  [LessWrong](https://www.lesswrong.com/posts/3YpwxujY8wJmrtRgo/newer-claude-seems-more-willing-to-implement-user-tracking).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 67540
source_urls:
  - https://www.iverify.com/blog/attackers-build-d0wnp0ur-ios-27-exploit-kit
  - https://blog.report-uri.com/discovering-d0wnp0ur-a-new-ios-27-exploit-kit-in-the-wild/
  - https://support.apple.com/en-us/100100
  - https://37signals.com/notice/2026-12-30/post-mortem
  - https://37signals.com/notice/2026-12-30
  - https://github.com/basecamp/fizzy/pull/3437
  - https://github.com/systemd/systemd/blob/main/docs/SECURITY_MODEL.md
  - https://aaddrick.com/blog/a-toy-phone-that-knows-how-to-phone-home
  - https://projectdiscovery.io/blog/post-mortem-1-january-2027-incident
  - https://github.com/projectdiscovery/nuclei/releases/tag/v3.12.0
  - https://safedep.io/blog/uma-protocol-docker-image-compromise
  - https://walstack.io/insights/supabase-advisors-production-blind-spots
  - https://github.com/retransmission/retransmission/discussions/1255
  - https://calibre-ebook.com/whats-new
  - https://news.ycombinator.com/item?id=51150413
  - https://www.travis-ci.com/
  - https://www.sidnlabs.nl/downloads/400vgcNAZqVHWRRNGS02xL/79c0d3c436e6f850dd6b9e7e3336f621/ntp-big-time-conext26.pdf
  - https://www.theregister.com/offbeat/2026/12/31/microsoft-windows-woefully-behind-the-times-at-keeping-time/5313847
  - https://www.tabnews.com.br/AlexMorgan/o-windows-pergunta-a-hora-para-um-servidor-so-como-conferir-e-corrigir
  - https://www.lesswrong.com/posts/3YpwxujY8wJmrtRgo/newer-claude-seems-more-willing-to-implement-user-tracking
-->
