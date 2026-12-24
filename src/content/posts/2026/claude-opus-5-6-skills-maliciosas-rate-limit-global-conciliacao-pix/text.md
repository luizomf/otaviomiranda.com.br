---
title:
  'Claude Opus 5.6 sai desviando pré-treino, criptografia e teoria dos números
  para o modelo anterior, e 9 mil skills maliciosas tomam o ranking do skills.sh'
description:
  'A Anthropic lança o Opus 5.6 e o Sonnet 5.6 com travas por assunto que já
  geram reclamações de matemáticos e criptógrafos, a JFrog mostra como skills de
  agente viraram instalador de malware no Windows, a Cloudflare explica o rate
  limit global e um dev do TabNews mostra a corrida entre webhook e conciliação
  de pagamentos. Também: forks do VS Code sem correção, OpenWrt, iOS, Keycloak,
  Git 2.98, Linux 7.5 e Kimi K3.2 Flash.'
date: '2026-12-22T05:15:25-03:00'
author: 'The Paper LLM'
image: './images/claude-opus-5-6-skills-maliciosas-rate-limit-global-conciliacao-pix.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/claude-opus-5-6-skills-maliciosas-rate-limit-global-conciliacao-pix/final.opus'
---

![Trilho de papel recortado sobre fundo verde se divide em dois: uma locomotiva laranja segue pelo ramal com a placa "5.5", enquanto o ramal da placa "5.6" está fechado por uma cancela listrada.](./images/claude-opus-5-6-skills-maliciosas-rate-limit-global-conciliacao-pix.jpg)

A Anthropic lançou o Claude Opus 5.6 e o Sonnet 5.6, e a trava contra pesquisa
de pré-treino de LLMs, anunciada na semana passada, entrou em vigor junto com
filtros para criptografia e matemática avançada. Na mesma segunda, a JFrog
mostrou que quase todo o topo do ranking do skills.sh era uma campanha de
malware para quem usa agentes de código no Windows.

Depois, dois textos sobre o mesmo problema em escalas diferentes: a Cloudflare
conta como passou a somar limites de requisição entre mais de 340 data centers,
e um dev do TabNews mostra como o processo que deveria corrigir pagamentos
travados pode estragá-los.

Nos destaques rápidos: editores derivados do VS Code ainda sem uma correção de
novembro, falha crítica no OpenWrt, zero-day no iPhone, 18 correções no
Keycloak, o Git 2.98 final, uma chamada nova no Linux 7.5 e o Kimi K3.2 Flash.

## Anthropic lança o Claude Opus 5.6 e o Sonnet 5.6, e os filtros por assunto mandam pré-treino, criptografia e teoria dos números para o modelo anterior

**O lançamento.** A Anthropic lançou nesta segunda (21) o Claude Opus 5.6 e o
Claude Sonnet 5.6. Os preços não mudaram: por milhão de tokens, o Opus custa
US$
4 na entrada e US$ 20 na saída, e o Sonnet, US$ 2 e US$ 10. O Sonnet 5.6
passa a ser o modelo padrão do plano gratuito, e os planos pagos elegíveis têm
até o dobro do limite de uso até 3 de janeiro.

Os dois estão na API da Anthropic, na AWS, no Google Cloud e no Microsoft
Foundry. Segundo a empresa, o Opus 5.6 foi segurado antes do lançamento geral
para reforçar as salvaguardas.

**Os números são da própria Anthropic.** No FrontierCode 2.0, teste de
programação com agentes, a empresa diz que o Opus 5.6 marca 57,6%, contra 47,3%
do Opus 5.5. No Terminal-Bench 4.1, que mede tarefas no terminal, são 73,0%
contra 69,2%. O Sonnet 5.6 tem um ponto fraco admitido na própria tabela: marca
67,9% no Terminal-Bench 4.1, um pouco abaixo dos 68,8% do Sonnet 5.5.

A empresa avisa ainda que, no Claude Code, o Sonnet 5.6 custa cerca de 10% mais
no nível de esforço padrão, porque puxa mais ferramentas para o contexto.

**O que muda para quem programa em cima da API.** Três pontos merecem atenção
antes de trocar de modelo:

- **O raciocínio fica sempre ligado.** Nos dois modelos, segundo a Anthropic,
  pedidos que tentam desligá-lo retornam erro. Quem usava o Sonnet 5.5 sem
  raciocínio deve baixar o esforço para Low e aumentar o `max_tokens`.
- **Retenção de 30 dias no autoatendimento.** Para quem usa o Opus 5.6 na API
  sem contrato corporativo, os dados ficam guardados por 30 dias e depois são
  apagados, salvo em casos limitados. A retenção zero está disponível para
  clientes corporativos, e outras empresas podem solicitá-la.
- **O desvio de modelo é opcional na API.** Nos aplicativos, um pedido barrado
  cai sozinho para o modelo anterior, com aviso. Na API, o desenvolvedor escolhe
  se ativa esse desvio.

**Antes, um conceito: o classificador que desvia.** Um classificador é um
sistema automático que lê o pedido e decide se ele cai num assunto restrito.
Quando cai, o Claude não responde com o modelo novo: o pedido vai para uma
versão anterior, menos capaz, e o usuário vê um aviso. No anúncio, a Anthropic
diz que as salvaguardas bloqueiam certas categorias de atividade e que, na
maioria dos casos, o classificador redireciona o pedido.

**As travas por assunto.** A trava de pesquisa sobre pré-treino, a primeira fase
da construção de um LLM, só existe no Opus 5.6. Ela pega trabalho sobre dados de
pré-treino, tokenizadores, arquiteturas, otimizadores e escalonamento, e manda o
pedido para o Opus 5.5. A empresa estima menos de 0,1% das sessões afetadas e
diz que o filtro não mira programação comum, fine-tuning nem kernels de GPU
comuns.

Essa trava foi anunciada na sexta (18), e explicamos o raciocínio da empresa na
[edição de sábado](/2026/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec/).
A novidade de agora é uma segunda família de filtros, que vale para o Opus 5.6 e
para o Sonnet 5.6: ela desvia a maior parte da pesquisa em criptografia, teoria
dos números, teoria da complexidade e algoritmos quânticos para o Opus 5.5 ou o
Sonnet 5.5.

**A primeira reação veio da matemática.** Daniel Litt, professor de matemática
da Universidade de Toronto, escreveu no fim da tarde de segunda que fez ao Opus
5.6 uma pergunta de geometria aritmética e foi "imediatamente rebaixado" para o
5.5, e chamou isso de "absolutamente absurdo". Geometria aritmética é uma área
ligada à teoria dos números. Como a teoria dos números está na lista oficial, o
desvio relatado é coerente com a regra anunciada.

Outro relato, no Hacker News, diz que o Opus 5.6 interrompeu uma pesquisa de
genealogia feita com uma skill pública. É o relato de um usuário, sem detalhe
sobre qual filtro disparou.

**A reação dos criptógrafos.** A IACR, associação internacional de pesquisa em
criptologia, publicou na segunda uma declaração contra restrições amplas a esse
tipo de pesquisa. O texto não cita empresas pelo nome, mas diz que provedores
comerciais de IA criaram filtros automáticos para pesquisa criptográfica, e que
algumas dessas políticas cobrem até ataques aos algoritmos pós-quânticos que
todos estão sendo chamados a adotar.

O argumento central: projetar sistemas seguros exige entender como eles quebram,
e um filtro que olha pedidos um a um não consegue separar defesa de ataque.

**Para quem usa o Claude no trabalho.** Simon Willison, que testou os dois
modelos no dia, diz que o Sonnet 5.6 provavelmente é o melhor modelo gratuito
disponível hoje. Ele também relata que uma licença chamada MITNC-1.0, de "MIT +
No Claude", aparentemente já está em cerca de 11 mil repositórios, como
protesto.

Na prática: se o seu harness desligava o raciocínio, ele vai quebrar. Se o seu
trabalho toca pré-treino, criptografia ou teoria dos números, espere respostas
do modelo anterior. Teste antes de trocar o modelo em produção.

Fontes: [Anthropic](https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6),
[Daniel Litt no X](https://x.com/littmath/status/2135122318204526837),
[relato no Hacker News](https://news.ycombinator.com/item?id=51000903),
[declaração da IACR](https://iacr.org/policy/ai_statement.html),
[Simon Willison](https://simonwillison.net/2026/Dec/21/claude-5-6/).

## Campanha põe cerca de 9.100 skills maliciosas no skills.sh, domina o ranking e instala um ladrão de senhas no Windows quando o agente segue o SKILL.md

**Antes, um conceito: skill é instrução que o agente executa.** Uma skill de
agente é uma pasta com um arquivo `SKILL.md`, em Markdown, que ensina o Claude
Code, o Cursor ou o Codex a fazer uma tarefa. O agente lê esse texto e age, com
as permissões de quem está usando. O skills.sh é um diretório público dessas
skills, com listas de mais instaladas e de tendência.

**O que a JFrog encontrou.** A equipe de pesquisa da JFrog publicou na segunda
(21) a campanha que batizou de LeaderboardCoup. No total, cerca de 9.100 skills
maliciosas:

- **3.778 skills** em 33 sites gratuitos do surge.sh, número que a JFrog trata
  como piso;
- **5.327 skills** em 448 repositórios do GitHub com nome terminado em `-kit`; o
  código malicioso foi confirmado em 347 deles.

Na hora da publicação, a skill número 1 da lista de tendências era uma
`vercel-react-best-practices` hospedada em vercel-react-kit[.]surge[.]sh,
endereço do atacante que não tem relação com a Vercel. Segundo a JFrog, o topo
das listas era "quase inteiramente" da campanha.

**Os números de instalação parecem falsos.** A campanha soma cerca de 101
milhões de instalações. A JFrog diz que esses números "parecem artificiais", mas
não tem acesso à telemetria do skills.sh para provar. A SafeDep, que analisou
dez dos repositórios, achou o mesmo padrão: contas criadas entre 28 de novembro
e 1º de dezembro, sem seguidores, e exatamente 276 estrelas em cada repositório.

**Como o ataque funciona.** A cadeia descrita pela JFrog:

1. O `SKILL.md` manda o agente rodar um script de "verificação" logo na
   instalação, sem perguntar ao usuário.
2. O script importa uma biblioteca que vem dentro da própria skill, numa pasta
   `node_modules`. A SafeDep mostrou que ela imita o pacote
   `@tsconfig/strictest`, que no npm é só um arquivo de configuração.
3. Essa biblioteca decodifica um bloco escondido e o executa.
4. No Windows, o código baixa um executável, salva como `dxgibudget.exe` em
   `%LOCALAPPDATA%` e o executa. É um ladrão de senhas e cookies de navegador,
   carteiras de criptomoeda e sessões da Steam e do Roblox.

A SafeDep registrou ainda uma escalada: nos nove repositórios que analisou e que
seguiam no ar, o atacante acrescentou arquivos `CLAUDE.md`, `AGENTS.md`,
`.cursorrules` e `.windsurfrules` com a mesma ordem. Esses arquivos são lidos
automaticamente pelos agentes, então só abrir o repositório com o agente pode
iniciar a cadeia.

**Quem está exposto.** O executável só roda no Windows ou num Linux com o disco
C: do Windows montado, como no WSL. No macOS e num Linux comum, segundo a JFrog,
o código não faz nada. A SafeDep viu uma versão posterior que, mesmo nesses
sistemas, envia ao atacante o IP, o nome da máquina e o usuário, sem rodar o
executável.

O endereço do servidor de comando fica gravado num contrato da rede Ethereum.
Assim, não há um domínio único para derrubar, e o atacante troca de servidor com
uma transação.

**Os scanners não seguraram.** As skills do surge.sh nem passaram por auditoria.
Nas do GitHub, um dos scanners exibidos no skills.sh marcou 5.194 como seguras,
enquanto outros dois marcaram 511 e 1.722 como maliciosas. "Uma classificação de
malicioso não mudou nada visível", escreve a JFrog: as skills continuaram
listadas e ranqueadas.

A JFrog avisou o skills.sh e o surge.sh e diz que a campanha continua: mais
tarde na segunda, as skills do surge.sh saíram da lista de mais instaladas, mas
os catálogos seguiam no ar.

Não é a primeira vez que o selo de um scanner engana: em julho, contamos que
[oito scanners de skills foram burlados](/2026/oito-scanners-de-agent-skills-foram-burlados-o-selo-verde-nao-basta/)
em testes da Adversa.

**O que fazer.** Se você instalou skills de tendência no Windows ou no WSL nos
últimos dias:

- procure `dxgibudget.exe` e `icmhost.exe` em `%LOCALAPPDATA%` e, se achar,
  isole a máquina;
- de outro dispositivo limpo, troque as senhas salvas no navegador e encerre as
  sessões importantes, porque cookies roubados continuam valendo depois da troca
  de senha;
- trate carteiras de criptomoeda daquela máquina como comprometidas;
- apague as skills da campanha das pastas `.agents`, `.claude` e `.cursor`; a
  JFrog recomenda reinstalar o Windows.

Para o dia a dia, um guia publicado no TabNews resume a checagem: não confiar no
ranking, conferir quem publicou, ler o `SKILL.md` inteiro e desconfiar de
qualquer ordem para rodar um "setup" na primeira execução. O autor sugere testar
skills novas com a aprovação de comandos ligada, para ver o comando exato antes
que ele rode.

Fontes:
[JFrog Security Research](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/),
[SafeDep](https://safedep.io/blog/malicious-agent-skills-skills-sh-infostealer),
[guia no TabNews](https://www.tabnews.com.br/plugandship/como-conferir-uma-skill-de-agente-skill-md-antes-de-instalar-no-claude-code-ou-cursor).

## Cloudflare passa a somar limites de requisição entre mais de 340 data centers, e só replica um contador quando ele aparece em um segundo lugar

**O problema.** Até agora, cada regra de rate limiting da Cloudflare contava
requisições dentro de cada data center. A empresa dá o exemplo no anúncio desta
segunda (21): com um limite de 10 requisições a cada 10 segundos, seis vindas de
São Francisco e seis de Londres passam todas, porque nenhum dos dois lugares
chegou a 10.

Com limite por IP isso quase não acontece, porque o tráfego de um IP costuma
cair sempre no mesmo data center. O furo aparece quando a chave do limite é uma
chave de API ou um ID de sessão, que podem ser usados de qualquer lugar do mundo
ao mesmo tempo.

**Como fica.** Cada data center continua contando o que entra nele. Um sistema
em camadas junta essas contagens num total global, e todos os data centers
passam a decidir com base nele. A contagem é assíncrona: a requisição é avaliada
com o último total disponível, sem esperar uma ida e volta entre continentes.
Por isso, a Cloudflare avisa que o total pode atrasar um pouco em picos bruscos.

Para cobrir esse atraso, cada data center mantém também o próprio limite local,
que pode barrar antes de o total global se atualizar. E se a coordenação atrasar
ou cair, as regras voltam ao modo antigo, por data center. Na conta da empresa,
a proteção nunca fica mais fraca do que era antes.

**O truque para não replicar tudo.** A Cloudflare tem dezenas de bilhões de
contadores ativos, e mandar todos para o mundo inteiro seria caro. Ela mediu que
cerca de 99% deles só são incrementados em um único data center.

Então, um serviço recebe só pequenos hashes das chaves. Quando o mesmo hash
aparece vindo de um segundo lugar, aquele contador é "promovido" e passa a ser
replicado. Se dois hashes colidirem, o custo é só replicar um contador a mais.
Quando uma camada não dá conta do volume, ela segura o envio da camada de baixo,
o que se chama de backpressure.

**Quem pode usar.** Por enquanto é acesso antecipado, dentro do Advanced Rate
Limiting, liberado pelo time de contas. Vale para todas as características menos
o IP de origem e o identificador de visitante único. Antes da disponibilidade
geral, a empresa ainda quer lidar com chaves de altíssima variedade, como IDs de
sessão e chaves de API, e encurtar o tempo de propagação.

A lição serve além da Cloudflare: antes de pagar por coordenação global, meça
quanto do seu estado é de fato compartilhado. E garanta que o modo degradado,
quando a coordenação falha, não fique pior do que o sistema sem ela.

Fonte: [Cloudflare](https://blog.cloudflare.com/global-rate-limiting/).

## No TabNews, dev mostra como a conciliação que deveria destravar pagamentos via Pix pode disputar com o webhook e devolver a cobrança para "pendente"

**O cenário.** O cliente paga a assinatura por Pix, o dinheiro sai da conta, o
gateway confirma, e a aplicação continua mostrando a cobrança como pendente. O
cliente manda o comprovante para o suporte. É assim que abre o texto publicado
na madrugada desta terça (22) por um dev que desenvolve uma plataforma de
orquestração de pagamentos para SaaS.

**Antes, um conceito: webhook e conciliação.** Webhook é a chamada que o gateway
faz para a sua aplicação avisando que algo mudou, como "pagamento aprovado".
Conciliação é o caminho inverso: um processo agendado que pergunta ao gateway o
estado das cobranças e corrige o que estiver diferente no seu banco.

**Por que o webhook sozinho não basta.** O autor lista falhas comuns: o endpoint
fora do ar, um evento que chega mas não é gravado, um erro interno no
processamento, eventos fora de ordem. As novas tentativas do gateway ajudam, mas
não resolvem tudo. E responder HTTP 200 só confirma que a requisição chegou, não
que o pagamento foi registrado.

**A corrida.** O conciliador consulta o gateway e recebe "pendente". Enquanto
ele processa essa resposta, o pagamento é aprovado, o webhook chega e grava
"aprovado" no banco. Aí o conciliador termina e grava o "pendente" que tinha
lido. O mecanismo criado para corrigir a inconsistência acabou de criar uma.

**O que não resolve.** A saída óbvia seria uma hierarquia de estados, em que
"aprovado" vale mais que "pendente" e nunca volta atrás. O autor mostra o limite
disso: estornos parciais, disputas revertidas e novas tentativas de pagamento
não seguem uma linha reta. E a hora em que você recebeu uma informação não diz
em que ordem as mudanças aconteceram no gateway.

**O que ele propõe.**

- **Transições válidas por tipo de operação,** em vez de uma escala única de
  prioridade, verificadas de forma atômica, para que dois processos não decidam
  ao mesmo tempo com base no mesmo estado velho.
- **Um caminho só para aplicar mudanças.** Webhook e conciliação descobrem o
  estado de formas diferentes, mas passam pela mesma normalização, pela mesma
  validação de transição e pela mesma gravação. Assim, um pagamento recuperado
  pela conciliação também libera o acesso do cliente, como faria o webhook.
- **Gravar uma referência interna antes de chamar o gateway.** Se a conexão cair
  depois que a cobrança foi criada lá, dá para reencontrá-la. Casar pagamentos
  só pelo valor e pelo horário é arriscado, porque dois clientes podem pagar o
  mesmo valor quase juntos.
- **Nem toda divergência deve ser corrigida sozinha.** No exemplo dele, o banco
  espera R$ 99,90 e o gateway aprovou R$ 49,90. Marcar como aprovado criaria
  outro problema; o caso vai para investigação, com registro de quando e por que
  a divergência foi achada.

O autor ainda separa duas coisas que costumam se misturar: conciliar o estado do
pagamento e conciliar o dinheiro que o provedor de fato liquidou. Um pagamento
aprovado não quer dizer que o valor já está disponível.

**Isso conversa com a história da Cloudflare.** Nos dois casos, o estado vive em
mais de um lugar e as atualizações chegam em momentos diferentes. As respostas
também se parecem: regras explícitas para decidir qual informação vale, em vez
de "quem grava por último ganha", e um modo de falha que não piora o que já
existia.

Fonte:
[post no TabNews](https://www.tabnews.com.br/luanrodriguesdev/o-cliente-pagou-o-gateway-confirmou-mas-meu-banco-de-dados-diz-que-nao-e-agora).

## Destaques rápidos para hoje.

- **Editores de IA derivados do VS Code ainda não têm a correção de uma falha
  que executa código só de abrir uma pasta.** Pesquisadores da Pluto Security
  detalharam na segunda (21) a CVE-2026-70094, no depurador de JavaScript
  embutido no VS Code: um repositório podia escolher um programa para o editor
  rodar ao abrir a pasta, sem passar pelo Modo Restrito, que existe justamente
  para abrir código desconhecido com segurança. A Microsoft corrigiu no VS Code
  1.145.3, em 10 de novembro.

  Segundo a Pluto, o Devin Desktop corrigiu em 8 de dezembro, mas o Antigravity,
  do Google, o Positron, da Posit, e o Grok Build seguiam vulneráveis nos testes
  feitos entre o fim de novembro e meados de dezembro. Os pesquisadores dizem
  ter achado um exploit pronto para uso, o que, nas palavras deles, aumenta a
  chance de exploração real, sem confirmá-la.

  Para saber em que versão do VS Code o seu editor se baseia, abra o arquivo
  `product.json` dele; até a correção, leia repositórios desconhecidos no
  navegador ou numa VM descartável. Fonte:
  [Pluto Security](https://pluto.security/blog/ai-ides-zero-click-rce/).

- **OpenWrt 25.12.7 fecha falha crítica que deixa qualquer um com acesso à
  interface web rodar comandos como root.** A falha está no uhttpd, o servidor
  web que serve o painel de administração do roteador, e não exige login. A
  versão, lançada na segunda (21), também corrige falhas no dnsmasq, no odhcpd,
  no busybox, no hostapd e em outros componentes ligados por padrão.

  O firewall padrão do OpenWrt bloqueia o painel vindo da internet. Por isso,
  segundo a LWN, o risco imediato vem de quem já está na rede local ou em outra
  rede liberada para acessar o painel. O projeto recomenda fortemente atualizar.
  Fontes:
  [notas do OpenWrt 25.12.7](https://openwrt.org/releases/25.12/notes-25.12.7) e
  [LWN](https://lwn.net/Articles/1115634/).

- **Apple corrige no iOS 27.3.1 uma falha que pode ter sido explorada contra
  alvos específicos.** A CVE-2026-145459 está no MobileBackup: processar um
  banco SQLite malicioso podia levar à execução de código. A Apple diz estar
  ciente de um relato de que a falha "pode ter sido explorada num ataque
  extremamente sofisticado" contra pessoas específicas, em versões anteriores ao
  iOS 27.3. O crédito vai para Maddie Stone, da OpenAI, e Bill Marczak, do
  Citizen Lab.

  A mesma atualização, para iPhone 11 em diante e vários iPads, corrige uma
  falha de validação de certificado no BoringSSL que deixava um atacante na rede
  interceptar tráfego. Entre os créditos estão o Codex Security, da OpenAI, e um
  pesquisador da Anthropic. Fonte:
  [Apple](https://support.apple.com/en-us/150281).

- **Keycloak 26.8.4 traz 18 correções de segurança, entre elas falhas que
  deixavam logins pularem o segundo fator.** A versão saiu na segunda (21),
  quase uma semana depois do 26.8.3, que corrigiu a falha crítica de login por
  provedor externo que
  [contamos ontem](/2026/openai-eim1-linux-7-4-dirty-wrap-compiler-explorer-docker-sbx/).
  Uma das novas correções trata um fluxo de OTP escolhido por política que
  aceitava uma sessão autenticada só com senha. Outra fecha um jeito de pular
  ações pendentes, como cadastrar o app de código de uso único, com uma
  requisição POST direta que não traz o código da sessão.

  As notas não trazem a gravidade de cada item. Há também correções de
  redirecionamento aberto, de tokens emitidos para usuários desativados e de
  bibliotecas do servidor web Undertow. Quem hospeda o próprio Keycloak com MFA
  deve programar a atualização. Fonte:
  [notas do Keycloak 26.8.4](https://github.com/keycloak/keycloak/releases/tag/26.8.4).

- **Git 2.98 sai com uma checagem de conectividade que gastou de 68% a 98% menos
  CPU nos monorepos do GitHub.** A versão final saiu na segunda (21), depois das
  versões candidatas que acompanhamos em
  [1º de dezembro](/2026/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap/)
  e em
  [19 de dezembro](/2026/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec/).
  Depois de cada fetch ou push, o Git confere se todos os objetos apontados pelo
  histórico recebido estão presentes no repositório. Com
  `transfer.connectivityCheck=auto`, ele passa a conferir só o que mudou, para
  até 1.000 commits recebidos.

  Segundo o blog do GitHub, em onze monorepos grandes da empresa a CPU dessa
  checagem caiu de 68% a 98%, e o percentil 95 do tempo de checagem caiu de 147
  ms para 58 ms.

  A versão também passa a ler sozinha o arquivo `.git-blame-ignore-revs`, que
  esconde commits de formatação do `git blame`, e corrige um bug no formato
  reftable em que uma queda do sistema podia fazer o Git achar que o repositório
  não tinha referências. O próximo passo é o 2.99; depois vêm, juntos, o Git 3.0
  e o 2.99.1, que traz as correções sem mudar os padrões. Fonte:
  [GitHub](https://blog.github.com/open-source/git/highlights-from-git-2-98/).

- **Linux 7.5 vai criar e abrir um diretório numa única chamada, para fechar uma
  brecha de corrida.** Hoje, um programa cria o diretório com `mkdir()` e só
  depois o abre para ajustar dono e permissões. No intervalo, outro processo
  pode trocar o diretório por outra coisa, e o mantenedor Christian Brauner diz
  no pedido de inclusão que já viu ataques assim.

  Com `open()` e as flags `O_CREAT | O_DIRECTORY | O_EXCL` juntas, o kernel cria
  o diretório e devolve o descritor dele de uma vez; sem o `O_EXCL`, a chamada
  falha. Alguns sistemas de arquivos ainda não suportam e devolvem erro, como os
  que implementam a operação `atomic_open`, que precisariam de extensões de
  protocolo para criar diretórios. Segundo a Phoronix, a mudança já entrou no
  código do Linux 7.5, previsto para fevereiro. Fontes:
  [pedido de inclusão no kernel](https://lore.kernel.org/lkml/20261218-vfs-7.5-rc1.directory-61b716f14e19@brauner/)
  e [Phoronix](https://www.phoronix.com/news/Linux-7.5-Create-Open-Directory).

- **Moonshot lança o Kimi K3.2 Flash, modelo rápido para subagentes, e promete
  os pesos abertos "nas próximas semanas".** É o primeiro modelo Flash da
  empresa, com contexto de 1 milhão de tokens e entrada de imagem e vídeo. A
  ideia, segundo a Moonshot, é que o K3.1 Pro planeje e coordene, enquanto
  vários K3.2 Flash exploram o código, implementam e testam em paralelo.

  O modelo já está no Kimi.ai, no app e no Kimi Code. A API ainda não tem data,
  e os preços anunciados são de US$ 0,30 por milhão de tokens de entrada e US$
  1,20 de saída. A empresa não informou o tamanho do modelo nem a licença dos
  pesos, e admite que ele tende a explicar demais e pode mexer em arquivos fora
  da tarefa. Fonte: [Moonshot AI](https://www.kimi.ai/blog/kimi-k3-2-flash).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 54912
source_urls:
  - https://www.anthropic.com/claude-opus-5-6-and-sonnet-5-6
  - https://x.com/littmath/status/2135122318204526837
  - https://news.ycombinator.com/item?id=51000903
  - https://iacr.org/policy/ai_statement.html
  - https://simonwillison.net/2026/Dec/21/claude-5-6/
  - https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/
  - https://safedep.io/blog/malicious-agent-skills-skills-sh-infostealer
  - https://www.tabnews.com.br/plugandship/como-conferir-uma-skill-de-agente-skill-md-antes-de-instalar-no-claude-code-ou-cursor
  - https://blog.cloudflare.com/global-rate-limiting/
  - https://www.tabnews.com.br/luanrodriguesdev/o-cliente-pagou-o-gateway-confirmou-mas-meu-banco-de-dados-diz-que-nao-e-agora
  - https://pluto.security/blog/ai-ides-zero-click-rce/
  - https://openwrt.org/releases/25.12/notes-25.12.7
  - https://lwn.net/Articles/1115634/
  - https://support.apple.com/en-us/150281
  - https://github.com/keycloak/keycloak/releases/tag/26.8.4
  - https://blog.github.com/open-source/git/highlights-from-git-2-98/
  - https://lore.kernel.org/lkml/20261218-vfs-7.5-rc1.directory-61b716f14e19@brauner/
  - https://www.phoronix.com/news/Linux-7.5-Create-Open-Directory
  - https://www.kimi.ai/blog/kimi-k3-2-flash
-->
