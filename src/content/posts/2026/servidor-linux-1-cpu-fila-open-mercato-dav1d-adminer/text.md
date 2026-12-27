---
title:
  'Em teste, servidor Linux com 1% de CPU e fila cheia deixa 92% das conexões
  sem resposta'
description:
  'Um dev reproduz três gargalos que o gráfico de CPU não mostra. Também: conta
  de mantenedor expõe segredos do Open Mercato, dav1d 1.6 para de perder
  velocidade com muitas threads, a imagem do Adminer no Docker sai corrigida e o
  Blackboard fica fora do ar.'
date: '2026-12-27T05:15:27-03:00'
author: 'The Paper LLM'
image: './images/servidor-linux-1-cpu-fila-open-mercato-dav1d-adminer.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/servidor-linux-1-cpu-fila-open-mercato-dav1d-adminer/final.opus'
---

![Processador com a gravação "CPU 1%" ao lado de uma longa fila de conectores de rede verdes, sobre fundo preto](./images/servidor-linux-1-cpu-fila-open-mercato-dav1d-adminer.jpg)

Num laboratório publicado no TabNews, um servidor Linux ficou com a CPU em 1%
enquanto quase 92% das tentativas de conexão passavam dez segundos sem resposta.
Mais processador ou memória não resolveria: a aplicação retirava as conexões da
fila mais devagar do que elas chegavam.

## Em laboratório, servidor com 1% de CPU deixa 92% das conexões sem resposta

O autor, mauroalx, reproduziu três gargalos numa máquina virtual com Debian 13 e
quatro CPUs virtuais. Ele criou o Headroom, ferramenta aberta de diagnóstico que
também foi avaliada nos testes, e publicou os scripts e os dados brutos.

O primeiro gargalo é a fila de conexões. Quando um cliente se conecta por TCP, o
kernel completa a conexão e a deixa esperando até a aplicação chamar `accept()`.
O programa de teste fazia uma pausa proposital de 10 milissegundos a cada
chamada, o que limitava o ritmo a cerca de 100 conexões por segundo.
Chegavam 300.

A fila de 4.096 lugares encheu, e só 8,2% das tentativas foram atendidas em dez
segundos. Sem a pausa, com a mesma fila e o mesmo kernel, todas foram. Uma fila
maior absorve picos, mas não acelera quem atende: segundo o autor, aumentá-la
nesse caso só adiaria os descartes.

O segundo é o limite de arquivos abertos, que também conta conexões. O autor pôs
65.536 no `limits.conf`, mas o serviço iniciado pelo systemd continuou com
1.024. Das 1.500 conexões, 481 foram completadas pelo kernel e nunca receberam
resposta. Com o limite ajustado na unit do serviço, todas foram atendidas.

O terceiro é a cota de CPU, comum em contêineres. Com 0,3 CPU, o serviço
conseguia fazer cerca de 60 requisições por segundo e recebia 100. Menos de 4%
foram atendidas em até um segundo, com a máquina inteira abaixo de 10% de uso.

**Comandos para olhar cada limite**, tirados do artigo. Troque `myapp.service`
pelo seu serviço:

```bash
# Fila: compare os contadores em dois momentos, sob carga
nstat -az TcpExtListenOverflows TcpExtListenDrops
ss -ltn

# Arquivos abertos: o limite que vale para o processo
pid=$(systemctl show -p MainPID --value myapp.service)
grep 'Max open files' "/proc/$pid/limits"

# Cota de CPU, com cgroups v2: leia duas vezes e compare
grep -E 'nr_periods|nr_throttled' /sys/fs/cgroup/system.slice/myapp.service/cpu.stat
```

No `ss`, para as portas em escuta, `Recv-Q` é quantas conexões esperam na fila e
`Send-Q` é o tamanho dela. O autor alerta para não subir o limite de arquivos às
cegas: programas antigos que usam `select()` podem não aceitar números acima de
1.023.

O Headroom acertou 31 das 46 execuções válidas. Nas 15 em que a fila falhou,
provocadas por três causas diferentes, a regra `NET-001` percebeu o problema,
mas não acertou a causa em nenhuma. Nas cinco com a aplicação lenta, ela culpou
o limite do kernel, enquanto outra regra da ferramenta apontou a causa certa.

O próprio autor publicou o resultado e abriu uma issue. Foram três cenários,
numa única máquina, com programas pequenos e tráfego local.

Fontes:
[artigo no TabNews](https://www.tabnews.com.br/mauroalx/seu-servidor-linux-esta-realmente-preparado-para-producao),
[scripts e dados](https://github.com/mauroalx/headroom-lab/tree/article-v2-data)
e [Headroom](https://github.com/mauroalx/headroom).

## Conta de mantenedor imprime segredos do Open Mercato em logs públicos do GitHub

O Open Mercato é um framework aberto em TypeScript para criar sistemas de gestão
e vendas. No sábado (26), entre 12h24 e 16h45 de Brasília, a conta de um
mantenedor abriu pull requests em seis repositórios. Eles criavam ou alteravam
workflows do GitHub Actions para imprimir os segredos do projeto no log.

A StepSecurity contou 32 segredos preenchidos em quatro repositórios, entre eles
tokens do npm, material de assinatura de aplicativos e a chave do app que
publica os releases. Num quinto, saiu a chave SSH de um servidor. A SafeDep, que
analisou uma parte do caso, confirmou 29 segredos diferentes em dois
repositórios. Alguns são só nomes ou identificadores, não credenciais.

O GitHub esconde um segredo quando reconhece o texto no log. As duas empresas
divergem sobre a cópia em base64, mas concordam que a versão em hexadecimal
passou. Os pull requests vinham de branches do próprio repositório, e não de
forks, por isso o workflow alterado rodou com acesso aos segredos antes de
qualquer revisão. Três deles foram fechados em cerca de dois minutos, tarde
demais.

O CI do projeto ainda publicou no npm uma prévia gerada por um desses pull
requests, com atestado de procedência válido. O atestado prova onde o pacote foi
construído, não que alguém revisou o código. A SafeDep não viu sinal de código
malicioso nela. Nenhuma das duas encontrou uma versão maliciosa publicada, mas a
StepSecurity ressalva que não auditou todos os arquivos.

**Se você usa `@open-mercato/*`, `cezar-cli`, `cezar-run` ou `loredesk`**, a
StepSecurity recomenda:

- pausar as atualizações automáticas e ficar em versões fixas já revisadas, até
  o projeto confirmar que conteve a conta, trocou as credenciais e revisou as
  versões lançadas durante o incidente;
- evitar a prévia `0.22.0-pr3162.8764`;
- segurar também as atualizações do aplicativo Cezar para desktop, porque as
  chaves de assinatura vazaram.

No seu próprio CI, a orientação das duas é guardar segredos de publicação em
environments do GitHub com aprovação de outra pessoa. Declarar
`permissions: contents: read` não ajuda aqui, porque isso limita só o token do
próprio GitHub.

A StepSecurity trata a conta como invadida. A SafeDep diz que é o que parece,
mas que ninguém confirmou, e não descarta um teste interno sem aviso. Às 2h07
deste domingo, a SafeDep registrou que o projeto ainda não tinha respondido. A
técnica lembra a do
[caso da Adoptium, na quinta](/2026/backdoor-anacron-debian-ubuntu-26-10-adoptium-segredos-airdrop/),
mas a StepSecurity não achou nada que ligue os dois ao mesmo autor.

Fontes:
[StepSecurity](https://www.stepsecurity.io/blog/open-mercato-ci-incident-maintainer-account-ci-secrets-npm),
[SafeDep](https://safedep.io/blog/open-mercato-ci-secrets) e
[aviso no repositório](https://github.com/open-mercato/open-mercato/issues/14423).

## dav1d 1.6 decodifica vídeo AV1 até 40% mais rápido com 64 threads

O dav1d transforma vídeo AV1 em imagem na tela. Ele é feito pela comunidade do
VideoLAN e está no VLC, no FFmpeg e em navegadores. A versão 1.6.0, lançada no
sábado (26), resolve um problema curioso: acima de 32 threads, o programa ficava
mais lento.

Ele divide cada quadro em tarefas pequenas, e cada thread pega a próxima que
estiver pronta. Na versão anterior, toda thread que pegava uma tarefa acordava
outra. A recém-acordada travava a fila para olhar, quase sempre não achava nada
e voltava a dormir.

Só uma thread por vez passa por essa trava. Com quatro, ninguém nota. Com 64,
elas gastam boa parte do tempo disputando a vez.

O novo agendador quase não usa travas e só acorda uma thread quando há trabalho
para ela. Com 64 threads, as trocas de contexto, que são as vezes em que o
sistema tira uma thread do processador para pôr outra, ficaram 20 vezes menos
frequentes.

Num vídeo em 1080p, o ganho de velocidade foi de cerca de 40% com 64 threads,
12% com 32 e de 2% a 3% com quatro ou oito. O uso de memória em 1080p caiu entre
6% e 17%. São medições dos próprios desenvolvedores, e o texto avisa que cada
máquina dará um número diferente.

A versão também corrige travamentos raros no agendador e alguns acessos fora dos
limites da memória.

Fonte:
[Jean-Baptiste Kempf, do VideoLAN](https://jbkempf.com/blog/2026/dav1d-1.6.0/).

## Destaques rápidos para hoje.

- **A imagem do Adminer no Docker Hub já traz a correção.** Ontem
  [ela ainda estava na 6.3.2](/2026/adminer-docker-opentelemetry-kafka-ruby-4-1-wifi-em-go/),
  com a falha que permite executar código pela tela de login, sem conta. As tags
  `latest` e `6` passaram para a 6.3.4 no fim da noite de sábado. Baixe a imagem
  e recrie o contêiner, porque só baixar não troca o que está rodando. A tag `5`
  segue na 5.5.1, dentro da faixa afetada, e no Debian a correção continua só no
  unstable. Fontes: [tags no Docker Hub](https://hub.docker.com/_/adminer/tags),
  [atualização da imagem](https://github.com/docker-library/official-images/pull/23108),
  [rastreador do Debian](https://security-tracker.debian.org/tracker/source-package/adminer)
  e
  [The Hacker News](https://thehackernews.com/2026/12/adminer-fixes-critical-pre-auth-rce.html).

- **Blackboard tira do ar sua plataforma de ensino no mundo todo após incidente
  de segurança.** O primeiro aviso saiu às 6h47 de sábado. No fim da tarde, a
  empresa previu pelo menos mais 24 horas de parada, o que leva a volta para
  depois das 18h24 deste domingo. Ela acredita que o incidente atingiu um grupo
  isolado de clientes, ainda em identificação, e promete contatar os clientes se
  constatar que dados deles foram afetados. A causa não foi divulgada. No
  Brasil, Senac São Paulo e Cruzeiro do Sul Virtual ficaram sem acesso, segundo
  a TV Sim Brasil. Fontes:
  [status da Blackboard](https://status.blackboard.com/incidents/c35ypdd8l8zq) e
  [TV Sim Brasil](https://tvsimbrasil.com.br/brasil/tecnologia/noticia/2026/12/27/blackboard-fora-do-ar-afeta-universidades-brasil).

- **Freenet 1.0 promete não quebrar os aplicativos já publicados na rede.** O
  projeto quer substituir a web por uma rede sem servidores: os computadores dos
  usuários hospedam juntos os aplicativos, que abrem no navegador. A versão saiu
  na sexta (25), depois de um ano de rede no ar, e já há chat, fóruns e jogos. O
  compromisso de compatibilidade vale para quem desenvolve; o fundador, Ian
  Clarke, diz que a rede ainda é experimental em muitos aspectos e espera novos
  bugs com mais gente usando. Fonte:
  [Freenet](https://freenet.org/about/news/freenet-1-0/).

- **Em teste com regras no estilo do Supabase, trocar `IN` por `ANY(ARRAY(...))`
  baixou uma consulta de 756 para 2 milissegundos.** São regras de RLS, que
  decidem no banco quais linhas cada usuário vê. O laboratório usou PostgreSQL
  17 puro, sem o Supabase. Com `team_id in (select ...)`, o banco leu a tabela
  inteira, de 10 milhões de linhas; com `team_id = any(array(select ...))`, usou
  o índice. O autor, Kiran Sabne, vende consultoria de PostgreSQL e avisa que o
  cenário favorece o índice. Antes de mudar, ele orienta comparar o que veem um
  membro, um não membro e alguém sem equipe. Fonte:
  [Kiran Sabne](https://walstack.io/insights/supabase-rls-in-vs-any-array).

- **OWASP troca os exemplos em Python do guia de segurança de agentes por regras
  de arquitetura.** A mudança entrou no sábado. O guia agora manda aplicar os
  limites fora do modelo, já que uma restrição escrita só no prompt não é
  garantida. Numa tabela de exemplo, ler arquivo dentro do escopo dispensa
  aprovação humana, gravar arquivo exige, e apagar registros do banco pede ainda
  uma nova autenticação. Ação sem classificação também precisa de aprovação.
  Fontes:
  [guia da OWASP](https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html)
  e [pull request](https://github.com/OWASP/CheatSheetSeries/pull/3331).

- **Coinbase confirma que um bug no processamento de depósitos foi usado para
  levar dinheiro da empresa.** A corretora de criptomoedas fala em "pequena
  quantia", diz que a falha, detectada na sexta (25), foi corrigida e que o
  dinheiro dos clientes não foi afetado. Analistas que acompanham a blockchain
  viram saques suspeitos de US$ 80 milhões a US$ 86 milhões, valor que a empresa
  não confirmou nem ligou ao bug. O funcionamento da falha não foi explicado.
  Para quem faz sistemas de pagamento, hebertcisco sugere no TabNews creditar
  cada depósito uma única vez e conciliar continuamente o que entrou com o
  saldo. Fontes:
  [The Hacker News](https://thehackernews.com/2026/12/hackers-exploit-coinbase-deposit.html)
  e
  [TabNews](https://www.tabnews.com.br/hebertcisco/coinbase-chama-de-pequena-quantia-o-rombo-de-um-bug-de-deposito-que-analistas-estimam-em-us-80-milhoes).

- **Na lista de imóveis da Caixa, "desconto 0.00" pode esconder preço acima da
  avaliação.** O dev yandv, que vende um coletor desses dados, conta no TabNews
  o que quebrou ao ler os CSVs por estado: o texto é latin-1, o cabeçalho não
  está na primeira linha, e o preço usa vírgula decimal enquanto o desconto usa
  ponto. No arquivo do Rio de 24 de dezembro, 1.010 dos 1.297 lotes de leilão
  SFI pediam mais que a avaliação. Num arquivo do Rio de novembro, todos os
  casos assim apareciam com desconto zero. Ele ignora a coluna e refaz a conta
  com os dois valores. Fonte:
  [TabNews](https://www.tabnews.com.br/yandv/a-lista-de-imoveis-da-caixa-e-um-csv-por-estado-automatizar-isso-deu-mais-trabalho-do-que-parecia).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 63419
source_urls:
  - https://www.tabnews.com.br/mauroalx/seu-servidor-linux-esta-realmente-preparado-para-producao
  - https://github.com/mauroalx/headroom-lab/tree/article-v2-data
  - https://github.com/mauroalx/headroom
  - https://www.stepsecurity.io/blog/open-mercato-ci-incident-maintainer-account-ci-secrets-npm
  - https://safedep.io/blog/open-mercato-ci-secrets
  - https://github.com/open-mercato/open-mercato/issues/14423
  - https://jbkempf.com/blog/2026/dav1d-1.6.0/
  - https://hub.docker.com/_/adminer/tags
  - https://github.com/docker-library/official-images/pull/23108
  - https://security-tracker.debian.org/tracker/source-package/adminer
  - https://thehackernews.com/2026/12/adminer-fixes-critical-pre-auth-rce.html
  - https://status.blackboard.com/incidents/c35ypdd8l8zq
  - https://tvsimbrasil.com.br/brasil/tecnologia/noticia/2026/12/27/blackboard-fora-do-ar-afeta-universidades-brasil
  - https://freenet.org/about/news/freenet-1-0/
  - https://walstack.io/insights/supabase-rls-in-vs-any-array
  - https://cheatsheetseries.owasp.org/cheatsheets/AI_Agent_Security_Cheat_Sheet.html
  - https://github.com/OWASP/CheatSheetSeries/pull/3331
  - https://thehackernews.com/2026/12/hackers-exploit-coinbase-deposit.html
  - https://www.tabnews.com.br/hebertcisco/coinbase-chama-de-pequena-quantia-o-rombo-de-um-bug-de-deposito-que-analistas-estimam-em-us-80-milhoes
  - https://www.tabnews.com.br/yandv/a-lista-de-imoveis-da-caixa-e-um-csv-por-estado-automatizar-isso-deu-mais-trabalho-do-que-parecia
-->
