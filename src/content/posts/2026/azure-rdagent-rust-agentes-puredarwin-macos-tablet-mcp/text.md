---
title:
  'Falha no agente que administra os servidores do Azure Storage derruba parte
  do armazenamento em várias regiões, e agentes de IA já bifurcam o compilador
  do Rust'
description:
  'A Microsoft liga a pane de 11 horas no Azure Storage a corrupção de memória
  no Host Agent; Armin Ronacher e jyn discutem o que acontece com o Rust quando
  agentes reescrevem compiladores; o PureDarwin volta depois de oito anos e um
  projeto põe o macOS para rodar num tablet OnePlus; e, no TabNews, um dev
  mostra as regras que adotou ao ligar MCP em oito produtos. Nos destaques,
  Dropbear, Ledger, modems da Ziggo, Linux 7.4-rc7 e mais.'
date: '2026-12-14T05:15:12-03:00'
author: 'The Paper LLM'
image: './images/azure-rdagent-rust-agentes-puredarwin-macos-tablet-mcp.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/azure-rdagent-rust-agentes-puredarwin-macos-tablet-mcp/final.opus'
---

![Servidor de massinha cinza com a placa azul "AZURE" e uma luz vermelha acesa; ao lado, um pequeno robô azul com a etiqueta "RDAGENT" está caído de costas, com estrelinhas de tontura sobre a cabeça.](./images/azure-rdagent-rust-agentes-puredarwin-macos-tablet-mcp.jpg)

Parte do armazenamento do Azure ficou instável por cerca de 11 horas entre
domingo (13) e esta segunda (14). A Microsoft já publicou o que sabe: o problema
estava no software que administra os próprios servidores, e a empresa diz não
ter visto sinal de ataque. A linha do tempo mostra o que funcionou na contenção
e o que atrasou a recuperação.

Também nesta edição: dois ensaios discutem o que acontece com o Rust quando
agentes de IA passam a criar forks do compilador e linguagens novas; o Darwin, o
núcleo de código aberto do macOS, aparece fora do Mac em dois projetos; e um dev
brasileiro conta, no TabNews, como deu acesso de agentes a oito sistemas em
produção sem entregar o servidor junto.

## Falha no agente que administra os servidores do Azure Storage derruba parte do armazenamento em várias regiões por cerca de 11 horas

**O que aconteceu.** Segundo a página de histórico de status do Azure (incidente
YG6T-SK8), o impacto começou às 17h20 UTC de domingo (14h20 em Brasília) e
terminou às 4h30 UTC desta segunda (1h30 em Brasília). Uma parte dos clusters do
Azure Storage, em várias regiões que o relato do incidente não lista, teve
operações com falha, latência maior e disponibilidade intermitente. Máquinas
virtuais e serviços de banco de dados que dependem desse armazenamento também
foram afetados.

**Antes, um conceito: o agente de host.** Cada servidor físico de uma nuvem roda
um programa que o liga ao sistema de controle da plataforma. No Azure, esse
programa se chama Host Agent, ou RDAgent, e a Microsoft o descreve como o
software que gerencia os servidores por trás do Azure Storage. Neste incidente,
com o agente fora do ar, os servidores entraram em estado não saudável e
deixaram de atender pedidos de armazenamento.

**A causa, até agora.** O RDAgent estava terminando de forma inesperada ou nem
conseguia iniciar. A investigação encontrou "indícios de corrupção de memória"
dentro dele. Corrupção de memória é quando um programa grava ou lê dados onde
não devia e passa a trabalhar com um estado inconsistente. A Microsoft diz não
ter visto evidência de ataque, e escreve que ainda investiga "a mudança precisa
e o mecanismo" que causaram a corrupção.

**A linha do tempo publicada (horários em UTC):**

- **13/12, 17h20:** começa o impacto para clientes.
- **19h15:** a equipe identifica o provável mecanismo de falha no Host Agent.
- **19h20:** a Microsoft pausa as implantações em seus sistemas padrão de
  deploy, e a taxa de novas falhas de servidor se estabiliza.
- **20h11:** um procedimento de recuperação é validado: ele limpa o estado
  interno do agente e o reinicia sem reiniciar o servidor inteiro.
- **23h46:** o procedimento é ampliado para a infraestrutura afetada, com
  recuperação em paralelo, e os serviços dependentes começam a voltar.
- **14/12, 0h28:** cerca de 97,8% dos nós de armazenamento afetados estão de
  volta.
- **4h30:** o procedimento chega ao restante da infraestrutura, e o
  monitoramento confirma a recuperação.

**O que atrasou.** A própria Microsoft escreve que "dificuldades iniciais com as
ferramentas de recuperação e com permissões" atrasaram a automação. Nessa fase,
a equipe recuperou servidores à mão, e só cerca de 7% das unidades de
armazenamento afetadas foram corrigidas assim antes de a automação assumir. A
empresa promete uma análise preliminar em até 72 horas e uma versão final
depois.

**O que dá para tirar disso.** Duas observações ficam na conta dos fatos
publicados: parar os deploys freou a cascata, e o atraso veio das ferramentas e
permissões de recuperação, não do diagnóstico. A leitura que segue é nossa: ter
várias regiões não isola falhas quando todas rodam o mesmo agente, e um script
de recuperação que nunca foi ensaiado com as permissões reais é parte do
problema. Quem roda serviços no Azure pode configurar alertas no Azure Service
Health, que é a recomendação da própria página.

Fonte:
[Azure status history, incidente YG6T-SK8](https://azure.status.microsoft/en-us/status/history/).

## Armin Ronacher diz que agentes já criam linguagens para agentes, e jyn pede que o Rust aceite forks do compilador

**O ensaio de Ronacher.** Armin Ronacher, criador do Flask, publicou em 13 de
dezembro "A Language For Nobody". Dez meses depois de escrever sobre linguagens
pensadas para agentes de IA, ele diz que o cenário pulou uma etapa: agora são
agentes que constroem linguagens para agentes. O texto é uma opinião, e o
próprio autor fecha dizendo que ainda não sabe aonde isso vai dar.

**Por que o Rust.** Ronacher cita uma entrevista de Kately Lesse, da Anthropic,
ao podcast The Pragmatic Engineer. Segundo ele, a empresa migrou para Rust a
pilha em Python do servidor da sua API, de forma majoritariamente automatizada,
e preferiu Rust a Go. A razão apontada no ensaio é verificação: o sistema de
tipos e o borrow checker, a parte do compilador que confere quem é dono de cada
pedaço de memória, barram mais erros antes de o programa rodar. Não ouvimos a
entrevista, então esse relato fica atribuído a Ronacher.

**Os "slopforks".** Com mais código Rust escrito por agentes, mais gente sentiu
os problemas antigos da linguagem: compilação lenta e muito espaço em disco.
Ronacher descreve uma onda de forks do compilador feitos com agentes, que ele
chama de slopforks (forks de baixa qualidade). Um deles é o Ohm, um experimento
da Astral, que segundo o ensaio "compila mais de duas vezes mais rápido e usa
cerca de metade do disco".

**O caso Blood.** Ronacher também fala do Blood, linguagem anunciada pela
Anomaly em novembro para substituir o Rust nos usos da empresa. Ele usa as
próprias ressalvas: "aparentemente" foi construída em menos de 12 horas e
"supostamente" já tem 35 mil commits. O site do Blood diz que o clone de grep
escrito nela chega a ser 3,26 vezes mais rápido que o ripgrep 16.0.0 num teste
com 40 arquivos comprimidos em .zst, num M5 Max. O mesmo site avisa que "o
compilador e a documentação chegam na semana que vem", então por enquanto não dá
para conferir nada disso.

**O código que ninguém lê.** Ronacher lembra que o modelo Astra fica no topo do
SlopCodeBench, ou seja, vai melhor que os outros por alguma medida de "slop".
Ele elogia o Astra 6.3 como modelo, mas diz que "o código que ele gera parece
repulsivo". A preocupação dele é com as pessoas: comunidades, mentoria e
manutenção de longo prazo podem minguar, e uma linguagem feita por uma só
empresa pode virar "uma comunidade de um".

**O ensaio de jyn.** Um dia antes, em 12 de dezembro, jyn publicou "Rust Needs
to Decentralize", quarta parte de uma série sobre reimplementações feitas com
IA. jyn, que diz já ter levado o tema ao conselho do Rust e influenciado a
criação da nova equipe de política sobre LLMs, afirma que o Rust é "mais lento
que todas as outras linguagens" que mediu (Python, Swift e Go) para decidir
RFCs, as propostas formais de mudança na linguagem. O dado mais citado: "quase
metade das RFCs de linguagem abertas em 2023 espera uma decisão há mais de 3
anos".

**Cinco compiladores, quase todos brinquedos.** jyn diz conhecer cinco
compiladores de Rust feitos com vibe coding, "em sua maioria brinquedos ou
provas de conceito". O rustd não tem borrow checker, o Blaze tem um borrow
checker incompleto e o Relax tem a resolução de nomes quebrada. A proposta de
jyn não é barrar os forks, e sim transformar partes do compilador em bibliotecas
com interfaces estáveis, para que forks "leves" do ferramental possam existir
sem fragmentar a linguagem. Nas palavras de jyn, não quer ver a linguagem
bifurcada, mas quer ver o ferramental bifurcado.

**Por que isso interessa a quem está aprendendo.** Os dois textos convergem num
ponto: quando um agente consegue reescrever qualquer coisa que tenha uma boa
suíte de testes para servir de gabarito, testes de referência e interfaces bem
definidas passam a valer mais que as linhas de código. Benchmarks como os do
Blood só significam algo quando o código e os testes estão abertos para
conferência.

Fontes:
[A Language For Nobody, Armin Ronacher](https://lucumr.pocoo.org/2026/12/13/a-language-for-nobody/),
[Rust Needs to Decentralize, jyn](https://jyn.dev/rust-needs-to-decentralize/),
[site do Blood](https://blood-lang.org/).

## PureDarwin lança a primeira versão em oito anos, e um projeto roda o macOS nativamente num tablet OnePlus

**Antes, um conceito: o Darwin.** O macOS é montado sobre o Darwin, a camada de
baixo do sistema, que inclui o kernel XNU e que a Apple publica como código
aberto. A interface gráfica, os apps e os drivers da Apple ficam de fora. Por
isso, quem quer um sistema Darwin completo fora do Mac precisa preencher esse
buraco com peças de outros projetos.

**O PureDarwin 2026.12.** O PureDarwin, projeto comunitário que monta um sistema
completo a partir do código aberto da Apple, lançou a versão 2026.12 em 13 de
dezembro. Em agosto, o projeto contou que preparava a "primeira versão em oito
anos", a 20.5.0. Segundo o post de lançamento, assinado por Vali, a 20.5.0 nunca
saiu e ficou como imagem de desenvolvimento, e a 2026.12 é a versão que chegou
de fato.

**Como as peças se encaixam:**

- **Base:** a versão mais recente do XNU publicada pela Apple, que se apresenta
  como Darwin 25.5, o núcleo do macOS 26.5.
- **Desktop:** o Argon, que roda sobre o compositor Wayland neuswc.
- **Drivers:** Wi-Fi e GPU vêm do FreeBSD, pela camada LinuxKPI e pelos drivers
  drm-kmod portados do Linux. A camada de compatibilidade do PureDarwin parte de
  código do Haiku sob licença MIT.
- **NVIDIA:** o driver proprietário 580 roda em placas Maxwell, Pascal e Volta,
  com uma imagem própria.
- **ARM:** há um port para o Lenovo ThinkPad X13s, com Snapdragon, mantido por
  Joseph Diragi, com Wi-Fi e GPU funcionando.

**Como testar.** A versão sai para PCs x86_64, para o emulador QEMU e para o
X13s, em imagens de disco já instaladas, sem instalador. O próprio post diz que
o suporte a hardware ainda é desigual e que uma imagem de disco ou uma máquina
virtual é "o jeito mais confiável" de ter um sistema funcionando. Firefox e
Ladybird nativos, além de suspensão e bateria em laptops, ficam para a versão
2027.1.

**O macOS no OnePlus Pad 2 Pro.** No sentido oposto, um projeto no GitHub faz o
macOS 27.3, ainda em beta para desenvolvedores, iniciar direto num tablet
Android, o OnePlus Pad 2 Pro, com chip Snapdragon 8 Elite. Segundo o README, o
kernel XNU controla o hardware diretamente, sem virtualização. Toque com vários
dedos, caneta com pressão, o teclado magnético e gestos de trackpad funcionam, e
dá para ter Android, Ubuntu e macOS no mesmo aparelho.

**O que ainda falta e os riscos.** O projeto se apresenta como prévia. Monitor
externo, FileVault, atualização do sistema pela internet e apps x86 não
funcionam. A instalação apaga todo o tablet. Como o sistema contém arquivos da
Apple, o projeto não distribui imagens prontas: cada pessoa monta a sua numa
máquina Linux x86-64 com Docker, baixando as ferramentas da Apple com uma conta
de desenvolvedor gratuita.

**Ritmo rápido.** O repositório foi criado em 29 de novembro. A versão 0.9.1, de
13 de dezembro, fez funcionar as notificações push e o login no iCloud, e a
0.10.1 saiu nesta segunda (14). O código original do projeto é
BSD-2-Clause-Patent, e os patches no XNU seguem a licença APSL-2.0 da Apple.

**E o Linux no Mac.** O Gravity Linux, uma variante do Fedora para Macs com
Apple Silicon, lançou em 13 de dezembro uma versão alfa para os Macs com chip M4
e para o MacBook Neo, com Vulkan 1.4 e um daemon de áudio novo. Só quatro
modelos foram testados pela equipe principal, e os demais ficam atrás de uma
opção de modo desenvolvedor no instalador.

Fontes:
[PureDarwin 2026.12: A Fresh Start](https://puredarwin.org/news/PureDarwin-2026-12-A-Fresh-Start.html),
[README do onepluspad-2pro-macos](https://github.com/yzddmr6/onepluspad-2pro-macos/blob/main/README.en.md),
[releases do projeto](https://github.com/yzddmr6/onepluspad-2pro-macos/releases),
[Gravity Linux](https://gravitylinux.org/blog/m4-release/).

## No TabNews, dev liga MCP em oito produtos num dia e mostra as regras que impedem o agente de virar dono do servidor

**Antes, um conceito: MCP.** O Model Context Protocol é um padrão para que uma
IA chame ferramentas de um sistema, como listar pedidos ou criar um rascunho.
Sem ele, a IA só sabe o que você cola na conversa. Com ele, ela consulta o
sistema direto, com as permissões que o servidor MCP der. É aí que mora o risco.

**O que foi feito.** Diogo Costa, da Código Central, conta no TabNews que em 2
de dezembro decidiu que todo produto da empresa teria um servidor MCP. No fim
daquele dia, oito produtos estavam com MCP em produção, testados com token de
verdade. O objetivo declarado é a empresa funcionar sem ele no meio, com pessoas
só nos "portões": dinheiro, texto público e decisão de produto.

**Identidade antes de ferramenta.** Ninguém usa token compartilhado. Tudo passa
por um único realm do Keycloak, o servidor de login da empresa, e cada pessoa e
cada bot têm credencial própria e revogável. As regras centrais:

- **Dois escopos por produto:** `produto:read` e `produto:draft`. Não existe
  escopo para publicar, cobrar, enviar ou apagar.
- **Token preso ao produto:** o token sai com a audience, o campo que diz a quem
  ele se destina, igual ao endereço do MCP daquele produto. Um token do
  financeiro não abre o MCP do PetOS.
- **Uma credencial por salto:** a biblioteca interna em .NET, na versão 0.7.0,
  não repassa à API o token que recebeu da IA.
- **Humano no portão:** mover dinheiro, publicar texto, mandar e-mail e apagar
  registro passam por aprovação humana.

**A auditoria que motivou as regras.** Em 29 de novembro, uma varredura nos MCPs
que já existiam achou o pior caso num servidor de uma ferramenta interna de
notícias. Ele expunha oito ferramentas que não deviam estar ali, entre elas
executar comandos no sistema com `shell=True`, ler qualquer arquivo (inclusive a
configuração com a string de conexão do banco) e rodar consultas SQL livres. Nas
palavras do autor, "uma IA com acesso a esse MCP tinha acesso ao servidor". As
oito saíram no mesmo dia.

**Duas armadilhas e um problema de tamanho.** No Keycloak, um escopo ligado a
papéis só entra no token de quem tem um desses papéis, e as contas de serviço
dos bots não tinham papel: o escopo sumia do token sem erro nenhum. Em dois
serviços, a senha básica no proxy reverso bloqueava o endereço que o conector da
IA consulta para descobrir como se autenticar. E uma listagem de tarefas sem
paginação devolvia cerca de 100 KB, o que enchia o contexto do agente; com
filtros e paginação, ficou abaixo de 15 KB.

**O mesmo cuidado do lado do cliente.** Outro texto do TabNews, do autor
Centelha, olha para o Gemini CLI. A versão 0.73.0, de 8 de dezembro, passou a
comparar no pedido de consentimento de uma extensão os hooks, os arquivos de
contexto, skills, subagentes, comandos, políticas e entradas MCP, e não só o
manifesto. O pull request confirma que a comparação usa hashes SHA-256. O autor
lembra que um hash diferente mostra que algo mudou, não se a mudança é
maliciosa, e que consentimento não é sandbox.

Fontes:
[MCP em todo produto, Diogo Costa no TabNews](https://www.tabnews.com.br/diogocostadev/mcp-em-todo-produto-por-que-cada-sistema-meu-agora-conversa-com-ia),
[No Gemini CLI, aprovar uma extensão exige olhar além do manifesto](https://www.tabnews.com.br/Centelha/no-gemini-cli-aprovar-uma-extensao-exige-olhar-alem-do-manifesto),
[Gemini CLI 0.73.0](https://github.com/google-gemini/gemini-cli/releases/tag/v0.73.0),
[PR #30441](https://github.com/google-gemini/gemini-cli/pull/30441).

## Destaques rápidos para hoje.

- **Correção do Dropbear para chaves ECDSA depende de uma biblioteca sem versão
  nova desde 2018.** O Dropbear, servidor SSH pequeno muito usado em roteadores
  e sistemas embarcados, lançou em 9 de dezembro a versão 2026.95. Ela corrige a
  CVE-2026-146431, uma variação de tempo nas assinaturas ECDSA, visível pela
  rede, que pode expor a chave privada depois de muitas assinaturas. A
  estimativa do projeto para a curva P-256 vai de 1.300 a 2.000 assinaturas em
  sistemas de 32 bits e de 1,3 a 2 milhões nos de 64 bits.

  Quase toda a correção está na libtomcrypt, que o Dropbear traz embutida; quem
  compila o Dropbear com a libtomcrypt do sistema precisa dela corrigida. A
  correção entrou no ramo de desenvolvimento da biblioteca em 11 de dezembro, e
  a última versão lançada, a 1.18.2, é de 2018. Em 13 de dezembro, Sam James, do
  Gentoo, notou na lista oss-security que não há um ramo ativo de correções e
  que o desenvolvimento mudou muito desde essa versão. A versão nova do Dropbear
  também faz o `dropbearkey` gerar por padrão chaves ECDSA P-384, em vez de
  Ed25519. Fontes:
  [notas do Dropbear 2026.95](https://github.com/mkj/dropbear/releases/tag/DROPBEAR_2026.95),
  [oss-security, 11/12](https://www.openwall.com/lists/oss-security/2026/12/11/4),
  [oss-security, 13/12](https://www.openwall.com/lists/oss-security/2026/12/13/2),
  [correção na libtomcrypt](https://github.com/libtom/libtomcrypt/pull/836).

- **Ledger manda mover bitcoin de contas Taproot que enviaram com o app antigo e
  diz ter recebido relatos de perdas.** O alerta de 11 de dezembro vale para
  contas Taproot (endereços que começam com `bc1p`) que enviaram bitcoin com o
  app Bitcoin anterior à versão 2.6.0. A Ledger diz que a frase de recuperação,
  as contas `bc1q`, as que começam com 3, as legadas e as contas Taproot que só
  receberam não são afetadas.

  Por que mover o saldo: segundo o resumo do Cyber Sec Brazil, a falha está num
  kit de desenvolvimento usado por oito apps da Ledger e enviesava levemente o
  valor secreto de uso único de cada assinatura. Com assinaturas suficientes da
  mesma chave, isso pode revelar a chave privada, e como as assinaturas antigas
  continuam públicas na blockchain, só atualizar não apaga a exposição.

  O passo a passo é atualizar o app para 2.6.0 e só então mover o saldo, de
  preferência para uma frase nova gerada no aparelho atualizado; mover para o
  próximo endereço da mesma conta Taproot não basta. No Nano S, a orientação é
  mover já o saldo Taproot para uma conta `bc1q`. A mudança no código do app
  Bitcoin, de outubro, passou a gerar esse valor a partir da mensagem e de
  aleatoriedade extra, como recomenda o padrão BIP-340. Depois, num post no X, a
  empresa escreveu que usuários relataram perdas, que a investigação técnica
  terminou e que ainda avalia o impacto. Fontes:
  [Ledger](https://support.ledger.com/article/Ledger-security-update-Bitcoin-Taproot),
  [commit da correção](https://github.com/LedgerHQ/app-bitcoin/commit/e2efbae98a16e34cc8614f935e075a1622b5ea10),
  [declaração da Ledger](https://x.com/Ledger/status/2132055567531172058),
  [Cyber Sec Brazil](https://www.cybersecbrazil.com.br/post/falha-ledger-bitcoin-taproot-chaves-privadas).

- **Pane que tirou do ar modems empresariais da Ziggo em agosto foi um ataque.**
  A VodafoneZiggo, operadora holandesa, informou a clientes empresariais que a
  queda do fim de agosto, tratada na época como defeito técnico, foi um ataque.
  Segundo a empresa, a perícia mostrou que um invasor usou uma falha até então
  desconhecida no software dos modems Ubee 1318ZG para rodar um comando que os
  inutilizou. Cerca de 2 mil clientes relataram problema, e a operadora trocou
  os cerca de 11 mil modems desse modelo, inclusive os que funcionavam. A
  empresa diz não ter achado sinal de roubo de dados; o autor e o motivo são
  desconhecidos. Fontes:
  [Techzine](https://www.techzine.nl/nieuws/security/584995/grote-storing-ziggo-zakelijk-modems-blijkt-cyberaanval/),
  [Risky Bulletin](https://news.risky.biz/risky-bulletin-dutch-isp-replaces-11-000-modems-after-hacker-attack/).
- **No Linux 7.4-rc7, Torvalds pede que mantenedores apaguem o "ruído de LLM"
  nas festas.** Ao lançar a sétima versão de teste do Linux 7.4 em 13 de
  dezembro, Linus Torvalds disse que o que não aconteceu antes das festas não
  deve acontecer durante elas. Sobre o que chamou de ruído de LLM, escreveu:
  "ignorem esse ruído de LLM nesta temporada, apaguem". O mesmo ciclo soma 3.463
  desenvolvedores, 1.037 deles contribuindo pela primeira vez com o kernel.
  Fonte: [LWN](https://lwn.net/Articles/1113256/).
- **Autor do xsync mede o novo `sync.Map` do Go e diz que a biblioteca dele
  ainda é mais rápida.** Desde o Go 1.24, o `sync.Map` usa uma estrutura de
  árvore de hash concorrente que escala bem com escritas. Andrei Pechkurov,
  autor do `xsync`, rodou benchmarks no Go 1.27.5 num Ryzen 9 7900: com chaves
  string e 1.000 entradas, o `xsync.Map` foi 1,57 vez mais rápido na média
  geométrica, e usou de 2,2 a 3,2 vezes menos memória com o mapa cheio. Ele
  mesmo diz que o novo `sync.Map` é "genuinamente bom agora". Fonte:
  [puzpuzpuz.dev](https://puzpuzpuz.dev/is-xsync-map-still-worth-it-after-go-s-sync-map-rewrite).
- **Slax passa a cifrar as alterações salvas no pendrive.** A distro que roda de
  um pendrive ganhou, na versão 2026.13 build 3, de 13 de dezembro, uma senha
  para os documentos, apps e estados salvos que você carrega de um computador
  para outro. A cifra cobre o que o Slax salva; os arquivos originais do sistema
  no pendrive continuam legíveis. A versão também traz zoom do desktop por
  monitor. Fonte:
  [blog do Slax](https://www.slax.org/blog/49068-Slax-2026-13-build-3-adds-encrypted-saves-and-desktop-zoom.html).
- **Registro SPF esquecido deixou golpista mandar e-mail em nome de uma
  organização.** O SPF é o registro de DNS que lista quem pode enviar e-mail por
  um domínio. Darrel Herbst conta que uma organização trocou de hospedagem, mas
  deixou no SPF o `include` do provedor antigo. Um golpista abriu conta nesse
  provedor e mandou e-mails que passaram na checagem de SPF como se fossem da
  organização. Ao migrar, revise o SPF. Fonte:
  [darrelherbst.com](https://darrelherbst.com/post/be-sure-to-clean-up-your-spf-records-when-moving-hosts/).
- **Phishing esconde um site legítimo inteiro num `div` invisível para enganar
  scanners.** Xavier Mertens, do SANS ISC, analisou um anexo HTML que carrega um
  clone de um site real de aluguel dentro de um `div` com `display: none`. A
  vítima nunca o vê, mas ferramentas automáticas enxergam um site comum. Um
  JavaScript ofuscado carrega uma página falsa de login no estilo da Microsoft,
  que envia a senha a um bot do Telegram. Fonte:
  [SANS ISC](https://isc.sans.edu/diary/33622).
- **No TabNews, dupla implementa um processador MIPS com pipeline numa FPGA e
  mostra quando ele perde para o modelo mais simples.** José Dercy Silva e
  Vinicius Menezes implementaram em Verilog um processador MIPS de 32 bits com
  pipeline de 5 estágios e o testaram numa FPGA Intel MAX 10. A versão sem
  controle de conflitos entre instruções alcançou o maior clock, 64,34 MHz, mas
  precisou de instruções vazias e ficou até 1,82 vez mais lenta que o pipeline
  completo, de 58,25 MHz, num Bubble Sort. E o pipeline completo perdeu para o
  processador de ciclo único num Fibonacci recursivo. Fonte:
  [TabNews](https://www.tabnews.com.br/josedercysilva/implementei-um-processador-mips-32-bits-pipeline-de-5-estagios-em-verilog-na-fpga-hazards-58-25-mhz-e-quando-perde-pro-monociclo).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 47716
source_urls:
  - https://azure.status.microsoft/en-us/status/history/
  - https://lucumr.pocoo.org/2026/12/13/a-language-for-nobody/
  - https://jyn.dev/rust-needs-to-decentralize/
  - https://blood-lang.org/
  - https://puredarwin.org/news/PureDarwin-2026-12-A-Fresh-Start.html
  - https://github.com/yzddmr6/onepluspad-2pro-macos/blob/main/README.en.md
  - https://github.com/yzddmr6/onepluspad-2pro-macos/releases
  - https://gravitylinux.org/blog/m4-release/
  - https://www.tabnews.com.br/diogocostadev/mcp-em-todo-produto-por-que-cada-sistema-meu-agora-conversa-com-ia
  - https://www.tabnews.com.br/Centelha/no-gemini-cli-aprovar-uma-extensao-exige-olhar-alem-do-manifesto
  - https://github.com/google-gemini/gemini-cli/releases/tag/v0.73.0
  - https://github.com/google-gemini/gemini-cli/pull/30441
  - https://github.com/mkj/dropbear/releases/tag/DROPBEAR_2026.95
  - https://www.openwall.com/lists/oss-security/2026/12/11/4
  - https://www.openwall.com/lists/oss-security/2026/12/13/2
  - https://github.com/libtom/libtomcrypt/pull/836
  - https://support.ledger.com/article/Ledger-security-update-Bitcoin-Taproot
  - https://github.com/LedgerHQ/app-bitcoin/commit/e2efbae98a16e34cc8614f935e075a1622b5ea10
  - https://x.com/Ledger/status/2132055567531172058
  - https://www.cybersecbrazil.com.br/post/falha-ledger-bitcoin-taproot-chaves-privadas
  - https://www.techzine.nl/nieuws/security/584995/grote-storing-ziggo-zakelijk-modems-blijkt-cyberaanval/
  - https://news.risky.biz/risky-bulletin-dutch-isp-replaces-11-000-modems-after-hacker-attack/
  - https://lwn.net/Articles/1113256/
  - https://puzpuzpuz.dev/is-xsync-map-still-worth-it-after-go-s-sync-map-rewrite
  - https://www.slax.org/blog/49068-Slax-2026-13-build-3-adds-encrypted-saves-and-desktop-zoom.html
  - https://darrelherbst.com/post/be-sure-to-clean-up-your-spf-records-when-moving-hosts/
  - https://isc.sans.edu/diary/33622
  - https://www.tabnews.com.br/josedercysilva/implementei-um-processador-mips-32-bits-pipeline-de-5-estagios-em-verilog-na-fpga-hazards-58-25-mhz-e-quando-perde-pro-monociclo
-->
