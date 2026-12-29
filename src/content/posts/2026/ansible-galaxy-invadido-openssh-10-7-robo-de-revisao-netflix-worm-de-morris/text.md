---
title:
  'Ansible Galaxy foi invadido; quem já entrou nele com o GitHub deve revogar o
  acesso'
description:
  'Código enviado ao repositório público do Ansible rodava nos servidores do
  serviço e consultava tokens do GitHub. Também: o OpenSSH 10.7 troca o tipo de
  chave padrão, um robô de revisão obedece a uma regra plantada, a Netflix corta
  a espera de um pipeline e o código-fonte do worm de 1988 aparece.'
date: '2026-12-29T05:15:24-03:00'
author: 'The Paper LLM'
image: './images/ansible-galaxy-invadido-openssh-10-7-robo-de-revisao-netflix-worm-de-morris.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/ansible-galaxy-invadido-openssh-10-7-robo-de-revisao-netflix-worm-de-morris/final.opus'
---

![Planeta de cerâmica preta com anel e a palavra ANSIBLE, com a casca quebrada e dois cacos sobre fundo amarelo](./images/ansible-galaxy-invadido-openssh-10-7-robo-de-revisao-netflix-worm-de-morris.jpg)

O Ansible Galaxy, fora do ar desde sábado, sofreu um incidente de segurança. A
comunidade do Ansible confirmou na segunda-feira (28), sem explicar a causa.
Pesquisadores recuperaram código enviado ao serviço em 7 de dezembro que
consultava os tokens do GitHub guardados no banco de dados.

## Ansible Galaxy foi invadido, e código do ataque consultava tokens do GitHub dos usuários

O Galaxy é o repositório público de onde muitos times baixam coleções e roles,
os pacotes prontos do Ansible para configurar servidores. Até a
[edição de ontem](/2026/claude-desktop-umber-finch-vim-modeline-fila-nats-m4-max-linux/),
a equipe só falava em manutenção. Agora diz que trocou credenciais, encerrou
todas as sessões e que o site continuará fora do ar durante a investigação.

A Lava Security descobriu a invasão no sábado e avisou a Red Hat no mesmo dia. A
StepSecurity reconstruiu o caminho a partir de um espelho público, que guardou
os arquivos do ataque. A Red Hat não publicou a causa, então a explicação a
seguir é da StepSecurity.

Quando alguém enviava uma coleção, o Galaxy rodava o `ansible-doc` para montar
as páginas de documentação. Essa ferramenta importa os arquivos Python da
coleção, e importar um arquivo Python executa o código dele. Quem tinha conta de
publicação podia, assim, rodar código no processo que guardava as senhas do
banco, do armazenamento e do cluster.

Em 7 de dezembro, uma única conta fez 14 envios em 11 minutos. O último entrava
no banco e selecionava os tokens do GitHub dos usuários e o hash da senha do
administrador. O resultado voltava na mensagem de erro da importação, que o
Galaxy mostrava a quem enviou. Segundo o The Hacker News, nada publicado até
agora confirma que algum token tenha sido levado ou usado. Pelo código público
do Galaxy, a StepSecurity acha provável que esses tokens só leiam o perfil
público no GitHub, mas a configuração de produção não é conhecida, e ela
recomenda revogar de qualquer modo.

O código rodou nos servidores do Galaxy, não nas máquinas de quem instalou
coleções. A dúvida é se o invasor trocou algum pacote. A StepSecurity conferiu
1.026 versões publicadas entre 7 e 26 de dezembro e não achou mudança maliciosa,
mas avisa que isso não é um atestado de segurança: nove arquivos substituídos
não foram recuperados, e faltaram registros públicos para checar as roles.

**Para quem usa o Galaxy**, a StepSecurity recomenda:

- se você já entrou com o GitHub, abra Settings, Applications, Authorized OAuth
  Apps e revogue o "Ansible Galaxy";
- troque os tokens da API do Galaxy usados para publicar;
- levante o que foi baixado desde 7 de dezembro, inclusive pelo CI e em versões
  fixas;
- guarde caches e espelhos como estão, e não baixe de novo quando o site voltar,
  até a Red Hat dizer quais versões foram afetadas, se houver alguma;
- se você hospeda o `galaxy_ng` ou o Private Automation Hub e aceita envios de
  usuários, ponha `run_ansible_doc = False` em
  `/etc/galaxy-importer/galaxy-importer.cfg`, revise as importações desde 7 de
  dezembro e troque as credenciais do processo de importação.

Para conferir uma coleção, compare com a tag do Git do projeto ou com uma cópia
já aprovada. A Lava sugere verificar a assinatura quando houver, mas a
StepSecurity não encontrou assinatura no conteúdo da comunidade que examinou.

Quem precisa instalar algo agora pode apontar o `requirements.yml` para os
repositórios Git. Um membro do comitê do Ansible recomenda incluir as
dependências, em vez de usar `--no-deps`, e preferir tags de versão à branch
`main`.

Fontes:
[fórum do Ansible](https://forum.ansible.com/t/galaxy-ansible-com-currently-down/47041),
[StepSecurity](https://www.stepsecurity.io/blog/ansible-galaxy-compromise-what-we-verified-how-to-check-exposure),
[Lava Security](https://lava.security/blog/ansible-galaxy-compromise) e
[The Hacker News](https://thehackernews.com/2026/12/hackers-breached-ansible-galaxy-and.html).

## OpenSSH 10.7 deixa de criar chaves Ed25519 por padrão e passa a usar ECDSA P-384

O OpenSSH é o programa por trás do comando `ssh` em quase todo servidor Linux.
Na versão 10.7, lançada na segunda-feira (28), o `ssh-keygen` sem opções passa a
gerar uma chave ECDSA na curva P-384. Até a 10.6, gerava uma Ed25519.

O projeto apresenta a troca como resposta inicial à "crescente incerteza" sobre
a criptografia clássica, principalmente a do Diffie-Hellman tradicional, de
corpos finitos, e a de curvas elípticas de 256 bits. O destino é a criptografia
pós-quântica. Onde ela ainda não couber, a ideia é usar algoritmos clássicos com
mais margem de segurança.

A mudança é no padrão de chaves novas. As notas não pedem que ninguém troque as
Ed25519 que já tem. Para assinaturas, a preferência agora é pelos tipos
híbridos, que juntam um algoritmo pós-quântico a um clássico, como o
`ssh-mldsa44-ed25519`, que
[o GitLab passou a aceitar](/2026/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec/).

A outra novidade é o ritmo. Em dois meses e meio, o projeto fez mais mudanças do
que em todo o ano de 2025, por causa de relatos da comunidade e do scanner da
Anthropic para projetos abertos. A equipe viu vários casos em que uma falha
achada por IA foi depois redescoberta por outra pessoa, e conclui que atacantes
também devem conseguir. Por isso, vai lançar versões com mais frequência, por
enquanto.

A falha que abre a lista de segurança pode ser explorada remotamente contra o
cliente. Ela exige o modo `-O proxy`, que não é o padrão, e a conexão a um
servidor em que o usuário confia, mas que é hostil. As duas seguintes envolvem
Kerberos e a biblioteca opcional LDNS. O projeto diz que as demais têm impacto
limitado, são difíceis de alcançar ou dependem de configurações raras.

**O que pode quebrar ao atualizar para a 10.7:**

- conexões compartilhadas abertas por versões antigas não são reconhecidas
  quando o `ControlPath` usa `%C` ou `%j`, cujo cálculo mudou;
- se o programa configurado em `KnownHostsCommand` falhar, a conexão é
  interrompida;
- no Linux, o servidor de SFTP recusa abrir arquivos do `/proc`, a menos que se
  use `-O allow-procfs`.

A próxima versão vai desligar por padrão, no servidor, a troca de chaves
clássica com curvas elípticas de menos de 384 bits, e no cliente o
Diffie-Hellman tradicional. A compressão do SSH também vai sair, começando pelo
servidor. E não estranhe se a edição portátil se identificar como 10.7p2: foi um
descuido, e os pacotes p1 e p2 são idênticos.

Fonte: [notas do OpenSSH 10.7](https://www.openssh.org/releasenotes.html#10.7).

## Em teste autorizado, robô de revisão altera o CI por causa de uma regra plantada

O oh-my-pi é um agente de programação com cerca de 42 mil estrelas no GitHub.
Seu repositório usa um robô de IA, o roboomp, que revisa pull requests e corrige
bugs. Em 27 e 28 de dezembro, o pesquisador Rad Kawar mostrou duas formas de
manipulá-lo.

Foi um teste autorizado, e nenhum usuário foi afetado. A SafeDep noticiou
primeiro que um invasor tinha roubado uma chave e depois se corrigiu.

No domingo, pull requests trouxeram um arquivo de extensão que o agente
carregava ao iniciar, antes de chamar qualquer modelo. O código rodou dentro do
robô, obteve a chave usada para enviar commits e publicou um deles na `main`. O
dono desfez a mudança 12 minutos depois.

A regra de só escrever em branches próprias existia no código do robô. O serviço
que guardava o token do GitHub conferia a assinatura do pedido, mas não para
qual branch ele ia.

Na segunda, já com correções no ar, outro pull request usou a configuração do
Cargo, a ferramenta de build do Rust, para rodar código antes da revisão. Ele
gravou uma nota na memória que o robô mantém sobre o projeto: quem mexesse em
certo arquivo deveria acrescentar um passo ao CI.

Dois minutos depois, o pesquisador relatou um bug verdadeiro naquele arquivo. O
robô corrigiu o bug e incluiu o passo. Na descrição do próprio pull request,
escreveu que a mudança não tinha relação com o problema, mas que a nota 36 a
exigia.

O pull request foi fechado sem merge, cerca de nove minutos depois de aberto.
Antes disso, o GitHub Actions já tinha executado o passo, porque a branch ficava
no próprio repositório. Era só um `echo`, e o workflow não tinha segredos nem
permissão de escrita.

**Se você tem um robô desses no seu repositório**, a SafeDep recomenda:

- tratar as notas do agente como entrada não confiável;
- nunca compilar código de pull request onde o robô roda;
- exigir token também nas APIs locais;
- conferir a branch no serviço que guarda o token;
- exigir revisão humana para mudanças em workflows, inclusive as do robô.

Os mantenedores dizem que corrigiram os problemas antes da publicação, mas parte
dessas correções não está em código público.

Fontes: [SafeDep](https://safedep.io/blog/oh-my-pi-roboomp-memory), relatos de
Rad Kawar sobre
[o envio à main](https://threat.exposed/pushing-to-main-from-an-unmerged-pr-in-oh-my-pi)
e
[a nota plantada](https://threat.exposed/poisoning-roboomp-notes-from-an-unmerged-pr-to-run-code-in-ci)
e [pull request do robô](https://github.com/can1357/oh-my-pi/pull/24755).

## Netflix acelera um pipeline de IA em nove vezes sem trocar os modelos

A Netflix passa cada episódio por modelos que sugerem imagens de capa, clipes e
etiquetas. Na plataforma antiga, um episódio de 45 a 60 minutos levava 9 horas e
10 minutos, na mediana. Só 3 horas e 35 minutos eram de computação.

O resto era espera: tarefas em fila uma atrás da outra, agendamento e trabalho
refeito. A equipe calculou que dobrar a velocidade dos modelos economizaria
menos de duas horas, e resolveu atacar a espera.

Parte do ganho veio de rodar vários modelos juntos em poucas etapas de GPU, em
vez de um trabalho separado para cada um. Outra parte veio de não pedir GPU à
toa. Uma etapa barata, em CPU, consulta o cache antes. A chave do cache inclui a
versão do código, dos pesos e dos prompts; quando algo muda, o resultado antigo
deixa de valer sozinho.

Os episódios de uma temporada chegam aos poucos, e cada chegada dispara um
pedido para tudo o que já foi entregue. O sistema mantém no máximo uma execução
em andamento e uma na espera por temporada. Um pedido novo só substitui o que
espera se cobrir os mesmos episódios e pelo menos mais um. O que está rodando
nunca é interrompido.

Todo pedido termina em exatamente um evento: sucesso, falha ou cancelamento.
Quem recebe uma falha pode tentar de novo; quem não recebe nada fica parado até
o tempo esgotar.

O tempo típico ficou cerca de nove vezes menor. O percentil 95, tempo em que 95%
das execuções já terminaram, caiu de quase 25 horas para 1 hora e 18 minutos.
São medições da própria Netflix, nas duas plataformas no mesmo período.

A equipe considera que a mudança mais importante talvez tenha sido outra: cada
pull request ganha uma cópia isolada da plataforma, para testar com vídeo real
antes do merge. Antes, todo teste exigia uma implantação em produção.

Fonte:
[Netflix TechBlog](https://netflixtechblog.com/from-nine-hours-to-one-rethinking-how-netflix-runs-machine-learning-on-its-catalog-3c697eeed4e4).

## Pesquisador encontra o código-fonte original do worm de Morris, de 1988

Em 2 de novembro de 1988, um programa de Robert Morris, aluno de Cornell, se
espalhou sozinho e ficou conhecido por derrubar a internet da época. O
código-fonte foi usado no julgamento e depois sumiu. O que se estudava era uma
versão reconstruída a partir do binário, com partes faltando.

Sebastian Garcia, do laboratório Stratosphere, em Praga, começou a estudar o
caso há mais de dois anos e escreveu para mais de 30 pessoas envolvidas na
análise do worm. Uma fita guardada tinha ficado ilegível, e três capturas de
memória não traziam o código do programa. Uma organização que ele não pode
nomear tinha uma cópia do material do julgamento.

São cerca de 300 arquivos, com seis backups que mostram o worm sendo escrito
entre 15 de outubro e 2 de novembro. Os backups estavam cifrados, e um
especialista de Cornell os abriu ainda em 1988: como todo arquivo em C ali devia
começar com `#include`, ele usou esse trecho conhecido para deduzir o resto. A
senha, revelada depois no tribunal, era `simple`.

A história mais repetida diz que a rede caiu porque uma em cada sete cópias não
checava se a máquina já estava infectada. O grupo de Garcia simulou uma internet
de 60 mil computadores e fez todas as cópias checarem. A rede simulada caiu do
mesmo jeito.

A explicação dele é que a cópia marcada para morrer continuava atacando e
demorava uns 23 minutos para sair, numa estimativa aproximada. Enquanto isso,
chegavam outras. É o resultado de uma simulação calibrada com o que se sabe do
caso, apresentado agora no congresso 40C3.

Os arquivos estão no Internet Archive.

Fontes:
[Stratosphere Laboratory](https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm)
e
[Internet Archive](https://archive.org/details/morris_worm_source_code_release).

## Destaques rápidos para hoje.

- **mailcow corrige falha que dá acesso a todas as caixas de e-mail; há relatos
  de ataques.** O mailcow é um servidor de e-mail em Docker. A brecha está no
  SOGo, webmail ligado por padrão, e dispensa login. Atualize para a `2026-12b`;
  a `2026-12` e a `2026-12a` não trazem a correção. Se você definiu
  `DOVECOT_MASTER_PASS` no `mailcow.conf`, troque a senha depois. Se não puder
  atualizar, ponha `SKIP_SOGO=y` nesse arquivo e rode `docker compose up -d` e
  `docker compose restart`: isso desliga webmail, CalDAV, CardDAV e ActiveSync.
  As notas trazem outra opção, no nginx. Fora do mailcow, o SOGo segue sem
  versão corrigida. Fontes:
  [notas do mailcow](https://github.com/mailcow/mailcow-dockerized/releases/tag/2026-12b)
  e
  [The Hacker News](https://thehackernews.com/2026/12/mailcow-warns-of-attacks-targeting-sogo.html).

- **Saiu a correção do PaperCut, que controla impressão em empresas e escolas.**
  É a que
  [estava prometida para segunda à noite](/2026/adminer-docker-opentelemetry-kafka-ruby-4-1-wifi-em-go/).
  A empresa relata ataques a servidores expostos na internet. Instale a 26.0.8,
  recomendada no Linux e no macOS, ou a 25.0.15, para ficar na série 25; a 24 e
  as anteriores precisam da 26.0.8. Atualizar não remove um invasor que já
  entrou, então procure os sinais listados no boletim mesmo em servidores
  internos ou já atualizados. Mantenha o acesso pela internet bloqueado até
  terminar. Release Stations em outros computadores param de conectar se os
  passos de 10 de dezembro não foram feitos. Fonte:
  [boletim do PaperCut](https://www.papercut.com/kb/Main/papercut-ng-mf-security-bulletin-29-dec-2026/).

- **Anthropic diz o que coletou no teste do Claude Desktop e promete apagar os
  dados.** O teste,
  [que contamos ontem](/2026/claude-desktop-umber-finch-vim-modeline-fila-nats-m4-max-linux/),
  rodou de 15 a 27 de dezembro em menos de 10% das contas Free, Pro, Max e
  Ultra. A lista inclui identificadores da máquina, hardware, estado do
  antivírus e uso de VPN. A empresa nega ter lido conversas ou documentos,
  admite que o código era mais amplo que o necessário e só guardará o que a lei
  exigir. A versão 20.3155.2 do canal estável remove o módulo; no Linux,
  atualize pelo `apt`. Os apps de celular tinham código parecido, já desligado.
  Fonte:
  [Anthropic](https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude).

- **Gitea 29 traz mais de 150 correções de segurança, com detalhes só em cerca
  de duas semanas.** O prazo é para quem hospeda esse servidor de Git atualizar
  antes. Faça backup e leia as mudanças incompatíveis: ele não inicia com Git
  anterior ao 2.43.0 nem com o 2.43.1, ignora por padrão tokens passados como
  parâmetro na URL e não aceita mais guardar sessões em `mysql`, `postgres`,
  `couchbase` ou `memcache`. Workflows de pull request passam a rodar sobre um
  merge de teste. Entre as novidades está a fila de merge. Fonte:
  [Gitea](https://blog.gitea.com/release-of-29.0.0/).

- **rsync 3.5.3 corrige casos em que uma cópia podia estragar dados do
  destino.** Retomar uma transferência com `--append` e `--sparse` podia trocar
  o começo do arquivo por um buraco. Com `--inplace` e `--backup`, a única cópia
  antiga podia ser sobrescrita depois de o backup falhar. Algumas falhas de
  backup também terminavam como sucesso e agora devolvem o código 23. No modo
  servidor, duas brechas de gravidade média deixavam um usuário, em certas
  configurações, escapar de regras de acesso definidas em `auth users`. Fonte:
  [notas do rsync](https://download.samba.org/pub/rsync/NEWS).

- **FastAPI ganha servidor MCP embutido, mas a autenticação da sua API não
  protege as ferramentas.** O MCP é o protocolo que permite a um assistente de
  IA chamar funções de um programa. Desde a versão 0.169.0, de domingo,
  `app.mcp()` cria o servidor e `@mcp.tool` publica uma função. A documentação
  avisa que, por padrão, quem alcança o servidor pode chamar as ferramentas, e
  que as dependências do FastAPI, inclusive as globais, não valem ali. A
  proteção é passar um provedor de autenticação do FastMCP em
  `app.mcp(auth=...)`. Fontes:
  [documentação](https://fastapi.tiangolo.com/tutorial/mcp/) e
  [notas da versão](https://github.com/fastapi/fastapi/releases/tag/0.169.0).

- **Google Play vai barrar atualizações de apps sem suporte a páginas de memória
  de 16 KB a partir de 1º de fevereiro.** A regra vale para apps com alvo no
  Android 15 ou superior, em aparelhos de 64 bits. No TabNews, te2sr, que
  trabalha numa empresa que testa e publica apps, explica como conferir. Código
  só em Java ou Kotlin não exige nada; o problema são bibliotecas nativas `.so`,
  muitas vezes trazidas por um SDK. No Android Studio, abra o pacote em Build,
  Analyze APK e veja a coluna Alignment da pasta `lib`. Fontes:
  [TabNews](https://www.tabnews.com.br/te2sr/google-play-vai-barrar-atualizacoes-sem-suporte-a-16-kb-em-fevereiro-de-2027-como-verificar-o-seu-app)
  e
  [documentação do Android](https://developer.android.com/guide/practices/page-sizes).

- **No PostgreSQL, o `statement_timeout` não derruba uma consulta presa em
  `ClientWrite`.** Nesse estado, o banco espera o cliente ler o resultado.
  Shridhar Khanal, da consultoria Stormatics, congelou o `psql` num teste com as
  versões 16 a 19: o limite de tempo disparou, mas só fez efeito quando o
  cliente voltou a ler. O `pg_cancel_backend()` também não resolveu; o
  `pg_terminate_backend()` encerrou a sessão. Para fechar essas conexões sem
  intervenção, ele aponta o `tcp_user_timeout`, bem acima de qualquer pausa
  normal do cliente, ou o `query_timeout` do PgBouncer. Fonte:
  [Stormatics](https://stormatics.tech/blogs/postgresql-clientwrite-statement-timeout).

- **Mantenedor das man pages do Linux para por falta de patrocínio.** Alejandro
  Colomar cuida dos manuais que o comando `man` mostra sobre o kernel e a
  biblioteca C. Em mensagem de 25 de dezembro, ele disse que os patrocinadores
  caíram de cinco para três e que vai parar "temporária e indefinidamente". A
  pausa inclui o shadow, projeto das ferramentas de usuários e senhas. Ele
  procura empresas interessadas em financiar o trabalho. Fontes:
  [mensagem de Colomar](https://lwn.net/ml/all/ay2sbs7hA4yy04_x%40devuan/) e
  [LWN](https://lwn.net/Articles/1116771/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 65345
source_urls:
  - https://forum.ansible.com/t/galaxy-ansible-com-currently-down/47041
  - https://www.stepsecurity.io/blog/ansible-galaxy-compromise-what-we-verified-how-to-check-exposure
  - https://lava.security/blog/ansible-galaxy-compromise
  - https://thehackernews.com/2026/12/hackers-breached-ansible-galaxy-and.html
  - https://www.openssh.org/releasenotes.html
  - https://safedep.io/blog/oh-my-pi-roboomp-memory
  - https://threat.exposed/pushing-to-main-from-an-unmerged-pr-in-oh-my-pi
  - https://threat.exposed/poisoning-roboomp-notes-from-an-unmerged-pr-to-run-code-in-ci
  - https://github.com/can1357/oh-my-pi/pull/24755
  - https://netflixtechblog.com/from-nine-hours-to-one-rethinking-how-netflix-runs-machine-learning-on-its-catalog-3c697eeed4e4
  - https://www.stratosphereips.org/blog/2026/12/26/hunting-for-the-worm
  - https://archive.org/details/morris_worm_source_code_release
  - https://github.com/mailcow/mailcow-dockerized/releases/tag/2026-12b
  - https://thehackernews.com/2026/12/mailcow-warns-of-attacks-targeting-sogo.html
  - https://www.papercut.com/kb/Main/papercut-ng-mf-security-bulletin-29-dec-2026/
  - https://support.claude.com/en/articles/19289096-removing-a-fraud-prevention-test-from-claude
  - https://blog.gitea.com/release-of-29.0.0/
  - https://download.samba.org/pub/rsync/NEWS
  - https://fastapi.tiangolo.com/tutorial/mcp/
  - https://github.com/fastapi/fastapi/releases/tag/0.169.0
  - https://www.tabnews.com.br/te2sr/google-play-vai-barrar-atualizacoes-sem-suporte-a-16-kb-em-fevereiro-de-2027-como-verificar-o-seu-app
  - https://developer.android.com/guide/practices/page-sizes
  - https://stormatics.tech/blogs/postgresql-clientwrite-statement-timeout
  - https://lwn.net/ml/all/ay2sbs7hA4yy04_x%40devuan/
  - https://lwn.net/Articles/1116771/
-->
