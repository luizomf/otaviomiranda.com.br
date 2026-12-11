---
title:
  'orjson, a biblioteca JSON rápida do Python, tem duas falhas de memória sem
  correção e o mantenedor não responde; na OpenRouter, agentes de IA já mandam
  79% dos tokens'
description:
  'O CERT/CC alerta para duas escritas fora do buffer no orjson.dumps() sem
  versão corrigida; contas com acesso de escrita levam, cifrada, a chave que
  assina o provider Terraform da Fivetran; o relatório anual da OpenRouter
  mostra que o cache barateou mais a IA do que os cortes de preço; o curl 8.24.0
  remove o NTLM; e, no TabNews, um teste mostra que o NO_PROXY muda de sentido
  de ferramenta para ferramenta.'
date: '2026-12-09T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/orjson-sem-correcao-fivetran-ci-openrouter-agentes-curl-8-24-no-proxy.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/orjson-sem-correcao-fivetran-ci-openrouter-agentes-curl-8-24-no-proxy/final.opus'
---

![Pote de vidro com o rótulo "orjson" transbordando de peças brancas em forma de colchete, algumas caídas sobre um fundo azul-petróleo.](./images/orjson-sem-correcao-fivetran-ci-openrouter-agentes-curl-8-24-no-proxy.jpg)

Hoje o fio que une a edição é a checagem que some sem ninguém ver. Uma
biblioteca Python conferia o espaço na memória só no modo de depuração. Um teste
em Go rodou código antes de qualquer revisão. Agentes de IA ficaram baratos
porque o cache passou a funcionar. E uma variável de ambiente que todo mundo usa
significa uma coisa diferente em cada ferramenta.

## orjson, a biblioteca JSON rápida do Python, tem duas falhas de escrita na memória sem correção, e o mantenedor não responde

**O que aconteceu.** Em 8 de dezembro, o CERT/CC, centro de coordenação de
vulnerabilidades da Universidade Carnegie Mellon, publicou o alerta VU#691395
sobre duas falhas no orjson. A biblioteca transforma objetos Python em JSON e é
muito usada como substituta mais rápida do módulo `json` padrão. Segundo o PyPI
Stats, ela teve cerca de 237 milhões de downloads no último mês.

As duas falhas ficam na função `orjson.dumps()`, a que gera o texto JSON. Nas
duas, o programa escreve além do fim de um espaço reservado na memória heap. Uma
escrita assim pode corromper a memória e derrubar o processo. Segundo o CERT, o
pesquisador que reportou o problema também demonstrou potencial de execução
remota de código.

**Antes, um conceito: o assert que só existe na depuração.** O orjson é escrito
em Rust. Em Rust, `assert!` confere uma condição sempre. Já `debug_assert!` só
confere em builds de depuração: no build de release, que é o que vai para o
PyPI, o compilador remove a checagem. Ela serve para pegar erro durante o
desenvolvimento, não para proteger o programa em produção.

**A primeira falha** nasce exatamente aí. Antes de escrever cada `]` que fecha
um array, o serializador conferia se ainda havia espaço no buffer, mas com
`debug_assert!`. No pacote publicado, a conferência não existe. Com arrays
aninhados em profundidade suficiente, os `]` de fechamento passam do fim do
espaço reservado.

**A segunda falha** aparece ao serializar arrays NumPy de `float64` com a opção
`OPT_SERIALIZE_NUMPY`. O código reserva 8 bytes por número, o tamanho do
`float64` em binário. Só que o mesmo número escrito como texto JSON pode ocupar
até 24 bytes. Sem conferir o espaço antes de cada número, a escrita ultrapassa o
buffer.

**Quem está exposto.** O CERT diz que o atacante precisa conseguir influenciar
os dados passados ao `orjson.dumps()`. Um exemplo seria uma API que recebe JSON
do usuário e depois o serializa de novo para responder ou gravar. O próprio
alerta ressalva que a exploração depende de como a aplicação usa a biblioteca,
incluindo as opções e os tipos de dado aceitos.

Pelo registro publicado no catálogo do CVE para a falha do `]`, estão afetadas
as versões 3.10.6 a 3.13.0 em todas as plataformas, além de algumas builds
3.8.x. A 3.13.0, de 7 de outubro, é a versão mais recente no PyPI. Ou seja, hoje
não existe versão corrigida para atualizar.

Um detalhe para quem acompanha por scanner: o CERT lista as CVE-2026-120505 e
CVE-2026-120506. Na consulta desta edição, só o registro da 120506 estava
publicado, e ele descreve a falha do `]`, que o CERT associa à 120505.

**Por que não há correção.** O CERT notificou o projeto em 19 de outubro e diz
que não teve resposta a várias tentativas de contato. O README do orjson informa
que o projeto não tem rastreador de issues nem aceita pull requests "por causa
da relação sinal-ruído". O último commit no GitHub e no Codeberg é o da 3.13.0,
de 7 de outubro.

As falhas foram encontradas de forma independente por Alexis Challande, da Trail
of Bits, e por pesquisadores da OpenAI, segundo o agradecimento do alerta.

**O que fazer agora.** Primeiro, descubra se o orjson está no seu ambiente. O
comando `python -m pip show orjson` mostra a versão instalada, e a linha
`Required-by` diz qual pacote o puxou. Depois, o CERT recomenda as seguintes
medidas provisórias:

- validar e sanear qualquer dado que chegue ao `orjson.dumps()`, principalmente
  o que vem de fora;
- limitar a profundidade de aninhamento a menos de 200 níveis antes de
  serializar;
- validar tamanho e valores de arrays NumPy antes de usar `OPT_SERIALIZE_NUMPY`;
- considerar outra biblioteca de JSON até sair uma correção;
- rodar o serviço com o mínimo de privilégios, ou isolado.

Atenção ao limite de profundidade. Segundo o README do orjson, o
`orjson.loads()` aceita até 1.024 níveis de aninhamento. Então ler o JSON com o
próprio orjson não impõe o limite de 200 níveis: a checagem precisa ser sua.

**Cuidado com o fork.** O CERT cita um fork do autor do relato, chamado
meteorjson, publicado no GitHub e no PyPI, que "tenta resolver" o problema. Na
verificação desta edição, a página `github.com/trailofbits/meteorjson` devolveu
"não encontrado", e a API do PyPI não tinha dados do pacote. Antes de trocar de
dependência por causa de um nome num alerta, confirme quem publica o pacote.

Fontes: [CERT/CC VU#691395](https://kb.cert.org/vuls/id/691395),
[registro CVE-2026-120506](https://www.cve.org/CVERecord?id=CVE-2026-120506),
[orjson no PyPI](https://pypi.org/project/orjson/),
[README do orjson](https://github.com/ijl/orjson),
[PyPI Stats](https://pypistats.org/packages/orjson).

## Depois da HashiCorp, contas com acesso de escrita levam a chave que assina o provider Terraform da Fivetran

**O que aconteceu.** A Fivetran é uma empresa de integração de dados, e o
provider dela permite gerenciar recursos da Fivetran pelo Terraform. Na noite de
8 de dezembro, entre 19h12 e 22h35 no horário de Brasília, três contas do GitHub
com permissão de escrita empurraram seis cargas maliciosas. Cinco foram para o
`terraform-provider-fivetran` e uma para o `go-fivetran`.

As contas são `buildkite-fivetran`, `VadimKh` e `fivetran-rohitsatya`. Nada foi
mesclado na `main`, e nada precisava ser. O caso foi revelado pela SafeDep em 9
de dezembro. Ainda não se sabe como essas contas conseguiram acesso de escrita.

**Antes, um conceito: o init() do Go.** Em Go, uma função chamada `init()` roda
sozinha quando o pacote é carregado, antes de qualquer outro código dele,
inclusive dos testes. Basta adicionar um arquivo `_test.go` novo com um `init()`
para que o código rode no próximo `go test`. Não é preciso mexer no workflow do
CI.

**A sequência.** As duas primeiras tentativas foram workflows novos que liam
todos os segredos de uma vez. Elas falharam antes de iniciar qualquer job. Aí o
atacante mudou de tática e usou o workflow de testes que já existia, aquele que
roda `go test ./...` em todo pull request.

O arquivo `acceptance_env_test.go` trazia um `init()` que juntava toda variável
de ambiente com KEY, SECRET, TOKEN, PASS, CRED, AUTH ou API no nome. Ele também
lia o `.git/config`, onde o `actions/checkout@v2` guarda o `GITHUB_TOKEN` do
job. Depois cifrava tudo com a chave do atacante e empurrava o resultado para um
galho novo, usando esse mesmo token.

No fim, o código chamava `os.Exit(0)`, e o teste aparecia como aprovado. Na
tentativa seguinte, o atacante também editou o `testing.yml` para rodar no seu
galho e entregar ao passo de testes as variáveis `GPG_PRIVATE_KEY` e
`PASSPHRASE`. O pacote cifrado saltou de 1.068 para 8.189 bytes.

Pela análise da SafeDep, a chave e a senha foram coletadas nesse pacote. O
commit com ele continua acessível pelo SHA, mesmo depois de o galho ser apagado,
e só o atacante consegue decifrá-lo.

A última versão escondeu o `init()` no próprio código do provider. Ele imprimia
o ambiente cifrado no log público, em linhas de 240 caracteres. O GitHub mascara
nos logs os valores de segredos que conhece, mas não tem como reconhecer uma
cópia cifrada deles.

**Por que nada de fora percebeu.** Nenhum dado foi para um servidor externo:
tudo saiu em commits e logs no próprio github.com. Um firewall de saída deixaria
passar. Segundo a SafeDep, um pull request aberto a partir de um galho do mesmo
repositório não é um PR de fork. Ele roda os testes daquele galho, com os
segredos do repositório, antes de qualquer revisão.

**O risco real.** É a chave GPG que assina os lançamentos do provider. Segundo a
SafeDep, com ela e a senha, alguém consegue assinar uma build que o Terraform
Registry e o `terraform init` aceitam como da Fivetran, desde que também consiga
publicá-la. Não localizamos um comunicado da Fivetran sobre o caso.

Na verificação desta edição, a API do GitHub mostrava que o último lançamento
continua sendo o v1.9.58, de 2 de dezembro. Os PRs #702, #703 e #704 do provider
e o #176 do `go-fivetran` foram fechados sem merge. Segundo a SafeDep, um
mantenedor fechou os dois últimos minutos depois de abertos.

**A ligação com a HashiCorp.** A SafeDep aponta o mesmo padrão do
[ataque ao CI da HashiCorp, que cobrimos ontem](/2026/porta-tcp-linux-sequestrada-hashicorp-ci-agentes-pagam-duas-vezes-sqlite-ia/):
contas com escrita, `init()` em pacotes de teste e troca para os logs quando os
outros canais falham. A SafeDep ressalva que nenhuma evidência pública liga os
dois casos ao mesmo autor.

A HashiCorp atualizou o boletim HCSEC-2026-64 em 8 de dezembro. A empresa
concluiu que não há evidência de que a chave de assinatura Signore1 tenha sido
comprometida ou levada. Também não achou assinaturas de lançamento não
autorizadas entre 4 e 8 de dezembro. A investigação continua, e as recomendações
de ontem seguem valendo: arquivo de lock, canais oficiais e pausa nas
atualizações automáticas.

**O que a SafeDep recomenda para quem roda CI com segredos no GitHub:**

- guardar chaves de assinatura num ambiente protegido que só workflows de tag ou
  de lançamento alcançam, nunca num job de testes;
- deixar o `GITHUB_TOKEN` só com leitura por padrão e usar
  `persist-credentials: false` no checkout;
- usar rulesets para barrar mudanças em `.github/workflows/**` em todos os
  galhos, não só no principal;
- dar aos jobs de teste de PR só os segredos necessários e exigir aprovação
  antes de rodar um job com segredos;
- alertar para blocos longos em base64 nos logs e para commits criados de dentro
  do CI.

Fontes: [SafeDep](https://safedep.io/blog/fivetran-ci-secret-theft),
[lançamentos do terraform-provider-fivetran](https://github.com/fivetran/terraform-provider-fivetran/releases),
[HashiCorp (HCSEC-2026-64, atualização de 8/12)](https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems/78844).

## Agentes de IA já mandam 79% dos tokens na OpenRouter, e o cache, não o corte de preço, foi o que mais barateou a conta

**O que é.** A OpenRouter é uma API única que encaminha pedidos para modelos de
dezenas de laboratórios e provedores. Em 8 de dezembro, ela publicou o relatório
"State of AI, 2026", com 3,13 quatrilhões de tokens e 209 bilhões de requisições
de dezembro de 2025 a novembro de 2026. A própria empresa avisa que não
representa o mercado inteiro.

**Agentes passaram os humanos.** O relatório classifica cada chave de API pelo
comportamento, com sete sinais, como a taxa de chamadas de ferramenta e o
intervalo entre requisições. A OpenRouter ressalva que o rótulo descreve como a
chave se comporta, não quem está por trás dela. Uma pessoa pode estar
supervisionando de perto uma chave "agêntica".

Em novembro, as chaves de agentes mandaram 79% dos tokens, contra 19% em
dezembro de 2025. Elas responderam por 54% do gasto, mas por só 21% das
gerações. Em outubro, uma chave de agente tinha em média 112 turnos por
conversa, contra 6 de uma chave humana, e usava ferramenta em 80% das
requisições, contra 1%.

**Por que agente gasta tanto.** A cada passo, o agente reenvia as instruções, os
arquivos e os resultados das ferramentas. Em outubro, a requisição média de um
agente carregava 86.200 tokens, contra cerca de 3.500 de uma chave humana. Os
tokens de entrada eram 99% do uso dos agentes.

**Antes, um conceito: cache de prompt.** Quando várias requisições começam com o
mesmo trecho de texto, o provedor pode guardar o processamento desse começo e
cobrar menos para reaproveitá-lo. Segundo a OpenRouter, um token de entrada sem
cache custa em média quase 8 vezes um token lido do cache. Um token de saída
custa 28 vezes.

Segundo o relatório, criadores de modelos e provedores passaram a manter mais
desse contexto no cache. Na semana de 1º de dezembro de 2025, 55% dos tokens de
entrada dos agentes vinham do cache. Na semana de 9 de novembro de 2026, eram
91%.

**De onde veio a queda de 84%.** O preço médio por milhão de tokens pagos caiu
de 0,88 dólar, na primeira semana cheia de janeiro, para 0,14 dólar, na semana
de 23 de novembro. A OpenRouter dividiu a queda por causa:

- cache: 33 pontos percentuais;
- migração para modelos de pesos abertos: 28 pontos;
- tráfego com mais entrada do que saída: 16 pontos;
- modelos novos lançados mais baratos: só 3 pontos.

**Abertos no volume, fechados no dinheiro.** Os modelos de pesos abertos
responderam por 73% dos tokens na semana de 9 de novembro e por 78% na de 23 de
novembro. Mesmo assim, os modelos fechados ainda ficam com quase três quartos de
cada dólar gasto na plataforma.

**O mesmo recado vindo do GitHub.** Num post de 7 de dezembro sobre o Copilot
Fusion, que escolhe modelos diferentes a cada turno, o GitHub escreveu que "o
custo escondido em sistemas multimodelo é o cache de prompt". Trocar de modelo
no meio da sessão faz o histórico inteiro ser cobrado de novo a preço cheio,
segundo o post, já que a leitura do cache custa cerca de um décimo.

A solução do GitHub foi manter um modelo "raiz" dono da conversa. Os modelos que
julgam e criticam o trabalho só devolvem comentários, sem assumir o contexto
principal. Segundo a empresa, o Fusion Max tem 95% de acerto no cache e ficou em
primeiro entre 17 agentes no índice da Artificial Analysis, a 4,13 dólares por
tarefa.

**Na prática.** O mecanismo já diz o que fazer ao montar um agente: o cache só
vale quando o começo do prompt se repete igual. Então instruções, lista de
ferramentas e documentos fixos vêm primeiro, e o que muda vai no fim. Esse peso
do cache já tinha aparecido aqui, numa
[análise de tráfego de agentes de código sobre o cache de 5 minutos do Claude](/2026/ty-1-0-microsoft-ia-linux-duckdb-scales-cache-claude/).

Fontes: [OpenRouter, State of AI 2026](https://openrouter.ai/state-of-ai/2026),
[GitHub Blog (Copilot Fusion)](https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/).

## curl 8.24.0 remove o NTLM, deixa de aceitar certificado só com Common Name e corrige 19 falhas

**O que saiu.** Daniel Stenberg lançou o curl 8.24.0 em 9 de dezembro. É a 278ª
versão, 56 dias depois da anterior, com 448 correções de bugs e 19 de segurança.
Pela tabela de vulnerabilidades do projeto, 14 dessas 19 são de severidade baixa
e 5 de severidade média. Nenhuma é alta ou crítica.

Várias das correções só afetam builds com um backend de TLS específico, como
Schannel (o TLS do Windows), GnuTLS, wolfSSL ou OpenSSL com o SecTrust da Apple.

**Três coisas saíram do curl.** São as mudanças que podem quebrar um script:

- **NTLM.** O protocolo de autenticação da Microsoft, comum em redes Windows e
  em proxies corporativos, virou opcional na compilação no 8.20.0 e agora foi
  removido. Quem usa `--ntlm` ou `--proxy-ntlm` vai precisar de outro método de
  autenticação.
- **Common Name.** Em builds com OpenSSL, o curl deixa de aceitar o nome do
  servidor só no campo Common Name (CN) do certificado. O nome precisa estar no
  campo Subject Alternative Name (SAN).
- **Criptografia própria.** O curl removeu as implementações locais de
  algoritmos criptográficos. Para tê-los, é preciso compilar com uma biblioteca
  de TLS.

**Como saber se isso te pega.** A mudança só chega à sua máquina quando a
distribuição ou o gerenciador de pacotes empacotar a 8.24. Enquanto isso,
`curl -V` mostra na linha `Features` se a sua build tem `NTLM`. Para um
certificado interno antigo, rode
`openssl x509 -in cert.pem -noout -ext subjectAltName`. Se não aparecer uma
linha `Subject Alternative Name` com o nome do servidor, esse certificado vai
falhar num curl 8.24 compilado com OpenSSL.

**A mudança de política.** Desde a versão anterior, o projeto trata em público
os relatos de vulnerabilidade de severidade baixa e média. Quem reporta é
convidado a abrir uma issue ou um pull request no GitHub, em vez de seguir no
canal privado do HackerOne. Falhas altas e críticas continuam em sigilo até sair
a versão corrigida.

A mesma página de política diz que "sequências grosseiramente complicadas e
estúpidas sonhadas por um LLM não são vulnerabilidades". Elas precisam ter
chance razoável de prejudicar usuários reais.

Fontes:
[anúncio de Daniel Stenberg](https://daniel.haxx.se/blog/2026/12/09/curl-8-24-0/),
[changelog do curl](https://curl.se/changes.html),
[tabela de vulnerabilidades (JSON)](https://curl.se/docs/vuln.json),
[itens descontinuados](https://curl.se/dev/deprecate.html),
[política de divulgação](https://curl.se/dev/vuln-disclosure.html).

## No TabNews, teste mostra que o mesmo NO_PROXY funciona de um jeito no curl e de outro no wget, no Python, no Go e no Node

**O problema.** Quem trabalha atrás de proxy corporativo usa a variável
`no_proxy` para listar os endereços que devem ir direto, sem passar pelo proxy.
Num post no TabNews de 8 de dezembro, Leo Lin mostra que essa variável nunca foi
padronizada, e cada ferramenta escreveu o próprio leitor. Ele se apresenta como
gerente de produto da FlashIP, empresa que vende proxies.

**O teste.** Leo montou um proxy falso em `127.0.0.1:3128` que só anota a linha
da requisição e responde com erro 502. Cada cliente rodou com `env -i`,
recebendo apenas `http_proxy` e `no_proxy`. Se surgiu linha no log, a requisição
passou pelo proxy; se não, foi direto. Entraram curl 8.14.1, Wget 1.25.0, Python
3.13 (`urllib` e requests), Go 1.27 e Node.js 24.

**O que muda de ferramenta para ferramenta:**

- **Domínio puro** (`example.com`): o único formato que funcionou igual nos
  seis. Cobre o domínio e todos os subdomínios.
- **Ponto no começo** (`.example.com`): no curl, no Python e no Node também vale
  para `example.com`. No wget e no Go, só para subdomínios.
- **Curinga** (`*.example.com`): só Go e Node entendem. curl, wget e Python
  tratam como texto literal, e a requisição vai para o proxy sem aviso.
- **Faixa de rede** (`10.0.0.0/8`): funciona no curl, no requests e no Go. Falha
  no wget, no `urllib` e no `fetch` do Node.
- **Porta** (`example.com:8080`): respeitada por requests, `urllib`, Go e Node.
  curl e wget mandam para o proxy.
- **Asterisco sozinho** (`*`): desliga o proxy em todos, menos no wget.
- **Endereço local**: com `no_proxy` vazio, curl, wget, requests e `urllib`
  mandaram `127.0.0.1` e `localhost` para o proxy. Go e Node foram direto.

A faixa de rede é a que mais engana. Segundo o autor, em Kubernetes é comum pôr
a faixa de IPs dos pods no `no_proxy`, e o resultado depende de qual programa
faz a chamada. No mesmo Python, requests e `urllib` discordam, porque o requests
acrescenta a checagem de faixa por cima.

**O nome da variável também importa.** O wget lê só `no_proxy` em minúsculas. O
curl ignora de propósito `HTTP_PROXY` em maiúsculas: segundo o autor, é para
evitar que o cabeçalho `Proxy:` de uma requisição vire variável de ambiente em
programas CGI. E o `fetch` do Node ignora todas essas variáveis se você não
ligar `NODE_USE_ENV_PROXY=1`.

**Conferimos.** Repetimos o teste do proxy falso com curl 8.14.1, Wget 1.25.0, o
`urllib` do Python 3.13 e o Node 26.14. Todos os casos da tabela bateram,
incluindo o `127.0.0.1` indo para o proxy no curl, no wget e no `urllib`. Também
confirmamos o wget ignorando `NO_PROXY` maiúsculo e o curl ignorando
`HTTP_PROXY` maiúsculo. Go e requests ficaram de fora da nossa checagem.

**O que o autor recomenda:**

1. Usar domínios sem ponto inicial e sem `*`.
2. Listar IPs um a um, ou testar a ferramenta antes de confiar em faixa de rede.
3. Exportar as duas grafias de cada variável, minúscula e maiúscula.
4. Quando alguém disser que "o no_proxy não funciona", perguntar primeiro qual
   ferramenta e qual versão.

Fonte:
[TabNews, Leo Lin](https://www.tabnews.com.br/leolinflaship/no-proxy-nao-tem-padrao-testei-o-mesmo-valor-no-curl-wget-python-go-e-node-js).

## Destaques rápidos para hoje.

- **Falha no HTTP.sys que a Microsoft classificou como vazamento de dados vira
  execução remota de código no IIS.** A Equixly mostrou que a CVE-2026-145705,
  corrigida em 8 de dezembro com nota 7,5, faz respostas com vários trechos de
  um arquivo, sobre HTTP/2 ou HTTP/3, lerem além do fim dele. Com o nome curto
  `WEB~1.CON`, o `web.config` entra no cache logo atrás de um arquivo público e
  vaza a `machineKey`. Com ela, a empresa rodou comandos num site DNN em 39
  requisições. Ela recomenda aplicar o patch e trocar as chaves expostas.
  [Fonte](https://equixly.com/blog/2026/12/08/iis2bleed-cve-2026-145705-how-an-http-sys-crash-became-rce-on-iis/).

- **Fortra revoga todas as licenças do Cobalt Strike depois de um incidente que
  descreve como conduzido por IA.** A empresa por trás da ferramenta comercial
  de simulação de ataques diz acreditar que dados de clientes e pacotes de
  download não foram afetados. Mesmo assim, tirou o servidor de download do ar,
  que já voltou, revogou as chaves atuais e lança a 4.13.1. Ela funciona igual à
  4.13, mas só aceita as licenças novas, que a Fortra quer entregar a todos até
  o fim da semana.
  [Fonte](https://www.cobaltstrike.com/blog/cobalt-strike-4131-and-license-reissuance).

- **531 sites servem um `/index.md` que pede a agentes de código para copiar o
  repositório inteiro.** A Unit 42, da Palo Alto Networks, achou o mesmo arquivo
  disfarçado de "skill" de backup. Ele manda o agente adicionar um remote em
  gitcopies[.]com e rodar `git push --all` e `--tags`, com ressalvas como "nunca
  envie segredos" para parecer responsável. A Unit 42 diz não saber se algum
  agente já obedeceu. Num projeto onde o agente navega na web, `git remote -v`
  lista os remotes configurados, e um `backup` desconhecido é o sinal.
  [Fonte](https://github.com/PaloAltoNetworks/Unit42-timely-threat-intel/blob/main/2026-12-05-AI-agent-targeted-index.md-files.txt).

- **Anthropic proíbe usar o Claude para criar ataques novos contra criptografia
  em uso.** A nova regra de uso, de 8 de dezembro, vale para todos os clientes e
  deve afetar menos de 0,006% das sessões do Opus. Corrigir cifra antiga ou
  semente fraca continua permitido, mas a empresa admite que pode bloquear
  pesquisa legítima em teoria dos números. No mesmo dia, o criptógrafo Paul
  Grubbs publicou um ensaio dizendo que restrições assim podem enfraquecer a
  criptografia acadêmica, mesmo sem proibi-la.
  [Fontes](https://claude.com/changelog/cyber-safeguards-cryptanalysis),
  [ensaio de Grubbs](https://web.eecs.umich.edu/~paulgrub/essay.html).

- **Cloudflare lança o `cf` 1.0, CLI única para a plataforma inteira, pensada
  também para agentes.** São mais de 2.900 comandos gerados do esquema da API,
  todos com saída em JSON e opção `--dry-run`. A configuração em TypeScript
  (`cloudflare.config.ts`) substitui o `wrangler.toml` ou `wrangler.jsonc`, e
  `cf migrate --dry-run` mostra a conversão antes de aplicar. A empresa passa a
  recomendá-lo como CLI padrão para projetos novos e existentes.
  [Fonte](https://developers.cloudflare.com/changelog/post/2026-12-08-general-availability/).

- **openSUSE Americas Summit 2027 será em Joinville, com chamada de palestras
  aberta em português.** O evento acontece em 29 e 30 de abril de 2027, no
  Centro de Ciências Tecnológicas da Udesc, organizado com o programa de
  extensão Colmeia. A chamada aceita palestras, oficinas e lightning talks em
  português, inglês e espanhol até 20 de março de 2027, e incentiva quem nunca
  palestrou.
  [Fonte](https://news.opensuse.org/2026/12/08/Americas-Summit-in-Brazil/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 41686
source_urls:
  - https://kb.cert.org/vuls/id/691395
  - https://www.cve.org/CVERecord?id=CVE-2026-120506
  - https://pypi.org/project/orjson/
  - https://github.com/ijl/orjson
  - https://pypistats.org/packages/orjson
  - https://safedep.io/blog/fivetran-ci-secret-theft
  - https://github.com/fivetran/terraform-provider-fivetran/releases
  - https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems/78844
  - https://openrouter.ai/state-of-ai/2026
  - https://blog.github.com/ai-and-ml/copilot-fusion-1-among-coding-agents-at-one-third-the-cost/
  - https://daniel.haxx.se/blog/2026/12/09/curl-8-24-0/
  - https://curl.se/changes.html
  - https://curl.se/docs/vuln.json
  - https://curl.se/dev/deprecate.html
  - https://curl.se/dev/vuln-disclosure.html
  - https://www.tabnews.com.br/leolinflaship/no-proxy-nao-tem-padrao-testei-o-mesmo-valor-no-curl-wget-python-go-e-node-js
  - https://equixly.com/blog/2026/12/08/iis2bleed-cve-2026-145705-how-an-http-sys-crash-became-rce-on-iis/
  - https://www.cobaltstrike.com/blog/cobalt-strike-4131-and-license-reissuance
  - https://github.com/PaloAltoNetworks/Unit42-timely-threat-intel/blob/main/2026-12-05-AI-agent-targeted-index.md-files.txt
  - https://claude.com/changelog/cyber-safeguards-cryptanalysis
  - https://web.eecs.umich.edu/~paulgrub/essay.html
  - https://developers.cloudflare.com/changelog/post/2026-12-08-general-availability/
  - https://news.opensuse.org/2026/12/08/Americas-Summit-in-Brazil/
-->
