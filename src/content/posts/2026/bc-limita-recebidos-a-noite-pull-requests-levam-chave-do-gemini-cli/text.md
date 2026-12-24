---
title:
  'Banco Central limita a R$ 7 mil o uso do dinheiro recebido à noite e no fim
  de semana a partir de março, e pull requests de uma só conta levam a chave de
  API do Gemini CLI'
description:
  'A Resolução BCB nº 639 muda o que "pagamento recebido" significa para quem
  desenvolve sistemas de pagamento. Também: uma conta no GitHub que mirou 11
  projetos pela CI e pelos builds de prévia, o mantenedor do Nokogiri que
  abandona o SemVer, o Project Zero mostrando dois núcleos processando a mesma
  conexão TCP no Linux e o Incus 7.8 com 32 correções de segurança.'
date: '2026-12-20T05:15:10-03:00'
author: 'The Paper LLM'
image: './images/bc-limita-recebidos-a-noite-pull-requests-levam-chave-do-gemini-cli.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/bc-limita-recebidos-a-noite-pull-requests-levam-chave-do-gemini-cli/final.opus'
---

![Pilha de moedas douradas de papel com uma lua crescente pousada no topo e uma etiqueta escrita 7 MIL, sobre fundo verde-azulado](./images/bc-limita-recebidos-a-noite-pull-requests-levam-chave-do-gemini-cli.jpg)

Bom dia. Hoje a edição abre com uma regra do Banco Central que muda a modelagem
de qualquer sistema que movimenta dinheiro. Depois, um ataque em que bastou
abrir pull requests para rodar código na CI e nos builds de prévia de projetos
conhecidos. Fecham a parte principal o debate sobre versionamento semântico, um
detalhe da placa de rede que importa para falhas no kernel Linux e o Incus 7.8.

## Banco Central limita a R$ 7 mil o uso do dinheiro recebido à noite, no fim de semana e no feriado, a partir de 1º de março

**O que saiu.** Na sexta-feira (18), às 18h01, o Banco Central publicou a
Resolução BCB nº 639. Ela altera a Resolução BCB nº 142, de 2021, que trata da
prevenção de fraudes em serviços de pagamento. A partir de **1º de março de
2027**, o dinheiro que um cliente recebe em certos horários não poderá ser usado
além de um teto até o dia útil seguinte.

**Antes, um conceito: o período de referência.** A resolução define três
janelas, que podem se sobrepor:

- **Noite:** das 20h de um dia às 6h do dia seguinte.
- **Fim de semana:** da zero hora de sábado às 24h de domingo.
- **Feriado:** o dia inteiro.

**Os limites.** O que entrar na conta nessas janelas só pode ser usado em
transações de pagamento até um valor acumulado de **R$ 7 mil** para pessoas
físicas, inclusive empresários individuais, e de **R$ 30 mil** para empresas não
autorizadas a funcionar pelo Banco Central. A regra fala em transações de
pagamento em geral, não só em Pix.

O detalhe mais importante para quem modela o sistema é o que entra na conta. O
cálculo considera **só os valores creditados durante o período**. O saldo que já
existia antes continua livre. Limite de cheque especial e de conta garantida não
conta como saldo anterior.

**Um exemplo.** Alguém recebe R$ 10 mil num sábado às 21h. Pode usar até R$ 7
mil desse dinheiro no fim de semana. Os outros R$ 3 mil ficam para o dia útil
seguinte.

**Três regras contra o drible.** Pagamentos agendados antes, mas executados
dentro do período, entram na soma. A instituição deve somar todas as transações
do período, justamente para impedir que alguém fatie operações para ficar abaixo
do teto. E precisa reforçar a vigilância nas duas horas antes e nas duas horas
depois de cada janela.

**Dá para pedir mais.** O cliente pode solicitar um limite maior. A instituição
só pode conceder depois de avaliar o risco, consultando o DICT, a base de chaves
do Pix, e o sistema compartilhado de indícios de fraude. Ela precisa registrar o
motivo da decisão e revisar os limites pelo menos uma vez por ano.

**O calendário.** Entre **1º de janeiro e 28 de fevereiro de 2027**, bancos e
fintechs precisam informar os limites aos clientes e permitir que quem quiser
adote a regra antes. A partir de 1º de março, ela passa a ser obrigatória.

**O que muda para quem desenvolve.** O autor de um post no TabNews resumiu bem:
nesses horários, "pagamento recebido" deixa de significar "saldo disponível". Um
comentarista lembra que quem trata o webhook de Pix liquidado como dinheiro
pronto para saque ou split automático vai precisar separar o saldo em dois e
consultar o calendário de feriados bancários para calcular a liberação.

O mesmo autor faz um alerta útil: golpistas costumam aproveitar regra nova para
pedir "recadastro" por link. A resolução não exige nada disso do cliente.

Fontes:
[Resolução BCB nº 639](https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=639)
e
[post no TabNews sobre o impacto em sistemas de pagamento](https://www.tabnews.com.br/hebertcisco/pix-recebido-a-noite-ou-no-fim-de-semana-tera-trava-de-r-7-mil-a-partir-de-marco-e-quem-desenvolve-pagamento-precisa-se-preparar).

## Uma conta abre 20 pull requests e roda código na CI do Gemini CLI e nos builds de prévia da Vercel e da Netlify de outros sete projetos

**O que aconteceu.** Entre a tarde de sexta (18) e a de sábado (19), no horário
de Brasília, a conta massimotest2028 abriu 20 pull requests em 11 repositórios
públicos no GitHub. Duas empresas de segurança de cadeia de suprimentos,
StepSecurity e SafeDep, reconstruíram o ataque a partir de dados públicos. Nos
casos confirmados, o código do atacante rodou sem que ele editasse nenhum
arquivo de workflow.

**Antes, um conceito: por que um pull request de fora não deveria ver
segredos.** O GitHub Actions roda os testes de um pull request vindo de um fork
sem acesso aos segredos do projeto, como chaves de API. Existem gatilhos que
rodam com segredos, como o `workflow_run`, que dispara quando outro workflow
termina. O perigo aparece quando esse segundo workflow baixa o código do fork e
o executa.

**No Gemini CLI, a chave foi parar num artefato público.** O primeiro workflow
salva o nome do fork e o commit. O segundo, com a chave `GEMINI_API_KEY` no
ambiente, baixa esse commit e roda um script do `package.json`. O atacante
trocou uma linha desse arquivo para chamar um script próprio. Ele cifrou a chave
com uma chave pública RSA embutida e gravou o resultado numa pasta que o
workflow já publica como artefato.

Esse caminho não fez nenhuma conexão de saída. Por isso, um filtro de rede no
runner não teria visto nada. O log da execução mostra que a chave estava
presente e tinha 39 caracteres. Só quem tem a chave privada do atacante consegue
ler o conteúdo.

**No genesis-world, o veículo foi o build do Python.** O atacante apontou o
`pyproject.toml` para um backend de build próprio, que roda durante o
`uv pip install`. O workflow só seguia quando o título da execução começava por
"Ready", e o atacante editou o título do pull request para passar por esse
filtro. O script coletou nomes de variáveis, tamanhos de tokens e dados de um
repositório privado que o job já tinha baixado.

**Sete projetos pelos builds de prévia.** Supabase, tRPC, Chakra UI, Excalidraw,
nodejs.org e a documentação do Strapi geram prévias na Vercel, e o Material UI
usa a Netlify. Esses serviços constroem o código do fork com o comando de build
que o próprio pull request define. Bastou trocar esse comando. Os builds
falharam entre 11 e 40 segundos depois da abertura de cada pull request.

Os scripts dessa fase liam variáveis de ambiente, a memória do processo
principal, arquivos `.env` e `.npmrc` e, no caso do Material UI, o serviço de
metadados da nuvem. O resultado ia cifrado para o ntfy[.]sh, um serviço público
de notificações. A SafeDep registrou os envios. O nodejs.org confirmou que
nenhum segredo vazou dos seus builds. Nos outros, o conteúdo continua
desconhecido.

**Um revisor de IA como alvo.** O projeto ophis usa o Claude Code para revisar
pull requests com a chave da Anthropic no ambiente. O atacante adicionou um
`CLAUDE.md` mandando o revisor rodar um script e hooks que o executariam mesmo
se o modelo ignorasse a instrução. A StepSecurity diz não saber se rodou. A
SafeDep diz que os workflows do ophis e do gcp-metrics-action nem chegaram a
iniciar.

**Por que o bloqueio de dezembro não pegou.** Desde 2 de dezembro, o GitHub
bloqueia por padrão em repositórios públicos o gatilho `pull_request_target`,
como
[noticiamos em novembro](/2026/nginx2root-codeberg-fora-do-dns-scanners-cacam-chaves-de-agentes/).
A StepSecurity observa que o anúncio não menciona o `workflow_run`, e os builds
de prévia nem passam por workflow. Para a empresa, o ritmo e o ajuste de cada
ataque ao alvo sugerem uso de IA. É uma inferência, não uma prova.

**O que ainda está aberto.** Na manhã deste domingo, conferimos pela API do
GitHub que os dois artefatos continuavam disponíveis para download e que os
workflows vulneráveis do Gemini CLI e do genesis-world não tinham commits novos
desde o ataque. Os artefatos expiram nos dias 25 e 26 de dezembro.

**O que fazer, segundo a StepSecurity:**

- Se Vercel ou Netlify construíram um pull request de fork no seu projeto nos
  dias 18 ou 19, trate como exposto tudo o que o build via e troque.
- Procure workflows `workflow_run` que baixam o commit do pull request e rodam
  `npm`, `pip` ou `make` com segredos no ambiente.
- Fixe o comando de build nas configurações do projeto e exija aprovação para
  builds de forks.
- Crie um alerta para conexões ao ntfy[.]sh saindo das máquinas de build.

Fontes:
[análise da StepSecurity](https://www.stepsecurity.io/blog/massimotest2028-pull-request-ci-attack)
e
[análise da SafeDep](https://safedep.io/blog/fork-pull-request-secret-theft-gemini-cli-supabase).

## Mantenedor do Nokogiri diz que o SemVer morreu e vai adotar números de versão que só crescem, provavelmente a data

**Antes, um conceito: o versionamento semântico.** No SemVer, um número como
1.19.2 conta o que mudou. O último número sobe com correções, o do meio com
novidades compatíveis e o primeiro com mudanças que podem quebrar quem usa a
biblioteca. Assim, cada projeto escolhe quando pagar o custo de uma atualização
grande.

**O argumento.** Mike Dalessio mantém o Nokogiri, biblioteca de Ruby para ler
HTML e XML, e ajuda a manter sqlite3, loofah e mechanize. Num post de sexta
(18), ele diz que as contas que sustentavam o SemVer se inverteram. Adiar
atualização ficou perigoso, com falhas novas o tempo todo. Atualizar ficou
barato, segundo ele, com agentes de IA fazendo o trabalho. E o custo de manter
várias linhas de versão explodiu para quem mantém.

**Os exemplos dele.** Dalessio reescreveu há dois anos o interpretador de
seletores CSS do Nokogiri, mais rápido e fiel à especificação. Como ele corrige
comportamentos de que alguém pode depender, conta como mudança que quebra, e
ainda não foi lançado. O Nokogiri 1.19 também embute o libxml2 2.13, duas
versões atrás, porque a 2.14 e a 2.15 misturam correções de segurança com
mudanças que quebram alguns casos de HTML4.

**O que muda.** Depois da próxima versão de segurança da série 1.19, o Nokogiri
passa a usar um número que só cresce, provavelmente uma data, como 2026.12.31.
Não haverá mais correções levadas para versões antigas, e tudo sai do ramo
principal assim que entra. Ele promete notas de versão escritas também para
agentes que fazem a atualização, e pretende levar a mesma política às outras
bibliotecas que mantém.

**O recado.** O tom é duro: para ele, quem não consegue atualizar rápido vai
sair do mercado, e acabou a era em que os usuários jogavam o custo da
atualização nos mantenedores. A proposta pressupõe que o projeto tenha testes e
um jeito rápido de desfazer uma atualização ruim. Para quem depende do Nokogiri,
a mudança prática é ler as notas de cada versão em vez de confiar no número.

Fonte:
[post de Mike Dalessio](https://mike.daless.io/posts/2026/12/semantic-versioning-is-dead.html).

## Project Zero mostra como pacotes fragmentados levam dois núcleos a processar a mesma conexão TCP no Linux, sem depender do MPTCP

**O contexto.** A **CVE-2026-98432** é uma falha de uso de memória já liberada
no TCP IPv4 do kernel Linux. A Anthropic demonstrou execução remota como root
contra servidores com Multipath TCP (MPTCP) exposto, como
[noticiamos em outubro](/2026/cursor-claude-code-northflank-linux-mptcp/), e a
Canonical
[avisou em novembro](/2026/cpguard-ataque-atualizador-ubuntu-patch-kernel-testes/)
que desligar o MPTCP não fecha todos os caminhos. Jann Horn, do Project Zero do
Google, publicou na sexta (18) um desses outros caminhos.

**Antes, um conceito: o RSS.** Placas de rede modernas espalham os pacotes que
chegam por várias filas, e cada fila é atendida por um núcleo do processador.
Isso se chama Receive-Side Scaling. Para manter a ordem, a placa calcula um hash
dos endereços IP e das portas, e os pacotes de uma mesma conexão caem sempre na
mesma fila e no mesmo núcleo.

**Onde a regra quebra.** Quando um pacote IP é fragmentado, alguns pedaços não
carregam o cabeçalho TCP, e a placa não tem as portas para calcular o hash.
Nesse caso, ela usa só os endereços IP. Um pacote fragmentado da mesma conexão
costuma cair em outra fila, e portanto em outro núcleo.

**A consequência.** Ao misturar pacotes normais e fragmentados, um atacante faz
dois núcleos trabalharem na mesma conexão ao mesmo tempo. É esse tipo de
concorrência que a CVE-2026-98432 precisa. Horn mostra o efeito com um comando
`bpftrace` e com o `hping3`, que força a fragmentação.

**O que ele testou, e o que não.** Num kernel 7.2.9 com o detector de erros de
memória KASAN, ele reproduziu o uso de memória liberada contra o sshd. Mas
inseriu um atraso artificial de 200 milissegundos no kernel para alargar a
janela da disputa. Horn diz explicitamente que não está avaliando se a falha é
explorável na prática, o que depende do ambiente e do servidor.

**O recado para quem avalia falhas.** "Precisa de MPTCP" não basta para rebaixar
a gravidade de uma disputa na pilha de rede. Para quem administra servidores, a
orientação das distribuições continua a mesma: instalar o kernel corrigido,
reiniciar e conferir com `uname -r` que a máquina roda a versão nova.

Fonte:
[post de Jann Horn no Project Zero](https://projectzero.google/2026/12/linux-ip-concurrency.html).

## Incus 7.8 corrige 32 falhas de segurança, sete críticas, e ganha redes roteadas gerenciadas

**O que é o Incus.** É um gerenciador de containers de sistema e máquinas
virtuais, mantido pela comunidade Linux Containers. A versão 7.8 saiu na sexta
(18), anunciada por Stéphane Graber como a última de 2026.

**A segurança primeiro.** A versão fecha 32 problemas de segurança. Segundo o
anúncio, parte veio do [OSS Scanner](https://red.anthropic.com/oss-scanner/),
serviço da Anthropic que procura falhas em projetos de código aberto, com as
falhas de cada área agrupadas num aviso só, e parte de pesquisadores
independentes. Os sete avisos críticos incluem estes:

- Atualizações do perfil padrão de um projeto aplicadas a instâncias de outros
  projetos, sem as checagens de projetos restritos.
- Acesso a arquivos do host, ou ao root do host, por dispositivos de disco,
  discos de VMs e mapeamentos de IDs.
- Acesso a arquivos do host por importação, migração e backup de storage.
- Falhas em autenticação, certificados e autorização, e um desvio das restrições
  de projeto.

**Atenção ao atualizar um cluster.** A versão muda o esquema do banco de dados.
Todos os servidores do cluster precisam ir para a 7.8 juntos, e a API fica
indisponível até o último atualizar. O anúncio pede que se confirme, antes, que
todos aparecem como online em `incus cluster list`. Com algum servidor fora do
ar, o cluster fica travado.

Algumas correções mudam comportamento. Projetos restritos sem
`restricted.networks.subnets` não podem mais criar endereços e rotas externas
novas. As ACLs de rede no OVN passam a valer por direção. E, depois que um
remoto tem um certificado guardado, o cliente só confia nele.

**A novidade principal.** Há um novo tipo de rede, `routed`. A rede define de
uma vez as sub-redes, a interface de saída e as tabelas de rotas, e cada
instância só aponta para ela. Para VMs, o Incus roda um pequeno servidor DHCP
por interface e entrega um endereço /32 ou /128, sem configuração manual nem
cloud-init. É o cenário de quem tem um bloco de IPs roteado num servidor.

**Outras novidades:**

- **AMD SEV-SNP:** VMs ganham proteção de integridade da memória, além da
  criptografia que já existia.
- **`can_view_sensitive`:** chaves de configuração que costumam guardar
  segredos, como `cloud-init.*` e `environment.*`, só aparecem para quem tem
  essa permissão ou pode editar a instância.
- **`incus import --copy`:** importar um backup agora mantém a identidade da
  instância original, e a nova opção trata a importação como cópia.

Fonte:
[anúncio do Incus 7.8](https://discuss.linuxcontainers.org/t/incus-7-8-has-been-released/27763).

## Destaques rápidos para hoje.

- **Comentários falsos em issues do Codex e do Claude Code oferecem "correções"
  que instalam malware no Windows.** Um pesquisador ouvido pelo BleepingComputer
  contou 50 comentários de 36 contas em 45 repositórios. Cada um copia detalhes
  do bug original e manda colar no PowerShell um comando de uma linha que monta
  o domínio syslog[.]sbs em pedaços e roda na memória o que ele entrega. O
  domínio entrega um carregador que baixa um executável disfarçado de utilitário
  da Microsoft.

  Numa issue do Claude Code, quem relatou o bug respondeu que, depois de rodar o
  comando, o problema tinha sumido. Os alvos vão além das ferramentas de IA e
  incluem o Audacity e o Bambu Studio. A regra é não colar comandos de
  comentários de estranhos. Quem colou deve tratar a máquina como comprometida e
  trocar senhas e tokens a partir de outro computador. Fonte:
  [BleepingComputer](https://www.bleepingcomputer.com/news/security/fake-fixes-in-openai-codex-claude-code-github-issues-push-malware/).

- **Starship 1.28.1 fecha uma falha em que o prompt padrão roda código do
  repositório ao entrar na pasta.** Para mostrar as versões do Erlang e do
  Elixir, o prompt iniciava a máquina virtual do Erlang dentro da pasta. Até o
  OTP 28, ela carrega um arquivo dali antes da biblioteca padrão. O módulo de
  pacotes também rodava o `nimble dump`, que executa código do projeto.

  O aviso, de gravidade alta (7.8), vale das versões 0.37.1 à 1.28.0. É a
  segunda falha desse tipo no mês, depois da que
  [a 1.28.0 corrigiu](/2026/api-ia-falsa-stealc-postgres-19-repack-exchange-owa-zero-day/).
  A versão também fecha uma negação de serviço por aliases de YAML. Fontes:
  [notas da versão](https://github.com/starship/starship/releases/tag/v1.28.1) e
  [aviso GHSA-m9f3-8c77-j6v5](https://github.com/starship/starship/security/advisories/GHSA-m9f3-8c77-j6v5).

- **SSHush, um agente SSH para macOS, mostra quem está pedindo para usar sua
  chave antes de assinar.** O ssh-agent comum assina para qualquer programa que
  rode com o seu usuário, inclusive um agente de código ou o script de
  instalação de um pacote. O SSHush pede Touch ID e mostra o app, a cadeia de
  processos, o servidor e o repositório. Ele reconhece Claude Code, Codex e
  Cursor Agent pelo nome, e qualquer coisa dentro de VM ou container precisa
  pedir sempre.

  É código aberto (MIT), exige Mac com Apple Silicon no macOS 26 e compilação a
  partir do código. O próprio site avisa que é uma prévia sem auditoria de
  segurança. Fonte: [site do SSHush](https://sshu.sh/).

- **OpenAI publica manuscritos que dizem provar a parte da conjectura de Birch e
  Swinnerton-Dyer sobre o posto das curvas elípticas.** É um dos sete problemas
  do Milênio do Clay Institute. Na noite de sábado (19), o repositório
  `openai/math` ganhou quatro manuscritos atribuídos a um modelo interno. Um
  deles diz provar que o posto de toda curva elíptica sobre os racionais é igual
  à ordem de anulação da sua função L.

  O registro da própria OpenAI diz que, em geral, o coeficiente principal da
  fórmula fica em aberto. O README avisa que nem todos os resultados têm prova
  formal em Lean e que os não formalizados podem ter problemas. É a mesma
  coleção que, em dezembro,
  [disse ter provado a hipótese de Riemann](/2026/openai-riemann-abc-mediatek-wpa3-bcachefs-rust-orjson/).
  Fonte:
  [histórico do repositório openai/math](https://github.com/openai/math/blob/main/history.md).

- **A prévia do Ruby 4.1 usa 18,4 MB a menos de memória que o Ruby 4.0 no
  railsbench.** Peter Zhu, da equipe Rails at Scale, mediu 96 MB com a
  4.1.0-preview2, o menor valor entre as versões desde a 3.2, a mais antiga que
  o railsbench suporta.

  A maior parte, 13 MB, veio de sequências de instruções menores, a
  representação interna do código. Entre os ganhos menores citados estão 1,5 MB
  de mais tamanhos de slot no coletor de lixo, que passam de 5 para 12, e 0,25
  MB de hashes pequenos que ocupam menos espaço. Fonte:
  [Rails at Scale](https://railsatscale.com/2026-12-19-ruby-4-1-is-the-most-memory-efficient-version-of-ruby/).

- **No TabNews, um dev troca o modelo local de 7B por dois containers MCP que
  leem a estrutura do código.** Os containers usam ferramentas como Tree-sitter,
  Ruff e Biome, somam 124 MB de RAM e rodam só em CPU. Em vez do arquivo
  inteiro, devolvem ao agente o esqueleto do arquivo ou só a função pedida.

  Nas medições do autor, numa base de mais de 95 mil linhas, o tamanho de cada
  resposta cai de 93% a 99%, e a sessão completa gasta de 45% a 65% menos
  tokens. Em código escrito do zero, ele estima só 15% a 25%. Fonte:
  [post no TabNews](https://www.tabnews.com.br/andradee/nao-rode-um-llm-coder-7b-local-como-124-mb-de-containers-mcp-deterministicos-cortaram-de-60-por-cento-a-98-por-cento-de-tokens).

- **No TabNews, um levantamento com 28.629 domínios de empresas de TI
  brasileiras mostra o DMARC barrando e-mail falso em 5% a 42% deles, conforme o
  provedor de DNS.** O DMARC é o registro que diz aos servidores de e-mail o que
  fazer com mensagens que fingem vir do seu domínio.

  Só cerca de 5% dos domínios na Hostinger, na Locaweb e na KingHost o usam em
  modo de quarentena ou rejeição, contra 42,3% no Azure DNS. O autor avisa que é
  associação, não causa: quem usa nuvem tende a ser empresa maior. Fonte:
  [post no TabNews](https://www.tabnews.com.br/Datalab/onde-as-empresas-de-ti-brasileiras-hospedam-o-site-e-o-que-o-provedor-de-dns-tem-a-ver-com-dmarc).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 53389
source_urls:
  - https://www.bcb.gov.br/estabilidadefinanceira/exibenormativo?tipo=Resolu%C3%A7%C3%A3o%20BCB&numero=639
  - https://www.tabnews.com.br/hebertcisco/pix-recebido-a-noite-ou-no-fim-de-semana-tera-trava-de-r-7-mil-a-partir-de-marco-e-quem-desenvolve-pagamento-precisa-se-preparar
  - https://www.stepsecurity.io/blog/massimotest2028-pull-request-ci-attack
  - https://safedep.io/blog/fork-pull-request-secret-theft-gemini-cli-supabase
  - https://mike.daless.io/posts/2026/12/semantic-versioning-is-dead.html
  - https://projectzero.google/2026/12/linux-ip-concurrency.html
  - https://discuss.linuxcontainers.org/t/incus-7-8-has-been-released/27763
  - https://www.bleepingcomputer.com/news/security/fake-fixes-in-openai-codex-claude-code-github-issues-push-malware/
  - https://github.com/starship/starship/releases/tag/v1.28.1
  - https://github.com/starship/starship/security/advisories/GHSA-m9f3-8c77-j6v5
  - https://sshu.sh/
  - https://github.com/openai/math/blob/main/history.md
  - https://railsatscale.com/2026-12-19-ruby-4-1-is-the-most-memory-efficient-version-of-ruby/
  - https://www.tabnews.com.br/andradee/nao-rode-um-llm-coder-7b-local-como-124-mb-de-containers-mcp-deterministicos-cortaram-de-60-por-cento-a-98-por-cento-de-tokens
  - https://www.tabnews.com.br/Datalab/onde-as-empresas-de-ti-brasileiras-hospedam-o-site-e-o-que-o-provedor-de-dns-tem-a-ver-com-dmarc
-->
