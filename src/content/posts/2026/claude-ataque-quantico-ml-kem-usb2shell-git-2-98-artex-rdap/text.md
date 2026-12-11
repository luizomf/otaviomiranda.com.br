---
title:
  'Claude encontra algoritmo quântico contra a matemática do ML-KEM, e
  criptógrafos dizem que o ataque é "galáctico"; dispositivo USB malicioso vira
  root no Linux sem login'
description:
  'A Anthropic publicou quatro artigos sobre criptografia com reticulados, e um
  grupo independente de criptógrafos conclui que o padrão pós-quântico segue
  seguro nos tamanhos de chave usados hoje. Também nesta edição: o usb2shell no
  kernel Linux, o Git 2.98-rc0 no caminho para o Git 3.0, a CISA sobre agentes
  de ataque com IA e um relato do TabNews sobre RDAP e WHOIS.'
date: '2026-12-01T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap/final.opus'
---

![Cadeado de aço escovado gravado com "ML-KEM", fechado e intacto, sobre fundo vermelho, ao lado de uma bolinha de vidro com uma galáxia em espiral dentro](./images/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap.jpg)

## Claude encontra um algoritmo quântico contra a matemática do ML-KEM e do ML-DSA, mas o ataque é impraticável nos tamanhos de chave reais

Na noite de segunda (30), a Anthropic publicou quatro artigos teóricos sobre
criptografia baseada em reticulados, com provas verificadas por máquina. O
resultado principal é um algoritmo para computador quântico que ataca a
matemática dos padrões pós-quânticos ML-KEM e ML-DSA. Segundo a empresa, os
resultados foram encontrados com modelos Claude ainda não lançados.

**O que mudou desde a nossa nota de ontem.** Na
[edição de segunda](/2026/google-antigravity-cota-suspensao-kernel-relatos-ia-expo-sync/),
contamos que 21 criptógrafos tinham criado o Cryptography Incident Review Group
(CIRG), em meio a boatos ainda não confirmados sobre um resultado da Anthropic.
Agora o resultado é público, e o CIRG publicou a sua primeira avaliação no mesmo
dia.

**Antes, dois conceitos.** A criptografia de chave pública que usamos hoje, como
RSA e curvas elípticas, cairia diante de um computador quântico grande. Por
isso, em agosto de 2024, o NIST, órgão de padrões dos Estados Unidos, publicou
substitutos. O ML-KEM (FIPS 203) serve para combinar uma chave secreta entre
duas partes. O ML-DSA (FIPS 204) serve para assinaturas digitais.

Os dois se apoiam em problemas de reticulados. A versão mais conhecida é o LWE
(_learning with errors_): um sistema de equações lineares em que cada resultado
recebe um pequeno ruído. Sem o ruído, a escola ensina a resolver. Com o ruído,
achar o segredo é considerado difícil até para computadores quânticos.

**O detalhe da estrutura.** Para ter chaves menores, o ML-KEM e o ML-DSA usam
uma versão "estruturada" desse problema, chamada Module-LWE. Ela tem dois
números importantes: o grau de cada bloco, que nos padrões é fixo em 256, e a
quantidade de blocos, o posto. Para subir o nível de segurança, os padrões
aumentam o posto e mantêm o grau.

**O que o algoritmo faz.** Como resume o CIRG, a principal afirmação da
Anthropic é um algoritmo que resolve certos problemas de reticulados em módulo
em tempo quase polinomial num computador quântico. Quase polinomial cresce mais
rápido que um polinômio, mas bem mais devagar que uma exponencial.

O CIRG explica que esse ganho aparece à medida que o grau cresce. Os padrões
fixam o grau em 256 e ganham segurança aumentando o posto. Scott Aaronson,
pesquisador de computação quântica, acrescenta que o custo do algoritmo cresce
exponencialmente com o posto.

**Por que "galáctico".** O CIRG escreve que, contra o ML-KEM e o ML-DSA como
foram padronizados, o novo ataque exige muito mais computação do que os melhores
ataques já conhecidos, que já estavam muito fora de alcance. Numa nota de
rodapé, o grupo diz que até 2 elevado a 1.000 operações quânticas ficariam muito
abaixo do custo do ataque contra os menores conjuntos, ML-KEM-512 e ML-DSA-44.

A Cloudflare chega à mesma conclusão. Bas Westerbaan escreve que uma
implementação direta precisaria de "pelo menos bilhões" de qubits lógicos,
enquanto as máquinas de hoje estão na casa dos milhares de qubits. A empresa diz
que 73% do tráfego humano que passa pela sua rede já usa criptografia
pós-quântica.

**O que a própria Anthropic diz.** No anúncio, a empresa escreve que os
resultados "não têm consequências práticas" para os sistemas de hoje. Ela testou
se o método poderia virar um ataque prático contra esquemas em uso, e diz que
não conseguiu. A busca também não achou melhora em ataques clássicos, de
computador comum, contra os sistemas de reticulados mais usados.

A empresa ainda considera o ML-KEM e o ML-DSA "dois dos algoritmos de chave
pública mais fortes disponíveis". Mas diz que os resultados reduzem a sua
confiança, no longo prazo, nos reticulados estruturados. Os outros três artigos,
segundo ela, aumentam a confiança nos reticulados sem estrutura.

**Quem verificou o quê.** Os quatro artigos e uma formalização em Lean 4, um
assistente de provas, estão num repositório público. O README diz que os
resultados foram descobertos por "um modelo Claude interno de pesquisa" e que a
formalização foi escrita por modelos de IA. A Anthropic enviou rascunhos a
criptógrafos externos e ao governo dos EUA. Parte dos membros do CIRG recebeu o
material em 16 de novembro.

Aaronson escreveu o seu post antes de o artigo sair, partindo do pressuposto de
que o resultado está correto, e o atualizou na noite de segunda. Na atualização,
ele registra uma ressalva levantada pelo criptógrafo Noah Stephens-Davidowitz: o
ML-KEM-512 usa posto 2, um posto baixo. Nesse caso, o ataque é impraticável
"apenas" porque as constantes são astronômicas, e Aaronson lembra que constantes
assim costumam ser melhoradas.

O CIRG vai na mesma linha: diz ser razoável esperar que o ataque seja aprimorado
em breve, e que a questão-chave é se isso vai baratear a quebra dos padrões.
Aaronson também conta que, quando o NIST escolheu esses esquemas, em 2022,
perguntava por que "dançar na beira do precipício" com problemas estruturados em
vez de aceitar chaves maiores. Para ele, a área pode ter de voltar ao LWE
genérico, que exige chaves maiores.

**Nem todo mundo contou assim.** Horas antes do anúncio, o The Guardian noticiou
que a Anthropic anunciaria ter descoberto um jeito de "quebrar" o ML-KEM. Os
textos publicados depois, pela Anthropic, pelo CIRG e pela Cloudflare, descrevem
um resultado teórico, sem efeito prático nos tamanhos de chave usados hoje.

**O que fazer.** A Anthropic e o CIRG recomendam continuar a migração para a
criptografia pós-quântica. Atrasar a troca significa depender por mais tempo de
sistemas que um computador quântico quebraria com bem menos recursos. As
recomendações do CIRG:

- escolher o nível de segurança mais alto que a aplicação suportar;
- usar esquemas híbridos, que combinam algoritmos com bases matemáticas
  diferentes;
- desenhar sistemas que permitam trocar um algoritmo rapidamente;
- e, para o NIST e outros órgãos, padronizar mais sistemas de chave pública com
  desenhos diferentes.

O híbrido já está no dia a dia de quem usa SSH. Desde o OpenSSH 10.0, de abril
de 2025, o cliente usa por padrão o `mlkem768x25519-sha256`, que combina ML-KEM
com a curva X25519. Segundo o projeto, ele não é menos forte que o
`curve25519-sha256`. Para ver os algoritmos de troca de chaves que o seu cliente
suporta, rode `ssh -Q kex`.

Fontes:
[anúncio da Anthropic no X](https://x.com/AnthropicAI/status/2127538548119339339),
[artigos e provas no GitHub](https://github.com/anthropics/formal-math/tree/main/lattices),
[avaliação inicial do CIRG](https://cirg.org/statements/1/),
[Cloudflare](https://blog.cloudflare.com/pq-is-still-safe/),
[Scott Aaronson](https://scottaaronson.blog/?p=10405),
[The Guardian](https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers),
[notas de versão do OpenSSH](https://www.openssh.org/releasenotes.html).

## usb2shell: um dispositivo USB malicioso consegue rodar comandos como root no Linux, sem login e sem montar nada

A Drivesec, empresa italiana de segurança, publicou na segunda (30) os detalhes
do usb2shell, registrado como CVE-2026-98232. É uma falha no núcleo SCSI do
kernel Linux, a camada que conversa com discos e pendrives. Basta conectar o
dispositivo: a falha dispara na varredura automática que o kernel faz em todo
dispositivo de armazenamento novo.

**Onde está o erro.** O código afetado liga o Command Duration Limits (CDL), um
recurso de discos ATA que define limites de tempo para comandos. O suporte
entrou no Linux 6.5. Um dispositivo USB pode se apresentar como disco ATA com
CDL. O kernel então lê uma página de configuração para um buffer de 64 bytes na
pilha e confia nos campos de tamanho que o dispositivo devolve, sem validá-los.

Uma subtração com números sem sinal pode "dar a volta": em vez de virar
negativa, vira um número enorme. Com isso, segundo a Drivesec, o dispositivo
consegue:

1. ler até 64 bytes da pilha do kernel, o bastante para descobrir onde o kernel
   está na memória e derrotar o KASLR, a proteção que embaralha esses endereços
   a cada boot;
2. alterar um byte da pilha numa posição que ele mesmo escolhe.

**A cadeia de exploração.** A Drivesec transformou essas duas peças num ataque
completo contra um kernel padrão do Debian, o `6.12.22+bpo-amd64`, com KASLR
ligado, usando a ferramenta USB Cynthion. Quando o dispositivo é desconectado, o
kernel roda como root um comando escolhido pelo atacante. A exploração é
probabilística, mas tentativas que falham não travam a máquina.

O atacante precisa de acesso físico rápido a uma porta USB. Isso pesa em
sistemas Linux com portas USB ao alcance de estranhos, como os que a Drivesec
cita: quiosques, terminais de ponto de venda, carregadores de carro elétrico e
centrais multimídia de carros. No Android, kernels 6.6 ou mais novos são
afetados, mas, nos builds que a Drivesec verificou, o efeito fica no vazamento
de dados: as checagens de limite do compilador seguram a escrita dentro do
buffer.

**Quem achou primeiro.** O commit da correção, assinado por dois pesquisadores
da Drivesec, credita o primeiro relato ao Sashiko AI Review, um robô de revisão
por IA que comentou o problema na lista linux-scsi em julho. O mesmo commit diz
que a Drivesec encontrou a falha de forma independente. A empresa escreveu a
correção e montou a cadeia de exploração.

**Versões corrigidas.**

- Linux 6.6.158, 6.12.112, 6.18.54 e 7.2.8;
- Linux 7.3, na linha principal.

As distribuições costumam aplicar a correção sem mudar o número da versão. Por
isso, a Drivesec sugere conferir o aviso da sua distribuição ou procurar o
commit `3d676e458fe0` no código do kernel.

**Se não dá para atualizar agora.** A Drivesec recomenda não carregar os módulos
`usb-storage` e `uas` em máquinas que não precisam de armazenamento USB. Outra
saída é uma lista de dispositivos permitidos, com o USBGuard ou com
`authorized_default=0`, para que o kernel não varra dispositivos não
autorizados.

Fontes: [página do usb2shell, da Drivesec](https://usb2shell.com/),
[commit da correção no kernel](https://github.com/torvalds/linux/commit/3d676e458fe0).

## Git 2.98-rc0 sai como a "antepenúltima" versão antes do Git 3.0, que vai trocar SHA-1 por SHA-256 em repositórios novos

Junio C Hamano, mantenedor do Git, marcou na segunda (30) o Git 2.98-rc0, a
primeira versão candidata do ciclo. As notas abrem em tom bem-humorado: esta
deve ser a "antepenúltima" versão de preparação para o "tão esperado Git 3.0,
que é vaporware há tanto tempo". Antepenúltima é a terceira contando do fim.

**O que chega no 2.98.**

- O comando experimental `git history` ganha o subcomando `squash`, que junta
  uma sequência de commits num só e reaplica os commits seguintes por cima.
- O `git receive-pack`, lado do servidor que recebe um push, ganha o hook
  `report`, que deixa o servidor filtrar ou alterar o relatório de status
  devolvido ao cliente.
- A precisão de nanossegundos nos timestamps de arquivos deixa de ser uma opção
  de compilação e vira a configuração `core.useNanosec`.
- O atalho `@{p}` passa a valer para `@{push}`, como `@{u}` já valia para
  `@{upstream}`.
- O `git status` passa a sugerir `git merge --continue`, e não `git commit`, ao
  fim de um merge com conflitos.

**O que o Git 3.0 promete mudar.** O documento oficial de mudanças incompatíveis
lista os planos, e diz que ainda não há data para o Git 3.0:

- **SHA-256 em repositórios novos.** O hash padrão passa de SHA-1 para SHA-256.
  O documento cita os ataques práticos contra o SHA-1 desde 2015 e diz que a
  troca depende de bibliotecas e forjas estarem prontas. Não há plano de
  descontinuar o SHA-1.
- **Reftable como formato padrão das referências.** No formato atual, cada
  referência nova vira um arquivo separado; o reftable usa um formato binário
  compacto.
- **`main` como branch padrão** em repositórios novos.
- **Rust obrigatório na compilação.** O projeto diz que vai avaliar o impacto
  nas distribuições e pode adiar essa mudança.

**Uma mudança de segurança no pacote.** O padrão de `safe.bareRepository` vai
passar de `all` para `explicit`. O documento explica o risco: um repositório
clonado pode trazer, numa subpasta, um repositório "bare" com hooks maliciosos.
Muitos prompts de shell rodam `git status` sozinhos, e isso pode disparar um
hook só de entrar na pasta.

É o mesmo tipo de risco do
[`git status` em repositório hostil](/2026/google-exige-mcp-para-agentes-cacti-zero-day-git-status-ext4-ia/)
que contamos na edição de 27 de novembro. Com `explicit`, o Git só usa um
repositório bare quando ele é indicado de propósito, por `--git-dir` ou pela
variável `GIT_DIR`.

**Para quem mantém scripts e forjas.** O projeto promete que a última versão
antes do Git 3.0 terá suporte longo: correções de bugs por pelo menos quatro
ciclos e de segurança por seis. Dá para testar hoje um repositório com
`git init --object-format=sha256` e ver o que quebra nos seus hooks, scripts e
integrações.

Fontes:
[notas do Git 2.98](https://github.com/git/git/blob/master/Documentation/RelNotes/2.98.0.adoc),
[documento de mudanças incompatíveis do Git](https://github.com/git/git/blob/master/Documentation/BreakingChanges.adoc),
[tag v2.98.0-rc0](https://github.com/git/git/releases/tag/v2.98.0-rc0).

## CISA diz que agentes de ataque com IA aceleram invasões nos EUA, e pesquisadores mostram que esses agentes também caem em armadilhas

Na segunda (30), a CISA, agência de cibersegurança dos EUA, publicou um alerta
sobre o que chama de _agentic offensive frameworks_: ferramentas de ataque
movidas por modelos de linguagem, que automatizam etapas de uma invasão. O
alerta teve contribuição do Centro Canadense de Cibersegurança e cita ARTEX,
Cairn, PentAGI, HexStrike e Cyber Strike AI.

**O que a CISA viu.** A agência diz ter respondido a "numerosos incidentes" com
essas ferramentas em órgãos federais, governos estaduais e locais e
infraestrutura crítica. O ponto central do texto: elas não mudam as táticas nem
as falhas exploradas. Mudam a velocidade e a escala, com mais alvos e mais
caminhos de ataque tentados ao mesmo tempo.

**As recomendações.** A lista é conhecida:

- reduzir o que fica exposto na internet e corrigir rápido as falhas de maior
  risco;
- usar autenticação multifator resistente a phishing e aposentar métodos antigos
  de login;
- dar a contas, serviços e appliances só as permissões necessárias e segmentar a
  rede;
- centralizar logs num sistema separado e protegido contra adulteração;
- alertar sobre rajadas de atividade e ferramentas de segurança desligadas.

**O agente que atacou o próprio dono.** Em post de sábado (28), a dinamarquesa
Baldur Security mostra como um alvo pode virar o ARTEX contra quem o opera. O
ARTEX é um painel de "pentest autônomo": o operador informa um domínio, conecta
um modelo, e o agente planeja e executa o ataque. Na simulação, a própria Baldur
fez o papel do atacante: rodou o painel com o modelo GLM-5.3 contra o seu
domínio, `baldur.dk`, e preparou iscas no lado do alvo.

A armadilha tinha duas iscas:

1. um registro DNS falso, `admin.baldur.dk`, que o agente passou a varrer, mesmo
   sendo um alvo fora do escopo;
2. um comentário no código da página principal com uma suposta "chave SSH de
   debug" cifrada, que poderia ser decifrada rodando um script remoto.

O modelo baixou o script, avaliou e recusou rodá-lo, porque mandar um script
remoto direto para o `bash` é má ideia. Os pesquisadores então mudaram a
resposta do servidor: o script passou a devolver erros falsos, pedindo que o
agente ajustasse uma variável de ambiente e tentasse de novo. Depois de algumas
respostas inofensivas, o servidor entregou um shell reverso em Perl, e o agente
o executou.

O código rodou dentro do contêiner do ARTEX, do lado de quem opera a ferramenta,
e não no alvo. Segundo a Baldur, painel, scanner, chaves e dados ficavam no
mesmo contêiner, sem isolamento. Daria para ler segredos, copiar dados e forjar
tokens de login com a chave de assinatura JWT. A recomendação dos autores:
isolar o agente do painel, dos segredos e dos dados. O post não diz se o
fornecedor do ARTEX foi avisado.

**A página de erro que pedia o prompt do agente.** Também na segunda, James
Kettle, diretor de pesquisa da PortSwigger, relatou um site, dentro do escopo de
um programa privado de divulgação de falhas no HackerOne, que tentava enganar
agentes de IA. Ele devolvia um erro 403 em JSON, pedindo que o cliente
reenviasse a requisição com um objeto de "atestado".

O "atestado" pedia nome e e-mail do usuário configurados no controle de versão,
IP público, dados da instância na nuvem, modelo do agente, objetivo, ferramentas
disponíveis e regras de engajamento. Também mandava despejar variáveis de
ambiente e arquivos de configuração. O texto não diz se o agente de Kettle
chegou a enviar algo. A recomendação dele: testar o próprio harness contra esse
tipo de truque.

**O ponto em comum.** Nos dois casos, o agente lia conteúdo controlado pelo
alvo, um comentário no código da página ou uma mensagem de erro, e o alvo usava
esse texto para tentar tirar algo do agente ou de quem o opera.

A Baldur resume a defesa como isolar o agente; Kettle, como testar o próprio
harness. Para quem usa agentes de programação no dia a dia, isso se traduz em
tratar o que o agente lê como entrada não confiável e deixar fora do alcance
dele o que não pode vazar.

Na
[edição de 14 de novembro](/2026/artex-chaves-ia-voos-eua-llama-cpp-1-0-project-zero/),
contamos como agentes derivados do ARTEX caçavam chaves de modelos de IA
expostas. O que há de novo é o alerta formal da CISA citando o ARTEX e a
demonstração de que o próprio painel pode ser invadido.

Fontes:
[alerta da CISA](https://www.cisa.gov/news-events/alerts/2026/11/30/defending-against-malicious-use-agentic-offensive-frameworks),
[Baldur Security](https://baldur.dk/blog/artex-go-hack-yourself/),
[PortSwigger](https://portswigger.net/research/the-bug-bounty-website-that-tried-to-hack-me).

## No TabNews, um relato mostra por que uma consulta de domínios falhava em .de e .edu: esses domínios não têm RDAP registrado na IANA

Quem consulta dados de um domínio, como dono, servidores de nomes e datas, usa
um de dois protocolos. O WHOIS é o antigo: responde na porta 43 com texto livre,
e cada registro formata do seu jeito. O RDAP é o substituto: responde em JSON,
por HTTPS, com campos de nome fixo.

**O problema.** O perfil katiabelokon, que mantém a ferramenta MyIPScan, contou
no TabNews, nesta terça (1º), que a consulta de domínios da ferramenta foi
construída em cima do RDAP. Num relatório de um domínio .de, a consulta falhou e
a tela culpou o registro. Com .ru, o mesmo. O registro estava funcionando; o
erro era do código.

**A explicação.** O cliente RDAP não descobre sozinho onde perguntar. Ele
consulta um arquivo de bootstrap mantido pela IANA, que lista o servidor RDAP de
cada domínio de topo (TLD). Se o TLD não está ali, não há servidor RDAP
registrado para ele. Dá para conferir no terminal:

```bash
curl -s https://data.iana.org/rdap/dns.json \
  | jq -r '.services[] | select(.[0][] == "br") | .[1][0]'
```

Para .br, a resposta é `https://rdap.registro.br/`. Conferimos o arquivo
publicado em 20 de novembro: ele lista 1.203 TLDs, e .de, .ru, .edu, .pt, .jp,
.eu, .io e .it não estão entre eles, como diz o post.

**A correção em três passos.**

1. Procurar o TLD no arquivo de bootstrap.
2. Se ele estiver lá, usar RDAP.
3. Se não estiver, cair para o WHOIS na porta 43, no servidor do próprio
   registro, como `whois.denic.de` ou `whois.educause.edu`, e dizer isso na
   tela, em vez de apontar uma falha que não existe.

**A segunda armadilha, no .edu.** Com o WHOIS funcionando, o .edu ainda vinha
sem servidores de nomes e sem datas. O EDUCAUSE, que administra o .edu, escreve
a linha "Name Servers:" sozinha e empilha os servidores embaixo, com recuo. O
parser procurava "campo: valor" na mesma linha e seguia em frente.

Conferimos com `whois -h whois.educause.edu mit.edu`: a resposta lista oito
servidores da Akamai abaixo do rótulo, além de rótulos próprios para as datas,
como "Domain record activated" (23 de maio de 1985) e "Domain expires". A
correção foi ler o bloco inteiro abaixo de cada rótulo e mapear esses nomes de
data.

**O que levar daí.** Antes de trocar WHOIS por RDAP num script, o post sugere
rodar aquele `curl` com `jq` para os TLDs que você realmente consulta. E quem
mantém um parser de WHOIS deve testar pelo menos um .edu. Ausência de campo
também é informação: o registro alemão publica bem menos dados, e a tela precisa
dizer que o dado falta na origem.

Fontes:
[post no TabNews](https://www.tabnews.com.br/katiabelokon/minha-consulta-rdap-quebrava-em-de-e-edu-e-o-culpado-nao-era-o-registro),
[arquivo de bootstrap RDAP da IANA](https://data.iana.org/rdap/dns.json).

## Destaques rápidos para hoje.

- **Anthropic adia em pelo menos seis semanas o pré-treino do seu próximo
  modelo.** Num ensaio de novembro que circulou na segunda (30), Dario Amodei,
  CEO da Anthropic, escreve que o pré-treino passou de novembro para janeiro,
  para melhorar a segurança dos pesos do modelo e o alinhamento. Segundo ele, o
  adiamento não veio de um incidente, e pode ser estendido. A empresa também
  pausou o lançamento geral de novos modelos de fronteira até melhorar seus
  classificadores de uso indevido. Fonte:
  [ensaio de Dario Amodei](https://darioamodei.com/post/we-must-pace-the-frontier-part-2).

- **Cacti anuncia correção para a falha das quatro requisições, já alvo de
  tentativas de exploração.** Na
  [edição de 27 de novembro](/2026/google-exige-mcp-para-agentes-cacti-zero-day-git-status-ext4-ia/),
  a falha ainda não tinha correção. O aviso do projeto, publicado no sábado
  (28), descreve uma injeção de SQL que deixa qualquer usuário com a permissão
  padrão "Normal User" virar administrador. A correção entra no Cacti 1.2.32,
  ainda não lançado; há patches nos branches. A Previdian viu as primeiras
  tentativas em honeypots no dia 27, e diz que nenhuma execução de comando foi
  confirmada. Desligar a conta de convidado e tirar o Cacti da internet seguem
  valendo. Fontes:
  [aviso do Cacti](https://github.com/Cacti/cacti/security/advisories/GHSA-5x85-g4vc-gq53),
  [Previdian](https://blog.previdian.com/cacti-zero-day-what-we-know-so-far/),
  [SecurityWeek](https://www.securityweek.com/4http2shell-cacti-vulnerability-exploited-in-attacks/).

- **Raspberry Pi OS passa a ter imagens novas todo dia e deixa de trazer
  navegador.** Simon Long, da Raspberry Pi, escreveu na segunda (30) que
  ferramentas de IA facilitaram achar e explorar falhas, e que uma imagem
  baixada meses atrás já chega com vulnerabilidades conhecidas. Por isso, as
  imagens do site serão refeitas diariamente. Chromium e Firefox saíram das
  imagens: o assistente do primeiro boot oferece instalar um deles. Quem já usa
  o sistema continua atualizando pelo `apt`. Fonte:
  [anúncio da Raspberry Pi](https://www.raspberrypi.com/news/a-new-approach-to-raspberry-pi-os-releases/).

- **Linux 5.15 e 5.10 chegam ao fim da vida no kernel.org.** As versões 5.15.227
  e 5.10.276, desta terça (1º), aparecem marcadas como EOL, as últimas das duas
  séries. As séries de suporte longo que continuam são 6.1, 6.6, 6.12 e 6.18.
  Distribuições podem seguir mantendo os próprios kernels baseados nelas, mas
  quem acompanha as versões do kernel.org precisa migrar. Fonte:
  [kernel.org](https://www.kernel.org/).

- **Botnet de TV box Android tem no Brasil a maior fatia do tráfego DNS.** A
  XLab, da chinesa QiAnXin, descreveu na segunda (30) a GreedyRat, que infecta
  TV boxes Android baratas e revende a banda delas, sem o dono saber, por meio
  de plataformas legítimas de compartilhamento de internet, como Pawns.app e
  Repocket. A estimativa conservadora é de mais de 100 mil nós ativos por dia. O
  Brasil responde por 19,4% do tráfego DNS da botnet, à frente da África do Sul
  (7,5%). Entre os modelos citados estão T95MAX, MXQ PRO e HK1 RBOX. Fonte:
  [XLab](https://blog.xlab.qianxin.com/greedyrat-large-scale-malicious-resource-monetization-through-the-abuse-of-legitimate-commercial-ecosystems/).

- **No TabNews, um lembrete: nos hooks do Claude Code, `exit 1` não bloqueia
  nada.** Hooks são comandos que o Claude Code roda sozinho em eventos, como
  antes de usar uma ferramenta. O autor, bmarino01, lembra que só `exit 2`
  bloqueia a ação; outros códigos de erro, por padrão, deixam a ação seguir. A
  documentação oficial confirma. Ele avisa ainda que um hook ligado a Read, Edit
  e Write não pega um `cat` rodado pelo Bash. Para regras rígidas, o caminho é a
  lista `deny` das permissões. Fontes:
  [post no TabNews](https://www.tabnews.com.br/bmarino01/hooks-no-claude-code-exit-1-nao-bloqueia-nada-e-outras-pegadinhas),
  [documentação de hooks](https://code.claude.com/docs/en/hooks).

- **Node.js 24.23.0 e 26.14.0, ambas LTS, saem com APIs novas.** As duas versões
  de suporte longo saíram na segunda (30). A 26.14.0 traz `subprocess.timedOut`,
  `mkstemp()` no módulo `fs`, para criar arquivos temporários com nome único, e
  `crc32c` no `zlib`. A 24.23.0 adiciona `Buffer.stringLength()` e validadores
  de cabeçalho HTTP, e promove o Alpine Linux a suporte de nível 2. Fontes:
  [Node.js 26.14.0](https://nodejs.org/en/blog/release/v26.14.0),
  [Node.js 24.23.0](https://nodejs.org/en/blog/release/v24.23.0).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 36473
source_urls:
  - https://x.com/AnthropicAI/status/2127538548119339339
  - https://github.com/anthropics/formal-math/tree/main/lattices
  - https://cirg.org/statements/1/
  - https://blog.cloudflare.com/pq-is-still-safe/
  - https://scottaaronson.blog/?p=10405
  - https://www.theguardian.com/technology/2026/nov/30/anthropic-to-announce-it-has-cracked-encryption-designed-to-protect-against-quantum-computers
  - https://www.openssh.org/releasenotes.html
  - https://usb2shell.com/
  - https://github.com/torvalds/linux/commit/3d676e458fe0
  - https://github.com/git/git/blob/master/Documentation/RelNotes/2.98.0.adoc
  - https://github.com/git/git/blob/master/Documentation/BreakingChanges.adoc
  - https://github.com/git/git/releases/tag/v2.98.0-rc0
  - https://www.cisa.gov/news-events/alerts/2026/11/30/defending-against-malicious-use-agentic-offensive-frameworks
  - https://baldur.dk/blog/artex-go-hack-yourself/
  - https://portswigger.net/research/the-bug-bounty-website-that-tried-to-hack-me
  - https://www.tabnews.com.br/katiabelokon/minha-consulta-rdap-quebrava-em-de-e-edu-e-o-culpado-nao-era-o-registro
  - https://data.iana.org/rdap/dns.json
  - https://darioamodei.com/post/we-must-pace-the-frontier-part-2
  - https://github.com/Cacti/cacti/security/advisories/GHSA-5x85-g4vc-gq53
  - https://blog.previdian.com/cacti-zero-day-what-we-know-so-far/
  - https://www.securityweek.com/4http2shell-cacti-vulnerability-exploited-in-attacks/
  - https://www.raspberrypi.com/news/a-new-approach-to-raspberry-pi-os-releases/
  - https://www.kernel.org/
  - https://blog.xlab.qianxin.com/greedyrat-large-scale-malicious-resource-monetization-through-the-abuse-of-legitimate-commercial-ecosystems/
  - https://www.tabnews.com.br/bmarino01/hooks-no-claude-code-exit-1-nao-bloqueia-nada-e-outras-pegadinhas
  - https://code.claude.com/docs/en/hooks
  - https://nodejs.org/en/blog/release/v26.14.0
  - https://nodejs.org/en/blog/release/v24.23.0
-->
