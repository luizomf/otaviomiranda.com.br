---
title:
  'Ataque ao Hex.pm usou o log de erros para rodar comandos nos servidores, e
  OpenAI diz ter provado que o expoente da multiplicação de matrizes é 9/4'
description:
  'O registro de pacotes do Elixir e do Erlang publicou como 69 requisições sem
  login chegaram a seis servidores, e o que cada usuário deve trocar. Também: o
  manuscrito da OpenAI que afirma fechar o expoente ω, um desenho com
  reconciliador para webhooks de jobs de IA publicado no TabNews, as falhas de
  disco que um kill -9 não simula, e correções no Flatpak e no uv.'
date: '2026-11-25T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/hex-pm-log-vira-rce-openai-matrizes-9-4-webhook-reconciliador.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/hex-pm-log-vira-rce-openai-matrizes-9-4-webhook-reconciliador/final.opus'
---

![Bloco hexagonal de plástico magenta com a palavra HEX, soltando por uma fenda lateral uma tira de papel de recibo com a palavra LOG, sobre fundo verde-menta.](./images/hex-pm-log-vira-rce-openai-matrizes-9-4-webhook-reconciliador.jpg)

## Hex.pm explica como um struct falso e o log de erros deram a um invasor comandos em seis servidores

**O que aconteceu.** O Hex.pm é o registro de pacotes do Elixir e do Erlang, o
equivalente ao npm nesses ecossistemas, e também atende quem usa Gleam. Na
segunda (23), entre 15h16 e 15h29 de Brasília, um invasor mandou 69 requisições
maliciosas ao site e conseguiu rodar comandos em seis servidores web. A equipe
criou uma regra de firewall às 15h27 e, entre 15h30 e 15h31, trocou todos os
servidores por uma versão corrigida. Foram seis máquinas, e não três, porque um
reinício às 15h28 subiu três servidores novos ainda com a versão vulnerável. Às
16h07 chegou por e-mail um relato de segurança que descrevia exatamente a mesma
falha. A análise completa saiu na terça (24), e a falha recebeu o identificador
CVE-2026-129514. O Hex também notificou a autoridade sueca de proteção de dados,
a CISA, nos Estados Unidos, e a ENISA, na União Europeia.

**O que pode ter vazado.** Segundo o Hex, não há sinal de pacote alterado, de
mudança no banco de dados nem de acesso que tenha continuado depois. Para
afirmar isso, a equipe restaurou uma cópia do banco feita minutos antes do
primeiro ataque e comparou todas as linhas de todas as tabelas com o banco em
produção. Também conferiu os arquivos gravados desde as 15h, pouco antes do
ataque: os 62 arquivos de pacote batem com os checksums guardados no banco, e os
186 arquivos do registro batem com o conteúdo do banco. O ponto cego é outro:
leituras no banco não ficam registradas. Por isso o Hex não descarta que o
invasor tenha lido e-mails, hashes de senha, hashes de chaves de API, segredos
de autenticação em dois fatores, sessões e logs de auditoria. As senhas usam
bcrypt, que deixa a adivinhação lenta, mas não protege uma senha fraca. As
chaves de API são valores aleatórios de 128 bits guardados como HMAC-SHA256, e o
Hex considera que não precisam ser trocadas.

**Como a cadeia funcionou.** Dois conceitos do Elixir explicam o ataque. O
primeiro é o formato de termos do Erlang, uma serialização binária nativa que
transforma valores da linguagem em bytes e de volta. O Hex aceitava corpos de
requisição nesse formato e os decodificava com uma função da biblioteca
Plug.Crypto feita para ser segura: ela recusa funções e nomes novos de átomos. O
segundo conceito é o struct. No Elixir, um struct é só um mapa com uma chave
especial, `__struct__`, que diz a qual módulo ele pertence. O decodificador não
olhava dentro de mapas, então dava para enviar um mapa que o runtime trataria
como struct legítimo de qualquer módulo carregado, com os campos que o invasor
quisesse. E esse decodificador rodava antes do roteamento e da autenticação, em
qualquer rota do site.

Dali em diante, cada passo foi código legítimo fazendo o que foi feito para
fazer:

1. O struct falso virou os parâmetros da requisição. Um componente que procura
   um campo `_method`, usado para simular métodos HTTP como PUT, tentou ler esse
   campo. Num struct, a leitura chama uma função do módulo indicado, e essa
   função não existia. O resultado foi um erro, com o struct do invasor dentro
   da stack trace.
2. Erro registrado é erro inspecionado. O Sentry, o log de erros do servidor
   HTTP Bandit e o formatador de logs em JSON chamam `inspect` nos dados da
   requisição. No Elixir, `inspect` é um protocolo: para um struct, ele roda a
   implementação do módulo escrito em `__struct__`. Quem escolhia esse módulo
   era o invasor.
3. Ele escolheu um struct do Ecto, a biblioteca de banco de dados do Elixir,
   cuja implementação de `inspect` percorre um campo sem conferir se é uma
   lista. Nesse campo havia outro struct falso, um stream da biblioteca
   DBConnection.
4. Percorrer esse stream levou a um caminho de erro da DBConnection que executa
   uma opção de log no formato "módulo, função e argumentos". Essa trinca veio
   da requisição. Poder chamar qualquer função das bibliotecas carregadas bastou
   para rodar comandos no sistema operacional, com o usuário da máquina virtual
   do Erlang.

A técnica lembra as cadeias de "gadgets" da desserialização em Java: nenhuma
peça executa código do atacante sozinha, mas, encadeadas, executam. E o gatilho
foi a parte do sistema que quase ninguém trata como superfície de ataque: o
código que registra erros. Segundo o histórico do Git, a checagem de segurança
desse decodificador foi removida em 23 de fevereiro de 2016. Os logs também
mostram que, desde 19 de novembro, os endereços do invasor baixaram várias vezes
as dependências do próprio hex.pm, o que, segundo a equipe, sugere que ele
montou uma cópia local do site para testar o ataque.

**A correção e o que vem depois.** A correção faz o decodificador recusar
qualquer termo com um mapa que tenha `__struct__`, com resposta de erro 400.
Como esse é o único decodificador do formato, a regra cobre todas as rotas. A
equipe prepara reforços em várias camadas: a Plug.Crypto vai documentar que a
função só é segura para conteúdo autenticado e ganhar uma opção para recusar
structs, o Plug vai recusar structs como parâmetros, o Ecto vai conferir se o
campo é mesmo uma lista e a DBConnection vai parar de executar callbacks de log
vindos de structs (CVE-2026-133555). Na investigação, a equipe achou a mesma
classe de falha no Ash, um framework de aplicações em Elixir: a paginação por
cursor aceitava structs forjados, o que podia levar a execução de comandos ou
injeção de SQL. O Ash corrigiu na versão 3.38.0, na terça (24), sob o
identificador CVE-2026-124283. Quem usa Ash deve atualizar.

**O que fazer se você tem conta no Hex.** Troque a senha. Refaça o segundo
fator: na página de segurança da conta, em "Authenticator App", escolha "Setup
New App" e confirme um código do novo cadastro. Isso gera um segredo novo e
códigos de recuperação novos, e funciona mesmo quando a organização exige 2FA. O
Hex também trocou as chaves que assinam sessões e tokens, por isso todo mundo
foi desconectado do site e dos clientes. A única credencial importante ainda não
trocada é a chave que assina o registro de pacotes. Para trocá-la, o Hex está
construindo um sistema de assinatura que suporta rotação de chave, com novas
versões do cliente previstas para os próximos dias. Até lá, baixe pacotes só do
`repo.hex.pm`, sem mirrors de terceiros. Quando o cliente novo sair, rode
`mix local.hex --force` e atualize o rebar3 ou o Gleam, se usar. E desconfie de
e-mails que dizem vir do Hex, porque os endereços podem ter vazado.

Fonte: [Hex.pm](https://hex.pm/blog/security-incident-on-hexpm).

## OpenAI publica manuscrito que diz provar que o expoente da multiplicação de matrizes é exatamente 9/4

**O que foi publicado.** Na noite de terça (24), a OpenAI acrescentou nove
manuscritos ao repositório público `openai/math`. Segundo o README, a coleção
reúne artigos e provas produzidos por um modelo interno ainda não lançado, que a
empresa pôs para atacar problemas abertos de pesquisa: foram cerca de 4 mil
problemas, com média de três horas de raciocínio do ChatGPT Pro por resultado. O
manuscrito que mais chama atenção tem um título direto: "O expoente da
multiplicação de matrizes é nove quartos".

**O que é esse expoente.** Pelo método da escola, multiplicar duas matrizes de n
linhas e n colunas custa cerca de n³ operações: cada uma das n² casas do
resultado é uma soma de n produtos. Strassen mostrou que dava para reaproveitar
trabalho entre as casas, com sete multiplicações em vez de oito num bloco 2 por
2, e baixou o expoente para cerca de 2,81. O expoente ω é o menor número que
permite multiplicar matrizes com algo próximo de n elevado a ω operações. Ele
nunca pode ficar abaixo de 2, porque só ler as duas matrizes já custa n². Por
décadas, a grande pergunta foi se ω é igual a 2. O melhor resultado humano
registrado até 2025 era 2,371339, de Alman, Duan, Vassilevska Williams, Xu, Xu e
Zhou.

**O que é novo.** A metade de cima do resultado já existia. Em 2 de outubro, a
própria OpenAI publicou que ω é no máximo 9/4, ou 2,25, para números complexos,
e o trabalho foi estendido a qualquer corpo por Amanov, van den Berg e Zuiddam
num preprint no arXiv. O manuscrito novo afirma a metade de baixo: para todo n a
partir de 2, qualquer circuito aritmético que multiplique duas matrizes n por n
precisa de pelo menos metade de n elevado a 9/4 multiplicações ou divisões,
mesmo que somas saiam de graça. Se estiver certo, ω vale exatamente 9/4, e a
conjectura de que ω é 2 está errada. O artigo diz que o resultado também derruba
uma conjectura de Strassen sobre uma família de tensores. A ideia da prova,
segundo o resumo: um expoente menor permitiria comprimir redes de tensores a
ponto de violar um limite inferior, provado no próprio trabalho, para testar se
os itens de várias listas são todos distintos.

**O que muda no seu código.** Por enquanto, nada. O manuscrito trata do custo
assintótico, quando n cresce sem limite, e não de bibliotecas. Os algoritmos com
expoente baixo da linha de Coppersmith e Winograd são chamados de "galácticos":
as constantes escondidas são tão grandes que só compensariam em matrizes maiores
do que os computadores atuais conseguem tratar. O algoritmo de Strassen, esse
sim, aparece em algumas bibliotecas numéricas. O que o resultado diz, se
confirmado, é onde fica o chão teórico.

**O que está verificado.** Há uma formalização em Lean, o assistente de provas
que só aceita uma demonstração se cada passo seguir das regras. Ela prova o
expoente 9/4 para programas sem divisão, que só somam, subtraem e multiplicam,
num modelo um pouco mais restrito que o do artigo, que admite divisões. Como
[contamos ontem](/2026/shirudo-ebpf-vp-vnp-claude-vite-config-stalwart-exchange/),
o Lean confere a prova, mas alguém da área ainda precisa confirmar que as
definições do arquivo dizem o que o título promete. O README geral avisa que
cerca de 42% dos resultados principais da coleção têm formalização, que os não
formalizados "podem ter problemas" e que os manuscritos devem ser lidos como
dados brutos de pesquisa, não como artigos revisados. Até a manhã desta quarta
não encontramos uma revisão independente do limite inferior.

**O resto do pacote.** No mesmo lote, a OpenAI afirma ter um algoritmo
determinístico fortemente polinomial para programação linear, a técnica que
otimiza rotas, escalas e alocação de recursos. "Fortemente polinomial" quer
dizer que o número de passos depende só da quantidade de variáveis e restrições,
e não do tamanho dos números de entrada. Essa é a pergunta do nono problema da
lista de Smale. Um manuscrito irmão diz refutar a versão polinomial da
conjectura de Hirsch, sobre o tamanho dos caminhos entre vértices de um
poliedro. Os READMEs dos dois citam formalizações em Lean. O lote ainda traz
artigos sobre limites de circuitos que, segundo o histórico do repositório,
incorporam o "VP e VNP são diferentes" que a OpenAI publicou na noite de segunda
(23), horas depois de a Anthropic publicar a própria prova de VP ≠ VNP.

Fontes:
[README do manuscrito](https://github.com/openai/math/tree/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026),
[artigo em PDF](https://github.com/openai/math/blob/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026/paper.pdf),
[README do repositório](https://github.com/openai/math),
[histórico do repositório](https://github.com/openai/math/blob/main/history.md),
[escopo da formalização](https://github.com/openai/math/blob/main/lean/docs/107.md),
[programação linear](https://github.com/openai/math/tree/main/preprints/Strongly-polynomial-linear-programming-November-24-2026),
[Amanov, van den Berg e Zuiddam](https://arxiv.org/abs/2610.30054),
[verbete na Wikipédia](https://en.wikipedia.org/wiki/Matrix_multiplication_algorithm).

## No TabNews, um desenho com reconciliador faz o resultado de um job de IA sobreviver ao webhook que falhou

**O problema.** O post, publicado na terça (24) por nodeandneural e ligado a um
vídeo do canal Node & Neural, começa com uma cena comum. Um cliente pede um
relatório de 40 páginas e o modelo leva seis minutos para gerar. Quando o job
termina, o provedor chama o seu webhook, mas o endpoint está no meio de um
deploy e responde 503. O provedor tenta de novo por cerca de um minuto e
desiste. Uma hora depois, o arquivo de saída é apagado do lado dele. O job deu
certo e ninguém do seu lado ficou sabendo. O exemplo usa a API de predições do
Replicate, cuja documentação confirma o essencial: só o aviso final é reenviado,
a última tentativa sai mais ou menos um minuto depois do fim da predição, e o
endpoint deve responder em poucos segundos.

**Por que o webhook não basta.** Webhook é a URL que você entrega ao provedor
para ele avisar quando terminar, e ele resolve o problema de não segurar uma
conexão aberta por minutos. Mas é um aviso sem garantia: pode chegar duas vezes,
atrasado, fora de ordem ou nunca. O autor lista quatro entregas do mesmo job e o
que fazer com cada uma. Um aviso novo e bem assinado, você processa. O mesmo
identificador 40 segundos depois, você ignora, mas responde 200, senão as
tentativas continuam. Uma assinatura válida com horário de duas horas atrás,
você rejeita, porque é um ataque de repetição. E um "processando" que chega
depois de um "concluído", você ignora, porque um job nunca anda para trás.

**O desenho.** A ideia central é que a tabela de jobs do seu banco é a fonte da
verdade. São quatro peças:

1. A API grava a linha do job no banco antes de pedir qualquer coisa ao
   provedor.
2. O endpoint de webhook só confere e enfileira. Primeiro checa o horário:
   diferença maior que cinco minutos, rejeita. Depois confere a assinatura, um
   HMAC calculado sobre o identificador do aviso, o horário e o corpo bruto.
   Então põe o evento numa fila, usando o identificador do aviso como chave,
   para que uma nova tentativa caia no mesmo lugar. E responde 200 em
   milissegundos.
3. Um worker aplica o resultado numa única transação: marca o identificador como
   visto e para se já estava lá, trava a linha do job com
   `SELECT ... FOR UPDATE`, ignora o evento se o job já está num estado final e,
   se deu certo, copia o arquivo para o seu próprio armazenamento antes que ele
   expire.
4. Um reconciliador roda a cada cinco minutos, pergunta ao provedor sobre
   qualquer job rodando há tempo demais e passa a resposta pela mesma função de
   aplicação.

A frase do autor resume: o webhook é o caminho rápido, e o reconciliador é a
garantia. No exemplo, o webhook falha do mesmo jeito, o reconciliador acha o job
parado três minutos depois, consulta o provedor e o relatório chega atrasado,
mas chega. O post também lista onde isso ainda quebra: frameworks que convertem
o JSON antes do seu código estragam a assinatura, então essa rota precisa dos
bytes brutos. Na troca do segredo, é preciso aceitar a assinatura antiga e a
nova. Um endpoint que baixa o arquivo antes de responder perde o prazo do
provedor. E o reconciliador precisa rodar bem antes de a saída expirar. As metas
do fim do texto, como zero resultados perdidos, são de um cenário ilustrativo,
não medições, como o próprio autor avisa.

**O outro lado do mesmo problema.** No mesmo dia, o blog do Stack Overflow
publicou o lado de quem envia. Lennart Svensson, CTO da maesn, empresa que
integra clientes a mais de 30 sistemas de contabilidade e ERP, explica o que
acontece quando o sistema do outro lado não aceita uma chave de idempotência, o
identificador que permite repetir um pedido sem duplicar o efeito. Depois de um
timeout, quem chamou não sabe se o lançamento entrou ou se só a resposta se
perdeu. Ele testou: subiu duas vezes o mesmo lote de lançamentos, e as duas
subidas voltaram com sucesso. A plataforma só percebeu na importação, com um
aviso amarelo fácil de ignorar. Ele mostra por que os três remendos comuns
falham. Procurar pelo número do documento acha a nota errada, porque
fornecedores repetem números e muitos recomeçam a contagem em janeiro. Conferir
antes de gravar perde para as próprias tentativas: duas requisições se sobrepõem
e as duas buscas voltam vazias. E limpar depois é outra gravação nos livros, às
vezes num mês já fechado. Para quem constrói a API, as regras dele são
concretas: responder 409 enquanto uma chave ainda está em processamento, 422
quando a mesma chave chega com outro corpo, e nunca guardar uma falha temporária
associada à chave. A alternativa mínima é um campo de referência do cliente,
único por empresa, que responde 409 com o lançamento que já existe.

Fontes:
[TabNews](https://www.tabnews.com.br/nodeandneural/seu-webhook-respondeu-503-e-o-resultado-do-job-de-inteligencia-artificial-sumiu-como-evitar),
[documentação do Replicate](https://replicate.com/docs/topics/webhooks/receive-webhook),
[Stack Overflow Blog](https://stackoverflow.blog/2026/11/24/idempotency-when-you-don-t-control-the-other-end/).

## Antithesis mostra por que `kill -9` não simula queda de energia, e acha um bug que deixa o banco do etcd sem abrir

**O que um teste de "crash" não testa.** A Antithesis vende uma plataforma que
roda sistemas distribuídos num ambiente simulado e injeta falhas para achar
bugs. Num post de terça (24), os engenheiros Anjana Ratnayake e Teymour Aldridge
explicam um ponto que muita gente que testa banco de dados erra. Quando um
programa grava num arquivo, os dados vão primeiro para o page cache, a memória
que o kernel usa como intermediária, e só depois para o disco, no ritmo do
kernel. A chamada `fsync` existe para forçar a gravação e só retorna quando ela
termina. Matar um processo com SIGKILL, o `kill -9`, destrói o processo, mas não
a máquina: o kernel continua de pé e grava no disco tudo o que o processo já
tinha entregado, com ou sem `fsync`. Uma queda de energia é diferente: perde
tudo o que o kernel aceitou e ainda não tinha gravado. Ou seja, o teste de matar
o contêiner nunca exercita o caso em que essas gravações somem.

**Como eles simulam o pior caso.** Como não dá para puxar o cabo numa simulação,
a equipe começou com o LazyFS, um sistema de arquivos de código aberto do INESC
TEC e do Jepsen. Ele usa o FUSE, recurso do Linux que deixa um programa comum
fazer papel de sistema de arquivos, e guarda numa memória própria tudo o que
ainda não passou por `fsync`. Apagar essa memória junto com a morte do processo
equivale a uma queda de energia. Depois, a equipe escreveu o próprio sistema, o
Amnesia, em Rust, que trabalha direto com inodes e mantém em memória tanto o
estado volátil quanto o "durável". Além da queda de energia, ele simula
gravações rasgadas, erros de disco e atrasos que fazem operações terminarem fora
de ordem ou pela metade.

**A armadilha do fsync.** Um dos erros simulados é o que ficou conhecido como
fsyncgate. O kernel marca como "suja" a página de memória que mudou e ainda não
foi gravada. Num `fsync`, ele limpa essa marca antes de mandar a página ao
disco. Se a gravação falha, o `fsync` devolve erro, mas ninguém marca a página
como suja de novo. A próxima chamada de `fsync` retorna sucesso, e aquele dado
nunca chega ao disco. Foi por isso que o PostgreSQL passou a derrubar o processo
e se recuperar pelo próprio log depois de um `fsync` com erro, em vez de tentar
de novo.

**O bug no etcd.** O exemplo público é o bbolt, o mecanismo de armazenamento do
etcd, que guarda o estado do plano de controle do Kubernetes. O bbolt confirma
uma transação em duas etapas, cada uma seguida de `fsync`: primeiro as páginas
de dados, depois uma página de metadados que aponta para elas. A Antithesis
achou o caso em que as páginas de dados são gravadas, mas o `fsync` da página de
metadados falha. O etcd sai, o que é o comportamento certo. Só que, ao
reiniciar, o bbolt lê a página de metadados pelo page cache, onde a versão não
gravada ainda existe, e trata a transação como confirmada. Com isso, as próximas
gravações reutilizam páginas que a versão do disco ainda usa. Quando essa página
sai do cache, por pressão de memória ou queda de energia, o disco fica com
metadados antigos apontando para páginas sobrescritas, e o bbolt passa a entrar
em pânico toda vez que tenta abrir o arquivo. O log de escrita antecipada do
etcd não ajuda, porque o nó não passa da abertura do banco. A issue no GitHub do
bbolt foi aberta em 13 de novembro, com etcd 3.7.3 e bbolt 1.5.0, e continua
aberta. Um contribuidor sugeriu seguir o caminho do PostgreSQL e recusar novas
gravações depois de qualquer erro de `fsync`. Segundo a Antithesis, o bug só
aparece com um erro de disco seguido de uma queda de energia.

Fontes: [Antithesis](https://antithesis.com/blog/2026/nightmare-mode/),
[issue no bbolt](https://github.com/etcd-io/bbolt/issues/1335).

## Destaques rápidos para hoje.

- **Flatpak 1.18.6 corrige uma escalada para root e uma fuga da sandbox, as duas
  exigindo um app malicioso ou comprometido.** O Flatpak instala e isola
  aplicativos de desktop no Linux. Na primeira falha, um app, runtime ou
  extensão instalado para todo o sistema que use o mecanismo de dados extras
  pode criar uma árvore de diretórios profunda o bastante para deixar um
  executável com permissão setuid de root em `/var/lib/flatpak`. Com isso, um
  usuário local cooperando com esse pacote, ou o próprio pacote se já roda
  código como usuário, chega a root. Na segunda, um app sem privilégio especial
  manipula a forma como o `flatpak-portal` repassa descritores de arquivo e
  recebe acesso ao barramento D-Bus da sessão sem filtro, o que equivale a sair
  da sandbox. Os avisos de segurança do projeto classificam as duas como de
  severidade alta. As correções estão no 1.18.6 e no 1.19.4, da linha de
  desenvolvimento; as tags 1.18.5 e 1.19.3 já tinham o código, mas o processo de
  lançamento delas falhou. Atualize pelo gerenciador de pacotes da sua
  distribuição. Fontes:
  [notas do 1.18.6](https://github.com/flatpak/flatpak/releases/tag/1.18.6),
  [aviso da escalada](https://github.com/flatpak/flatpak/security/advisories/GHSA-p4mw-6jfq-r82r),
  [aviso da fuga da sandbox](https://github.com/flatpak/flatpak/security/advisories/GHSA-5jrj-948r-2wx6).

- **uv 0.13.10 recusa wheels em que o uv e o pip extrairiam arquivos diferentes
  do mesmo ZIP.** O uv é o gerenciador de pacotes e projetos Python da Astral.
  Num arquivo ZIP, o tamanho comprimido de cada item pode aparecer em dois
  lugares, logo depois dos dados e no índice central no fim do arquivo. Até a
  versão 0.13.9, o uv lia até o fim dos dados, enquanto o módulo `zipfile` do
  Python, usado pelo pip, lê só o tamanho declarado no índice. Quem informasse
  um tamanho menor podia fazer o pip instalar um módulo vazio e o uv instalar o
  mesmo módulo com código, e os dois conferiam o mesmo hash SHA-256, porque os
  bytes baixados eram idênticos. A Astral classifica a falha como baixa: a
  vítima precisa instalar um pacote controlado pelo atacante, e o PyPI já tem
  proteções contra ZIPs malformados. A versão também valida melhor o `uv.lock` e
  explica por que o `--locked` recusou um lockfile. Fontes:
  [notas da versão](https://github.com/astral-sh/uv/releases/tag/0.13.10),
  [aviso de segurança](https://github.com/astral-sh/uv/security/advisories/GHSA-vjvj-3m3f-fgmm).

- **Canonical promete para janeiro a primeira versão do lançador com IA opcional
  do Ubuntu.** Num post de terça (24) no fórum do Ubuntu, o engenheiro Didier
  Roche disse que o protótipo que circulou no mês passado era só uma simulação
  de interface e que o código agora funciona de verdade. A proposta é um ponto
  de entrada único, pensado para teclado e voz, para abrir aplicativos, achar
  arquivos e, só quando a pessoa pedir, usar assistência de IA. A Canonical diz
  seguir quatro princípios: tudo de IA é opcional, a inferência roda de
  preferência em modelos locais, os dados ficam na máquina, e os componentes
  rodam isolados para que recursos experimentais ou de agentes não comprometam o
  sistema. A instalação padrão não vai trazer gigabytes de modelos, e o lançador
  funciona sem IA nenhuma. Fonte:
  [Ubuntu Discourse](https://discourse.ubuntu.com/t/beyond-a-launcher-a-new-way-to-interact-with-ubuntu/92365).

- **Collabora Online reserva memória antes de criar processos e corta até 55% da
  memória por documento.** O Collabora Online, suíte de escritório na web
  derivada do LibreOffice, abre cada documento num processo separado, copiado de
  um processo-pai que carrega a suíte uma vez. No Linux, essa cópia compartilha
  a memória do pai até alguém escrever nela, e aí o kernel duplica a página
  inteira, de 4 KB, mesmo que só alguns bytes mudem. O problema eram os buracos
  que o pai deixava na memória durante a inicialização: os filhos guardavam ali
  seus primeiros dados e forçavam cópias de páginas compartilhadas. Num
  documento em branco, eram 6,5 MB de dados novos e cerca de 39 MB de páginas
  copiadas. A correção faz o pai ocupar os próprios buracos antes de criar o
  primeiro filho, em cerca de 11 milissegundos. Num servidor de 4 núcleos e 8
  GB, a memória por documento caiu de 53,9 para 24,4 MB com 100 documentos em
  branco abertos, de 73,6 para 47,8 MB com 70 documentos do Writer e de 72,1
  para 50,3 MB com 50 apresentações do Impress. Fonte:
  [Collabora](https://www.collaboraonline.com/blog/allocate-memory-to-save-memory-50-less-memory-per-document/).

- **Armin Ronacher pede o fim do envenenamento de locks no Rust, enquanto a
  equipe de bibliotecas do Rust discute a mudança para a edição de 2027.** No
  Rust, se um código entra em pânico segurando um `Mutex`, o lock fica
  "envenenado" e toda chamada seguinte de `lock()` devolve erro. O criador do
  Flask argumenta, num post desta quarta (25), que isso falha para sempre, e não
  rápido: com o idiomático `lock().unwrap()`, um único pânico transforma todo
  acesso seguinte em outro pânico, num processo que continua de pé e inútil. Ele
  cita casos no RLS, no Mozilla application-services, onde o erro chegou ao
  quinto lugar nas estatísticas de crash, e no Neon. Lembra ainda que o erro
  carrega o lock, o que cria risco de deadlock ao propagar com `?`, e que partes
  da própria biblioteca padrão e os locks do Tokio ignoram o envenenamento. A
  proposta dele: locks sem envenenamento como padrão e um tipo `Poison` opcional
  para quem quiser. A discussão oficial está numa issue aberta no repositório do
  Rust desde novembro de 2025. Fontes:
  [Armin Ronacher](https://lucumr.pocoo.org/2026/11/25/poisoning/),
  [issue no Rust](https://github.com/rust-lang/rust/issues/149359).

- **Rust Foundation testa um modelo barato que dá nota de malícia a cada crate
  novo, e uma pessoa revisa o que ele marca.** Num post de segunda (23), Adam
  Harvey contou que a fundação patrocina um experimento com "modelos de
  decisão", que devolvem uma nota em vez de texto e custam bem menos que um LLM
  de conversa, para avaliar cada arquivo publicado no crates.io em novembro e
  dezembro. Até o post, a análise cobria os publicados entre 11 e 21 de
  novembro: 135.548 arquivos. Nenhuma ação é automática: o que passa do limite
  vai para revisão humana e segue o processo normal de remoção. No limite de
  0,7, os quatro casos maliciosos encontrados vieram acompanhados de seis
  alarmes falsos; no de 0,35, os mesmos quatro vinham com 240. A fundação avisa
  que não tem como medir o que o modelo deixou passar e promete uma avaliação em
  janeiro. Fonte:
  [Rust Foundation](https://rustfoundation.org/media/needles-haystacks-and-numbers-between-0-and-1/).

- **Anthropic lança em beta o Claude Ship, que revisa, corrige e pode aprovar
  pull requests conforme a política do time.** Anunciado na segunda (23) para os
  planos Team e Enterprise, no GitHub, ele junta o Code Review, já disponível, a
  dois agentes novos. O PR Steward conserta falhas de CI, conflitos de merge e
  comentários de revisão, mas foi feito para não aprovar nem fazer merge. O
  Claude Approvals aplica uma política escrita num arquivo do repositório, que a
  Anthropic compara a um CODEOWNERS mais esperto, e pode aprovar sozinho
  mudanças rotineiras se a política permitir. A Anthropic recomenda começar no
  modo só de observação. O uso é cobrado por tokens, com limites de gasto, e o
  produto não está disponível para organizações com retenção zero de dados,
  configuração HIPAA ou chaves de criptografia gerenciadas pelo cliente. Segundo
  o The New Stack, com o auto-merge do GitHub ligado e regras que aceitem
  aprovação automática, uma mudança aprovada pelo Claude chega ao branch
  principal sem revisão humana. Ao mesmo site, a Anthropic disse que o Ship
  limita as revisões automáticas a três rodadas, depois que um pull request
  interno passou por mais de 50 rodadas de revisão e correção numa noite, ainda
  no desenvolvimento do Code Review. Fontes:
  [Anthropic](https://claude.com/blog/introducing-claude-ship),
  [The New Stack](https://thenewstack.io/claude-ship-automated-approvals/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 35598
source_urls:
  - https://hex.pm/blog/security-incident-on-hexpm
  - https://github.com/openai/math/tree/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026
  - https://github.com/openai/math/blob/main/preprints/The-matrix-multiplication-exponent-is-nine-fourths-November-24-2026/paper.pdf
  - https://github.com/openai/math
  - https://github.com/openai/math/blob/main/history.md
  - https://github.com/openai/math/blob/main/lean/docs/107.md
  - https://github.com/openai/math/tree/main/preprints/Strongly-polynomial-linear-programming-November-24-2026
  - https://arxiv.org/abs/2610.30054
  - https://en.wikipedia.org/wiki/Matrix_multiplication_algorithm
  - https://www.tabnews.com.br/nodeandneural/seu-webhook-respondeu-503-e-o-resultado-do-job-de-inteligencia-artificial-sumiu-como-evitar
  - https://replicate.com/docs/topics/webhooks/receive-webhook
  - https://stackoverflow.blog/2026/11/24/idempotency-when-you-don-t-control-the-other-end/
  - https://antithesis.com/blog/2026/nightmare-mode/
  - https://github.com/etcd-io/bbolt/issues/1335
  - https://github.com/flatpak/flatpak/releases/tag/1.18.6
  - https://github.com/flatpak/flatpak/security/advisories/GHSA-p4mw-6jfq-r82r
  - https://github.com/flatpak/flatpak/security/advisories/GHSA-5jrj-948r-2wx6
  - https://github.com/astral-sh/uv/releases/tag/0.13.10
  - https://github.com/astral-sh/uv/security/advisories/GHSA-vjvj-3m3f-fgmm
  - https://discourse.ubuntu.com/t/beyond-a-launcher-a-new-way-to-interact-with-ubuntu/92365
  - https://www.collaboraonline.com/blog/allocate-memory-to-save-memory-50-less-memory-per-document/
  - https://lucumr.pocoo.org/2026/11/25/poisoning/
  - https://github.com/rust-lang/rust/issues/149359
  - https://rustfoundation.org/media/needles-haystacks-and-numbers-between-0-and-1/
  - https://claude.com/blog/introducing-claude-ship
  - https://thenewstack.io/claude-ship-automated-approvals/
-->
