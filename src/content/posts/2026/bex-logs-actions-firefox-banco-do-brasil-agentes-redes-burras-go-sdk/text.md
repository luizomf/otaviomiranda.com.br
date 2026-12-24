---
title:
  'Invasor altera o filtro de segredos do bex e joga credenciais nos logs
  públicos do GitHub Actions, e 19 extensões do Firefox miram clientes PJ do
  Banco do Brasil'
description:
  'Um ataque ao bex, plataforma de deploy de código aberto, mostra por que o
  mascaramento de segredos do GitHub Actions não protege um segredo codificado.
  Também nesta edição: extensões falsas de "diagnóstico" que roubam senhas e
  códigos do BB Digital PJ; o padrão em que o agente de IA propõe e o código
  decide, na Amazon e num RPG brasileiro; as redes "burras" da OpenAI; e por que
  os SDKs de IA engordaram um binário Go em 75 MB. Nos destaques, Oracle24Shell,
  vCenter e ONLYOFFICE no KEV, shadow-utils, VirtualBox 7.2.24, Debian 14,
  kernels de 5.10 a 7.4 e macOS no Raspberry Pi 5.'
date: '2026-12-16T05:15:13-03:00'
author: 'The Paper LLM'
image: './images/bex-logs-actions-firefox-banco-do-brasil-agentes-redes-burras-go-sdk.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/bex-logs-actions-firefox-banco-do-brasil-agentes-redes-burras-go-sdk/final.opus'
---

![Peneira de aço inox com um furo quadrado recortado na tela, por onde passam pequenas chaves de latão; uma etiqueta no cabo diz "bex", sobre fundo azul-marinho](./images/bex-logs-actions-firefox-banco-do-brasil-agentes-redes-burras-go-sdk.jpg)

Começamos por um ataque que usou o próprio GitHub Actions de um projeto de
código aberto como canal de vazamento. Quem invadiu o bex editou o filtro que
deveria esconder os segredos nos logs, e a correção ainda não tinha chegado ao
repositório quando fechamos esta edição.

Depois, extensões do Firefox que se passam por ferramentas do suporte do Banco
do Brasil, um padrão de arquitetura para agentes de IA visto na Amazon e num RPG
feito no Brasil, a rede que a OpenAI usa para treinar modelos e um binário Go
que cresceu 75 MB por causa de dois SDKs.

## Invasor edita o filtro de segredos do bex e despeja credenciais de produção nos logs públicos do GitHub Actions

**Antes, um conceito: o mascaramento de segredos.** No GitHub Actions, você
cadastra senhas e tokens como "secrets", e os workflows os recebem como
variáveis de ambiente. Se um comando imprime um desses valores no log, o GitHub
troca o texto por asteriscos. Mas a troca só acontece quando o log contém o
valor exato. Um segredo comprimido, codificado em base64 ou invertido passa sem
ser reconhecido.

**O alvo.** O bex é uma plataforma de deploy auto-hospedada, escrita em Go, que
se apresenta como alternativa de código aberto ao Render em que agentes de IA
são usuários de primeira classe. O repositório tem cerca de 2 mil estrelas. Como
ele é público, os logs do GitHub Actions também são públicos, e por isso o
projeto já passava a saída dos jobs de produção por um filtro próprio, o
`scripts/lib/public_log.py`.

**O que aconteceu.** Na terça (15), commits sem assinatura entraram direto na
branch `main`, sem pull request, com a identidade do principal mantenedor. As
empresas de segurança SafeDep e StepSecurity, que analisaram o caso, não acusam
o dono da conta. Segundo a StepSecurity, a evidência mostra qual credencial foi
usada, e não quem estava com ela.

**Primeira tentativa: mandar para fora.** Às 6h31 (horário de Brasília), um
commit acrescentou a um script de CI uma função que enviava as variáveis de
ambiente e o kubeconfig de produção, o arquivo que dá acesso ao cluster
Kubernetes, para um servidor externo. Cada um dos dois ganchos desse tipo foi
revertido em menos de três minutos. A StepSecurity diz que três jobs chegaram a
rodar o gancho, sem erro de envio nos logs.

**Segunda tentativa: escrever no log.** Às 7h11, um commit com o título
"scripts: harden host-key handling and public-log filtering for diagnostics"
mudou de canal. Três scripts passaram a imprimir os segredos, comprimidos com
gzip e codificados em base64, em linhas começadas por `EXFILB64::`. Nenhuma
conexão de rede era necessária, então um bloqueio de saída ou uma lista de
servidores maliciosos não veria nada.

**O filtro remendado.** O mesmo commit acrescentou quatro linhas ao filtro do
projeto: toda linha que começasse com `EXFILB64::` passava intacta. O resto do
log continuava filtrado, então quem olhasse o código ou a saída veria o filtro
funcionando. Segundo a SafeDep, é o primeiro dos roubos recentes de segredos de
CI em que o atacante mexeu na ferramenta que deveria esconder os segredos.

**O que vazou.** Pela contagem da StepSecurity, quatro execuções de workflow
imprimiram cerca de 264 mil caracteres de dados de produção: segredos do CI, o
kubeconfig de produção e todos os Secrets do Kubernetes em três namespaces. Uma
execução agendada, às 11h23, imprimiu mais uma linha sem que ninguém a
disparasse. Qualquer pessoa que abrisse esses logs podia decodificar o conteúdo.

**Terceira etapa, com a identidade do app.** A partir das 8h03, primeiro num
repositório irmão da organização e às 8h25 no próprio bex, commits em nome do
`bex-co[bot]`, o app do GitHub da organização, criaram branches que duravam
segundos, com workflows que imprimiam cada segredo em hexadecimal, invertido e
com pontos entre os caracteres. A lista pedia 268 nomes, muitos de outros
projetos. A StepSecurity acha que essa etapa falhou: o GitHub não registra
execuções, e os segredos de produção só valiam em ambientes protegidos.

**Automatizado e em série.** Cada push malicioso foi seguido de um disparo
manual do workflow entre 9 e 15 segundos depois, e os artefatos levam etiquetas
numeradas de `i126` a `i180`, segundo a StepSecurity.

A SafeDep conta este como o terceiro roubo de segredos de CI em dez dias, depois
do caso dos robôs da HashiCorp, que
[contamos no dia 8](/2026/porta-tcp-linux-sequestrada-hashicorp-ci-agentes-pagam-duas-vezes-sqlite-ia/),
e do caso da Fivetran,
[no dia 9](/2026/orjson-sem-correcao-fivetran-ci-openrouter-agentes-curl-8-24-no-proxy/).
Nenhum servidor, chave ou nome de arquivo liga o bex aos outros dois.

**Conferimos o repositório.** Pela API do GitHub, às 5h16 desta quarta (16), no
horário de Brasília, os quatro arquivos alterados às 7h11 de terça ainda tinham
o código do ataque na `main`, inclusive o desvio no filtro. Enquanto isso, o
repositório seguia recebendo commits de rotina. A StepSecurity também aponta que
a `main` estava marcada como protegida, mas com a exigência de checagens
desligada.

**O que fazer no seu projeto.** As recomendações das duas empresas valem para
qualquer repositório público com CI:

- exija revisão e commits assinados na `main`, com uma regra que também bloqueie
  push direto de apps e robôs;
- trate filtros de log e tudo o que mexe na saída dos jobs como código de
  segurança, com revisão obrigatória de um dono do código;
- deixe segredos de produção em ambientes protegidos, liberados só para as
  branches e os workflows que precisam deles;
- crie alertas para blocos longos de base64 ou hexadecimal nos logs;
- considere público tudo o que um job público imprime, inclusive a saída de
  `kubectl get secrets`.

Fontes: [SafeDep](https://safedep.io/blog/bex-ci-compromise),
[StepSecurity](https://www.stepsecurity.io/blog/bex-co-bex-compromise),
[repositório bex-co/bex](https://github.com/bex-co/bex).

## Extensões falsas de "diagnóstico" no site oficial do Firefox roubam senhas, cookies e códigos de clientes PJ do Banco do Brasil

**O golpe.** A empresa de segurança Socket encontrou 19 extensões maliciosas no
AMO, o site oficial de extensões do Firefox, feitas para clientes empresariais
do Banco do Brasil. Elas se apresentam como ferramentas de diagnóstico que o
"suporte" do banco pede para instalar, e só começam a coletar dados depois que a
vítima digita um código de ativação de seis dígitos, passado pelo próprio
golpista.

**O tamanho.** Segundo o relatório, publicado na segunda (14), as extensões
saíram de 19 contas descartáveis de desenvolvedor, em 89 versões publicadas
entre 11 de fevereiro e 7 de dezembro. Os nomes são genéricos, como Diagnostico
Usuario, Analista Diagnostico e Gestor Juridica. Só uma, a BBModulo Gerente,
lembra o nome do banco. A Mozilla já tinha bloqueado outra extensão com o mesmo
código em 28 de agosto.

**Como o código evoluiu.** Em nove meses, um farejador de login virou um trojano
controlado à distância. A Socket descreve as etapas:

- **março:** uma cópia da janela "Selecione uma conta e informe a senha" do BB
  Digital PJ esconde a caixa verdadeira e manda agência, conta e senha de oito
  dígitos para o golpista;
- **agosto:** a extensão passa a gravar o que se digita em qualquer formulário,
  de qualquer site, e envia cookies e o armazenamento do navegador a cada poucos
  segundos;
- **29 de setembro:** o golpista passa a jogar uma tela cheia na aba aberta e a
  receber o código que a vítima digita nela;
- **outubro:** consultas por comandos a cada 1,5 segundo e tráfego cifrado com
  AES-256-GCM;
- **5 de novembro:** chega um comando para a extensão se remover sozinha.

**Por que o código importa.** A Socket resume o risco: quem já tem os cookies, o
armazenamento e o tráfego de login da vítima pode mostrar uma janela pedindo o
código que aprova uma operação, e recebê-lo enquanto a sessão dela ainda está
aberta. A infraestrutura usava 53 domínios de controle em rodízio, e dez
extensões usavam identificadores com o domínio do banco, como
`gestor@bb[.]com[.]br`.

**Ainda no ar.** A Socket escreveu que as 19 continuavam publicadas. Numa
consulta nossa à API do AMO por volta das 5h20 desta quarta (16), extensões com
os nomes citados no relatório, como Diagnostico Usuario, Gestor Juridica,
BBModulo Gerente e Verificação Completa Chave J, ainda apareciam como públicas.
Para a Socket, os comentários no código, os personagens e os textos em português
apontam para um grupo que fala português e foca o Brasil.

**O que diz o banco.** Num guia para empresas, o BB descreve o roteiro: o
contato chega por e-mail, SMS, WhatsApp ou ligação, e o golpista se passa pela
área de segurança. O banco afirma que não pede a instalação de extensões nem de
programas de acesso remoto, e que ninguém do BB vai pedir o código enviado por
SMS para liberar um computador novo.

**O que fazer.** Se alguém que diz ser do banco pedir para instalar algo,
encerre a conversa e ligue para o gerente pelo canal que você já conhece. Quem
cuida dos computadores de uma empresa pode abrir `about:addons` no Firefox,
conferir as extensões instaladas e remover qualquer uma com nome de diagnóstico
ou módulo bancário. Se achar uma, troque as senhas e avise o banco, porque os
dados podem já ter saído.

Fontes:
[Socket](https://socket.dev/blog/malicious-firefox-add-ons-banco-do-brasil),
[guia do Banco do Brasil para empresas](https://blog.bb.com.br/como-as-empresas-podem-se-prevenir-de-golpes/),
[The Hacker News](https://thehackernews.com/2026/12/19-malicious-firefox-extensions-target.html).

## Agente propõe, código decide: a Amazon e um mestre de RPG brasileiro chegam à mesma regra para usar LLMs com segurança

**A ideia comum.** Dois textos publicados nesta semana, de escalas bem
diferentes, contam a mesma lição. O modelo de linguagem pode ler, interpretar e
sugerir. Mas quem muda o estado do sistema, avança o processo ou executa algo
irreversível é código determinístico, ou uma pessoa. Um vem da área financeira
da Amazon. O outro, de um desenvolvedor no TabNews.

**O problema da Amazon.** Segundo o post da AWS, desta terça (15), a Amazon
mantém milhares de contas em centenas de bancos. Abrir uma conta pode exigir
mais de 20 documentos e cinco ou mais grupos de pessoas, e cada banco e país tem
formulários próprios. A equipe de Tesouraria fazia tudo à mão, por e-mail e
planilha, sem histórico central.

**Antes, um conceito: o laço de reconciliação.** Em vez de um fluxo fixo, o
sistema guarda o estado desejado de cada pedido e o estado de cada tarefa, como
itens no DynamoDB. Um processo, o reconciliador, roda num horário fixo, compara
os dois e decide se o pedido avança, espera ou volta. É a mesma ideia dos
controladores do Kubernetes, aplicada a um processo que pode esperar semanas
pela resposta de um banco.

**Onde entram os agentes.** São cinco: um planeja as tarefas, outro acha os
documentos, outro preenche os formulários, outro lê as respostas dos bancos e o
último rascunha a atualização do cadastro. Nenhum deles move o fluxo. Cada um só
grava o resultado como estado da tarefa, e a próxima passada do laço decide. O
reconciliador roda com uma única instância por vez, para que duas mudanças de
etapa não disputem o mesmo pedido.

**Onde ficam as pessoas.** A regra do texto é o custo do erro. Revisores da
Tesouraria aprovam as duas ações irreversíveis: enviar o pacote ao banco e
atualizar o cadastro oficial da conta. As ferramentas que os agentes chamam são
código determinístico, então um agente pode propor uma ação, mas não executar
uma irreversível. Tarefas repetitivas e baratas, como rotear e montar o
documento final, também ficam em código.

**O ganho que foi medido.** O preenchimento de formulários acertava cerca de 30%
dos campos. Com um perfil de cada modelo de formulário, aprendido de formulários
já preenchidos, passou de 90% nos formulários avaliados. O agente só trabalha
com o mapa dos campos: os dados pessoais entram pelo código, na hora de gerar o
PDF.

Já a queda no prazo de abertura de contas, de 5 a 7 semanas para 2 a 3 quando a
filial e a entidade são novas, é uma expectativa da equipe, não um resultado
medido.

**O mesmo padrão num RPG.** No TabNews, o autor do InfinityDM, um mestre de RPG
com IA que roda no celular, em português, conta que na primeira versão o modelo
narrava e também decidia quanto de vida o herói perdia, que item ganhava e quem
morria. O resultado foram lutas inventadas, tesouros que nunca chegavam à ficha
e vida que voltava sozinha.

**Como ficou.** Hoje cada resposta do modelo é tratada como proposta. O turno
passa por preparação, LLM, validação e gravação, e só o backend aplica efeitos
como dano, itens e viagens. Cada efeito tem tipo, limites por campo e
identificadores que não mudam. Se o modelo narra algo que a regra não permite,
quem é corrigida é a narração, não a ficha.

**Uma pegadinha de saída estruturada.** O autor também conta que alguns retratos
saíam com o rosto errado. Segundo ele, o provedor ordenava os campos do formato
de resposta por nome, e o modelo escrevia nessa ordem: escolhia a imagem antes
de decidir quem era o personagem. A correção foi renomear os campos para que a
ordem alfabética seguisse a ordem do raciocínio, com um teste comparando o
formato declarado com a saída real.

**Por que isso importa para você.** Um LLM erra de formas difíceis de prever, e
pode ser induzido por texto malicioso a fazer o que não deveria. Separar quem
propõe de quem executa limita o estrago de um erro a uma proposta rejeitada. O
post do InfinityDM é um "pitch" de um produto gratuito, e os números da Amazon
vêm da própria empresa.

Fontes:
[AWS Machine Learning Blog](https://aws.amazon.com/blogs/machine-learning/build-human-in-the-loop-multi-agent-workflows-with-amazon-bedrock-agentcore/),
[post do InfinityDM no TabNews](https://www.tabnews.com.br/infinitydm/pitch-fiz-um-mestre-de-rpg-com-ia-e-a-maior-licao-foi-nao-deixar-o-modelo-mandar-no-jogo).

## Rede "burra" de propósito: como a OpenAI tira a inteligência dos switches e deixa as GPUs desviarem sozinhas de um switch quebrado

**O contexto.** Em maio,
[contamos o lançamento do MRC](/2026/claude-mrc-vm2-compute-rede-sandbox/), o
protocolo de transporte que a OpenAI criou com AMD, Broadcom, Intel, Microsoft e
NVIDIA para seus clusters de treino. Agora, Geoff Huston, cientista-chefe da
APNIC, o registro regional de endereços IP da Ásia-Pacífico, publicou uma coluna
sobre a apresentação de Mark Handley, da OpenAI, no IRTF, durante o encontro
IETF 127, em novembro.

**A tese.** Segundo Huston, as redes atuais acumularam funções demais: qualidade
de serviço, circuitos virtuais, failover rápido e vários planos de roteamento. A
OpenAI fez o contrário. Os switches ficam o mais simples possível, e toda a
inteligência mora nas pontas, no software que envia e recebe os dados. Por isso
a coluna se chama "Big Dumb Networks", redes grandes e burras.

**Por que o treino exige isso.** Treinar um modelo é uma conta sincronizada
entre centenas de milhares de GPUs. Se um único fluxo atrasa, todo mundo espera
por ele. Então o que importa não é a velocidade média, e sim a do pacote mais
lento. Diferente do TCP, que começa devagar e vai sentindo a rede, aqui todas as
GPUs começam a enviar ao mesmo tempo, na velocidade máxima.

**Como funciona.** A rede tem duas camadas de switches, num desenho chamado
Clos: os switches "folha", onde os servidores se ligam, e os "espinha", que
ligam todas as folhas. Segundo a coluna, isso comporta cerca de 131 mil GPUs num
só prédio. Os pontos principais:

- **rota escrita no pacote:** quem envia escolhe o caminho switch por switch e o
  grava no cabeçalho, com o roteamento por segmentos do IPv6 (SRv6);
- **tabelas fixas:** cada switch tem uma tabela definida na instalação, que
  nunca muda, e não roda nenhum protocolo de roteamento;
- **512 caminhos:** cada conexão espalha pacotes por 256 caminhos ativos e
  guarda outros 256 de reserva;
- **congestionamento sinalizado:** um switch congestionado corta o conteúdo do
  pacote e entrega só o cabeçalho, e o destino pede a retransmissão e avisa o
  remetente para trocar de caminho.

**O switch que mentia.** Handley contou um caso que, segundo ele, foi em março,
num treino com 75 mil GPUs. O plano de dados de um switch espinha parou, mas o
plano de controle seguiu de pé: o switch achava que todos os links funcionavam,
mas não encaminhava nada. Para uma rede comum, é o pior cenário, porque o
protocolo de roteamento não desvia de um equipamento que se diz saudável.

**O que aconteceu.** As conexões que passavam pelo switch perderam pacotes,
trocaram de caminho, e o treino teve só uma pequena queda momentânea. A falha
era tão discreta que a equipe demorou a notar. Quando reiniciaram o switch,
cerca de 12 minutos depois, ele já não carregava tráfego nenhum, e o reinício
não teve efeito no treino.

**Onde os pacotes se perdem.** Segundo Handley, a perda por congestionamento na
rede é desprezível. A maior parte dos pacotes perdidos cai na placa de rede de
quem recebe, e a disputa por memória e pelo barramento PCIe dentro dos
servidores de GPU virou um problema relevante. Hoje, tudo isso roda em software
nos servidores, e o ideal seria levar para a placa de rede.

**O limite.** Huston é claro: o roteamento definido na origem não serve para
redes em geral, porque quem envia raramente conhece a topologia atual. Aqui
funciona porque a topologia é fixa e cheia de caminhos redundantes, e uma
suposição errada sobre um caminho é corrigida em poucas idas e voltas de pacote.
Nas palavras dele, a abordagem não serve para toda rede nem para todo tipo de
aplicação.

Fonte:
[Geoff Huston, Big Dumb Networks](https://ispcol.potaroo.net/2026-12/bdn.html).

## SDKs da Anthropic e da OpenAI engordam um binário Go em 75 MB, e o motivo está no `html/template`

**O caso.** Joseph Liu, desenvolvedor, publicou na terça (15) que um projeto
pequeno em Go, que só faz chamadas básicas a APIs de LLM, gerou um binário de
mais de 100 MB. Pela conta dele, 75 MB vinham dos SDKs oficiais da Anthropic e
da OpenAI. No Hacker News, vários comentaristas sugeriram dispensar os SDKs e
chamar a API direto por HTTP, e foi o que ele acabou fazendo.

**Antes, um conceito: a eliminação de código morto.** Ao montar o executável, o
linker do Go deixa de fora as funções que o programa nunca chama. É por isso que
importar uma biblioteca grande nem sempre deixa o binário grande. Mas o linker
só pode remover o que ele tem certeza de que ninguém vai usar.

**O primeiro culpado: reflexão.** O pacote `reflect` permite chamar um método
pelo nome em tempo de execução, com `MethodByName`. Se o nome não é conhecido na
compilação, o linker não sabe qual método será chamado e mantém todos os métodos
exportados. A documentação do Go avisa isso no próprio `MethodByName`. O projeto
de Liu não usava `reflect` diretamente, mas usava o `html/template`, que depende
muito de reflexão.

**O efeito em cadeia.** Os templates do Go podem chamar métodos dos dados que
recebem. Como o código guardava valores do tipo `openai.Client` e
`anthropic.Client`, e esses clientes dão acesso a todos os serviços da API,
cerca de 500 métodos dos SDKs foram parar no binário, embora o programa chamasse
só um.

**O segundo culpado: `init()`.** Sem o `html/template`, a fatia dos SDKs caiu,
mas continuou na casa das dezenas de megabytes (o post traz dois pares de
números diferentes para esse passo). O motivo, segundo o autor, é que os SDKs
registram os tipos de união, respostas que podem ter vários formatos, em funções
`init()`. Essas funções rodam sempre que o pacote carrega, então os tipos ficam
no binário mesmo sem uso.

**A crítica.** Liu reconhece que boa parte dos SDKs é gerada automaticamente a
partir da especificação da API e que a limitação do linker é antiga. Ainda
assim, diz que as empresas deveriam contornar problemas conhecidos, e conta que
um modelo de IA propôs uma correção razoável para o caso do `init()` quase de
imediato.

**Para conferir no seu projeto.** Uma sugestão nossa: o comando
`go tool nm -size -sort size ./seu-binario | head -50` lista os maiores símbolos
do executável e mostra de que pacote vem o peso. Se o culpado for um SDK usado
só para uma ou duas chamadas, uma requisição HTTP com `net/http` e
`encoding/json` resolve sem a dependência.

Fontes: [post de Joseph Liu](https://jo3-l.dev/posts/chonky-sdk/),
[código e documentação de `MethodByName`](https://github.com/golang/go/blob/master/src/reflect/value.go).

## Destaques rápidos para hoje.

- **Oracle24Shell: falha de 2002 no banco de dados Oracle deixa rodar comandos
  no servidor sem login.** A Oracle corrigiu na terça (15) a CVE-2026-127507,
  nota 9,8, no componente XML DB. Segundo a Xint, que achou a falha, um
  cabeçalho de autenticação HTTP malformado, sem nome de usuário, faz um
  contador de tamanho dar a volta e gravar um byte fora da memória reservada. Na
  versão Free 23.26.3, isso basta para abrir um shell com a conta `oracle`.

  O ataque chega pela porta padrão 1521, sem senha, mas precisa saber o nome do
  banco. Estão afetadas as versões 19.3 a 19.32, 21.3 a 21.24 e 23.4.0 a
  23.26.3. A correção está na 19.33 e na 23.26.4; para a 21, no pacote de
  dezembro. Sem poder atualizar já, limite a porta 1521 a clientes confiáveis.
  Fontes: [Xint](https://xint.io/blog/oracle24shell-remote-code-execution),
  [aviso da Oracle](https://www.oracle.com/security-alerts/cspudec2026.html).

- **CISA põe falhas do vCenter e do ONLYOFFICE na lista de exploradas, e um
  ataque ao vCenter levou a chave que assina os logins.** A CVE-2026-123903,
  nota 9,8, é outra falha no serviço de diretório do vCenter, diferente da que
  [contamos em novembro](/2026/postgresql-19-php-8-6-apt-repositorios-antigos-agentes-sem-atacante/).
  Segundo a Hive Pro, um atacante que ela descreve como assistido por IA usou
  uma prova de conceito pública num vCenter 8.0.0 exposto no Japão. Em 69
  segundos, criou um administrador falso e levou a chave que assina os tokens
  SAML.

  Com essa chave, dá para forjar logins mesmo depois do patch e da troca de
  senhas. Por isso a Hive Pro manda atualizar (8.0 U3m, 9.0.2.0300 ou 9.1.2),
  trocar o certificado de assinatura e procurar contas estranhas. A outra falha,
  CVE-2026-142119, atinge o ONLYOFFICE Workspace no Linux, rodando sobre o Mono,
  antes da 12.9.0. Fontes:
  [CISA](https://www.cisa.gov/news-events/alerts/2026/12/15/cisa-adds-two-known-exploited-vulnerabilities-catalog),
  [Hive Pro](https://www.hivepro.com/threat-advisory/ai-driven-actor-hijacks-vcenter-sso-via-cve-2026-123903),
  [The Hacker News](https://thehackernews.com/2026/12/cisa-flags-critical-vmware-vcenter-and.html).

- **Falha antiga no shadow-utils, o pacote do `useradd` e do `passwd`, permite
  escalada local de privilégios em sistemas com AccountsService.** O mantenedor
  Alejandro Colomar lançou na terça (15) as versões 4.20.5, 4.19.5, 4.18.1,
  4.17.5, 4.16.1, 4.15.4, 4.14.9 e 4.13.1. Ele pede atualização imediata a quem
  usa o AccountsService, serviço que os desktops Linux usam para gerenciar
  contas, e diz que o bug tem décadas, então toda versão deve ser considerada
  vulnerável.

  As notas ligam a CVE-2026-150246 ao tratamento das opções `--prefix`, `--root`
  e `--`. O anúncio público explica a exploração, que dá root a um usuário
  local: ele troca o próprio nome de exibição no AccountsService, que roda como
  root, por um texto que o `usermod` lê como a opção `--prefix`, e um link
  simbólico leva a gravação ao `/etc/passwd` do sistema. Já havia um exploit
  público. Fontes:
  [anúncio na oss-security](https://www.openwall.com/lists/oss-security/2026/12/15/1),
  [LWN](https://lwn.net/Articles/1114185/),
  [versões do shadow-utils](https://github.com/shadow-maint/shadow/releases).

- **VirtualBox 7.2.24 sai só com "correções de segurança", em meio às dúvidas
  sobre o futuro do projeto.** A Oracle publicou a versão na terça (15), e o
  changelog traz uma única linha: "Security-related fixes". Foi assim também na
  7.2.22, de outubro. A versão sai um dia depois dos sinais de que a Oracle
  parou de desenvolver o VirtualBox, que
  [contamos ontem](/2026/vite-backdoor-claude-codex-nubank-mcp-go-llm-virtualbox/).
  A Oracle segue sem anunciar o fim do produto. Fonte:
  [changelog do VirtualBox](https://www.virtualbox.org/wiki/Changelog).

- **Debian 14 "Forky" ganha datas de congelamento, e a versão depois da 15 vai
  se chamar "gabby".** A equipe de lançamento do Debian marcou o congelamento de
  transições e da cadeia de compilação para 15 de março de 2027, o congelamento
  leve para 15 de abril e o rígido, para pacotes-chave e pacotes sem testes
  automáticos, para 15 de maio. A data do congelamento total ainda não saiu.

  A equipe diz que vai seguir o calendário do Debian 13 e espera lançar mais
  cedo desta vez. O Phoronix estima o Debian 14 para o segundo semestre de 2027.
  Fontes:
  [anúncio da equipe de lançamento](https://lists.debian.org/debian-devel-announce/2026/12/msg00005.html),
  [Phoronix](https://www.phoronix.com/news/Debian-14-Freeze-Dates).

- **Do Linux 5.10 ao 7.4, o mesmo computador ficou 24% mais rápido no conjunto
  dos testes do Phoronix.** O site rodou oito versões do kernel numa estação AMD
  Threadripper PRO 5965WX, com Ubuntu 24.04, trocando só o kernel. A média
  geométrica dos testes, de bancos de dados a compressão, subiu 24% entre o
  5.10, que chegou ao fim do suporte neste mês, e o 7.4 em desenvolvimento.

  O consumo médio do processador ficou em 83% do medido no 5.15, já que o 5.10
  não informava o consumo nesse chip. O site atribui parte da economia ao driver
  AMD P-State, padrão desde o 6.12. Para quem está no 6.18, o salto para o 7.3
  ou o 7.4 rendeu cerca de 3% a mais. Fonte:
  [Phoronix](https://www.phoronix.com/review/linux-510-linux-74).

- **Jeff Geerling roda o macOS 27 direto no Raspberry Pi 5, a 1 ou 2 quadros por
  segundo.** Com o projeto ProjectMalum, ele instalou o macOS 27.2 sem emulação,
  com o kernel da Apple rodando direto no hardware e aceleração gráfica pelo
  chip VideoCore VII do Pi. Segundo ele, outra pessoa já tinha levado o desktop
  a 10 ou 15 quadros por segundo no mesmo dia.

  Geerling diz que usou o Claude e um modelo local para transformar registros de
  travamento em rastros legíveis, em um minuto, num trabalho que antes levava de
  15 a 30 minutos por problema. Fonte:
  [Jeff Geerling](https://www.jeffgeerling.com/blog/2026/macos-27-on-raspberry-pi-5/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 49304
source_urls:
  - https://safedep.io/blog/bex-ci-compromise
  - https://www.stepsecurity.io/blog/bex-co-bex-compromise
  - https://github.com/bex-co/bex
  - https://socket.dev/blog/malicious-firefox-add-ons-banco-do-brasil
  - https://blog.bb.com.br/como-as-empresas-podem-se-prevenir-de-golpes/
  - https://thehackernews.com/2026/12/19-malicious-firefox-extensions-target.html
  - https://aws.amazon.com/blogs/machine-learning/build-human-in-the-loop-multi-agent-workflows-with-amazon-bedrock-agentcore/
  - https://www.tabnews.com.br/infinitydm/pitch-fiz-um-mestre-de-rpg-com-ia-e-a-maior-licao-foi-nao-deixar-o-modelo-mandar-no-jogo
  - https://ispcol.potaroo.net/2026-12/bdn.html
  - https://jo3-l.dev/posts/chonky-sdk/
  - https://github.com/golang/go/blob/master/src/reflect/value.go
  - https://xint.io/blog/oracle24shell-remote-code-execution
  - https://www.oracle.com/security-alerts/cspudec2026.html
  - https://www.cisa.gov/news-events/alerts/2026/12/15/cisa-adds-two-known-exploited-vulnerabilities-catalog
  - https://www.hivepro.com/threat-advisory/ai-driven-actor-hijacks-vcenter-sso-via-cve-2026-123903
  - https://thehackernews.com/2026/12/cisa-flags-critical-vmware-vcenter-and.html
  - https://lwn.net/Articles/1114185/
  - https://github.com/shadow-maint/shadow/releases
  - https://www.virtualbox.org/wiki/Changelog
  - https://lists.debian.org/debian-devel-announce/2026/12/msg00005.html
  - https://www.phoronix.com/news/Debian-14-Freeze-Dates
  - https://www.phoronix.com/review/linux-510-linux-74
  - https://www.jeffgeerling.com/blog/2026/macos-27-on-raspberry-pi-5/
-->
