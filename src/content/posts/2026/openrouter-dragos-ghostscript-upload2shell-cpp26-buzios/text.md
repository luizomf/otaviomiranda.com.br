---
title:
  'OpenRouter corta três provedores depois que iscas da Dragos expõem roubo de
  prompts, e falha no Ghostscript faz upload de "imagem" rodar comandos'
description:
  'Dois milhões de prompts com credenciais-isca mostraram invasores dentro de
  provedores de inferência e pedidos marcados como "sem retenção" sendo lidos; o
  OpenRouter tirou 125 endpoints do Zero Data Retention. Também: o Upload2Shell
  no Ghostscript alcança CUPS, Roundcube e WordPress, o C++26 volta a ser
  concluído numa reunião em Búzios, um agente escreve um navegador em Rust em
  sete semanas, e mais.'
date: '2026-11-22T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/openrouter-dragos-ghostscript-upload2shell-cpp26-buzios.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/openrouter-dragos-ghostscript-upload2shell-cpp26-buzios/final.opus'
---

![Ratoeira de madeira armada vista de cima, com uma chave dourada como isca e uma etiqueta escrita ISCA, sobre fundo amarelo](./images/openrouter-dragos-ghostscript-upload2shell-cpp26-buzios.jpg)

A edição deste domingo (22) abre com um experimento que plantou credenciais-isca
em cerca de dois milhões de prompts de IA para ver quem as usaria, e com a
reação do OpenRouter, que cortou provedores por causa disso. Depois vêm uma
falha no Ghostscript que transforma o envio de um arquivo aparentemente
inofensivo em execução de comandos, a conclusão do C++26 numa reunião do comitê
no Brasil e o relato de um desenvolvedor que deixou um agente escrever um
navegador inteiro em Rust. Nos destaques rápidos estão a nova licença do LLVM, o
Debian 13.8, o primeiro lançamento do terminal Kwi, um Postgres de um arquivo
só, um ataque demonstrado por pesquisadores contra o agente Muse da Meta, um C#
sem coletor de lixo e um relato do TabNews sobre um relatório que travava o
Trino.

## OpenRouter corta três provedores e tira 125 endpoints do Zero Data Retention depois que iscas da Dragos mostram prompts roubados

**Os personagens.** O OpenRouter é um roteador de inferência: você manda a
chamada para um modelo de IA a ele, e ele repassa a um dos vários provedores que
hospedam aquele modelo. Entre as opções está o Zero Data Retention (ZDR), a
promessa de que o provedor não guarda nem o prompt nem a resposta. O problema é
que, entre a sua aplicação e a GPU que roda o modelo, pode haver vários saltos,
e cada um vê o texto inteiro.

**O experimento.** Na quinta (19), HD Moore, diretor de pesquisa da Dragos,
publicou o resultado de um teste que durou de julho a novembro. A equipe mandou
cerca de dois milhões de prompts a serviços de IA populares, e cada prompt
carregava iscas únicas: URLs secretas, credenciais e até chaves reais da AWS
ligadas a contas vazias e com todo acesso registrado. A técnica é a do canary
token (token-canário). Ninguém tem motivo legítimo para usar aquela chave ou
abrir aquela URL, então qualquer uso prova que o prompt vazou, e o identificador
único mostra para onde ele foi mandado.

**Primeira descoberta: invasores dentro de provedores, e os provedores não
sabiam.** Os dados de pelo menos três provedores de hospedagem de IA foram
expostos, e segundo a Dragos nenhum dos três sabia da invasão até ser avisado.
No maior caso, cerca de duzentas chaves da AWS foram enviadas, cada uma num
único pedido a um único provedor, em algumas janelas do fim de outubro. Nas
palavras do texto, "todo pedido que enviamos durante essas janelas foi roubado".
Algumas chaves vinham de pedidos que o provedor rejeitou antes de qualquer
modelo rodar, e os autores concluem daí que a cópia acontecia já na porta de
entrada. Nos outros dois casos, parte dos pedidos roubados estava marcada como
ZDR.

O que os invasores fizeram com as chaves é o roteiro clássico de quem acha
credencial de nuvem. Testaram se estavam ativas, às vezes em poucas horas.
Depois listaram buckets do S3, vasculharam o Secrets Manager e o Parameter
Store, tentaram habilitar modelos no Bedrock, criaram chaves de API do Bedrock e
adicionaram usuários IAM próprios. No total, as chaves-isca receberam dezenas de
milhares de chamadas à API da AWS. Uma chave plantada em 21 de outubro foi usada
pela primeira vez no dia seguinte e continuava em uso três semanas depois. Em 1º
de novembro, o mesmo ator usou o ARTEX, o framework de ataque movido a agentes
de IA
[que já apareceu aqui caçando chaves de modelos](/2026/artex-chaves-ia-voos-eua-llama-cpp-1-0-project-zero/),
para conferir se as chaves roubadas ainda funcionavam.

**Segunda descoberta: revendedores que simplesmente ligaram o log.** Num
marketplace de inferência, vendedores anunciavam modelos populares a preço
baixo, ativavam o registro de requisições que a própria plataforma oferece e
esperavam. Não foi preciso explorar falha nenhuma. Num dos casos, alguém numa
conexão doméstica na França tentou logins SSH como root usando senhas tiradas de
dois prompts, e a mesma máquina depois testou chaves da AWS. A Dragos ressalta
que o vazamento "segue o vendedor, e não o marketplace como um todo".

**Terceira descoberta: marcações de privacidade ignoradas.** Os sistemas de um
laboratório de IA chinês, que a Dragos não nomeia, acessaram as URLs secretas de
mais da metade dos prompts enviados aos modelos dele entre julho e outubro,
incluindo cerca de dois terços dos pedidos marcados como "sem coleta de dados"
ou ZDR. Provedores americanos que revendem os modelos desse laboratório
acionaram o mesmo coletor, ou seja, os prompts voltavam ao laboratório. Um
grande provedor americano continuou acessando uma URL mais de dois meses depois
de uma única chamada. E, 24 dias depois de um prompt ser enviado a um provedor,
o link secreto dele apareceu num chat do Feishu, o aplicativo corporativo
conhecido como Lark fora da China. Em dois minutos, foi aberto em três
computadores e três celulares em Pequim e Xangai.

**Como eles descobriram o caminho.** A Dragos chama a técnica de "traceroute
para inferência". Cada pedido levava uma URL de imagem apontando para os
servidores da empresa, e qualquer sistema que buscasse a imagem revelava IP,
cliente HTTP e horário. Além disso, pedidos levemente malformados geravam erros
que cada intermediário embrulhava no seu próprio envelope, e comparar essas
camadas com um banco de assinaturas revelava os saltos e muitas vezes as
empresas por trás deles. Das cerca de 2 mil rotas rastreadas, várias centenas
tinham sistemas não identificados, e algumas mandavam a imagem para empresas
fora do caminho anunciado. Um vendedor de marketplace acrescentava cerca de mil
tokens escondidos a cada prompt, sem informar na rota.

**A reação do OpenRouter.** Num post com data deste domingo (22), o OpenRouter
disse que removeu três provedores da plataforma, sem nomeá-los, e tirou 125
endpoints da lista elegível para ZDR, entre os apontados pelos pesquisadores e
outros retirados por precaução. Também avisou os clientes potencialmente
afetados. A empresa afirma que as descobertas "não mostraram nenhuma invasão ou
acesso não autorizado ao OpenRouter". Promete adaptar o método dos pesquisadores
para checagens contínuas, verificar tecnicamente os caminhos de rede em busca de
repasses a terceiros e exigir garantias antes de devolver o ZDR a qualquer
endpoint removido. O post lista comunicados de três provedores: a Novita, sobre
pedidos ao MiniMax; a Phala, com um relatório preliminar de incidente; e a
Together, sobre vazamento de prompts em pedidos de junho e julho de 2026. O
OpenRouter diz que nem todos os provedores afetados publicaram algo, e não
afirma se os três cortados são exatamente os três invadidos do estudo.

**O que fazer.** A lição central do texto da Dragos é que uma marcação de
privacidade só vale para o primeiro salto, e que agentes de IA mandam adiante
tudo o que conseguem ler, credenciais incluídas. As recomendações, em ordem:

- Rodar o modelo na própria infraestrutura, quando der. A Dragos cita hardware
  de 6.950 dólares, um DGX Spark, a 570 mil dólares ou mais, um servidor com
  oito GPUs B300, e reserva essa opção para o trabalho mais sensível.
- Ir direto a um provedor de primeira linha, com um contrato e uma política de
  privacidade, sabendo que acordos de compartilhamento ou invasões ainda podem
  expor os dados.
- Usar roteadores com cuidado: escolher você mesmo os provedores de destino,
  conferir se as opções de privacidade mudam de fato para onde o pedido vai e
  evitar marketplaces de revenda.
- Plantar credenciais-isca no contexto que seus agentes e pipelines enviam, e
  tratar qualquer uso como incidente.
- Ligar a filtragem de segredos, lembrando que ela não pega dado sensível que
  não tem cara de chave.

Fontes:
[Dragos](https://www.dragos.com/blog/ai-supply-chain-security-canary-tokens),
[OpenRouter](https://openrouter.ai/blog/announcements/data-processing-incidents-on-inference-providers/).

## Upload2Shell: falha no Ghostscript faz um arquivo malicioso rodar comandos em CUPS, Roundcube, WordPress e MediaWiki

**O que é o Ghostscript e por que ele aparece onde você não chamou.** O
Ghostscript é o interpretador de PostScript e PDF que muita coisa usa por baixo
dos panos para gerar miniaturas e converter documentos. PostScript é uma
linguagem de programação completa, então abrir um arquivo PostScript é rodar um
programa. Para conter isso existe o modo `-dSAFER`, que impede o programa de ler
e gravar arquivos à vontade e de executar comandos. Sua aplicação não precisa
chamar o Ghostscript para estar exposta: bibliotecas de imagem fazem isso por
ela quando recebem conteúdo PostScript ou EPS.

**A falha.** No sábado (21), Paulos Yibelo, da pwn.ai, publicou o relato
completo do Upload2Shell, a CVE-2026-125396. É um use-after-free (uso de memória
depois de liberada) no carregador de fontes Type 1. Um procedimento interno
chama um operador privilegiado sem checar os tipos dos argumentos. Com um
tratador de erro feito sob medida, o arquivo recupera esse operador e guarda um
objeto num lugar onde ele não deveria ficar. Quando o interpretador libera
aquela memória, a referência continua lá, e, reaproveitando o espaço, o atacante
passa a ler e escrever memória viva do interpretador. Com isso ele desliga a
variável que ativa a checagem de caminhos de arquivo, enquanto o `-dSAFER`
continua na linha de comando. O texto lembra o ponto de fundo: o `-dSAFER`
depende de checagens dentro do próprio interpretador, e não de um filtro do
kernel.

A correção saiu no Ghostscript 10.08.0, em 8 de setembro. A CVE ficou pública em
9 de novembro, com nota 8,5 no CVSS 4.0 e vetor de ataque local, e os autores
argumentam que as demonstrações deles chegaram ao interpretador remotamente. A
novidade de agora é a cadeia de exploração detalhada. O relato não menciona
exploração da falha por atacantes.

**Por onde o arquivo chega.** Nos testes da pwn.ai:

- No Pillow, do Python, `Image.open()` só identificou o conteúdo EPS; foram
  `load()`, `crop()` ou `thumbnail()` que acionaram o Ghostscript. O imageio e o
  scikit-image chegaram lá pelo Pillow.
- No PHP, o `Imagick::readImage()` repassou o PostScript ao Ghostscript pelo
  ImageMagick.
- O libvips depende dos carregadores instalados; o build testado usava
  ImageMagick e Ghostscript.
- O plugin EPS do KImageFormats, do Qt, e o Matplotlib com arquivos `.eps`
  também acionaram o interpretador.
- PHP GD, OpenCV, Sharp pré-compilado, Jimp, Java ImageIO e os decodificadores
  padrão do Go não acionaram.

**Onde virou execução de código.** Num CUPS do Debian 13 com fila de impressão
compartilhada e sem autenticação, um trabalho de impressão anônimo rodou como o
usuário `lp`. No Roundcube 1.7.2, com uma configuração permissiva do
ImageMagick, bastou o destinatário visualizar o e-mail com o anexo disfarçado,
sem clicar. Em WordPress com os plugins Forminator 1.55.1 ou Essential Addons
for Elementor 6.7.0, um visitante sem login chegou lá por formulários públicos
de upload, em configurações específicas. No núcleo do WordPress, a falha
relacionada CVE-2026-65640 exige um usuário com permissão de upload, num site
com Imagick e Ghostscript, e foi corrigida nas versões 7.0.4 e 6.9.7. A lista
inclui ainda MediaWiki com uploads anônimos, DokuWiki, Mayan EDMS,
ResourceSpace, Plesk e serviços do Google.

**Situação nas distribuições.** No retrato de 12 de novembro feito pela pwn.ai,
o Debian 12 Bookworm ainda aparecia vulnerável, o Amazon Linux tinha correção
pendente e partes do SUSE estavam em andamento. Ubuntu, Debian 13 Trixie, Arch,
Fedora Rawhide e Alpine já tinham a correção. Desde então, em 17 de novembro, a
equipe de suporte de longo prazo (LTS) do Debian publicou o aviso DLA-4914-1, e
o rastreador de segurança passou a listar o Bookworm corrigido no repositório de
segurança, na versão `10.0.0~dfsg-11+deb12u9`. Para RHEL, Rocky, AlmaLinux,
Oracle Linux e Fedora estável, a situação não estava estabelecida no relato.

**O que fazer.** O conselho mais fácil de esquecer: "atualizar o sistema
operacional não atualiza uma cópia separada do Ghostscript" dentro de uma imagem
de container ou de um pacote empacotado com a aplicação. Quem processa uploads
em workers containerizados precisa reconstruir as imagens. Além disso, o texto
recomenda exigir autenticação em filas de impressão, restringir o que o processo
de renderização pode fazer (uma política que o impeça de abrir um shell limita o
estrago mesmo depois do comprometimento) e conferir o tipo real do arquivo antes
de gerar a miniatura. Em novembro,
[o CERT já tinha alertado](/2026/microsoft-365-fora-postgresql-18-7-rust-1-100-gemini-hydrogen/)
que o ImageMagick pode entregar ao Ghostscript um arquivo detectado como
PostScript pelo conteúdo, e recomendado uma lista de permissão no `policy.xml`
que desliga PS, EPS e PDF.

Fontes: [pwn.ai](https://pwn.ai/upload2shell/research.html),
[rastreador de segurança do Debian](https://security-tracker.debian.org/tracker/CVE-2026-125396),
[aviso DLA-4914-1](https://www.debian.org/lts/security/2026/dla-4914).

## C++26 volta a ser concluído numa reunião em Búzios, com os contratos mantidos e um rótulo que obriga a checagem

**O que tinha acontecido.** Em outubro,
[contamos aqui](/2026/gheist-github-python-emudhra-linux-binder-rust/) que o
texto do C++26 tinha falhado na votação internacional da ISO, com os contratos
no centro da disputa. Contratos são condições que o código declara esperar:
`pre` diz o que precisa ser verdade na entrada de uma função, `post` o que ela
garante na saída, e `contract_assert` checa algo no meio do caminho. Segundo o
relato de Herb Sutter, veterano do comitê, foi a primeira votação desse tipo a
não passar por unanimidade: cinco organismos nacionais levantaram preocupações
sobre contratos pela primeira vez e votaram contra.

**O que mudou em Búzios.** A reunião do comitê ISO de C++ deste mês aconteceu em
Búzios, no Rio de Janeiro, durante seis dias, de segunda a sábado, com
participação remota. A anfitriã foi a C++ Alliance, e a organização foi liderada
por Matheus Izvekov. Foram cerca de 220 participantes de 27 países, 35%
presencialmente. Segundo Sutter, a fatia remota foi maior que o normal em parte
porque uma parada da aviação nos EUA atrapalhou as viagens.

Um pedido para tirar os contratos do C++26 foi discutido, votado de novo e
rejeitado. A votação para relançar o C++26 com eles teve 111 votos a favor, 9
contra e 8 abstenções, ou 92,5% de apoio contando só os votos a favor e contra.
Em fevereiro de 2025, quando os contratos entraram no rascunho, o apoio tinha
sido de 87,7%, e em março de 2026, de 90,5%. Para responder às críticas, o
comitê adotou a proposta P4451R2, de Joshua Berne. Em C++26, o comportamento das
checagens de contrato depende de como o programa é compilado. O rótulo novo,
`std::contracts::controls::enforced`, marca uma checagem específica como sempre
aplicada: se a condição for violada, a execução não passa dali, seja qual for a
regra das outras checagens. No exemplo do texto, fica `pre<enforced>(x > 0)`.
Também entraram ajustes em reflexão com módulos, na alocação de memória do
`std::execution` e em tipos estruturais.

**Próximos passos.** O comitê vai produzir o documento atualizado, que deve
passar por uma segunda votação internacional e por edição final. Sutter diz
apenas que a ISO deve publicá-lo "num futuro próximo", sem data. A reunião
também colocou no rascunho do C++29 o prefixo `0o` para números octais, com o
prefixo `0` sozinho marcado como obsoleto para isso, `break` e `continue` com
rótulo, para sair de um laço específico entre vários aninhados, além de
`std::ranges::any_view`, `views::slice` e `.get_ptr()` no `std::optional`.
Sutter lembra que "adotado para o C++29" não significa esperar até 2029: vários
recursos já aparecem nos compiladores antes disso. A próxima reunião completa
será em Istambul, em março.

Fonte:
[relato de Herb Sutter](https://herbsutter.com/2026/11/21/c26-is-done-again-trip-report-november-2026-iso-c-standards-meeting-buzios-brazil/).

## Agente de IA escreve um navegador em Rust em sete semanas, e Raph Levien prevê uma onda de interfaces em Rust

**O experimento.** Na sexta (20), o desenvolvedor Senko Rašić contou como deixou
o Claude construir sozinho um navegador web em Rust, o SWB, desde o começo de
outubro. Ele tirou de propósito toda decisão técnica do lado dele: a instrução
era fazer o que o agente recomendasse. O Opus 5.5 cuidava das tarefas mais
complexas, o Sonnet do desenvolvimento mais simples e o Haiku das tarefas
elementares. As regras: nada de copiar código de navegadores existentes nem
reaproveitar motores prontos como Servo, Blink ou V8. Bibliotecas de uso geral
eram permitidas, mas tudo que é específico de navegador tinha de ser escrito do
zero, com licenças e origem registradas. Comparar o comportamento com o
Chromium, sem olhar o código dele, era permitido.

**O resultado.** São cerca de 400 mil linhas de Rust no navegador, 500 mil
linhas de testes, 130 mil de ferramentas e uns 60 mil de documentação e
especificações, num binário de cerca de 35 MB. A meta que o autor deu ao agente
era fazer funcionar BBC, Ars Technica, Wikipedia, OpenStreetMap e GitHub, além
de ler e postar no Hacker News, e ele diz que já usa o SWB no dia a dia para ler
sites. Na página da BBC, segundo ele, todos os 2.745 elementos ficam a até 2
pixels da posição em que o Chromium os coloca. O navegador tem um motor de
JavaScript próprio, um interpretador sem compilação JIT, que "não vai bem em
aplicações JavaScript complexas". Cookies e armazenamento local ficam só na
memória, e ele roda apenas no Linux. Rašić usou uma assinatura Claude Max de 100
dólares por mês, só com a capacidade que sobrava, e estima que em tokens de API
a conta estaria entre 7 mil e 10 mil dólares.

**A lição de orquestração.** No começo, o Claude rodava subagentes em paralelo.
Eles editavam os mesmos arquivos, criavam conflitos e "queimavam tokens
incrivelmente rápido". A solução foi trabalhar "uma coisa de cada vez, um agente
de cada vez", e a partir daí, diz o autor, o projeto andou bem. A ressalva é do
próprio Rašić: ele nunca revisou o código, então a qualidade dele não foi
verificada.

**A previsão de Levien.** No sábado (21), Raph Levien, no blog do Linebender,
grupo que desenvolve bibliotecas de interface gráfica em Rust, voltou ao tema de
um texto dele de 2022. A tese: o Rust está virando "a linguagem" das reescritas
de código feitas com IA, e o custo de usar LLMs com Rust não é muito maior que
com outras linguagens. Desde 2022, cerca de 20 toolkits de interface em Rust
foram anunciados. O GPUI, do editor Zed, desponta como escolha para reescritas
com IA, com destaque para o Discord, que segundo ele usa o GPUI no desktop.
Levien acha que o GPUI serve bem ao Zed, mas não necessariamente a aplicações em
geral, porque o renderizador 2D dele não tem suporte completo a gradientes,
mistura de cores e filtros. Para layout de texto, aponta o Parley; para
acessibilidade, o AccessKit. Entre os conselhos, estão usar especificações bem
definidas quando existirem e colaborar com projetos abertos sem inundar os
mantenedores com pull requests de baixa qualidade.

**Por que juntar as duas.** Esta é uma leitura nossa, não dos autores: o
navegador de Rašić é exatamente o tipo de projeto em que a especificação é bem
definida e existe uma referência para comparar, o Chromium. É o cenário que
Levien descreve como terreno firme para esse tipo de reescrita.

Fontes: [Senko Rašić](https://blog.senko.net/ai-is-building-me-a-web-browser),
[Raph Levien](https://linebender.org/blog/next-100-guis/).

## Destaques rápidos para hoje.

- **LLVM encerra a troca de licença que começou em 2018.** Num post de quinta
  (19) no fórum do projeto, o LLVM anunciou que mais de 99,5% de todo o código
  já contribuído está agora sob Apache 2.0 com a exceção do LLVM (LLVM
  Exception), saiu da base ou é pequeno demais para ter direito autoral. A
  licença nova substitui a NCSA, da Universidade de Illinois, e a MIT de algumas
  bibliotecas. Mais de 1.300 pessoas e cerca de 100 empresas e organizações
  assinaram acordos. Código de terceiros, em geral em subdiretórios importados,
  mantém a própria licença, e quem não quiser seu código antigo sob os termos
  novos pode pedir uma marcação SPDX específica. Os arquivos de licença serão
  atualizados depois que a branch do LLVM 24 for criada, prevista para o começo
  de janeiro de 2027, e a mudança sai no LLVM 25. Fonte:
  [fórum do LLVM](https://discourse.llvm.org/t/wrapping-up-llvms-relicensing-effort/92906).

- **Debian 13.8 corrige um desvio do Secure Boot no GRUB.** A oitava atualização
  do Debian 13 Trixie saiu no sábado (21) e reúne 139 avisos de segurança, além
  de correções de bugs em mais de uma centena de pacotes. Entre elas está a
  CVE-2026-97876, descrita como desvio do Secure Boot, no `grub2` e nos pacotes
  assinados do GRUB para EFI em amd64, arm64 e ia32. O Secure Boot é o mecanismo
  que só deixa carregar no boot código assinado, e um desvio abre caminho para
  código não confiável rodar antes do sistema. Os mesmos pacotes elevam a
  revisão SBAT, a numeração usada para revogar versões antigas do GRUB. A versão
  inclui também os avisos DSA-6516 e DSA-6550 do Ghostscript, o primeiro deles
  com a correção do Upload2Shell. Quem já usa o Trixie só precisa atualizar os
  pacotes a partir de um espelho atualizado. Fonte:
  [Debian](https://www.debian.org/News/2026/20261121).

- **Kwi, o terminal novo do KDE, chega à versão 0.1.**
  [Apresentado no começo do mês](/2026/particledb-jepsen-baterias-lxd-inferencia-local/)
  como um experimento de terminal com renderização pela GPU, o Kwi teve o
  primeiro lançamento anunciado por Eike Hein na sexta (20). Está no Flathub,
  com o código-fonte nos servidores do KDE para quem empacota distribuições.
  Também passou pela revisão do KDE e virou projeto oficial. As novidades da
  semana incluem detecção de links mais robusta, menu global e correções para
  ser embutido em apps como o Yakuake e o Dolphin. Painéis divididos e uma opção
  do Plasma para que apps clássicos do KDE embutam o Kwi ainda estão em
  andamento, e o próprio Hein avisa que "uma v0.1 ainda é uma v0.1". Fonte:
  [blog do KDE](https://blogs.kde.org/2026/11/20/this-week-in-kwi-2026-w47/).

- **miniPG coloca um Postgres de verdade num executável que se usa como o
  sqlite3.** Jeff Lindsay, o progrium, apresentou na sexta (20) um programa
  único que embute servidor e cliente do Postgres. Você aponta um diretório, e
  ele vira o banco: dá para rodar uma consulta direto na linha de comando, subir
  um servidor Postgres comum com `minipg serve` ou iniciar outro programa já
  configurado para aquele banco. O autor descartou o PGlite, que roda Postgres
  em WebAssembly, porque aceita só uma conexão, e um emulador x86, que levava
  cerca de 7 segundos para iniciar. A versão atual usa o Hyper9, que roda
  executáveis do Plan 9 em velocidade quase nativa, e inicia em cerca de 800
  milissegundos; o binário compila para Mac, Windows e Linux. O próprio autor
  avisa que não é substituto para Postgres em produção: a ideia é atender
  programas locais, de um usuário só, onde caberia um SQLite. Fonte:
  [progrium](https://progrium.xyz/articles/2026/single-binary-postgres).

- **Uma página maliciosa bastava para tirar conversas e memórias do agente Muse,
  da Meta, segundo pesquisadores.** O Muse é o agente na nuvem da Meta,
  acessível pelo site, pelo app e pelo assistente do WhatsApp, e roda numa
  máquina virtual por usuário. Segundo a NebuSec, num relato de sexta (20), o
  ataque começava quando o agente salvava ou exportava uma página controlada
  pelo atacante. O processo do Chromium que gera o PDF estava com uma camada do
  sandbox desligada, então uma única falha no V8, o motor de JavaScript, dava
  comandos no container. O guarda de saída do Muse, chamado Sentinel, pedia
  aprovação para envios de dados, mas deixava passar sem perguntar pedidos de
  leitura sem corpo, e por eles saíam o histórico de conversas e as memórias.
  Uma falha no kernel completava o caminho até root na máquina virtual, expondo
  o cofre de credenciais e o próprio Sentinel. A NebuSec diz que não cruzou a
  fronteira para outros clientes e que a Meta corrigiu tudo antes da publicação.
  Fonte: [NebuSec](https://nebusec.ai/research/inside-meta-muse/).

- **Zero C# compila C# sem runtime do .NET e sem coletor de lixo.** O projeto é
  um fork do bflat, um compilador que gera executáveis nativos de C#. A memória
  vem de arenas, regiões liberadas de uma vez quando você manda, em vez de um
  coletor de lixo. A sintaxe do C# 15, a checagem de tipos e os genéricos
  continuam; reflexão e async ficam de fora, e um `throw` encerra o programa,
  então erros voltam como valores. Um "olá, mundo" ocupa 11 KB no Windows e 40
  KB no Linux, e o mesmo código compila para macOS, WebAssembly e até DOS
  num 386. A biblioteca principal usa licença MIT, e o fork do bflat, AGPL-3.0.
  Fonte: [Zero C#](https://onurgumus.github.io/zero-csharp/index.html).

- **No TabNews, um relatório anual que travava o Trino destravou quando parou de
  pedir tudo de uma vez.** Daniel Camucatto conta que um script Python que
  gerava um relatório mensal passou a travar o Trino, um motor de consultas SQL
  distribuído, quando pediram o ano inteiro: de cerca de 12 milhões para 144
  milhões de linhas. As mudanças foram dividir o ano em 12 consultas mensais,
  levar a agregação para dentro do Trino com `GROUP BY`, salvar cada mês em
  Parquet para não refazer os meses concluídos e rodar só três consultas em
  paralelo para não sobrecarregar o cluster. O detalhe mais instrutivo é a
  contagem de usuários únicos: somar os únicos de cada mês conta duas vezes quem
  apareceu em janeiro e fevereiro. A saída foi o HyperLogLog, uma estrutura que
  estima contagens distintas e pode ser combinada entre meses, com erro padrão
  de cerca de 2%. A regra que o autor deixa: "se o Python vai resumir os dados,
  peça para o banco resumir antes". Fonte:
  [TabNews](https://www.tabnews.com.br/DanielCamucatto/meu-relatorio-anual-travava-o-trino-144-milhoes-de-linhas-e-o-que-mudou-no-script-python).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 35153
source_urls:
  - https://www.dragos.com/blog/ai-supply-chain-security-canary-tokens
  - https://openrouter.ai/blog/announcements/data-processing-incidents-on-inference-providers/
  - https://pwn.ai/upload2shell/research.html
  - https://security-tracker.debian.org/tracker/CVE-2026-125396
  - https://www.debian.org/lts/security/2026/dla-4914
  - https://herbsutter.com/2026/11/21/c26-is-done-again-trip-report-november-2026-iso-c-standards-meeting-buzios-brazil/
  - https://blog.senko.net/ai-is-building-me-a-web-browser
  - https://linebender.org/blog/next-100-guis/
  - https://discourse.llvm.org/t/wrapping-up-llvms-relicensing-effort/92906
  - https://www.debian.org/News/2026/20261121
  - https://blogs.kde.org/2026/11/20/this-week-in-kwi-2026-w47/
  - https://progrium.xyz/articles/2026/single-binary-postgres
  - https://nebusec.ai/research/inside-meta-muse/
  - https://onurgumus.github.io/zero-csharp/index.html
  - https://www.tabnews.com.br/DanielCamucatto/meu-relatorio-anual-travava-o-trino-144-milhoes-de-linhas-e-o-que-mudou-no-script-python
-->
