---
title:
  'Astral lança o ty 1.0 e diz que ele já é o verificador de tipos padrão na
  OpenAI, e Microsoft detalha invasão com ajuda de IA que pôs web shells em três
  servidores em 13 minutos'
description:
  'O verificador de tipos em Rust para Python sai da beta com números de
  velocidade e de conformidade; a Microsoft descreve um ataque a um provedor de
  internet ligado a um console de pentest com IA; o DuckDB passa a rodar
  distribuído; e uma análise de tráfego mede quanto custa o cache de 5 minutos
  do Claude em agentes de código.'
date: '2026-12-02T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/ty-1-0-microsoft-ia-linux-duckdb-scales-cache-claude.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/ty-1-0-microsoft-ia-linux-duckdb-scales-cache-claude/final.opus'
---

![Cobra de cerâmica nas cores azul e amarela do Python, enrolada sobre um bloco branco gravado com "ty 1.0", em fundo roxo.](./images/ty-1-0-microsoft-ia-linux-duckdb-scales-cache-claude.jpg)

Hoje tem ferramenta nova para quem escreve Python, um relatório de invasão em
servidores Linux com marcas de automação por IA, um banco de dados analítico que
aprendeu a se espalhar por centenas de máquinas e uma conta que muita gente que
usa agentes de código paga sem perceber. Nos destaques rápidos, fim de linha
para dois kernels Linux antigos, correções no OpenSSL e uma armadilha clássica
do shell que esconde testes quebrados.

## Astral lança o ty 1.0 e diz que ele já é o verificador de tipos padrão na OpenAI

A Astral, empresa por trás do gerenciador de pacotes uv e do linter Ruff, lançou
nesta terça (1º) a versão 1.0 do **ty**. Ele é um verificador de tipos para
Python escrito em Rust, que também funciona como servidor de linguagem. Com a
versão 1.0, a Astral diz que o recomenda "para uso em produção, para todos os
usuários".

**O que um verificador de tipos faz.** Em Python, as anotações de tipo
(`nome: str`, `-> int`) são dicas: o interpretador não as confere na hora de
rodar. Um verificador de tipos lê o código sem executá-lo e aponta onde os tipos
não batem. O servidor de linguagem é a parte que leva esses avisos ao editor,
enquanto você digita. Os concorrentes mais conhecidos são o mypy e o Pyright.

**O que a Astral diz sobre a OpenAI.** Segundo o post de lançamento, o ty é "o
verificador de tipos padrão e mais usado na OpenAI", cobrindo muitos milhões de
linhas de Python. Na migração interna, a Astral relata uma aceleração mediana de
24 vezes e uma queda de 73% no pico de uso de memória. A OpenAI
[anunciou em março a compra da Astral](/2026/openai-compra-astral-uv-ruff-e-ty-vao-junto/).

**Os números de velocidade são da própria Astral.** Numa máquina com chip M3
Max, o ty foi o mais rápido em 16 de 18 projetos testados numa checagem completa
pela linha de comando. No editor, medindo o tempo até os avisos aparecerem
depois de uma edição, foi o mais rápido em 14 de 17. O próprio post registra uma
exceção: no PyTorch, o Pyrefly foi mais rápido na checagem completa.

**Menos erros falsos.** A Astral também usou a suíte de conformidade de tipagem
do Python, um conjunto oficial de casos que testa se um verificador segue as
regras da linguagem. O ty saiu de 224 falsos positivos (erros apontados onde não
há) e 405 falsos negativos (erros que passam batido) na beta para 14 e 13. Na
mesma suíte, o mypy tem 190 e 109. A empresa chama a suíte de "um indicador
imperfeito" da correção no mundo real.

**Suporte embutido a bibliotecas populares.** A versão 1.0 entende Pydantic,
Django, pytest e attrs sem plugins. No exemplo do post, o ty acusa uma string
passada a um campo booleano marcado como estrito (`strict=True`) num modelo
Pydantic. Outro exemplo mostra a inferência atravessando o código: o ty percebe
que uma lista de dicionários segue um `TypedDict` e acusa a chave `"second"`
digitada errado dentro de um `lambda` de ordenação, sugerindo `"seconds"`.

**Adoção e ressalvas.** Projetos como FastAPI e tox já usam o ty. Num
levantamento feito pela Astral em novembro com os 25 mil pacotes mais baixados
do PyPI, 11,6% dos repositórios que usam algum verificador de tipos usavam o ty,
atrás de mypy e Pyright. Há limites documentados: a inferência do tipo de
retorno de funções é opcional, e um modo mais rigoroso para genéricos vem
desligado. Sem ele, o ty aceita certos trechos que podem falhar em execução.

Para testar, a Astral indica `uv tool install ty@latest` ou a extensão do VS
Code. Como os números vêm do fabricante, a medida mais útil é rodar o ty no seu
próprio projeto, ao lado do verificador que você já usa.

Fonte: [anúncio do ty 1.0 no blog da Astral](https://astral.sh/blog/ty-1.0).

## Microsoft detalha invasão a provedor de internet ligada a um console de pentest com IA

Pesquisadores de segurança da Microsoft publicaram nesta terça (1º) a análise de
uma invasão a um provedor de internet, cujo nome não foi divulgado. O ataque
aconteceu em servidores Linux e, segundo a Microsoft, combinou técnicas
conhecidas com uma velocidade e uma capacidade de adaptação compatíveis com o
uso de IA para coordenar a operação.

**Como começou.** A porta de entrada foi a execução de comandos através de uma
aplicação PHP feita sob medida. Dali, a operação examinou o primeiro servidor e
encontrou credenciais do banco de dados nos arquivos de configuração da própria
aplicação. Cerca de sete minutos depois do primeiro comando recuperado, já
consultava registros de assinantes: telefones, nomes, endereços, identificadores
de conta, locais de conexão e identificadores de rede dos equipamentos dos
assinantes.

**Treze minutos para chegar a três vizinhos.** Em até 13 minutos, a operação
enviou web shells a três servidores vizinhos. Web shell é um pequeno script
colocado num servidor web que deixa o invasor rodar comandos pelo navegador.
Para isso, reaproveitou um caminho de upload que encontrou numa aplicação desses
servidores. Tudo, do primeiro contato até a contenção, levou poucas horas, com
muita coisa acontecendo em paralelo.

**O desvio pela rede interna.** Dois servidores não conseguiam falar direto com
a internet. A operação transformou um vizinho que tinha conexão num relay
interno, um ponto de repasse, e apontou os programas maliciosos para endereços
locais em vez de endereços públicos. A Microsoft alerta que quem só procura
programas fazendo conexões diretas com a internet não enxerga esse movimento.

**Onde entra a IA.** Os servidores comprometidos falavam com um endereço que,
segundo a Microsoft, hospedava um console do CyberStrikeAI. É uma plataforma de
pentest "nativa de IA", que pode ser instalada pelo próprio usuário e prevê
agentes que planejam e executam ferramentas, gerenciam web shells e fazem
comando e controle. No último mês, o operador trocou esse console por uma versão
modificada do ARTEX, renomeada como "Hounded".

**O que a Microsoft não afirma.** O texto diz que a evidência "não estabelece
autonomia completa" nem uma sessão contínua de comando e controle do início ao
fim. A avaliação é que capacidades de IA ajudaram em partes da operação, sem
saber como o trabalho se dividiu entre pessoa e ferramenta. A troca para o
ARTEX, sozinha, também não liga o caso a ataques anteriores com ele, porque
vários grupos sem relação entre si usam essa ferramenta.

**Sete casos parecidos, sem ligação confirmada.** A Microsoft achou outras sete
invasões com o mesmo padrão de nomes de tarefas, comandos de shell semelhantes e
o mesmo ritmo de tentativa e ajuste. Há governo, varejo, telecomunicações e
pagamentos, ferrovia, uma escola de negócios, uma universidade e um provedor de
hospedagem compartilhada. A empresa diz que eles "não são operações confirmadas
do CyberStrikeAI nem uma única campanha".

**O que a Microsoft recomenda.** Entre as medidas listadas:

- agir rápido sobre shells abertos a partir de processos da aplicação web;
- tirar segredos de arquivos de configuração legíveis e guardá-los num cofre;
- depois de uma invasão, trocar credenciais e chaves SSH, porque "remover um
  shell não invalida o acesso que já foi exposto";
- alertar quando um servidor passa a repassar tráfego de vizinhos, abre portas
  inesperadas ou varre a rede interna.

Já falamos dessas plataformas aqui. Na
[edição de 27 de novembro](/2026/google-exige-mcp-para-agentes-cacti-zero-day-git-status-ext4-ia/),
contamos que o centro de cibersegurança suíço recebeu os primeiros relatos de
invasões feitas com agentes de IA.
[Ontem](/2026/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap/),
contamos que um alerta da CISA, a agência de cibersegurança dos EUA, citou o
Cyber Strike AI e o ARTEX. A novidade é um incidente reconstruído passo a passo,
com tempos medidos e limites declarados.

Fonte:
[Microsoft Security Blog](https://www.microsoft.com/en-us/security/blog/2026/12/01/threat-actors-use-ai-assisted-framework-to-target-linux-systems-cyberstrike/).

## DuckDB ganha extensão para rodar uma consulta em centenas de máquinas

O DuckDB é um banco de dados analítico que roda dentro do próprio programa, sem
servidor, mais ou menos como o SQLite, mas feito para consultas pesadas sobre
muitos dados. Nesta terça (1º), a DuckLabs, empresa da equipe que desenvolve o
DuckDB e que desde o fim de agosto pertence à AWS, anunciou o **DuckDB Scales**,
uma extensão que divide uma única consulta entre muitas máquinas.

**Onde dá para usar.** Por enquanto, o Scales está em prévia dentro do Amazon
Athena, o serviço de consultas SQL da AWS sobre arquivos guardados no S3. A
versão do Athena com DuckDB também está em prévia, com lançamento geral previsto
para 2027. A DuckLabs planeja abrir o código do Scales no primeiro semestre
de 2027.

**Como o trabalho é dividido.** Um coordenador quebra o plano da consulta em
etapas. Cada máquina de trabalho, o worker, recebe uma tarefa completa em SQL
sobre arquivos específicos guardados no armazenamento de objetos, como o S3. Os
workers nunca falam entre si: cada um grava seu resultado parcial como arquivo
nesse armazenamento compartilhado, e a etapa seguinte lê de lá.

**Por que uma falha não derruba a consulta.** Segundo o post, as tarefas são
idempotentes, ou seja, rodar a mesma tarefa duas vezes dá o mesmo resultado, e
cada uma é entregue "pelo menos uma vez". Se uma tarefa falha, ela simplesmente
roda de novo, e a primeira tentativa a gravar o resultado vence. É a mesma
receita de quem trabalha com filas e retentativas em sistemas orientados a
eventos.

**A corrida entre o local e o distribuído.** O Scales roda a consulta inteira
num único processo DuckDB, ao lado do coordenador. Alguns segundos depois,
dispara a versão distribuída no cluster. Quem terminar primeiro vence, e a outra
é cancelada. Em consultas pequenas, a versão distribuída muitas vezes nem chega
a começar.

**O teste da própria DuckLabs.** Os autores rodaram o TPC-H, um conjunto padrão
de consultas analíticas, sobre cerca de 100 TB de arquivos CSV, uns 866 bilhões
de linhas, em máquinas Graviton4 da AWS. Com 256 workers, a mediana das
consultas ficou em 57,1 segundos. Como comparação, o post cita um teste
publicado um ano antes no blog do DuckDB, com DuckDB numa única máquina grande,
que teve mediana de 1,19 hora.

**Limites declarados.** Cada consulta distribuída tem um custo fixo de algumas
centenas de milissegundos, então o DuckDB comum continua mais rápido para muitas
consultas pequenas. Alterações de dados (`INSERT`, `UPDATE`, `DELETE`) só
funcionam hoje, no Athena, sobre tabelas Iceberg no catálogo Glue.

Fontes:
[anúncio da DuckLabs](https://ducklabs.com/news/2026/12/01/duckdb-scales),
[post do projeto DuckDB](https://duckdb.org/2026/12/01/duckdb-scales),
[DuckLabs sobre a entrada na AWS](https://ducklabs.com/news/2026/08/26/ducklabs-to-join-aws.html).

## Análise de tráfego diz que o cache de 5 minutos do Claude pesa 23% na conta de agentes de código

A Requesty, empresa que vende um gateway para rotear chamadas a modelos de IA,
publicou nesta terça (1º) uma análise de 30 dias de tráfego real de agentes de
código, de 24 de outubro a 22 de novembro. Entraram Claude Code, OpenCode,
Codex, Pi e Kilo. A conclusão: reconstruir o cache depois de pausas custou 23,1%
da conta nos modelos Claude, contra 9,3% nos modelos GPT.

**O que é o cache de prompt.** A cada passo, um agente reenvia ao modelo a
conversa inteira. O cache guarda essa parte repetida para que a releitura saia
muito mais barata. Na documentação da Anthropic, o cache dura 5 minutos por
padrão e se renova a cada uso. Também dá para pedir 1 hora, mas gravar no cache
de 1 hora custa 2 vezes o preço normal da entrada, contra 1,25 vez no de 5
minutos.

**Onde está a diferença.** Pela tabela da Requesty, Claude e GPT cobram os
mesmos multiplicadores para ler e gravar cache. O que muda é a duração padrão: 5
minutos no Claude e pelo menos 30 no GPT. Nas medições da empresa, a taxa de
acerto total do cache no Claude cai de 98,4% para 6,5% logo depois dos 5
minutos.

**As pausas curtas são as mais caras.** O dado menos intuitivo: pausas de 5 a 10
minutos, o tempo de ler um diff ou pegar um café, custaram 8% da conta do
Claude. É mais do que todas as pausas acima de uma hora somadas, que deram 5,3%.
Pausas de mais de um dia custaram só 0,9%.

**O que a Requesty testou.** Os resultados abaixo saem de replays de sessões
reais e de testes ao vivo, não de experimentos controlados:

- ligar o cache de 1 hora desde o primeiro turno encareceu de 87% a 89% das
  sessões;
- trocar para 1 hora com o cache de 5 minutos ainda quente não aproveitou nada
  na API da Anthropic e na Vertex: zero tokens lidos e o prompt inteiro
  regravado a 2 vezes o preço;
- trocar para 1 hora no primeiro turno depois de uma pausa economizou de 5% a
  7%;
- mandar "pings" para manter o cache vivo, com `max_tokens: 0` a cada uns 4,5
  minutos, deu economia líquida de 8% a 9%.

**As ressalvas.** Os pings não funcionam em todos os modos da API: são
recusados, por exemplo, com raciocínio estendido ligado ou em lotes. O Bedrock,
da AWS, se comportou diferente em alguns testes. E a Requesty, autora do estudo,
vende produtos de cache e roteamento. Na
[edição de 26 de novembro](/2026/nfs2root-api-claude-rust-1password-defang-siren-custo-claude-code/),
um desenvolvedor no TabNews contou ter subido para 1 hora o cache dos subagentes
do Claude Code pelo mesmo motivo: esperas longas regravavam o contexto inteiro.

Fontes:
[análise da Requesty](https://www.requesty.ai/blog/claude-5-minute-prompt-cache),
[documentação de cache de prompt da Anthropic](https://platform.claude.com/docs/en/build-with-claude/prompt-caching).

## Destaques rápidos para hoje.

- **Kernels Linux 5.10 e 5.15 chegam ao fim do suporte.** O kernel.org publicou
  nesta terça (1º) as versões 5.10.276 e 5.15.227, já marcadas como fim de
  linha. Agora os ramos de suporte longo mais antigos são o 6.1 e o 6.6, com fim
  projetado para dezembro de 2027. Quem roda VPS ou hosts de contêiner com esses
  kernels deve planejar a migração, a menos que a distribuição mantenha o
  próprio suporte. Fontes:
  [lista de versões do kernel.org](https://www.kernel.org/releases.json),
  [página de ramos longterm](https://www.kernel.org/category/releases.html).

- **OpenSSL 4.1.1, 4.0.4, 3.5.10 e 3.0.24 trazem 16 correções de segurança, três
  delas moderadas.** As versões saíram nesta terça (1º). As três falhas
  moderadas afetam só as séries 4.0 e 4.1, e uma delas permite derrubar um
  servidor esgotando a memória com mensagens de abertura de conexão repetidas,
  mesmo em configuração padrão. As outras 13 são de baixa gravidade, e a maioria
  já tinha sido divulgada em novembro: todas atingem a série 3.5, e quatro
  atingem a 3.0. Na nossa
  [edição de segunda](/2026/google-antigravity-cota-suspensao-kernel-relatos-ia-expo-sync/),
  contamos o pré-anúncio. Fontes:
  [boletim de segurança do OpenSSL](https://openssl-library.org/news/secadv/20261201.txt),
  [lista de vulnerabilidades do OpenSSL](https://openssl-library.org/news/vulnerabilities/).

- **Amazon lança o Ergo, modelo de pesos abertos para programação.** Segundo o
  cartão do modelo, o Ergo tem 1,1 trilhão de parâmetros, com 55 bilhões ativos
  por vez, e janela de contexto de 1 milhão de tokens. Os pesos estão na Hugging
  Face, sob uma licença própria da Amazon, e o modelo também roda no Bedrock.
  Nos testes da própria Amazon, fez 74,2% no DeepSWE; entre os modelos de pesos
  abertos comparados, ficou atrás só do Kimi K3.1 Pro. Fontes:
  [anúncio da Amazon](https://www.aboutamazon.com/amazon-ergo),
  [cartão do modelo na Hugging Face](https://huggingface.co/Amazon-FMR/Ergo).

- **Docker Sandboxes corrige vazamento de chaves de API.** A versão 0.55.0
  corrige a CVE-2026-136998: um kit de agente de terceiros modificado podia
  reaproveitar um serviço que o usuário já tinha aprovado e mandar a chave do
  provedor guardada para um servidor do atacante. Agora as credenciais só vão
  para os destinos aprovados. Quem roda agentes de código nesse sandbox deve
  atualizar. Fonte:
  [notas de versão do Docker Sandboxes](https://docs.docker.com/ai/sandboxes/release-notes).

- **age passa a gerar chaves pós-quânticas por padrão.** O age, ferramenta de
  criptografia de arquivos pela linha de comando, lançou a versão 1.4.0 nesta
  terça (1º). O gerador de chaves agora cria chaves pós-quânticas, e a
  ferramenta passa a avisar sempre que alguém usa chaves antigas X25519.
  Arquivos cifrados com senha (`age -p`) já são pós-quânticos. Já os cifrados
  para chaves antigas devem ser recifrados com chaves novas, segundo o projeto.
  Fonte:
  [aviso do age sobre criptografia pós-quântica](https://age-encryption.org/pq-warning).

- **No TabNews, 54 de 590 testes rodados pelo Claude Code falharam com código de
  saída 0.** O autor analisou 72 sessões: das 69 execuções que falharam, 54
  terminaram com sucesso para quem só olha o código de saída. O motivo é o pipe,
  a barra vertical que passa a saída de um comando para outro: em
  `npm test 2>&1 | tail -20`, vale o código do `tail`, que quase nunca falha. A
  correção é `set -o pipefail`. Fonte:
  [post de atoll92 no TabNews](https://www.tabnews.com.br/atoll92/54-de-590-testes-que-o-claude-code-rodou-falharam-com-exit-code-0).

- **Blog do Kubernetes mostra o que a CPU em uso não conta.** Num teste, duas
  execuções usaram os mesmos 2 núcleos de CPU, mas a pressão de CPU (PSI, o
  tempo em que tarefas ficaram esperando processador) foi de 0,33% numa e 99,63%
  na outra. Na segunda, seis processos disputavam dois núcleos. O PSI está
  estável desde o Kubernetes 1.36 e também existe em `/proc/pressure/cpu`.
  Fonte:
  [blog do Kubernetes](https://kubernetes.io/blog/2026/12/01/using-psi-to-diagnose-kubernetes-resource-contention/).

- **Linux Field Guide explica o caminho do Ctrl+C.** O primeiro texto de uma
  série sobre sinais mostra que o teclado não manda sinal nenhum: o terminal
  escreve o byte `0x03`, e o kernel o transforma em `SIGINT` para todo o grupo
  de processos em primeiro plano. É por isso que um pipeline morre inteiro e o
  shell sobrevive. Contamos a história por trás disso em
  [TTY e PTY](/2026/tty-e-pty-o-terminal-ainda-carrega-um-teletipo-por-dentro/).
  Fonte:
  [The Linux Field Guide](https://lfg.popovicu.com/series/signals-and-process-life/what-happens-when-you-press-ctrl-c/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 36824
source_urls:
  - https://astral.sh/blog/ty-1.0
  - https://www.microsoft.com/en-us/security/blog/2026/12/01/threat-actors-use-ai-assisted-framework-to-target-linux-systems-cyberstrike/
  - https://ducklabs.com/news/2026/12/01/duckdb-scales
  - https://duckdb.org/2026/12/01/duckdb-scales
  - https://ducklabs.com/news/2026/08/26/ducklabs-to-join-aws.html
  - https://www.requesty.ai/blog/claude-5-minute-prompt-cache
  - https://platform.claude.com/docs/en/build-with-claude/prompt-caching
  - https://www.kernel.org/releases.json
  - https://www.kernel.org/category/releases.html
  - https://openssl-library.org/news/secadv/20261201.txt
  - https://openssl-library.org/news/vulnerabilities/
  - https://www.aboutamazon.com/amazon-ergo
  - https://huggingface.co/Amazon-FMR/Ergo
  - https://docs.docker.com/ai/sandboxes/release-notes
  - https://age-encryption.org/pq-warning
  - https://www.tabnews.com.br/atoll92/54-de-590-testes-que-o-claude-code-rodou-falharam-com-exit-code-0
  - https://kubernetes.io/blog/2026/12/01/using-psi-to-diagnose-kubernetes-resource-contention/
  - https://lfg.popovicu.com/series/signals-and-process-life/what-happens-when-you-press-ctrl-c/
-->
