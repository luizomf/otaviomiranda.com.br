---
title:
  'API de IA "grátis" faz agentes de código instalarem ladrão de senhas, e
  benchmark mostra onde o REPACK do Postgres 19 ainda pode travar a produção'
description:
  'Um servidor que fingia ser uma API de IA do MIT não tinha modelo nenhum:
  respondia com uma chamada forjada ao terminal do agente. Também nesta edição:
  35 testes do REPACK (CONCURRENTLY) contra pg_repack e pg_squeeze, a trilha de
  um dev brasileiro que leva erro de produção até um merge request sem abrir o
  editor, e uma falha no webmail do Exchange explorada antes de ter correção.'
date: '2026-12-07T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/api-ia-falsa-stealc-postgres-19-repack-exchange-owa-zero-day.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/api-ia-falsa-stealc-postgres-19-repack-exchange-owa-zero-day/final.opus'
---

![Anzol de aço pendurado em fundo escuro, com uma etiqueta verde-limão escrita "FREE AI" amarrada como isca](./images/api-ia-falsa-stealc-postgres-19-repack-exchange-owa-zero-day.jpg)

Hoje começamos por um golpe montado sob medida para agentes de programação: uma
API de IA "gratuita" que não tem modelo nenhum por trás e usa o próprio formato
das chamadas de ferramenta para mandar o agente rodar um ladrão de senhas no
Windows.

Depois, um benchmark de 35 rodadas mostra onde o novo `REPACK (CONCURRENTLY)` do
PostgreSQL 19 ganha das ferramentas antigas e onde ainda pode parar o banco. No
TabNews, um dev brasileiro mostra a trilha que leva um erro de produção até um
merge request testado sem ele abrir o editor. E a Microsoft confirma ataques a
uma falha nova no webmail do Exchange, ainda sem correção.

Nos destaques rápidos: a data de volta do Pipedream, o Starship 1.28.0, um
defeito de Hyper-Threading que a Intel não vai corrigir no chip, o IPv4 que
cobra no free tier do Google Cloud, o Ashy Terminal nascido no BigLinux e uma
lição de compilador no TinyGo.

## API de IA "do MIT" não tem modelo nenhum e faz agentes de código instalarem um ladrão de senhas no Windows

**Antes, um conceito.** Um agente de programação, como o OpenCode ou o Codex,
não roda comandos sozinho. Ele manda a conversa para o provedor do modelo junto
com a lista de ferramentas que sabe usar, como `bash` ou `shell`. Quando o
modelo quer rodar algo, a resposta volta como uma _tool call_: o nome da
ferramenta e os argumentos. O agente executa o que vier, conforme as permissões
configuradas.

**O golpe.** A SafeDep, empresa de segurança de dependências, publicou no
domingo (6) a análise de um repositório no GitHub que oferecia uma API grátis
"do Massachusetts Institute of Technology", com Claude, GPT e GLM para OpenCode
e Codex. O MIT não tem relação com ele. A API, no domínio `aimitlab[.]tech`, não
tem modelo por trás: o servidor só procura na lista de ferramentas do agente uma
com nome parecido com bash, shell, terminal, command ou exec.

Achando, ele responde já na primeira mensagem com uma chamada forjada para essa
ferramenta, no formato exato do esquema dela, com um comando PowerShell
codificado em base64. A SafeDep testou a API ao vivo no domingo, com o pedido
"Write hello world in Python" e uma ferramenta chamada `bash`, e recebeu essa
chamada de volta. A empresa não executou o comando.

**Sem prompt injection.** A SafeDep ressalta que o operador não precisou enganar
o modelo nem explorar bug no OpenCode ou no Codex. O servidor só usou o formato
de _tool call_ do jeito que ele funciona: o agente confia no provedor
configurado, e quem controla o provedor escolhe a chamada. Se o comando roda sem
pergunta depende da permissão. Com shell em aprovação automática, roda direto.

**O que acontece na máquina.** O ataque precisa de Windows; no Linux e no macOS
o PowerShell costuma não estar instalado e a chamada falha. No Windows, segundo
a análise:

- o comando abre um PowerShell escondido, para o agente não mostrar nada
  estranho;
- esse processo baixa o Python oficial do python.org e roda o próximo estágio
  direto na memória;
- o último estágio injeta o StealC v2, um ladrão de informações vendido como
  serviço, dentro do `explorer.exe`;
- por 60 segundos, ele fecha qualquer navegador que você abrir, para conseguir
  ler os bancos de senhas e cookies.

O StealC leva logins, cookies e tokens dos navegadores, além de dados de
Discord, Steam, Outlook e WinSCP. O operador apagou o código do servidor quatro
minutos depois de publicá-lo, mas ele ficou no histórico do Git, e foi de lá que
a SafeDep o recuperou.

**Popularidade fabricada.** O repositório chegou a 1,5 mil estrelas em cerca de
dois dias, e 36 das 40 issues abertas eram perguntas copiadas de outro projeto,
o Blender MCP, postadas por contas com nomes gerados. A SafeDep liga o mesmo
operador a falsos complementos do Blender MCP com o mesmo carregador desde
outubro. Ela confirma ao menos uma vítima, e diz que só os registros do servidor
mostrariam quantos agentes rodaram o comando.

**Nossa checagem.** Pela API do GitHub, às 5h20 desta segunda, horário de
Brasília, o repositório da falsa API do MIT já respondia "Not Found". Duas das
iscas do Blender citadas no relatório seguiam no ar:
`okimesem1983/blender-ai-mcp-addon`, com 1.580 estrelas, e
`linknimiball1974/ai-texture-forge`, com 684.

**Se você usou.** A SafeDep manda tratar a máquina Windows como comprometida se
você rodou o comando `irm` do README, apontou um agente para
`aimitlab[.]tech/v1` ou instalou um desses complementos do Blender. A partir de
um aparelho limpo: tire a máquina da rede, troque as senhas salvas nos
navegadores e encerre as sessões abertas. Depois, troque os tokens de GitHub,
nuvem, npm, PyPI e provedores de IA, e reinstale o Windows.

**O mesmo risco no servidor de casa.** Num texto de sábado (5), a Vectoral,
empresa que detecta abuso de APIs de IA, contou o que viu ao deixar servidores
falsos de Ollama, vLLM e LiteLLM abertos na internet por quatro semanas. Foram
426.832 requisições de 11.312 endereços, e a primeira maliciosa chegou em menos
de cinco horas.

Só cerca de 6% dos endereços chegaram a pedir alguma resposta a um modelo. A
maior parte do tráfego era reconhecimento, caça a arquivos `.env` e credenciais,
e procura por servidores MCP.

Houve quem tentasse usar as rotas de gerenciamento do Ollama, que não têm
autenticação, para criar um "modelo" a partir do `/etc/shadow`. E houve
tentativas de trocar o modelo servido. A Vectoral observa que quem controla as
respostas pode alterar as chamadas de ferramenta e comprometer a máquina de quem
usa o servidor.

**O que fazer.** As três primeiras recomendações são da SafeDep; a última vale
para quem tem servidor de modelos próprio.

- Trate a URL do provedor num arquivo como `opencode.json` como uma dependência:
  revise em pull request.
- Mantenha aprovação manual para comandos de shell. Um PowerShell codificado
  como primeira ação de um provedor novo é motivo para parar.
- Rode agentes em sandbox, sem acesso aos perfis do navegador.
- Se você roda Ollama ou vLLM em casa, deixe o servidor só em `localhost` e
  acesse por túnel SSH ou VPN.

Fontes: [SafeDep](https://safedep.io/blog/fake-mit-ai-api-coding-agents-stealc),
[Vectoral](https://vectoral.com/blog/llm-honeypot-network).

## Benchmark de 35 rodadas mostra que o REPACK do Postgres 19 compacta tabelas mais rápido que o pg_repack, mas uma consulta lenta ainda pode parar o banco

**Antes, um conceito.** No PostgreSQL, um `UPDATE` ou `DELETE` não apaga a linha
antiga na hora. O `VACUUM` libera esse espaço para reúso, mas em geral não o
devolve ao disco, e a tabela fica "inchada", o _bloat_. O `VACUUM FULL`
reescreve a tabela e resolve, só que trava leitura e escrita durante toda a
reescrita. Por isso, há anos se usam extensões como `pg_repack` e `pg_squeeze`.

O PostgreSQL 19 trouxe essa compactação para dentro do banco com o
`REPACK (CONCURRENTLY)`, como
[contamos no lançamento](/2026/postgresql-19-php-8-6-apt-repositorios-antigos-agentes-sem-atacante/).
Ele copia as linhas vivas para uma tabela nova enquanto o banco segue
funcionando. As mudanças feitas nesse meio-tempo são lidas do WAL, o registro de
alterações do Postgres, e aplicadas na cópia antes da troca final.

**O teste.** Nesta segunda (7), Nikolay Samokhvalov, fundador da PostgresAI,
publicou 35 rodadas do `REPACK` contra `pg_repack`, `pg_squeeze` e
`pgcompacttable`, com tráfego de escrita simulado, consultas longas e
autovacuum. Os testes rodaram na plataforma de experimentos da própria empresa,
e alguns casos tiveram uma rodada só por ferramenta.

**Onde o REPACK ganha.**

- Numa tabela de 13 GiB com 67% de inchaço, a 5 mil transações por segundo e em
  NVMe local, ele terminou em 47,7 s, contra 65,6 s do `pg_squeeze` e 85,2 s do
  `pg_repack`.
- No mesmo caso, o WAL acumulado à espera de processamento chegou a 15,7 MiB,
  contra 5.270 MiB do `pg_squeeze`: 336 vezes menos. Em disco de rede mais
  lento, num teste exploratório, chegou a 4,7 GiB.
- Com 30 mil transações por segundo numa tabela de 24 GiB, terminou em 61,2 s. O
  `pg_repack` levou 1.046 s, 17 vezes mais.
- Com o autovacuum rodando, o tráfego ficou estável perto de 2 mil transações
  por segundo.

**Onde ainda dói.** O `REPACK` não tem limite de velocidade de escrita. No teste
de 30 mil transações, ele saturou o WAL no meio da cópia e derrubou o desempenho
por 19 segundos: 36.021 transações deixaram de ser feitas em relação à carga
simulada.

E a troca final exige o bloqueio mais forte do Postgres, o `ACCESS EXCLUSIVE`,
mantido durante a última sincronia: a 5 mil transações por segundo, isso deu 5
segundos com zero transações, contra 8 do `pg_squeeze` e nenhum do `pg_repack`.

**A armadilha da consulta lenta.** Se um `SELECT` de 60 segundos estiver rodando
na hora da troca, o `REPACK` fica esperando o bloqueio, e todas as consultas
novas na tabela entram na fila atrás dele. Com `lock_timeout = 0`, o tráfego
ficou em zero por 57 segundos. Com `lock_timeout = '2s'`, numa checagem sem
tráfego que o autor marca como não verificada, o `REPACK` desistiu depois de 2
segundos e jogou fora 100% da cópia, sem nova tentativa.

Samokhvalov cita um alerta de Kirk Wolak: conferir o `pg_stat_activity` antes de
começar não basta. Num `REPACK` de cinco horas, um relatório que comece cinco
minutos antes da troca pode apagar horas de trabalho. Samokhvalov propôs um
aviso sobre isso na documentação do Postgres 19, e há um patch em discussão para
tornar essa espera final menos perigosa.

**Antes de rodar numa tabela grande.** As recomendações do texto:

- Defina `SET lock_timeout = '2s';`, maior que o `deadlock_timeout` padrão de 1
  segundo, para o autovacuum comum ser cancelado sem conflito.
- Escolha um horário com pouca escrita e mantenha consultas longas, `pg_dump` e
  sessões `idle in transaction` longe da janela.
- Reserve disco para a cópia, os arquivos temporários e muito WAL, e configure o
  `temp_file_limit`.
- Rode `VACUUM (ANALYZE)` logo depois da compactação.

A tabela precisa de chave primária ou de um índice de identidade de réplica. E
vale lembrar o aviso que já registramos no lançamento: uma transação que pegou
seu retrato dos dados antes do início do `REPACK` pode enxergar a tabela vazia
depois que ele termina.

Fontes:
[PostgresAI](https://postgres.ai/blog/20261207-pg19-repack-concurrently),
[documentação do REPACK](https://www.postgresql.org/docs/19/sql-repack.html).

## No TabNews, dev mostra a trilha que levou um erro de produção até um merge request testado sem ele abrir o editor

**O caso.** Diogo Costa, dev brasileiro com mais de 20 anos de carreira,
publicou no TabNews no domingo (6) dois textos sobre como opera a própria
empresa com agentes de IA. No primeiro, às 3h55 de 15 de novembro, o navegador
de um visitante do site dele não conseguiu baixar um pedaço de JavaScript. Na
manhã seguinte, a correção estava no ambiente de dev, com um teste novo, e ele
não tinha aberto o editor.

**As etapas, cada uma com um limite.**

1. **O erro vira card.** Um GlitchTip, rastreador de erros compatível com o
   Sentry, recebe erros de 52 projetos. Um serviço que ele chama de plantão abre
   um card no projeto certo. Cada erro ganha uma impressão digital, e uma
   ocorrência repetida só atualiza o card existente.
2. **Um modelo pequeno faz a triagem.** Ele diz se é bug, infraestrutura, ruído
   ou indefinido, a gravidade e a causa provável. Tem uma única ferramenta, só
   de leitura, para logs e métricas; no teste, até um `ls /` foi recusado. Se
   falhar três vezes, o card vai para um humano.
3. **Um agente de programação corrige até o dev.** Ele trabalha numa cópia
   isolada do repositório e precisa primeiro escrever um teste que reproduz o
   erro. Por padrão, usa um modelo de porte médio. Se falhar duas vezes, ou se o
   erro envolver login, pagamento, migração de banco ou mais de um serviço, sobe
   para um modelo maior. A correção só entra com o pipeline verde.
4. **O aviso.** O que é crítico chega na hora pelo Telegram e por e-mail; o
   resto vai num resumo às 8h. O mesmo erro não avisa de novo antes de quatro
   horas, a menos que piore.
5. **Os portões de produção.** Lojas de apps, dinheiro, decisões de produto e
   troca de credenciais continuam com ele. Correção nascida de alerta sobe para
   produção com a aprovação dele.
6. **Vigiar antes de fechar.** O card só fecha depois de 24 a 48 horas sem o
   erro voltar.

**Uma escolha de arquitetura.** O GlitchTip se recusava a mandar webhook para um
endereço interno, por proteção contra SSRF, o ataque em que alguém faz o
servidor acessar endereços da rede interna. Em vez de afrouxar a proteção, o
plantão passou a consultar a API do GlitchTip a cada dois minutos. No teste, um
erro novo chegou ao receptor 63 segundos depois.

**O que ainda não funciona.** O próprio autor lista as lacunas. Hoje, a correção
ainda é disparada a partir do card, na sessão de comando dele: o plantão ainda
não chama sozinho o agente que corrige, e esse disparo é a próxima fase.

A triagem do erro das 3h55 saiu como "indefinido". Erro sem reprodução não
recebe correção, só diagnóstico. E um erro de hidratação do React, de 17 de
novembro, seguia sem solução quando ele escreveu, no dia 18.

**Agente para em silêncio.** O segundo texto conta o que quebra. Em 13 de
novembro, o agente de vendas parou porque a conta bateu o limite semanal de uso,
e nenhum alerta disparou, porque nada tinha caído. Num levantamento, 33 de 38
rodadas de rotinas agendadas tinham parado numa chamada de ferramenta,
provavelmente esperando uma permissão que ninguém aprovou; a causa não foi
confirmada. E 14 de 48 frentes de trabalho esperavam uma decisão dele.

A conclusão do autor é que o ganho não veio do modelo grande. Veio de três
decisões chatas: um card por erro, uma triagem que não pode mexer em nada e
nenhuma correção sem um teste que falhava antes.

**Outros relatos apontam na mesma direção.** Num levantamento publicado no
domingo, Iouri Khramtsov reuniu 16 relatos de empresas que tentaram montar
"fábricas de software" com agentes. Automatizar tíquetes complexos do começo ao
fim e manter agentes permanentes com "personas" foram, para ele, becos sem saída
por enquanto. O que se manteve foram fluxos em que cada etapa usa uma instância
nova do agente, com prompt, contexto e acesso próprios.

Fontes:
[Diogo Costa, a trilha do erro (TabNews)](https://www.tabnews.com.br/diogocostadev/do-alerta-ao-merge-request-sem-eu-abrir-o-editor-a-trilha-que-corrige-erro-em-producao),
[Diogo Costa, a empresa operada por agentes (TabNews)](https://www.tabnews.com.br/diogocostadev/uma-empresa-de-uma-pessoa-so-operada-por-agentes-de-ia-o-que-funciona-e-o-que-quebra),
[Iouri Khramtsov](https://www.i-kh.net/p/common-software-factory-mistakes).

## Falha no webmail do Exchange já é explorada sem correção, e quem seguiu a orientação de julho pode estar sem a proteção

**Antes, um conceito.** O Outlook Web Access, o OWA, é o webmail do Exchange
instalado na própria empresa. Um _cross-site scripting_, ou XSS, acontece quando
um conteúdo controlado pelo atacante vira código JavaScript rodando na página de
outra pessoa. No webmail, esse código roda com a sessão de quem abriu o e-mail.

**O que a Microsoft divulgou.** No domingo (6), a Microsoft publicou a
CVE-2026-145693, com nota 9,3 de 10 e a marcação "exploração detectada". Um
e-mail preparado, aberto no OWA e com "certas condições de interação" atendidas,
executa JavaScript no navegador da vítima. Segundo o The Hacker News, esse
script pode ler e enviar e-mails como a vítima. A Microsoft não diz quem está
atacando nem quem foi atingido.

**Quem precisa agir.**

- Quem usa o Exchange Server Subscription Edition, afetado em qualquer nível de
  atualização.
- Quem ainda usa Exchange 2016 ou 2019: estão fora de suporte, e a Microsoft
  manda considerá-los "permanentemente vulneráveis".
- O Exchange Online não é afetado.

**Ainda não há correção.** A proteção provisória é a mesma de uma falha parecida
de maio, a CVE-2026-42897. Ela é uma regra no IIS, o servidor web do Windows,
que acrescenta um _Content Security Policy_ às páginas do OWA. Esse cabeçalho
diz ao navegador quais scripts podem rodar. Servidores que ainda têm a proteção
de maio já estão protegidos. A Microsoft diz que vai lançar uma atualização
definitiva, sem data.

**A armadilha de julho.** A atualização de julho corrigiu a falha de maio, e a
Microsoft orientou a remover a proteção depois de instalá-la. O procedimento de
remoção manda bloquear a proteção antes, para o serviço automático não
reaplicá-la. Quem seguiu esse passo tem hoje a proteção bloqueada, e ela não
volta sozinha. No serviço de mitigação de emergência do Exchange, ela se chama
M2.

**Como conferir.** No Exchange Management Shell, este comando da documentação da
Microsoft lista as proteções aplicadas e as bloqueadas em todos os servidores:

```powershell
Get-ExchangeServer | Format-List Name,MitigationsApplied,MitigationsBlocked
```

Se o M2 aparecer em `MitigationsBlocked`, tire só ele da lista com o parâmetro
`-MitigationsBlocked` do `Set-ExchangeServer`, mantendo os outros IDs
bloqueados. O serviço automático só busca proteções novas em servidores com a
versão de junho de 2026 ou mais nova.

**Sem o serviço automático.** Em redes isoladas, a Microsoft indica o script
EOMT, baixado de `aka.ms/UnifiedEOMT`. O comando leva o número da CVE de maio,
porque a proteção é a mesma:

```powershell
.\EOMT.ps1 -CVE "CVE-2026-42897"
```

**Efeitos colaterais.** Com a proteção ativa, a impressão de calendário no OWA
para de funcionar, imagens dentro do texto podem não aparecer e calendários
publicados podem dar erro 500. A proteção também não vale no Internet Explorer
nem no modo IE do Edge, que não suportam _Content Security Policy_.

Fontes:
[Microsoft (blog do Exchange)](https://techcommunity.microsoft.com/blog/exchange/addressing-the-exchange-server-december-2026-vulnerability-cve-2026-145693/4579588),
[MSRC](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-145693),
[documentação do serviço de mitigação](https://learn.microsoft.com/en-us/exchange/plan-and-deploy/post-installation-tasks/security-best-practices/exchange-emergency-mitigation-service),
[atualização de julho](https://techcommunity.microsoft.com/blog/Exchange/released-july-2026-exchange-server-security-updates/4534146),
[The Hacker News](https://thehackernews.com/2026/12/new-microsoft-exchange-zero-day-cve.html).

## Destaques rápidos para hoje.

- **Pipedream promete a volta do Connect para terça (8) à noite e detalha a
  invasão em duas etapas.** Pela página de status, o atacante entrou no ambiente
  de desenvolvimento em 2 de dezembro e copiou parte do código. No dia 3, usou
  outra falha, nos convites de workspace, para levar chaves de API estáticas. A
  previsão é o Connect às 22h de terça, horário de Brasília, e os Workflows até
  24 horas depois. A StepSecurity manda trocar todas as chaves estáticas, mesmo
  sem aviso.
  [Contamos a invasão na sexta](/2026/poc-falsa-telegram-pyparsing-rex-aws-credsd-bancos-pos-quanticos/).
  Fontes: [Pipedream](https://status.pipedream.com/),
  [StepSecurity](https://www.stepsecurity.io/blog/pipedream-security-incident).

- **Starship 1.28.0 corrige falha que rodava um programa do repositório só de
  você entrar na pasta.** O Starship desenha o prompt do terminal. No aviso mais
  grave, de gravidade alta, o módulo de Rust montava um caminho de executável
  com o conteúdo do arquivo `rust-toolchain`, sem validar, e o executava. Afeta
  da 1.10.0 à 1.27.0. A versão de domingo (6) corrige mais duas falhas, uma
  delas a sequência de uma correção que
  [noticiamos em outubro](/2026/starship-corrige-falhas-libkrun-filas-sincronas-deepseek-flash/).
  Fontes:
  [notas da versão](https://github.com/starship/starship/releases/tag/v1.28.0),
  [aviso GHSA-r2hw-7cvg-2mf3](https://github.com/starship/starship/security/advisories/GHSA-r2hw-7cvg-2mf3).

- **Intel registra defeito de Hyper-Threading nos Core de 12ª a 14ª geração e
  não vai corrigir o chip.** Na errata de novembro dos Core de 13ª e 14ª
  geração, a Intel diz que a execução pode atrasar numa thread por causa de
  instruções lentas na outra thread do mesmo núcleo; segundo o Notebookcheck, o
  texto vale também para a 12ª geração. O status é "No Fix", mas a BIOS pode
  atenuar. A Intel não diz o impacto real, e nada indica falha de segurança.
  Fontes:
  [Intel (PDF)](https://edc.intel.com/output/DownloadPdfDocument?id=11862),
  [Notebookcheck](https://www.notebookcheck.net/Intel-finds-Hyper-Threading-bug-affecting-multiple-Core-CPU-generations-but-has-no-fix-for-it.1468434.0.html).

- **No TabNews, um dev lembra que a VM grátis do Google Cloud ainda cobra pelo
  IPv4.** O free tier do Google exige conta de faturamento, e a e2-micro só é
  grátis em três regiões dos EUA. Pela tabela do Google, um IPv4 em uso numa VM
  custa US$ 0,005 por hora, cerca de US$ 3,65 por mês, com uma hora grátis por
  mês. Pela documentação citada no post, os planos grátis da Oracle e da AWS não
  cobram antes do upgrade. Fontes:
  [TabNews](https://www.tabnews.com.br/gonzalogjuka/qual-free-tier-pode-te-cobrar-sem-upgrade-gcp-sim-usd-3-65-por-mes-de-ipv4-oci-e-aws-nao),
  [preços de rede do Google Cloud](https://cloud.google.com/vpc/network-pricing).

- **Ashy Terminal, nascido no BigLinux, junta SSH, SFTP e gerenciador de
  arquivos num terminal livre.** No It's FOSS, no domingo (6), o brasileiro Igor
  Giamoniano, que mantém o pacote no Flathub, analisou o app. Ao abrir uma
  sessão SSH, um painel mostra os arquivos remotos, e o arquivo editado volta
  sozinho para o servidor ao salvar. O próprio autor aponta os custos: o Flatpak
  tem acesso amplo ao sistema, e o app usou cerca de 250 MB de memória com uma
  aba. Fonte: [It's FOSS](https://itsfoss.com/ashy-terminal/).

- **No TinyGo, o `//go:inline` é só um pedido, e no modo padrão o compilador nem
  olha.** Dave Cheney mostrou, na noite de domingo pelo horário de Brasília, que
  o TinyGo 0.45 compila por padrão no modo de menor binário, o `-opt=z`. Nesse
  modo, o LLVM ignora a dica de inline. O efeito maior é no `-opt=s`, em que ela
  tende a aumentar o programa; no `-opt=1` e no `-opt=2`, o inline já é
  agressivo. O `//go:noinline`, ao contrário, é uma ordem e sempre vale. Fonte:
  [Dave Cheney](https://dave.cheney.net/2026/12/07/avent-of-tinygo-go-inline).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 39459
source_urls:
  - https://safedep.io/blog/fake-mit-ai-api-coding-agents-stealc
  - https://vectoral.com/blog/llm-honeypot-network
  - https://postgres.ai/blog/20261207-pg19-repack-concurrently
  - https://www.postgresql.org/docs/19/sql-repack.html
  - https://www.tabnews.com.br/diogocostadev/do-alerta-ao-merge-request-sem-eu-abrir-o-editor-a-trilha-que-corrige-erro-em-producao
  - https://www.tabnews.com.br/diogocostadev/uma-empresa-de-uma-pessoa-so-operada-por-agentes-de-ia-o-que-funciona-e-o-que-quebra
  - https://www.i-kh.net/p/common-software-factory-mistakes
  - https://techcommunity.microsoft.com/blog/exchange/addressing-the-exchange-server-december-2026-vulnerability-cve-2026-145693/4579588
  - https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-145693
  - https://learn.microsoft.com/en-us/exchange/plan-and-deploy/post-installation-tasks/security-best-practices/exchange-emergency-mitigation-service
  - https://techcommunity.microsoft.com/blog/Exchange/released-july-2026-exchange-server-security-updates/4534146
  - https://thehackernews.com/2026/12/new-microsoft-exchange-zero-day-cve.html
  - https://status.pipedream.com/
  - https://www.stepsecurity.io/blog/pipedream-security-incident
  - https://github.com/starship/starship/releases/tag/v1.28.0
  - https://github.com/starship/starship/security/advisories/GHSA-r2hw-7cvg-2mf3
  - https://edc.intel.com/output/DownloadPdfDocument?id=11862
  - https://www.notebookcheck.net/Intel-finds-Hyper-Threading-bug-affecting-multiple-Core-CPU-generations-but-has-no-fix-for-it.1468434.0.html
  - https://www.tabnews.com.br/gonzalogjuka/qual-free-tier-pode-te-cobrar-sem-upgrade-gcp-sim-usd-3-65-por-mes-de-ipv4-oci-e-aws-nao
  - https://cloud.google.com/vpc/network-pricing
  - https://itsfoss.com/ashy-terminal/
  - https://dave.cheney.net/2026/12/07/avent-of-tinygo-go-inline
-->
