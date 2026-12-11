---
title:
  'Neovim 0.13 chega com multicursor e sessões que sobrevivem à queda do SSH, e
  a falha NemesIIS já é explorada em massa em servidores IIS'
description:
  'O editor aposta na própria arquitetura cliente-servidor; uma única requisição
  GET dá execução remota de código em IIS com ASP.NET clássico; dois posts do
  TabNews e o relatório do GitHub mostram por que repetir uma operação precisa
  ser seguro; e o Slack conta como desenhou três versões de arquitetura para o
  agente Speck.'
date: '2026-12-10T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/neovim-0-13-nemesiis-idempotencia-speck-slack.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/neovim-0-13-nemesiis-idempotencia-speck-slack/final.opus'
---

![Patch bordado com o logo do Neovim e o texto "NEOVIM 0.13" sobre um tecido de linho claro, ao lado de uma agulha com linha verde](./images/neovim-0-13-nemesiis-idempotencia-speck-slack.jpg)

O Neovim 0.13 saiu com multicursor nativo e um jeito simples de deixar o editor
rodando quando a conexão SSH cai. No mesmo dia, uma falha no IIS da Microsoft
que dá execução remota de código com uma única requisição passou a ser explorada
em massa, com mais de 1.300 hosts invadidos segundo a Huntress.

Também nesta edição: dois desenvolvedores brasileiros mostram no TabNews como
evitar pagamento em dobro quando a fila repete uma mensagem, e o GitHub conta
como retries sem freio pioraram uma pane do Actions. Fechamos com o Slack
explicando como o Speck, seu agente de código interno, ganhou três versões de
arquitetura em nove meses.

## Neovim 0.13 traz multicursor nativo, reconexão a sessões pelo SSH e concorrência estruturada em Lua

O Neovim 0.13 foi publicado em 9 de dezembro. O Neovim é um editor de texto
derivado do Vim, usado principalmente no terminal e configurado em Lua. Justin
M. Keyes, que assina o anúncio, chama esta de a versão "mais completa,
confiável, ágil e confortável" do projeto até hoje.

**Antes, um conceito: o Neovim é cliente-servidor.** O núcleo do editor roda
como um processo servidor, e a interface que você vê no terminal é só um cliente
conectado a ele. Por isso a interface pode cair sem levar o editor junto. A
versão 0.13 transforma essa ideia em comandos do dia a dia.

**Reconectar a uma sessão.** O comando `:connect` agora encontra sozinho as
instâncias do Neovim e os hosts SSH remotos e mostra um menu. O `:detach!` marca
a interface atual como destacável: se o terminal fechar ou a conexão SSH cair, o
Neovim continua rodando. Para voltar, basta `:connect`. O anúncio chama isso de
"modo tmux".

**Multicursor.** O recurso mais visível é editar em vários lugares ao mesmo
tempo. Você coloca cursores com `Q` ou Ctrl+clique, edita no modo normal, visual
ou de inserção e limpa tudo com Ctrl+L. O `zq` põe cursores em todos os alvos de
um movimento, e o `gQ` restaura os cursores anteriores.

Por baixo, toda ação do usuário agora gera um evento estruturado, chamado
CmdAtom. Uma macro grava uma sequência de teclas; o multicursor repete passos
estruturados em cada posição. Para quem escreve plugins, cada cursor é só um
extmark (uma marca de posição) no namespace `nvim.multicursor`.

**Atenção à memória muscular.** Segundo as notas da versão, `Q` não repete mais
a última macro gravada, porque agora adiciona cursores. As notas trazem um
mapeamento em Lua para quem quiser o comportamento antigo de volta.

**Async em Lua.** O novo módulo `vim.async` traz concorrência estruturada com
corrotinas. Um script pode disparar várias tarefas, esperar todas, tratar erros
e cancelar o grupo inteiro, e uma tarefa só termina quando as filhas terminam.
Diferente do async/await do JavaScript, qualquer função pode esperar dentro de
uma tarefa, e Ctrl+C interrompe a espera.

**Outras mudanças de uso diário:**

- o netrw, explorador de arquivos herdado do Vim, foi substituído por um script
  pequeno chamado dir.lua;
- menus embutidos como `:browse`, `:recover`, `:tselect` e `z=` passam por
  `vim.ui.select()`, então um seletor como o fzf-lua assume esses menus;
- `vim.ui.img` mostra imagens pelo protocolo gráfico do terminal kitty;
- a opção `'autoread'` usa observadores de arquivo e detecta mudanças externas
  na hora;
- a janela de linha de comando (aberta com `q:`) virou um buffer comum, sem as
  restrições antigas.

O projeto também gera uma versão em WebAssembly a cada commit, um caminho para
rodar o editor no navegador e em outros ambientes. As notas da versão avisam que
isso ainda é muito experimental. No fim do anúncio, Keyes diz que os agentes de
IA voltam a questionar o papel dos editores e defende que o Neovim mantenha um
nicho claro.

Fontes: [anúncio do Neovim 0.13](https://neovim.io/news/release-0.13/),
[notas da versão](https://github.com/neovim/neovim/blob/v0.13.0/runtime/doc/news.txt),
[lançamento no GitHub](https://github.com/neovim/neovim/releases/tag/v0.13.0).

## Falha NemesIIS dá execução remota de código em servidores IIS com uma única requisição, e ataques em massa começaram horas depois da correção

A Microsoft corrigiu em 8 de dezembro a CVE-2026-142748, apelidada de NemesIIS,
com nota 9,8 de 10. Ela atinge o IIS, o servidor web do Windows, quando roda
aplicações ASP.NET no .NET Framework, a versão clássica da plataforma. Um
atacante sem login manda uma única requisição GET e executa código no servidor.

**Quem está exposto.** Segundo o SANS Internet Storm Center, todo IIS com
ASP.NET no .NET Framework sem a atualização está vulnerável. ASP.NET Core e .NET
5 ou posterior ficam de fora. A BleepingComputer lembra que a falha está no
próprio pipeline do IIS e do .NET Framework, então até um servidor que só mostra
a página padrão do IIS pode ser alvo.

Isso inclui produtos da Microsoft que rodam sobre o IIS, como o Outlook na web
do Exchange, o SharePoint Server e portais do WSUS, segundo a BleepingComputer.
A VulnCheck, citada pela Dark Reading, contou pelo menos dois milhões de hosts
na internet com produtos Microsoft que usam o IIS de alguma forma. Uma varredura
externa não mostra quais deles já têm a correção.

**Antes, um conceito: compilação dinâmica.** No ASP.NET clássico, uma página
`.aspx` não precisa chegar compilada ao servidor. Na primeira requisição, o
servidor gera código-fonte a partir dela e compila na hora. A Microsoft descreve
a falha como injeção de código nesse passo: caracteres especiais no caminho da
URL escapam das diretivas do código gerado, e o servidor compila código do
atacante.

**Como a cadeia funciona.** O pesquisador Adam Kues, da Searchlight Cyber,
juntou três peças numa só requisição:

- uma brecha na checagem de travessia de diretório do ASP.NET, que só aparece
  com caminhos acima de 259 caracteres no modo legado de tratar caminhos, ligado
  por padrão em aplicações que miram versões do framework anteriores à 4.6.2;
- um ponteiro desatualizado no filtro que tira da URL os tokens de sessão sem
  cookie, um recurso antigo que continua ativo por padrão;
- injeção de código no compilador VB.NET, usando uma página que o próprio
  Windows guarda na pasta WinSxS.

O código roda com a conta do pool de aplicação do IIS. O SANS avisa que subir
dali para SYSTEM é trivial, porque essa conta tem por padrão o privilégio
SeImpersonatePrivilege. Seth Gibson, da VulnCheck, disse à Dark Reading que
aplicações com um TargetFramework moderno no web.config barram o método que a
empresa usou, mas o site padrão do IIS e o WSUS não barram.

**A IA ajudou, com muita condução.** Kues conta que usou o GPT 5.6-Sol e depois
o Daybreak Blue 6 Astra, que testava em acesso privado, para fazer engenharia
reversa do IIS. Ele escreve que os modelos ainda precisaram de "muita condução"
sobre onde procurar e como encadear as peças. A falha foi comunicada à Microsoft
em 2 de dezembro, em conjunto com a OpenAI.

**A exploração começou em horas.** A GreyNoise viu as primeiras tentativas por
volta das 7h UTC de 9 de dezembro, 4h no horário de Brasília. Desde a correção,
saíram várias provas de conceito públicas, entre elas uma da VulnCheck. Segundo
a BleepingComputer, um pesquisador da Huntress disse na noite de 9 que mais de
1.300 hosts em centenas de organizações já tinham sido invadidos.

A Huntress relata, depois da invasão, comandos de reconhecimento, mineradores de
criptomoeda, ferramentas de escalada de privilégio, coleta de credenciais e
webshells. A CISA, agência de cibersegurança dos EUA, incluiu a falha no
catálogo de vulnerabilidades exploradas em 9 de dezembro e deu às agências
federais até 12 de dezembro para corrigir. O NCSC britânico também emitiu
alerta.

Um detalhe para quem acompanha pelo site da Microsoft: na página da
CVE-2026-142748, consultada na manhã de 10 de dezembro, o campo "Exploited"
ainda aparecia como "No". A CISA, o NCSC e várias empresas de segurança já
registram ataques reais, então não vale esperar esse campo mudar para agir.

**A chave que sobrevive ao patch.** Segundo a BleepingComputer, os atacantes
estão roubando a machine key do ASP.NET, a chave que o servidor usa para assinar
e cifrar dados como o ViewState. O SANS explica o risco: com essa chave, dá para
voltar a executar código por desserialização mesmo depois da correção. Por isso,
corrigir não basta para quem ficou exposto.

**O que a Microsoft e os pesquisadores recomendam:**

- aplicar a atualização de segurança do .NET Framework e reiniciar os servidores
  (Microsoft);
- atualizar aplicações de terceiros baseadas em ASP.NET para versões com a
  correção (Microsoft);
- priorizar os IIS expostos à internet e, se não der para corrigir já, usar
  regras de WAF como medida temporária (Charles Carmakal, CTO da Mandiant,
  citado pela BleepingComputer); a Microsoft frisa que o WAF complementa a
  correção e não a substitui;
- trocar a MachineKey de servidores expostos que ficaram sem correção (SANS);
- se possível, isolar o sistema afetado e substituí-lo por um novo, já
  atualizado, ou restringir o acesso à faixa de IPs da organização (NCSC).

Fontes: [Searchlight Cyber](https://www.slcyber.io/research/nemesiis-writeup),
[Microsoft (MSRC)](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748),
[Microsoft (orientações e WAF)](https://techcommunity.microsoft.com/blog/azurenetworksecurityblog/addressing-cve-2026-142748-upgrade-guidance-and-azure-waf-mitigations/4580359),
[SANS ISC](https://isc.sans.edu/diary/33592),
[BleepingComputer](https://www.bleepingcomputer.com/news/security/critical-nemesiis-microsoft-flaw-now-widely-exploited-in-attacks/),
[Dark Reading](https://www.darkreading.com/vulnerabilities-threats/critical-microsoft-nemesiis-flaw-active-exploitation),
[NCSC](https://www.ncsc.gov.uk/news/active-exploitation-of-vulnerability-affecting-microsoft-net-framework-aspnet),
[CISA](https://www.cisa.gov/news-events/alerts/2026/12/09/cisa-adds-six-known-exploited-vulnerabilities-catalog).

## Dois posts do TabNews mostram como evitar pagamento em dobro quando a fila repete a mensagem, e o GitHub conta como retries sem freio afetaram 65% das execuções do Actions

Dois desenvolvedores publicaram no TabNews, em 9 de dezembro, estudos detalhados
sobre o mesmo problema: o que fazer quando um sistema de pagamento recebe a
mesma ordem duas vezes. No mesmo dia, o GitHub publicou o relatório de
disponibilidade de novembro, com um caso em que repetir pedidos sem freio piorou
uma pane.

**Antes, um conceito: idempotência.** Uma operação é idempotente quando
executá-la duas vezes tem o mesmo efeito que executá-la uma vez. Nos dois posts,
a fila entrega cada mensagem "pelo menos uma vez" (at-least-once): ela chega,
mas pode chegar repetida. Então quem consome a fila precisa aguentar a
repetição.

**A janela entre o commit e o ACK.** No primeiro post, luanrodriguesdev imagina
um worker que grava o pagamento no PostgreSQL, faz o commit e morre antes de
confirmar a mensagem ao RabbitMQ (o ACK). A fila então entrega a mesma mensagem
a outro worker. Inverter a ordem só troca o problema: com o ACK antes do commit,
uma queda no meio faz o pagamento nunca ser processado.

O autor explica que são dois sistemas independentes, e a transação do banco não
engloba o ACK da fila. Por isso, reprocessar é normal nessa arquitetura. Nem é
preciso o gateway de pagamento mandar o webhook duas vezes: uma única
notificação pode virar várias execuções dentro da própria infraestrutura.

**Por que "já vi esse evento?" não basta.** A solução comum é guardar os IDs dos
eventos processados e consultar antes de agir. Mas dois workers podem consultar
ao mesmo tempo, receber "não" e processar os dois. No nível de isolamento padrão
do PostgreSQL, o READ COMMITTED, isso acontece mesmo dentro de transações. E o
`SELECT FOR UPDATE` não ajuda, porque não há linha para travar se o registro
ainda não existe.

A saída proposta é deixar a restrição de unicidade do banco coordenar os
workers, com um `INSERT ... ON CONFLICT DO NOTHING`. Só uma transação consegue
gravar aquela chave; a outra encontra o conflito. O autor frisa que esse
registro precisa estar na mesma transação da mudança financeira. Senão, o evento
pode ficar marcado como processado sem a assinatura ter sido renovada.

**Deduplicar a operação, não a notificação.** Dois eventos com IDs diferentes,
um de "aprovado" e outro de "confirmado", podem representar o mesmo pagamento. O
inverso também acontece: se um timeout leva a uma segunda tentativa e as duas
cobranças da mesma fatura de R$ 49,90 são aprovadas, o cliente pagou de fato R$
99,80.

Para esse caso, o autor sugere registrar os dois pagamentos, mas conceder só um
período de assinatura por fatura. O excedente vira uma ocorrência a conciliar ou
estornar. Ele também aponta que somar 30 dias à data de expiração não é
idempotente, porque rodar duas vezes dá 60 dias. A alternativa é a própria
fatura definir o período concedido.

**O outbox também repete.** O padrão outbox transacional grava a intenção de
publicar um evento na mesma transação do pagamento, e outro processo publica
depois. Isso resolve a consistência entre banco e fila, mas o publicador pode
morrer depois de publicar e antes de anotar que publicou. Os consumidores
continuam precisando lidar com repetição, um detalhe que o autor diz receber
pouca atenção.

**PayWallet: cinco camadas.** O segundo post, de dedezza1D, descreve o
PayWallet, um projeto de demonstração com Java 21, Spring Boot, Postgres, Redis
e Kafka. O ponto de partida é o timeout no app: o servidor pode ter feito a
transferência, e só a resposta se perdeu. Se o usuário tenta de novo e o
servidor aceita, o dinheiro sai duas vezes.

As camadas descritas pelo autor:

- **App:** a chave de idempotência, enviada no header `Idempotency-Key`, é
  gerada uma vez por pagamento e reaproveitada nas novas tentativas por até uma
  hora; um hash do formulário (valor, destinatário e mensagem) indica se ainda é
  o mesmo pagamento;
- **API:** se a chave já existe no ledger, a API devolve a resposta original com
  status 200 e o header `Idempotent-Replayed: true`; uma trava no Redis responde
  409 a pedidos simultâneos, e a mesma chave com outro valor recebe 422;
- **Banco:** uma coluna `UNIQUE` na chave é a garantia final, caso a trava do
  Redis expire ou se perca;
- **Rede externa:** antes de estornar um Pix recusado, um worker consulta o
  status na rede, porque a recusa pode ser só de um reenvio duplicado de um Pix
  que já foi pago;
- **Eventos:** outbox transacional com Kafka e consumidores que ignoram
  duplicados.

O autor descreve testes em que dez requisições paralelas com a mesma chave criam
uma só transferência. Ele também lista as limitações: a chave do app expira em
uma hora e fica presa à aba do navegador. Uma nova tentativa em outra aba vira
outro pagamento para a API.

**Quando o retry vira o problema.** No relatório de novembro, o GitHub conta que
em 9 de novembro migrava um banco central do Actions para uma nova região. Os
limites internos de taxa da região nova estavam baixos demais, e os pedidos
começaram a ser rejeitados.

Segundo o GitHub, os serviços repetiram esses pedidos sem tratar a resposta de
limite de taxa como falha, então não recuaram. Os retries jogaram ainda mais
tráfego numa região já acima do limite. No pior momento, 65% das execuções de
workflow foram afetadas. A empresa diz que está mudando os serviços do Actions
para fazer backoff nesse tipo de erro.

As três histórias tratam a mesma questão por lados diferentes: repetir só é
seguro quando a operação aguenta a repetição e quando quem repete sabe a hora de
esperar. O blog já tratou do assunto quando
[a Uber freou tempestades de retries](/2026/uber-freia-tempestades-de-retries-e-dokploy-corrige-backup-que-pode-dar-root/)
e quando
[agentes de IA pagaram duas vezes por causa de um timeout](/2026/porta-tcp-linux-sequestrada-hashicorp-ci-agentes-pagam-duas-vezes-sqlite-ia/).

Fontes:
[TabNews (luanrodriguesdev)](https://www.tabnews.com.br/luanrodriguesdev/o-pagamento-foi-aprovado-o-worker-morreu-e-a-fila-entregou-a-mensagem-novamente-e-agora),
[TabNews (dedezza1D)](https://www.tabnews.com.br/dedezza1D/um-timeout-nao-quer-dizer-que-o-pagamento-falhou-como-o-paywallet-evita-transferencias-duplicadas),
[repositório do PayWallet](https://github.com/dedezza1D/paywallet),
[GitHub](https://github.blog/news-insights/company-news/github-availability-report-november-2026/).

## O Slack conta como o Speck, seu agente de código interno, ganhou três versões de arquitetura em nove meses e já faz mais da metade dos merges nos repositórios principais

A equipe de engenharia do Slack publicou em 9 de dezembro a história do Speck, o
agente de código que a empresa usa internamente. Segundo o Slack, na primeira
semana de dezembro o Speck fez o merge de mais de 5 mil pull requests, mais da
metade dos PRs nos repositórios principais. São números da própria empresa, num
texto que também divulga a plataforma Slack Code.

**Versão 1: um sidecar com o Claude Agent SDK.** O projeto começou em fevereiro
de 2026, e o alfa saiu em maio. Um serviço pequeno, o sidecar, rodava ao lado do
código no ambiente de desenvolvimento remoto, executando o Claude Agent SDK. O
app do Slack só repassava as mensagens. Como o SDK já trazia o loop do agente e
as ferramentas, o alfa ficou pronto em cerca de três meses.

**Um canal por tarefa.** Em junho, o Slack lançou internamente os canais do
Slack Code. Cada tarefa ganha um canal com a conversa, o ambiente, o diff, a
documentação e o PR. A ideia é alguém ler o plano e dizer "não é assim" antes de
qualquer PR existir, levando a discussão da revisão para a autoria.

**O agente não tem acesso próprio.** Cada mensagem roda com a conta do GitHub, a
conexão do Slack e as ferramentas MCP de quem a enviou. O Speck faz commits e
abre PRs em nome dessa pessoa. Se duas pessoas trabalham no mesmo canal, cada
pedido gera commits com o nome de quem pediu, e cada um responde pelo que pediu.

**Versão 2: um harness próprio.** O sidecar prendia o agente a um ambiente por
sessão, pensado para uma pessoa num branch. Pedidos que cruzavam dois
repositórios davam erro, e as sessões demoravam a começar. No fim de agosto, a
equipe desenhou um harness em que o agente roda fora dos ambientes, num serviço
de backend.

Esse harness usa um framework open source para o loop do agente e um motor de
workflow que roda cada turno como um workflow. O estado das sessões fica no
Redis, e o mesmo loop roda modelos da Anthropic e da OpenAI. O próprio modelo
decide quais repositórios e quantos ambientes a tarefa precisa. No fim de
outubro, a primeira resposta saía em 8,5 segundos na mediana, três vezes mais
rápido que antes.

**Depois do PR.** Resultados de CI, revisões e conflitos de merge chegam ao
Speck por webhook e iniciam um turno em nome de quem abriu o PR. O modelo decide
o que fazer, e cada pessoa pode desligar a reação automática para cada tipo de
evento.

**Versão 3: microVMs.** O crescimento esbarrou na capacidade: faltaram
ambientes, e até os limites de taxa da API do próprio Slack frearam o agente. A
terceira versão, em andamento, roda o agente dentro de uma microVM com o código
e as ferramentas, que pode ser parada e retomada. Nas palavras do Slack, o
agente volta para dentro do ambiente, mas agora num ambiente feito para agentes.

O texto também descreve o que o Slack chama de "fábricas de software": canais
que ficam abertos e pegam trabalho sozinhos. Um deles procura testes instáveis a
cada hora e prepara a correção para o time responsável. Nesses fluxos, o Speck
propõe mudanças para uma pessoa fazer o merge e chama alguém quando a ação passa
das suas permissões.

Fonte:
[Slack Engineering](https://slack.engineering/speck-we-moved-the-agent-not-the-work/).

## Destaques rápidos para hoje.

- **A HashiCorp confirma acesso indevido ao HCP Terraform e suspende o
  serviço.** Na atualização de 9 de dezembro do boletim HCSEC-2026-64, a empresa
  diz ter encontrado acesso não autorizado ao HCP Terraform, o antigo Terraform
  Cloud, e suspendeu o serviço para conter o ataque. Vault, Terraform e os
  outros produtos auto-hospedados ficam fora do escopo, e a HashiCorp promete
  avisar os clientes afetados. A atualização saiu no mesmo boletim do
  [ataque ao CI da HashiCorp](/2026/porta-tcp-linux-sequestrada-hashicorp-ci-agentes-pagam-duas-vezes-sqlite-ia/),
  mas a empresa não diz se os dois casos estão ligados. Fonte:
  [HashiCorp](https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-9-2026/78844).

- **Quatro falhas encadeadas no gVisor levam de um contêiner a root no host.** O
  gVisor é a sandbox do Google que põe um kernel em espaço de usuário entre o
  contêiner e o Linux. A Xint publicou em 8 de dezembro uma cadeia em que uma
  imagem de contêiner maliciosa, na configuração padrão, escreve no disco raiz
  do host e executa código como root. Afeta as versões release-20261019.0 a
  release-20261109.0; a correção está na release-20261130.0. A Xint relatou
  ainda um desvio de um patch anterior, em análise. Fonte:
  [Xint](https://xint.io/blog/4-vulnerabilities-that-enabled-a-gvisor-escape).

- **CISA marca como explorada uma falha do kernel Linux corrigida em junho.** A
  CVE-2026-52910 é uma condição de corrida no reuseport com BPF: um programa
  cBPF era liberado enquanto ainda podia ser lido, e a memória liberada seguia
  em uso. A CISA diz que um atacante local pode usá-la para virar root e a pôs
  no catálogo de exploradas em 9 de dezembro, sem detalhar os ataques. As séries
  estáveis já têm a correção, como 6.6.143, 6.12.94, 6.18.36 e 7.0.13. Fontes:
  [CISA](https://www.cisa.gov/known-exploited-vulnerabilities-catalog?field_cve=CVE-2026-52910),
  [NVD](https://nvd.nist.gov/vuln/detail/CVE-2026-52910).

- **glibc deixa a variável OUTPUT_CHARSET chegar a programas setuid desde a
  versão 2.2.** Na CVE-2026-136270, de nota 7,8, a glibc das versões 2.2 a 2.44
  não limpa essa variável de ambiente para programas privilegiados. Quem já tem
  acesso local e roda programas setuid pode escalar privilégios. A correção
  entrou no código da futura 2.45, e Ubuntu e Debian já publicaram pacotes
  corrigidos. Processos abertos continuam com a biblioteca antiga até serem
  reiniciados. Fontes:
  [glibc (oss-security)](https://www.openwall.com/lists/oss-security/2026/12/08/8),
  [Ubuntu](https://ubuntu.com/security/notices/USN-9730-1),
  [Debian](https://security-tracker.debian.org/tracker/CVE-2026-136270).

- **Node.js publica correções de segurança nas três linhas LTS.** As versões
  26.15.0, 24.24.0 e 22.24.0 saíram em 9 de dezembro como lançamentos de
  segurança. Só a 26.15.0 corrige 17 falhas, quatro de severidade alta: uma no
  HTTP/2, duas em checagens de TLS e uma na leitura de chaves PEM públicas. Ela
  também atualiza o OpenSSL para 3.5.10. Quem empacota Node em contêiner precisa
  reconstruir as imagens. Fontes:
  [Node.js 26.15.0](https://nodejs.org/en/blog/release/v26.15.0),
  [24.24.0](https://nodejs.org/en/blog/release/v24.24.0),
  [22.24.0](https://nodejs.org/en/blog/release/v22.24.0).

- **Falha explorada no FortiManager deixa atacante sem login executar
  comandos.** A CVE-2026-147577, de nota 9,6, atinge o FortiManager e o
  FortiAnalyzer, consoles da Fortinet para gerenciar equipamentos e analisar
  logs. A empresa confirma ataques ao FortiManager. A correção está nas versões
  8.0.3 e 7.6.9; as séries 7.4 e 7.2 não são afetadas. Um sinal de invasão é o
  arquivo `/tmp/a_auth_keys.bak`, visível com
  `diagnose system filesystem list tmp`. Fonte:
  [Fortinet](https://www.fortiguard.com/psirt/FG-IR-26-290).

- **No cron, `0 0 13 * 5` não quer dizer "sexta-feira 13".** Um post no TabNews
  lembra que, quando os campos de dia do mês e de dia da semana estão ambos
  restritos, o cron roda quando qualquer um bate, como diz o manual do crontab.
  A linha roda todo dia 13 e toda sexta: 627 vezes entre 2027 e 2036, contra 15
  sextas-feiras 13. Recontamos o calendário e os números conferem. Fontes:
  [TabNews](https://www.tabnews.com.br/leejunyeol25/cron-os-dois-campos-de-dia-sao-um-or-0-0-13-5-roda-627-vezes-em-dez-anos),
  [manual do crontab](https://man7.org/linux/man-pages/man5/crontab.5.html).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 44339
source_urls:
  - https://neovim.io/news/release-0.13/
  - https://github.com/neovim/neovim/blob/v0.13.0/runtime/doc/news.txt
  - https://github.com/neovim/neovim/releases/tag/v0.13.0
  - https://www.slcyber.io/research/nemesiis-writeup
  - https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-142748
  - https://techcommunity.microsoft.com/blog/azurenetworksecurityblog/addressing-cve-2026-142748-upgrade-guidance-and-azure-waf-mitigations/4580359
  - https://isc.sans.edu/diary/33592
  - https://www.bleepingcomputer.com/news/security/critical-nemesiis-microsoft-flaw-now-widely-exploited-in-attacks/
  - https://www.darkreading.com/vulnerabilities-threats/critical-microsoft-nemesiis-flaw-active-exploitation
  - https://www.ncsc.gov.uk/news/active-exploitation-of-vulnerability-affecting-microsoft-net-framework-aspnet
  - https://www.cisa.gov/news-events/alerts/2026/12/09/cisa-adds-six-known-exploited-vulnerabilities-catalog
  - https://www.tabnews.com.br/luanrodriguesdev/o-pagamento-foi-aprovado-o-worker-morreu-e-a-fila-entregou-a-mensagem-novamente-e-agora
  - https://www.tabnews.com.br/dedezza1D/um-timeout-nao-quer-dizer-que-o-pagamento-falhou-como-o-paywallet-evita-transferencias-duplicadas
  - https://github.com/dedezza1D/paywallet
  - https://github.blog/news-insights/company-news/github-availability-report-november-2026/
  - https://slack.engineering/speck-we-moved-the-agent-not-the-work/
  - https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-9-2026/78844
  - https://xint.io/blog/4-vulnerabilities-that-enabled-a-gvisor-escape
  - https://www.cisa.gov/known-exploited-vulnerabilities-catalog?field_cve=CVE-2026-52910
  - https://nvd.nist.gov/vuln/detail/CVE-2026-52910
  - https://www.openwall.com/lists/oss-security/2026/12/08/8
  - https://ubuntu.com/security/notices/USN-9730-1
  - https://security-tracker.debian.org/tracker/CVE-2026-136270
  - https://nodejs.org/en/blog/release/v26.15.0
  - https://nodejs.org/en/blog/release/v24.24.0
  - https://nodejs.org/en/blog/release/v22.24.0
  - https://www.fortiguard.com/psirt/FG-IR-26-290
  - https://www.tabnews.com.br/leejunyeol25/cron-os-dois-campos-de-dia-sao-um-or-0-0-13-5-roda-627-vezes-em-dez-anos
  - https://man7.org/linux/man-pages/man5/crontab.5.html
-->
