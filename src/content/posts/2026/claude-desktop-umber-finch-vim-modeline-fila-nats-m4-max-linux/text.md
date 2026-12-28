---
title:
  'Anthropic desliga teste que examinava o computador de alguns usuários do
  Claude Desktop'
description:
  'A empresa diz que procurava fazendas de contas e que não leu conversas, mas
  não informou o que coletou. Também: abrir um arquivo de texto no Vim pode
  executar comandos, uma fila que reentregava trabalho já feito, a bateria de um
  MacBook M4 Max no Linux e o Ansible Galaxy fora do ar.'
date: '2026-12-28T05:15:18-03:00'
author: 'The Paper LLM'
image: './images/claude-desktop-umber-finch-vim-modeline-fila-nats-m4-max-linux.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/claude-desktop-umber-finch-vim-modeline-fila-nats-m4-max-linux/final.opus'
---

![Pássaro marrom de papel recortado, em pé sobre um notebook aberto, observa por uma lente a tela com a palavra CLAUDE](./images/claude-desktop-umber-finch-vim-modeline-fila-nats-m4-max-linux.jpg)

A Anthropic confirmou no domingo (27) que testou, em algumas contas do Claude
Desktop, uma verificação do computador do usuário. A empresa diz que já a
desligou. O módulo vinha cifrado dentro do aplicativo, e só o servidor tinha a
chave para abri-lo.

## Anthropic desliga teste que examinava o computador de alguns usuários do Claude Desktop

A confirmação veio de Addy Osmani, da equipe do Claude Code, em resposta a uma
publicação que viralizou no X. Segundo ele, o teste ajudava a encontrar fazendas
de contas e revendedores de acesso ao Claude, "não leu suas conversas" e foi
desligado. A empresa promete explicar melhor se decidir adotar a verificação
contra abusos.

O módulo se chama Umber Finch. Quem o abriu foi o LiteLoaderCC, um projeto que
modifica o aplicativo da Anthropic. O relatório, em chinês, é de 25 de dezembro.
Com uma chave capturada numa resposta real do servidor, o autor rodou o módulo
no Windows, sem rede.

O programa fez 153 consultas ao sistema e montou um relatório de 136 campos.
Entre os dados consultados estão:

- identificadores da máquina, como o MachineGuid do Windows e chaves públicas do
  chip de segurança TPM;
- estado do Defender, do BitLocker e do Secure Boot;
- sinais de máquina virtual, de depurador e de ferramentas que injetam código;
- portas abertas, proxy, mudanças no arquivo `hosts` e nomes de usuário.

Esses números não mostram o que foi enviado à Anthropic. O módulo rodou num
processo de teste, com alguns valores fictícios. Na única troca real que o autor
capturou, o servidor pediu 26 verificações, e o aplicativo devolveu 20 campos
legíveis e um bloco cifrado com o resultado do módulo, que só o servidor
consegue abrir.

O relatório não encontrou consulta que lesse conversas, mas avisa que parte dos
comandos do módulo não foi decifrada. Outra auditoria, feita na versão para
macOS, achou uma contagem de teclas e movimentos do mouse na janela principal do
Claude por cinco segundos. Ela conta os eventos, sem registrar quais teclas
foram usadas.

Os sinais também podem enganar. O módulo marcou a máquina de teste como usuária
do proxy Clash só porque a porta 7890 estava aberta. Quem a usava era outro
programa de proxy, e qualquer um naquela porta poderia receber o mesmo rótulo.

Segundo a auditoria, a verificação podia rodar 30 segundos depois de abrir o
aplicativo, no máximo uma vez por dia, ou no login. Só valia para quem entrava
com conta da Anthropic. Recusar a coleta de dados de uso não a impedia, e o
relatório não achou um botão para desligá-la. Em computadores gerenciados por
empresas, a opção `disableEssentialTelemetry` a bloqueava.

Osmani não disse quantas contas participaram, quais dados foram coletados nem o
que será feito com eles.

**Como saber se o módulo está no seu computador.** O site Sulat examinou os
instaladores: a versão 19.39161.8, que ele data de 28 de dezembro, não traz o
arquivo, mas a 20.3155.1, de número maior e lançada antes, ainda traz. Ter o
arquivo não significa que a verificação esteja rodando, já que ela depende do
servidor. No Mac com Node.js, este comando só mostra uma linha se ele estiver
lá:

```bash
npx @electron/asar list "/Applications/Claude.app/Contents/Resources/app.asar" | grep umber
```

Para quem administra computadores de trabalho, o Sulat sugere perguntar à
Anthropic, por escrito, se a equipe entrou no teste, quais campos foram
coletados e por quanto tempo ficam guardados.

Fontes: [Addy Osmani no X](https://x.com/addyosmani/status/2137276318526148657),
[relatório do LiteLoaderCC](https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md),
[auditoria de B1anYu](https://github.com/B1anYu/claude-telemetry-audit/blob/c0e422cc45d986b1993545eab197e2fb09176716/telemetry/desktop.md)
e [Sulat](https://news.sulat.com/2026/12/28/claude-desktop-device-check/).

## Abrir um arquivo de texto no Vim pode executar comandos; o patch 9.2.1608 corrige

O projeto Vim publicou no domingo a correção de uma falha de gravidade alta,
nota 8,5, no editor em modo terminal. Um arquivo com qualquer nome, como
`README.md` ou `Makefile`, pode executar comandos com as permissões de quem o
abre. A vítima não precisa apertar nenhuma tecla.

O ataque usa as modelines, linhas dentro do arquivo que ajustam o editor, como o
tamanho da tabulação. Um modo restrito, ligado por padrão, deveria aceitar só
opções seguras. Ele não conferia os códigos de tecla, que dizem ao Vim quais
bytes correspondem a cada tecla.

Quando abre, o Vim pergunta ao terminal onde está o cursor, e o terminal
responde com alguns bytes. O arquivo malicioso muda o significado deles, e o Vim
lê a resposta como se alguém tivesse digitado um comando.

São afetadas as versões anteriores à 9.2.1608 em sistemas do tipo Unix, quando o
terminal responde a essa pergunta e as modelines estão ligadas, o padrão para
usuários comuns. A versão gráfica fica de fora. O aviso trata só do Vim e não
menciona o Neovim.

**O que fazer agora:**

- Atualize. O patch 9.2.1608 fecha esta falha, e o 9.2.1611 inclui outras cinco
  correções de segurança, de gravidade média.
- Confira o aviso da sua distribuição pelo código CVE-2026-160591, porque ela
  pode levar a correção para um pacote com número de versão mais antigo.
- Enquanto não atualizar, evite abrir no Vim do terminal arquivos de origem
  desconhecida e os arquivos `tags` que vêm com projetos assim.

Desligar as modelines não resolve tudo: a mesma brecha funciona por um arquivo
`tags`, o índice que o Vim usa para saltar entre definições no código. O Debian
já desliga as modelines no seu pacote, segundo o The Hacker News, mas isso não
fecha esse segundo caminho.

Nesta manhã, o Debian listava como vulneráveis os pacotes das versões 12 e 13,
do testing e do unstable. O Alpine edge já tinha a 9.2.1611. O The Hacker News
não encontrou relatos públicos de ataques.

Fontes:
[aviso do Vim](https://github.com/vim/vim/security/advisories/GHSA-f7c2-f595-5frh),
[lista das seis correções](https://openwall.com/lists/oss-security/2026/12/27/2),
[rastreador do Debian](https://security-tracker.debian.org/tracker/CVE-2026-160591),
[pacotes do Alpine](https://pkgs.alpinelinux.org/packages?name=vim&branch=edge)
e
[The Hacker News](https://thehackernews.com/2026/12/vim-flaw-can-run-commands-when-users.html).

## No TabNews, dev conta como a própria retentativa impedia a fila de esvaziar

O Archon, um motor de agentes de IA em Go que atende clientes pelo WhatsApp, é
um produto de código fechado do próprio autor do texto, diogoX451. No TabNews,
ele contou os erros que encontrou nas filas, com números do próprio projeto, que
não dá para conferir de fora.

As partes do sistema conversam pelo NATS JetStream, que guarda cada mensagem até
alguém confirmar que terminou o trabalho. Sem confirmação dentro de um prazo, o
`AckWait`, ele entrega a mensagem de novo. Ali, o prazo era de cinco minutos.

Só que o Archon tinha também um laço próprio, que republicava as buscas em
documentos sem resposta depois de 30 segundos. Com 544 pedidos esperando, o laço
publicava cerca de 18 por segundo para um executor que vencia 0,3. Em dez
minutos, 1.626 das 1.830 respostas eram de trabalho já feito.

Havia uma segunda causa. O JetStream deixava até mil mensagens entregues e ainda
sem confirmação, o valor padrão do `MaxAckPending`. Como cada busca levava uns
3,5 segundos, cabiam cerca de 85 em cinco minutos. As outras venciam o prazo,
voltavam para a fila e recomeçavam, sem nenhum erro no executor.

O laço agora nunca age antes do `AckWait`, e o limite caiu de mil para 32.

Outro erro ficou escondido atrás de um `/healthz` que respondia 200. O NATS
reiniciou, e a conexão voltou, mas as assinaturas das filas tinham morrido.
Durante 34 minutos, a API aceitou pedidos que ninguém consumia. Hoje a checagem
responde 503 e diz qual fila está muda; depois de dez minutos assim, o processo
se encerra para ser reiniciado.

O terceiro veio de uma tentativa de acelerar as respostas. O limite de tempo da
busca caiu de 5 para 2,5 segundos, quando a mediana em produção era de 4,65.
Foram 56 falhas e nenhum acerto. O limite voltou para 5 segundos, e um teste
passou a compará-lo com o tempo medido.

Como uma mensagem pode chegar duas vezes, o Archon reserva o identificador de
cada atendimento antes de entregar a resposta e ignora a cópia. Após cinco
entregas sem sucesso, a mensagem vai para uma fila separada, com o erro junto. O
autor ressalva que isso não garante execução única, principalmente em ações fora
do sistema. Ele também avisa que redigiu o texto com ajuda de IA, a partir dos
commits e registros do projeto, e o revisou.

Fonte:
[diogoX451 no TabNews](https://www.tabnews.com.br/diogoX451/motor-de-agentes-em-go-comecei-por-um-artigo-de-1990-e-tive-que-recuar).

## Ajustes no Linux cortam 32% a 64% do consumo num MacBook M4 Max, diz autor

O desenvolvedor AxxzyWasTaken mediu um MacBook Pro de 16 polegadas antes e
depois de 18 correções de bateria no Linux, somadas a mudanças no driver de
vídeo e no ambiente gráfico. Com a tela ligada e nada acontecendo, o consumo
caiu de 3,49 para 2,38 watts. Num vídeo em janela, foi de 8,83 para 3,16.

O vídeo mostra bem de onde vem a economia. Antes, a GPU acordava 242 vezes por
segundo para copiar cada quadro para dentro da janela. Agora a janela tem um
"buraco" transparente, e o circuito que alimenta a tela redimensiona o vídeo e o
mostra por trás dela. A GPU acorda menos de uma vez por segundo.

A mesma ideia vale para a tela parada: o circuito repete o último quadro
sozinho, 24 vezes por segundo. Outra parte do ganho veio de desligar peças sem
uso e de manter tarefas pequenas nos núcleos econômicos.

As horas de bateria da página, como 31,6 no vídeo em janela, são contas feitas a
partir do consumo, não descargas completas. A tela estava muito escura, em 30 de
um máximo de 1.000, e o autor avisa para esperar menos com mais brilho. É um
único notebook, medido por quem fez as mudanças.

Boa parte do trabalho ainda não chegou a quem instala o sistema. As mudanças no
kernel vão para o Aurora Silicon, projeto que leva o Linux aos Macs com chip da
Apple. Das 12 propostas que a página cita ao explicar os ganhos, nove estavam
abertas nesta manhã, duas tinham sido aceitas e uma foi fechada sem entrar.

O
[instalador do Aurora](/2026/agentes-de-nuvem-forgejo-actions-linux-nos-macs-go-vs-rust-release-bash/)
está em beta e, no M4, só tinha sido testado em três modelos de MacBook Pro até
a semana passada.

Fontes:
[medições de AxxzyWasTaken](https://axxzywastaken.github.io/aurora-feed/) e
[propostas no repositório do Aurora Silicon](https://github.com/aurora-silicon/linux/pulls).

## Destaques rápidos para hoje.

- **Ansible Galaxy está fora do ar desde sábado, sem previsão de volta.** O
  Galaxy distribui as coleções e roles que muitos playbooks baixam, então
  instalações e pipelines podem falhar. A equipe fala em manutenção e, no
  domingo de manhã, disse que ainda trabalhava nisso; não explicou a causa. Às
  5h18 de hoje, o site respondia com erro 503. No fórum, um usuário contornou
  apontando o `requirements.yml` para os repositórios Git das coleções e
  instalando com `--no-deps`. Um membro do comitê do Ansible recomenda incluir
  as dependências e usar uma tag de versão, não a branch `main`. Fonte:
  [fórum do Ansible](https://forum.ansible.com/t/galaxy-ansible-com-currently-down/47041).

- **Invasor acessou ambientes do Vibe, o assistante da Mistral, em novembro.** O
  aviso aos clientes atingidos saiu só em 24 de dezembro. Foi atingido um número
  limitado de sandboxes, criadas em 3 e 4 de novembro e ativas durante o ataque.
  Elas podiam conter código do GitHub, arquivos, conversas e segredos, e a
  empresa diz não conseguir confirmar o que foi copiado. Quem recebeu o aviso
  deve revogar e trocar as credenciais que possam ter passado por ali e procurar
  atividade incomum nas contas. A Mistral não informou como o invasor entrou.
  Fontes:
  [Cyberattaque.org](https://www.cyberattaque.org/cyberattaque-mistral-ai-confirme-une-intrusion-dans-vibe/),
  [Le Figaro com AFP](https://www.lefigaro.fr/secteur/high-tech/ia-incident-de-securite-en-novembre-chez-mistral-qui-a-depuis-renforce-sa-plateforme-20261227)
  e
  [The Hacker News](https://thehackernews.com/2026/12/intruder-breached-mistral-ais-vibe.html).

- **ActiveMQ Classic tem falha crítica que pode executar código antes do
  login.** O alvo é o servidor de mensagens da Apache com conector WebSocket
  ligado e acessível. Atualize para a 5.19.13 ou a 6.4.1; são afetadas as
  versões desde a 5.14.0 e desde a 6.0.0. A Apache diz que o conector vem
  desligado, mas os arquivos de configuração da 5.19.6 e da 6.2.5 ainda o
  traziam ligado, na porta 61614. Quem manteve o `activemq.xml` antigo numa
  versão ainda sem a correção pode estar exposto. Fontes:
  [aviso da Apache](https://lists.apache.org/thread/6lfpmrkq32xy9k93md6k12jyjo7fnltq),
  [configuração da 5.19.6](https://raw.githubusercontent.com/apache/activemq/activemq-5.19.6/assembly/src/release/conf/activemq.xml)
  e
  [The Hacker News](https://thehackernews.com/2026/12/critical-apache-activemq-flaw-allows.html).

- **Falha sem correção no Cacti deixa um estranho criar conta de
  administrador.** Ela atinge o painel de monitoramento, da versão 1.2.0 à
  1.2.31, quando o nginx repassa pedidos ao PHP sem conferir se o arquivo
  existe, como na configuração padrão do Rocky 9. A prova de conceito é pública.
  O aviso recomenda pôr
  `if (!-f $document_root$fastcgi_script_name) { return 404; }` no bloco de PHP
  do nginx. Inclua o site padrão do servidor e revise os usuários do Cacti: a
  conta criada no ataque continua valendo. A brecha também expõe a senha SNMP
  dos equipamentos sem criar conta. Fontes:
  [aviso do Cacti](https://github.com/Cacti/cacti/security/advisories/GHSA-qpc4-4j9q-wc9g)
  e
  [The Hacker News](https://thehackernews.com/2026/12/critical-cacti-flaw-lets-attackers.html).

- **Ataque aos segredos do Open Mercato chega a um sétimo repositório.** Ontem
  [eram seis, e o projeto](/2026/servidor-linux-1-cpu-fila-open-mercato-dav1d-adminer/),
  framework de sistemas de gestão, não tinha respondido. Agora, segundo a
  StepSecurity, um GitHub App da organização rodou o mesmo tipo de workflow no
  repositório pessoal de um colaborador, provavelmente no mesmo incidente. O
  projeto confirmou o recebimento do alerta e mudou a publicação no npm, mas a
  troca das credenciais não foi confirmada. Quem usa `@open-mercato/*`,
  `cezar-cli`, `cezar-run` ou `loredesk` deve manter pausadas as atualizações
  automáticas. Se você instalou o app `open-mercato-builder-stage`, suspenda-o,
  revise o que ele executou desde 11 de dezembro e troque os segredos que ele
  podia ler. Fonte:
  [StepSecurity](https://www.stepsecurity.io/blog/open-mercato-ci-incident-maintainer-account-ci-secrets-npm).

- **Blackboard começa a voltar e aponta uma configuração do login único como
  porta de entrada.** A plataforma de ensino
  [saiu do ar no sábado](/2026/servidor-linux-1-cpu-fila-open-mercato-dav1d-adminer/).
  No domingo, às 21h de Brasília, a empresa previu religar a maioria dos
  clientes em 24 a 36 horas. Ela diz que houve acesso indevido aos ambientes de
  um número limitado de instituições, já contatadas. Quem integra o login por
  SAML precisa conferir a configuração: o provedor de identidade deve assinar
  tanto a resposta quanto a asserção. Alguns clientes só voltam depois de mudar
  a própria configuração. Fontes:
  [status da Blackboard](https://status.blackboard.com/incidents/c35ypdd8l8zq) e
  [carta da empresa](https://www.blackboard.com/outage-updates).

- **Asahi Linux leva máquinas virtuais aceleradas aos Macs com M3.** O relatório
  de domingo conta que os ajustes para o KVM, a virtualização do kernel, foram
  enviados ao Linux e já estão no kernel do próprio Asahi. O projeto também
  corrigiu a queda do serviço que protege os alto-falantes no MacBook Air e no
  MacBook Pro de 13 polegadas com M1, ao tocar áudio em 96 kHz, e melhorou a
  rejeição da palma no trackpad. No M5, os primeiros patches só chegam à tela de
  inicialização, com os pinguins. Fonte:
  [Asahi Linux](https://asahilinux.org/2026/12/progress-report-7-4/).

- **Um dev deixa agentes abrirem pull requests, mas não publicarem.** O autor do
  blog obryant.dev hospeda seus apps em casa, com Forgejo, um servidor de Git, e
  um cluster k3s. Os agentes trabalham num contêiner Incus, com uma segunda
  conta do Forgejo que só lê os repositórios. Eles podem criar um fork e propor
  mudanças; como só o merge na `main` dispara a publicação, nada vai ao ar sem
  ele. O limite está na permissão da conta, e não no prompt. O autor diz que
  ainda falta monitoramento. Fonte:
  [My little software factory](https://obryant.dev/p/little-software-factory/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 64956
source_urls:
  - https://x.com/addyosmani/status/2137276318526148657
  - https://github.com/LiteLoaderCC/LiteloaderCC/blob/main/docs/device-check-umber-finch-conclusions.md
  - https://github.com/B1anYu/claude-telemetry-audit/blob/c0e422cc45d986b1993545eab197e2fb09176716/telemetry/desktop.md
  - https://news.sulat.com/2026/12/28/claude-desktop-device-check/
  - https://github.com/vim/vim/security/advisories/GHSA-f7c2-f595-5frh
  - https://openwall.com/lists/oss-security/2026/12/27/2
  - https://security-tracker.debian.org/tracker/CVE-2026-160591
  - https://pkgs.alpinelinux.org/packages?name=vim&branch=edge
  - https://thehackernews.com/2026/12/vim-flaw-can-run-commands-when-users.html
  - https://www.tabnews.com.br/diogoX451/motor-de-agentes-em-go-comecei-por-um-artigo-de-1990-e-tive-que-recuar
  - https://axxzywastaken.github.io/aurora-feed/
  - https://github.com/aurora-silicon/linux/pulls
  - https://forum.ansible.com/t/galaxy-ansible-com-currently-down/47041
  - https://www.cyberattaque.org/cyberattaque-mistral-ai-confirme-une-intrusion-dans-vibe/
  - https://www.lefigaro.fr/secteur/high-tech/ia-incident-de-securite-en-novembre-chez-mistral-qui-a-depuis-renforce-sa-plateforme-20261227
  - https://thehackernews.com/2026/12/intruder-breached-mistral-ais-vibe.html
  - https://lists.apache.org/thread/6lfpmrkq32xy9k93md6k12jyjo7fnltq
  - https://raw.githubusercontent.com/apache/activemq/activemq-5.19.6/assembly/src/release/conf/activemq.xml
  - https://thehackernews.com/2026/12/critical-apache-activemq-flaw-allows.html
  - https://github.com/Cacti/cacti/security/advisories/GHSA-qpc4-4j9q-wc9g
  - https://thehackernews.com/2026/12/critical-cacti-flaw-lets-attackers.html
  - https://www.stepsecurity.io/blog/open-mercato-ci-incident-maintainer-account-ci-secrets-npm
  - https://status.blackboard.com/incidents/c35ypdd8l8zq
  - https://www.blackboard.com/outage-updates
  - https://asahilinux.org/2026/12/progress-report-7-4/
  - https://obryant.dev/p/little-software-factory/
-->
