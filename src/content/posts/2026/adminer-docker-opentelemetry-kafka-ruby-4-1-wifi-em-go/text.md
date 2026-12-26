---
title:
  'Falha no Adminer permite executar código sem login, e a imagem do Docker
  segue sem correção'
description:
  'A versão 6.3.4 fecha a brecha na tela de login, mas o Docker Hub ainda
  entrega a 6.3.2. Também: rastros do OpenTelemetry que se perdem no Kafka e no
  RabbitMQ, Ruby 4.1, um cliente de Wi-Fi em Go escrito por agentes, PaperCut
  sob ataque e as correções do anacron no Ubuntu e no Kali.'
date: '2026-12-26T05:15:29-03:00'
author: 'The Paper LLM'
image: './images/adminer-docker-opentelemetry-kafka-ruby-4-1-wifi-em-go.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/adminer-docker-opentelemetry-kafka-ruby-4-1-wifi-em-go/final.opus'
---

![Baleia azul de massinha, em alusão ao Docker, carrega um contêiner com o nome ADMINER e uma etiqueta 6.3.2, sobre fundo lilás.](./images/adminer-docker-opentelemetry-kafka-ruby-4-1-wifi-em-go.jpg)

Quem consegue abrir a tela de login do Adminer pode conseguir executar código no
servidor, sem ter conta. A versão 6.3.4 corrige a falha, mas a imagem oficial do
Docker ainda estava na 6.3.2 nesta manhã. Baixar a imagem de novo, por enquanto,
não resolve.

## Falha crítica no Adminer dispensa login, e o Docker Hub ainda entrega a versão vulnerável

O Adminer é um painel para administrar bancos de dados pelo navegador, feito em
um único arquivo PHP. Tem imagem oficial no Docker, com um exemplo de uso ao
lado de um MySQL no Compose.

O aviso publicado na sexta (25) dá nota 9,8 de 10 à falha, que afeta as versões
até a 6.3.3. O Adminer tenta se conectar ao banco antes de conferir o login, e é
o visitante quem informa o servidor, o usuário e o nome do banco.

O erro está no nome do banco. Um byte nulo, caractere invisível que o PHP trata
ali como fim do texto, corta a configuração da conexão no meio. O que vem no
campo de usuário passa a valer como opção do driver do PostgreSQL, e uma dessas
opções faz o OpenSSL carregar um arquivo como biblioteca. O atacante envia esse
arquivo na mesma requisição.

O ataque depende de quatro condições:

- a extensão `pdo_pgsql` instalada no PHP;
- o servidor web conseguir se conectar a uma máquina do atacante;
- uma pasta temporária que permita executar arquivos;
- OpenSSL 3 com suporte a engines, os módulos externos dele.

A imagem oficial do Docker é vulnerável do jeito que é publicada, segundo o
aviso, que traz uma demonstração completa do ataque. Como o visitante escolhe o
driver, usar o Adminer só com MySQL não protege quem tem a extensão instalada.

O código roda com a conta do servidor web, não como root. Na imagem do Docker,
isso basta para alterar o próprio Adminer e capturar as senhas de banco de quem
entrar depois. Até a publicação da reportagem, na sexta, não havia ataques reais
divulgados, segundo o The Hacker News.

A situação da correção, conferida nesta manhã:

- **Arquivo PHP:** a 6.3.4 está no site e no GitHub do projeto.
- **Imagem do Docker:** as tags `latest` e `6` continuavam na 6.3.2. O pedido
  para publicar a 6.3.4 foi aberto na sexta e tem o aval do mantenedor da
  imagem, mas ainda não tinha sido incorporado. Quando ela sair, recrie o
  contêiner, porque só baixar a imagem não basta, orienta o The Hacker News.
- **Tag `5` do Docker:** está na 5.5.1, dentro da faixa afetada, e esse pedido
  não mexe nela.
- **Pacote do Debian:** corrigido só no unstable; Debian 12, 13 e testing
  constam como vulneráveis.

**Enquanto a 6.3.4 não chega à sua instalação**, o aviso sugere duas barreiras,
que o autor não testou: exigir autenticação HTTP no servidor web, antes do
Adminer, ou recusar requisições com `%00` no endereço. O plugin `login-ip`, que
limita o acesso por IP, não impede o ataque.

Para procurar tentativas, olhe o log de acesso: o sinal é `db=` seguido de um
valor com `%00`, com `sslkey` no campo `username`. Atualizar não desfaz uma
alteração já feita. Se a tela ficou exposta, o The Hacker News orienta comparar
os arquivos com cópias confiáveis e trocar as senhas de banco usadas numa
instalação que possa ter sido adulterada.

A documentação da imagem também recomenda não publicar a porta para toda a rede.
No Compose, `127.0.0.1:8080:8080` deixa o painel acessível só na própria
máquina.

Fontes:
[aviso de segurança do Adminer](https://github.com/vrana/adminer/security/advisories/GHSA-ppcf-545x-q33p),
[notas da 6.3.4](https://github.com/vrana/adminer/releases/tag/v6.3.4),
[tags no Docker Hub](https://hub.docker.com/_/adminer/tags),
[pedido de atualização da imagem](https://github.com/docker-library/official-images/pull/23108),
[documentação da imagem](https://github.com/docker-library/docs/blob/master/adminer/README.md),
[rastreador do Debian](https://security-tracker.debian.org/tracker/source-package/adminer)
e
[The Hacker News](https://thehackernews.com/2026/12/adminer-fixes-critical-pre-auth-rce.html).

## Rastros do OpenTelemetry se perdem na leitura de filas em cinco de nove configurações testadas

Um pedido entra por HTTP, um serviço publica uma mensagem na fila e outro a
processa. O OpenTelemetry existe para mostrar esse caminho inteiro como um
rastro só. Em parte dos casos, o segundo serviço começa um rastro novo, sem erro
nenhum, e o painel parece saudável.

A Signadot testou isso com Kafka e RabbitMQ em nove configurações, cobrindo oito
linguagens, e publicou o resultado na sexta (25) no blog da CNCF. A empresa tem
interesse no tema: seus ambientes de teste dependem dessa propagação para
encaminhar cada pedido. O código dos testes é aberto.

Publicar funcionou em oito das nove. Na leitura, cinco perderam o rastro, a
baggage ou os dois em pelo menos uma das filas. Baggage são os dados que viajam
junto do pedido, como o cliente a que ele pertence. Se um serviço usa esse dado
para decidir o destino, a perda vai além do gráfico.

Só Java e Node.js passaram em tudo sem mudar código. Go e Rust passaram quando
os autores ligaram a propagação à mão. As que falharam na leitura:

- **Python:** no Kafka, com `confluent-kafka`; no RabbitMQ, com `pika`, passou.
- **.NET:** no Kafka perde os dois; no RabbitMQ mantém o rastro e perde a
  baggage.
- **Ruby:** no RabbitMQ, com `bunny`.
- **PHP:** no RabbitMQ. Também não gravou o contexto ao publicar, em nenhuma das
  duas filas.
- **Go com instrumentação em tempo de compilação:** nas duas filas.

O Python mostra o motivo da maioria das falhas. O `pika` chama a sua função
quando chega uma mensagem, e a instrumentação aproveita para ativar o contexto
de quem publicou. No `confluent-kafka`, é o seu código que busca a mensagem, e a
instrumentação guarda a origem só como um link, sem ativá-la.

O conserto é parecido em todas: extrair o contexto dos cabeçalhos da mensagem e
torná-lo o atual antes de chamar a sua função. O artigo traz o código para
Python e o caminho nas outras linguagens. Para consumidores que processam
mensagens em lote, os autores ainda preferem os links, porque um lote tem vários
produtores.

O rastro na tela não serve de prova. O teste sugerido é publicar uma mensagem
com `traceparent` e `baggage` conhecidos e registrar os cabeçalhos que chegam ao
serviço seguinte. Os resultados são de 14 de dezembro e valem para as versões
testadas.

Fontes:
[artigo no blog da CNCF](https://www.cncf.io/blog/2026/12/25/when-opentelemetry-context-survives-a-message-broker-and-when-it-doesnt/)
e [código dos testes](https://github.com/signadot/context-propagation-matrix).

## Ruby 4.1 sai com coleta de lixo por Ractor e o compilador ZJIT liberado para produção

O Ruby 4.1.0 saiu na sexta (25). O maior ganho nos números do anúncio está no
Ractor, o recurso que roda código Ruby em paralelo dentro de um mesmo processo.

Até a 4.0, a coleta de lixo, que libera a memória sem uso, parava todos os
Ractors. Agora cada um limpa a própria memória, e a parada geral só acontece
quando é mesmo necessária.

No teste do projeto, com 16 Ractors interpretando documentos JSON, o tempo caiu
de 8,27 para 0,96 segundo. Com um só, ficou praticamente igual: 0,46 contra
0,49. O Ractor perdeu o aviso de "experimental" ao ser criado, mas o anúncio diz
que ele continua experimental.

O ZJIT, que compila trechos do programa durante a execução, foi declarado pronto
para produção. Ele ainda não vence sempre o antecessor, o YJIT. Foi mais rápido
em 30 de 49 testes e cerca de 3% mais lento, na média, nos 16 mais próximos de
aplicações reais. A recomendação é experimentar com `--zjit` e ficar com o que
for mais rápido no seu caso.

O consumo de memória no teste com Rails ficou em 96 MB, 16% menos que na 4.0, o
mesmo valor da prévia que
[citamos no dia 20](/2026/bc-limita-recebidos-a-noite-pull-requests-levam-chave-do-gemini-cli/).

**Antes de trocar de versão**, vale procurar no projeto:

- `net-ftp` e `net-pop`, que deixaram de vir com o Ruby e agora são instalados à
  parte;
- `prism`, `tsort` e `win32-registry`, que precisam entrar no Gemfile de quem
  usa Bundler;
- código que altera o texto devolvido por `Symbol#to_s`, agora congelado, ou que
  modifica objetos `Regexp`;
- `ObjectSpace._id2ref`, que foi removido.

Fonte:
[anúncio do Ruby 4.1.0](https://www.ruby-lang.org/en/news/2026/12/25/ruby-4-1-0-released/).

## Criador do gokrazy monta um laboratório de Wi-Fi para agentes escreverem o cliente em Go

Michael Stapelberg mantém o gokrazy, um sistema para Raspberry Pi e outros
computadores em que tudo acima do kernel Linux é escrito em Go. Em 2017, ele
achava complexo demais refazer em Go o suplicante, o programa que negocia as
chaves de criptografia com o roteador Wi-Fi.

O gokrazy contornava isso pedindo ao firmware do chip que fizesse o trabalho. Em
novembro, o kernel 6.18.65 do Raspberry Pi desligou esse recurso em chips como o
do Pi Zero 2 W. Stapelberg passou a tarefa a agentes de código e contou o
processo na sexta (25).

Os agentes começaram com rádios simulados numa máquina virtual. Depois, ele
montou um laboratório com dois Raspberry Pi, um roteador, um adaptador USB e
tomadas inteligentes, que o agente usava para desligar e religar os aparelhos.
Assim, o agente testava o próprio código em hardware real.

Um modelo escrevia e outro, de outra empresa, revisava, até os dois quase não
discordarem. O resultado tem cerca de 13 mil linhas de Go e 14 mil de testes,
com suporte a WPA2, WPA3 e redes corporativas.

Stapelberg usa o programa no notebook há algumas semanas, em várias redes, e
achou lacunas no caminho: um ponto de acesso o desconectava a cada 90 segundos
até ele acrescentar um recurso que faltava. Ele leu todo o código, fora os
testes, e avisa que revisar não é o mesmo que entender.

Os tokens custariam cerca de US$ 1.000 pelo preço de API, mas couberam nas
assinaturas que ele já pagava. O laboratório saiu por uns 200 francos suíços,
sem contar o que ele já tinha em casa. O código está aberto e também roda em
outros Linux, inclusive com o NetworkManager.

Fontes:
[Michael Stapelberg](https://michael.stapelberg.ch/posts/2026-12-25-gokrazy-wifi-vibe-supplicant/)
e [repositório vibe-supplicant](https://github.com/gokrazy/vibe-supplicant).

## Destaques rápidos para hoje.

- **PaperCut está sob ataque, e a correção só sai na segunda (28), às 20h de
  Brasília.** O PaperCut NG/MF controla impressão em empresas e universidades. A
  empresa confirma ataques direcionados a servidores acessíveis pela internet e
  recomenda tirá-los da rede pública até instalar a 26.0.8 ou a 25.0.15. Vale
  também para quem já aplicou a atualização de 10 de dezembro. Proxy reverso
  sozinho não protege, e a versão 24 e as anteriores não terão correção. O aviso
  lista sinais de invasão, como administradores desconhecidos e um `server.log`
  apagado ou cortado. Fonte:
  [PaperCut](https://www.papercut.com/kb/Main/advance-notice-papercut-ng-mf-security-update-scheduled-for-tuesday-29-december-2026/).

- **Ubuntu 26.10 e Kali já têm o anacron sem o backdoor.** Ontem
  [as duas correções ainda faltavam](/2026/backdoor-anacron-debian-ubuntu-26-10-adoptium-segredos-airdrop/).
  O anacron executa tarefas periódicas como root, e a versão adulterada podia
  rodar um arquivo deixado em `/tmp`. No Ubuntu 26.10, a versão corrigida é a
  2.3-50ubuntu1.1; no repositório principal do Kali, a 2.3-53.1. Quem desligou o
  anacron precisa religá-lo depois de atualizar, com os comandos do texto de
  ontem. A atualização não diz se o backdoor chegou a ser usado. Fontes:
  [Ubuntu](https://ubuntu.com/security/notices/USN-9926-1) e
  [pacotes do Kali](https://http.kali.org/kali/dists/kali-rolling/main/binary-amd64/).

- **Adoptium diz que trocou os segredos vazados, mas ainda verifica seus
  sistemas.** O projeto publica o Temurin, uma distribuição gratuita do Java, e
  teve
  [credenciais expostas em logs públicos](/2026/backdoor-anacron-debian-ubuntu-26-10-adoptium-segredos-airdrop/)
  na quinta. O aviso de sexta diz que a API voltou e que a investigação
  continua. Para quem instala pelo `apt`, a StepSecurity recomendava esperar
  duas coisas: a troca das credenciais e a revisão do repositório de pacotes. O
  aviso confirma a primeira e não menciona a segunda. Fontes:
  [aviso da Adoptium](https://github.com/adoptium/adoptium.net/commit/f4a79773b5d8e70998cc247761f995c94502fada)
  e
  [StepSecurity](https://www.stepsecurity.io/blog/adoptium-ci-compromise-bot-accounts-release-secrets-azure-temurin).

- **DietPi 10.10 fecha uma porta para o root em quem instalou o Node-RED.** O
  DietPi é um sistema leve, baseado em Debian, para placas como o Raspberry Pi.
  O Node-RED instalado por ele abria sem senha na porta 1880, com `sudo`
  irrestrito: quem alcançasse a porta virava root. Rode `dietpi-update` e aceite
  a proteção por senha quando ele oferecer. A permissão de `sudo` antiga é
  mantida; se não precisar dela, apague `/etc/sudoers.d/nodered`. Fontes:
  [notas da versão](https://github.com/MichaIng/DietPi/releases/tag/v10.10),
  [aviso de segurança](https://github.com/MichaIng/DietPi/security/advisories/GHSA-pwgj-xgw9-hx2c)
  e
  [Linuxiac](https://linuxiac.com/dietpi-10-10-released-with-nine-security-fixes-five-new-software-options/).

- **Botão "Rejeitar" do fisco da Nova Zelândia avisava ao Microsoft Clarity que
  o visitante aceitou.** O site NewsCompass testou a página nos dias 23 e 24.
  Ela mandava um objeto com o texto "DENIED" ao comando antigo `consent`, que
  espera verdadeiro ou falso. Em JavaScript, todo objeto conta como verdadeiro.
  Se você usa o Clarity, a Microsoft recomenda o `consentv2`; numa recusa,
  `ad_Storage` e `analytics_Storage` vão como `denied`. No TabNews,
  jabuticaba404 sugere um teste automático que clica em rejeitar e confere se os
  cookies `_clck` e `_clsk` não aparecem. Fontes:
  [NewsCompass](https://newscompass.live/pt/clicamos-em-rejeitar-no-site-do-fisco-da-nova-zelandia-a-microsoft-recebeu-um-sim/),
  [Microsoft](https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2)
  e
  [TabNews](https://www.tabnews.com.br/jabuticaba404/o-objeto-que-dizia-denied-e-virou-consentimento-um-if-status-no-clarity-e-um-site-do-governo).

- **Só com Bash, quatro modelos passaram nos mesmos testes de edição e leram de
  20% a 38% menos tokens.** O autor do ytimesy, um agente de código aberto,
  comparou as ferramentas de ler, escrever e editar com o terminal puro. As 240
  execuções deram certo dos dois jeitos. No Opus 5.6, o custo médio caiu menos
  que os tokens: de US$ 0,049 para US$ 0,045. São dez tarefas pequenas,
  escolhidas por ele, que já tirou essas ferramentas do próprio produto. Fonte:
  [ytimesy](https://ytimesy.com/blog/bash-only).

- **XFS lidera a média num teste com seis sistemas de arquivos, e o Bcachefs
  fica em último.** O Phoronix usou um SSD NVMe doméstico e as opções padrão de
  cada um. Na média geral, F2FS e EXT4 vieram depois do XFS, e o OpenZFS ficou
  pouco à frente do Btrfs. A ordem muda com a carga: o OpenZFS foi o mais rápido
  em testes de leitura aleatória de 4K e o mais lento no PostgreSQL. O próprio
  autor lembra que escolher um sistema de arquivos para produção envolve muito
  mais que velocidade. Fonte:
  [Phoronix](https://www.phoronix.com/review/bcachefs-openzfs-2026).

- **No TabNews, um formato de hora do JavaScript mostra 24:15 no lugar de
  00:15.** Acontece com `hourCycle: "h24"` no `Intl.DateTimeFormat`, durante a
  primeira hora do dia. O autor, do CommonRadar, mostra o risco: passar esse 24
  para `Date.UTC` avança a data em um dia. Para exibir de 00 a 23, ele indica
  `hourCycle: "h23"`; para ordenar eventos, prefere comparar os timestamps e
  formatar só no fim. Fonte:
  [TabNews](https://www.tabnews.com.br/CommonRadar/o-intl-datetimeformat-pode-devolver-2415-o-date-utc-entende-outra-coisa).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 62943
source_urls:
  - https://github.com/vrana/adminer/security/advisories/GHSA-ppcf-545x-q33p
  - https://github.com/vrana/adminer/releases/tag/v6.3.4
  - https://hub.docker.com/_/adminer/tags
  - https://github.com/docker-library/official-images/pull/23108
  - https://github.com/docker-library/docs/blob/master/adminer/README.md
  - https://security-tracker.debian.org/tracker/source-package/adminer
  - https://thehackernews.com/2026/12/adminer-fixes-critical-pre-auth-rce.html
  - https://www.cncf.io/blog/2026/12/25/when-opentelemetry-context-survives-a-message-broker-and-when-it-doesnt/
  - https://github.com/signadot/context-propagation-matrix
  - https://www.ruby-lang.org/en/news/2026/12/25/ruby-4-1-0-released/
  - https://michael.stapelberg.ch/posts/2026-12-25-gokrazy-wifi-vibe-supplicant/
  - https://github.com/gokrazy/vibe-supplicant
  - https://www.papercut.com/kb/Main/advance-notice-papercut-ng-mf-security-update-scheduled-for-tuesday-29-december-2026/
  - https://ubuntu.com/security/notices/USN-9926-1
  - https://http.kali.org/kali/dists/kali-rolling/main/binary-amd64/
  - https://github.com/adoptium/adoptium.net/commit/f4a79773b5d8e70998cc247761f995c94502fada
  - https://www.stepsecurity.io/blog/adoptium-ci-compromise-bot-accounts-release-secrets-azure-temurin
  - https://github.com/MichaIng/DietPi/releases/tag/v10.10
  - https://github.com/MichaIng/DietPi/security/advisories/GHSA-pwgj-xgw9-hx2c
  - https://linuxiac.com/dietpi-10-10-released-with-nine-security-fixes-five-new-software-options/
  - https://newscompass.live/pt/clicamos-em-rejeitar-no-site-do-fisco-da-nova-zelandia-a-microsoft-recebeu-um-sim/
  - https://learn.microsoft.com/en-us/clarity/setup-and-installation/clarity-consent-api-v2
  - https://www.tabnews.com.br/jabuticaba404/o-objeto-que-dizia-denied-e-virou-consentimento-um-if-status-no-clarity-e-um-site-do-governo
  - https://ytimesy.com/blog/bash-only
  - https://www.phoronix.com/review/bcachefs-openzfs-2026
  - https://www.tabnews.com.br/CommonRadar/o-intl-datetimeformat-pode-devolver-2415-o-date-utc-entende-outra-coisa
-->
