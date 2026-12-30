---
title:
  'ConfusedTCP pode derrubar servidores Linux pela rede, e Debian 12 e 13 ainda
  esperam a correção'
description:
  'Enquanto o kernel corrigido não chega, uma regra de firewall bloqueia os dois
  ataques possíveis na configuração padrão. Também: o PHP 8.2 perde o suporte
  amanhã e o PPA antigo do Ubuntu parou, o Kubernetes 1.38 grava mais gastando
  menos memória, e agentes de código tropeçam em bugs de interface de terminal.'
date: '2026-12-30T05:15:27-03:00'
author: 'The Paper LLM'
image: './images/confusedtcp-linux-php-8-2-ppa-kubernetes-1-38-tuibench.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/confusedtcp-linux-php-8-2-ppa-kubernetes-1-38-tuibench/final.opus'
---

![Tux, o pinguim do Linux, em recorte de papel, inclinado e com ar confuso, segura um envelope com o endereço 127.0.0.6 sobre fundo vermelho-coral](./images/confusedtcp-linux-php-8-2-ppa-kubernetes-1-38-tuibench.jpg)

Uma falha no kernel Linux permite que alguém de fora, sem login, derrube um
servidor que aceite IPv4 e IPv6 e tenha uma porta TCP aberta. Os kernels 7.4,
7.3.11 e 6.18.71 já trazem a correção. As séries 6.12, 6.6 e 6.1, usadas por
muitas distribuições, ainda não tinham patch ontem.

## ConfusedTCP: falha no Linux pode derrubar servidor pela rede, e Debian 12 e 13 seguem vulneráveis

A falha é a CVE-2026-157840, divulgada ontem por Juan Agustin Niccolini, que
também escreveu a correção. No teste dele, de uma VM na nuvem para outra, um
nginx padrão no Ubuntu 24.04 padrão levou o kernel a travar depois de 48
minutos.

O problema está em como o kernel trata um aviso de rede. Quando um pacote é
grande demais para o caminho, um roteador manda de volta uma mensagem ICMP
pedindo pacotes menores, com uma cópia do começo do pacote original. O kernel
usa essa cópia para achar a conexão que o enviou.

Conexões IPv6 guardam um endereço IPv4 de enfeite, 127.0.0.6, no campo onde
ficaria o verdadeiro. Um atacante pode forjar o aviso com esse endereço. O
kernel então encontra uma conexão IPv6, não confere que ela fala IPv6 e anota
nela uma rota de IPv4. No envio seguinte, ele lê essa rota como se fosse a de
IPv6, que é maior, passa do fim da estrutura e usa como ponteiro o que achar
ali.

Para acertar a conexão, o atacante precisa adivinhar um valor. O caminho mais
rápido para derrubar o servidor exige cerca de 40 GB de tráfego e uma rede que
deixe sair pacotes com endereço de origem falso.

Executar código é bem mais difícil. Niccolini conseguiu em laboratório, num
kernel do Debian 13, com a proteção KASLR, que embaralha os endereços de
memória, desligada e com o valor a adivinhar entregue de antemão. Ele não
publicou o código do ataque, justamente porque faltam patches.

Nesta manhã, a situação era esta:

- **Debian:** 12 e 13 vulneráveis; testing e unstable corrigidos, com o kernel
  7.3.11.
- **Ubuntu:** o pacote principal do kernel ainda consta como "precisa de
  avaliação" em todas as versões com suporte.
- **Red Hat:** RHEL 6 a 10 listados como afetados, sem atualização indicada.

**Como bloquear até o kernel chegar.** O autor recomenda descartar os avisos que
citam o endereço de enfeite, algo que um cliente legítimo nunca envia:

```bash
sudo iptables -I INPUT ! -i lo -p icmp --icmp-type destination-unreachable -m u32 --u32 "0>>22&0x3C@20=0x7f000006" -j DROP
```

A regra some quando a máquina reinicia e vale só para o namespace de rede onde
foi criada. Contêineres com endereço IPv4 próprio e acessível precisam dela
também. Copie daqui ou da página do autor: o arquivo da lista oss-security
chegou a exibir o comando alterado.

Ela não protege túneis L2TP sobre UDP e IPv6 criados sem informar a porta do
outro lado, uma configuração fora do padrão em que o ataque nem precisa
adivinhar nada. Para esse caso, o autor indica
`sudo sysctl -w net.ipv4.ip_no_pmtu_disc=2`, que pode reduzir o desempenho ou
travar conexões em algumas redes. O ajuste também se perde ao reiniciar e vale
só no namespace em que foi aplicado.

Uma dúvida segue aberta. Na lista, Solar Designer, do Openwall, perguntou se o
servidor precisa ter um endereço IPv6 alcançável ou se basta o kernel ter
suporte a IPv6.

A Red Hat descreve como suscetíveis os sistemas com interfaces IPv6 ativas e
expostas a tráfego não confiável. Pela leitura que Solar Designer fez do aviso
do autor, isso não seria necessário. Às 5h20, não havia resposta no arquivo de
hoje da lista.

Fontes: [página do autor](https://agus.red/ConfusedTCP),
[aviso na oss-security](https://www.openwall.com/lists/oss-security/2026/12/29/9),
[pergunta de Solar Designer](https://www.openwall.com/lists/oss-security/2026/12/30/5),
[Debian](https://security-tracker.debian.org/tracker/CVE-2026-157840),
[Ubuntu](https://ubuntu.com/security/CVE-2026-157840) e
[Red Hat](https://access.redhat.com/security/cve/cve-2026-157840).

## PHP 8.2 perde o suporte de segurança amanhã, e o PPA `ondrej/php` do Ubuntu está congelado

O projeto PHP corrige falhas de segurança do 8.2 só até 31 de dezembro. O site
de quem usa essa versão continua no ar, mas a próxima brecha não terá uma versão
8.2 corrigida pelo projeto. No TabNews, hebertcisco chamou atenção para um
segundo problema, que atinge também quem já está em versões mais novas.

Muitos tutoriais ensinam a instalar o PHP no Ubuntu pelo repositório
`ppa:ondrej/php`. A página dele agora avisa que está congelado e não recebe
atualizações. Os pacotes do PHP ali são de 19 de novembro: 8.2.36, 8.3.37,
8.4.28, 8.5.13 e 8.6.0.

Ficaram de fora, portanto, as versões de segurança de 17 de dezembro. No 8.2.37
são 15 falhas, cinco delas classificadas como críticas pelo projeto. O
`apt upgrade` não acusa erro: simplesmente não há nada novo naquele endereço.

**Para trocar de repositório no Ubuntu 22.04 e 24.04**, a página do PPA dá estes
comandos:

```bash
sudo apt update
sudo apt install debsuryorg-repository-php
sudo add-apt-repository --remove ppa:ondrej/php
sudo apt update
```

Segundo a página, nada é removido nem rebaixado, e os pacotes instalados recebem
as próximas atualizações do endereço novo, `packages.sury.org`. Ele já tem as
versões de 17 de dezembro.

Trocar o repositório não estende o prazo do PHP 8.2. Estas são as datas do
projeto para o fim das correções de segurança:

- 8.3: 31 de dezembro de 2027;
- 8.4: 31 de dezembro de 2028, mas as correções de bugs comuns acabam amanhã;
- 8.5: 31 de dezembro de 2029;
- 8.6: 31 de dezembro de 2030.

Quem usa o PHP 8.2 empacotado pelo Debian 12 depende do calendário da
distribuição, que já publicou a 8.2.37 no repositório de segurança. Já na imagem
oficial do Docker, o autor do post lembra o que houve com o 8.1: a tag continua
disponível, mas parou de ser atualizada. No
[Docker Hub](https://hub.docker.com/v2/repositories/library/php/tags/8.1-cli), a
`php:8.1-cli` teve o último envio há um ano.

Para o inventário, ele sugere rodar `php -v` nos servidores e procurar
`FROM php` nos Dockerfiles.

Fontes:
[TabNews](https://www.tabnews.com.br/hebertcisco/php-8-2-perde-o-suporte-de-seguranca-em-31-de-dezembro-e-quem-usa-o-ppa-antigo-do-ubuntu-ja-ficou-sem-as-correcoes-de-dezembro),
[versões com suporte do PHP](https://www.php.net/supported-versions.php),
[changelog do PHP](https://www.php.net/ChangeLog-8.php#8.2.37),
[página do PPA](https://launchpad.net/~ondrej/+archive/ubuntu/php) e
[Debian](https://security-tracker.debian.org/tracker/source-package/php8.2).

## Kubernetes 1.38 aguenta mais gravações por segundo depois de cortar o desperdício de memória

Quando um cluster grande fica lento, a culpa costuma cair no etcd, o banco que
guarda o estado do Kubernetes. Um texto publicado ontem no blog do projeto
aponta outro gargalo: o servidor da API, que recebe cada mudança antes do banco,
e a memória que ele gasta para processá-la.

Atualizar o status de um pod muda poucas linhas, mas o servidor decodifica,
junta, valida e codifica o objeto inteiro. Na versão 1.36, gravar um pod de 30
KB alocava cerca de 4,5 MB, por volta de 150 vezes o tamanho dele.

O servidor é escrito em Go, linguagem que recolhe sozinha a memória descartada.
Perto de 8 GB alocados por segundo, esse coletor de lixo passa a consumir a
maior parte da CPU, e o texto diz que isso ocorre com qualquer número de
núcleos. A saída foi alocar menos: evitar cópias desnecessárias, compartilhar
textos repetidos e converter só os campos alterados.

No teste do projeto, o ritmo que o servidor sustenta sem degradar subiu assim:

- 1.36: 1.800 gravações por segundo;
- 1.37: 3.000;
- 1.38: 4.800.

O teste usou uma máquina `c4d-standard-96` do Google Cloud, com 10 mil pods de
30 KB guardados e dez clientes acompanhando todas as mudanças. Os números medem
um servidor levado ao limite, e não o que muda num cluster pequeno.

A equipe também mexeu no que acontecia depois de um pico. Ao passar do limite, o
servidor recorria a caminhos de emergência que gastavam ainda mais memória.
Gravações em conflito eram relidas e decodificadas de novo, às vezes até dez
vezes. Clientes atrasados eram desconectados, voltavam na hora e podiam ter de
pedir tudo outra vez. A vazão caía pela metade e só se recuperava quando o
tráfego externo diminuía de duas a três vezes.

Na 1.38, a nova tentativa após um conflito lê o objeto já decodificado do cache,
o que aumenta a latência das transações, mas mantém os conflitos estáveis sob
carga. O cliente atrasado continua conectado e recebe em segundo plano o que
perdeu, sem segurar os demais. Com isso, as desconexões no teste caíram a um
centésimo.

As duas opções que o texto destaca, `WatchCacheStallResume` e
`ConsistentGetFromCache`, vêm ligadas por padrão, então o ganho chega com o
upgrade. A 1.38 saiu em 16 de dezembro, e
[os cuidados antes de atualizar estão na edição de 17 de dezembro](/2026/dirty-wrap-modelo-malicioso-loader-linux-kubernetes-1-38-proxmox/).

Fonte:
[blog do Kubernetes](https://kubernetes.io/blog/2026/12/29/kubernetes-v1-38-api-server-write-throughput/).

## Em teste com 110 bugs de interfaces de terminal, o melhor agente de código resolve 39%

Programas como Vim, lazygit e o próprio Codex CLI desenham uma tela dentro do
terminal. Pesquisadores de instituições da China, de Singapura e da Alemanha
juntaram 110 bugs reais de 11 projetos desse tipo e pediram que agentes os
corrigissem. O artigo saiu ontem no arXiv, com o nome de TUIBench.

Foram quatro modelos (GPT-5.6-Sol, Claude Opus 4.8, DeepSeek V4.1 Flash e MiMo
V2.6 Pro), cada um em dois programas de agente, o mini-SWE-agent e o OpenHands.
A melhor combinação resolveu em média 39,4% dos casos. Outros 41 bugs não foram
resolvidos em nenhuma das 24 tentativas que cada um recebeu.

Esses bugs são difíceis de ver. Um comando comum imprime um texto e termina; uma
interface gráfica tem botões que um teste consegue consultar. A interface de
terminal mistura texto e códigos de controle no mesmo fluxo de bytes, e só o
terminal transforma isso numa tela. O texto pode estar certo e a tela, errada.

Os agentes quase nunca olharam. Só em 11% das tentativas o programa foi aberto
num terminal, real ou simulado, para ler a tela. A conclusão tentadora seria
mandar o agente abrir o programa, mas os dados não a sustentam: essas tentativas
acertaram 25,2%, contra 33,6% das demais.

O mais comum, numa amostra de 96 tentativas fracassadas, foi corrigir o sintoma
no lugar da causa: 34,4%. Num caso do jjui, o painel ficava desatualizado depois
de fechar outra tela. As duas tentativas examinadas mexeram em quem fechava a
tela, e a causa estava no componente que deixava de avisar os outros.

A qualidade do relato acompanhou o resultado. Quando o relato dizia por completo
qual era o comportamento esperado, 38% das tentativas deram certo; quando dizia
só em parte, 16,9%. Aos mantenedores, os autores sugerem pedir no modelo de
issue qual é o emulador de terminal, o valor de `TERM` e o tamanho da janela.

O próprio teste tem um limite: quase todas as verificações conferem o estado
interno ou a tela montada em memória, sem um terminal de verdade. Os autores
também avisam que o resultado pode não valer para projetos privados ou com
poucos testes.

Fonte: [artigo no arXiv](https://arxiv.org/abs/2612.46986).

## Destaques rápidos para hoje.

- **Outra falha do kernel deixa tráfego IPv6 alcançar portas que o firewall do
  servidor bloqueia.** A BunkerBuster, CVE-2026-157642, faz o firewall ler uma
  porta e o kernel entregar em outra. A Ikotas Labs entrou por SSH numa porta
  bloqueada, mas ainda precisou da senha. O que dá para alcançar depende do que
  o firewall já permite. A correção está nos kernels 6.6.166, 6.12.123, 6.18.69,
  7.3.10 e 7.4. Debian 12 e 13 seguem vulneráveis, e o Ubuntu prepara pacotes
  para o 24.04 e mais novos. O patch da
  [falha parecida que contamos no começo do mês](/2026/conntrack-ipv6-perplexity-cairn-chrome-p-256-qwen-4-formatadores/)
  não cobre esta. Fontes:
  [Ikotas Labs](https://ikotaslabs.com/en/news/2026-12-28),
  [Debian](https://security-tracker.debian.org/tracker/CVE-2026-157642) e
  [The Hacker News](https://thehackernews.com/2026/12/new-bunkerbuster-linux-kernel-flaw-lets.html).

- **Livewire 4 tem falha crítica que executa código no servidor sem login;
  atualize para a 4.4.14.** O Livewire cria interfaces dinâmicas em aplicações
  Laravel. São afetadas as versões 4.3.2 a 4.4.13 quando o atacante alcança um
  componente que usa `WithPagination`, inclusive atrás de cadastro aberto. A
  série 3 e as versões 4.0.0 a 4.3.1 ficam de fora. Não há alternativa a
  atualizar. Se suspeitar de ataque anterior, troque a `APP_KEY` e as
  credenciais da configuração. Fonte:
  [aviso do Livewire](https://github.com/livewire/livewire/security/advisories/GHSA-cj62-77f8-5j8p).

- **Um usuário comum pode virar root por uma variável esquecida na glibc, a
  biblioteca C do Linux.** A correção da CVE-2026-136270 é de 8 de dezembro, e
  ontem a Wakefield mostrou como o ataque funciona em Debian, Ubuntu desktop,
  Fedora, Arch e nas famílias RHEL 8 e 9, entre outros. O Debian 12 e 13 e o
  Ubuntu do 22.04 ao 26.10 já têm pacote corrigido: atualize a glibc. O Ubuntu
  para servidor só é afetado se tiver pacote de idioma. Nas imagens oficiais
  `postgres` e `postgis` do Docker, a falha dá root dentro do contêiner a quem
  já age como o usuário do banco. Fontes:
  [Wakefield](https://wakefield.co/research/glibc-local-privilege-escalation),
  [Debian](https://security-tracker.debian.org/tracker/CVE-2026-136270) e
  [Ubuntu](https://ubuntu.com/security/CVE-2026-136270).

- **Em modo HTTP, servidores MCP do UI-TARS, da ByteDance, abrem a máquina a
  qualquer um na rede, e o npm não tem correção.** A VulnCheck registra
  exploração da CVE-2026-81735. Os pacotes `@agent-infra/mcp-server-commands` e
  `@agent-infra/mcp-server-filesystem` escutam por padrão em todas as
  interfaces, não pedem senha e dão acesso a comandos ou a arquivos. O conserto
  ficou só no GitHub, num projeto já arquivado. A Pluto Security, que achou a
  falha, recomenda usá-los por stdio, sem `--port` nem `--host`, ou removê-los.
  Se um deles já ficou acessível pela rede, trate a máquina como comprometida.
  Fontes: [Pluto Security](https://pluto.security/blog/cvss-10-in-bytedance/) e
  [VulnCheck](https://www.vulncheck.com/advisories/ui-tars-desktop-agent-infra-mcp-servers-bind-every-interface-without-authentication-exposing-arbitrary-command-execution).

- **Invasão do Ansible Galaxy expôs 62 tokens de usuários do GitHub num log
  público, diz a Lava.**
  [Ontem](/2026/ansible-galaxy-invadido-openssh-10-7-robo-de-revisao-netflix-worm-de-morris/),
  nada publicado confirmava que tokens desse repositório de pacotes do Ansible
  tivessem sido levados. O novo relatório lista ainda a senha do banco e 31
  tokens da API do Galaxy, entre eles os de 12 administradores. Os tokens do
  GitHub podem dar acesso a e-mails e à lista de organizações do usuário.
  Continua a orientação de revogar o app "Ansible Galaxy" no GitHub, trocar
  tokens de publicação e auditar o que foi baixado desde 7 de dezembro. O site
  segue fora do ar. Fonte:
  [Lava Security](https://lava.security/blog/ansible-galaxy-zero-day-breach).

- **Google diz que um invasor copiou código de versões de dois modelos Gemini de
  um ambiente de testes.** Foi em 24 e 25 de dezembro, por uma vulnerabilidade
  que envolvia a credencial de um funcionário. Os modelos são o Gemini 4
  Hydrogen e o Gemini 4 Carbon, já disponíveis ao público. A empresa afirma não
  ver sinais de acesso a dados de clientes, de usuários ou de treinamento, nem
  de adulteração dos modelos. O comunicado fala em "código" e não menciona se os
  pesos, os números que formam o modelo treinado, foram levados. Fonte:
  [Google](https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/).

- **niri 26.12 permite abrir a visão geral só com um toque na tecla Super.** O
  niri é um gerenciador de janelas para Wayland que organiza tudo em colunas
  numa faixa rolável. Agora um atalho pode agir quando a tecla é solta, e
  apertar e soltar podem ter ações diferentes, o que serve para ligar o
  microfone só enquanto se segura uma tecla. Aplicativos também podem registrar
  atalhos globais. Uma configuração que tenha `Super+Super_L` e `Super_L` ao
  mesmo tempo passa a dar erro de atalho duplicado. Fontes:
  [notas do niri](https://github.com/niri-wm/niri/releases/tag/v26.12) e
  [Linuxiac](https://linuxiac.com/niri-26-12-wayland-compositor-gets-global-shortcuts/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 65640
source_urls:
  - https://agus.red/ConfusedTCP
  - https://www.openwall.com/lists/oss-security/2026/12/29/9
  - https://www.openwall.com/lists/oss-security/2026/12/30/5
  - https://security-tracker.debian.org/tracker/CVE-2026-157840
  - https://ubuntu.com/security/CVE-2026-157840
  - https://access.redhat.com/security/cve/cve-2026-157840
  - https://www.tabnews.com.br/hebertcisco/php-8-2-perde-o-suporte-de-seguranca-em-31-de-dezembro-e-quem-usa-o-ppa-antigo-do-ubuntu-ja-ficou-sem-as-correcoes-de-dezembro
  - https://www.php.net/supported-versions.php
  - https://www.php.net/ChangeLog-8.php#8.2.37
  - https://launchpad.net/~ondrej/+archive/ubuntu/php
  - https://security-tracker.debian.org/tracker/source-package/php8.2
  - https://hub.docker.com/v2/repositories/library/php/tags/8.1-cli
  - https://kubernetes.io/blog/2026/12/29/kubernetes-v1-38-api-server-write-throughput/
  - https://arxiv.org/abs/2612.46986
  - https://ikotaslabs.com/en/news/2026-12-28
  - https://security-tracker.debian.org/tracker/CVE-2026-157642
  - https://thehackernews.com/2026/12/new-bunkerbuster-linux-kernel-flaw-lets.html
  - https://github.com/livewire/livewire/security/advisories/GHSA-cj62-77f8-5j8p
  - https://wakefield.co/research/glibc-local-privilege-escalation
  - https://security-tracker.debian.org/tracker/CVE-2026-136270
  - https://ubuntu.com/security/CVE-2026-136270
  - https://pluto.security/blog/cvss-10-in-bytedance/
  - https://www.vulncheck.com/advisories/ui-tars-desktop-agent-infra-mcp-servers-bind-every-interface-without-authentication-exposing-arbitrary-command-execution
  - https://lava.security/blog/ansible-galaxy-zero-day-breach
  - https://blog.google/innovation-and-ai/technology/safety-security/unauthorized-exfiltration-testing-environment/
  - https://github.com/niri-wm/niri/releases/tag/v26.12
  - https://linuxiac.com/niri-26-12-wayland-compositor-gets-global-shortcuts/
-->
