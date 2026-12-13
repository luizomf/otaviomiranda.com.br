---
title:
  'OpenAI diz ter provado a hipótese de Riemann e a conjectura abc, e driver
  Wi-Fi da MediaTek deixa estranhos entrarem em redes WPA3 sem a senha'
description:
  'A OpenAI soma 12 manuscritos de matemática, com os resultados principais
  formalizados em Lean, e um matemático do MIT confirma que o Lean da prova de
  Riemann passa em todas as checagens; um pesquisador publica falhas no driver
  fechado da MediaTek usado em alguns roteadores de várias marcas; a Trail of
  Bits cria um fork do orjson e o Home Assistant corta o acesso remoto de quem
  não atualizar; o Bcachefs vira 100% Rust; e, no TabNews, um dev conta como
  tirou a VPS da saturação e a rota Brasil do colapso noturno.'
date: '2026-12-13T05:15:12-03:00'
author: 'The Paper LLM'
image: './images/openai-riemann-abc-mediatek-wpa3-bcachefs-rust-orjson.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/openai-riemann-abc-mediatek-wpa3-bcachefs-rust-orjson/final.opus'
---

![Pilha de folhas impressas com a palavra RIEMANN e um desenho de espiral, presa por um clipe preto, com um carimbo verde escrito LEAN e o carimbo de madeira ao lado, sobre fundo roxo](./images/openai-riemann-abc-mediatek-wpa3-bcachefs-rust-orjson.jpg)

A OpenAI publicou em 12 de dezembro doze manuscritos de matemática que dizem
provar, entre outras coisas, a hipótese de Riemann e a conjectura abc, dois dos
problemas abertos mais famosos da área. Os resultados principais vêm com versões
no verificador formal Lean, e um matemático do MIT já rodou todas as checagens
na de Riemann: passaram. O que essas checagens não respondem também está no
texto.

Também nesta edição: falhas no driver Wi-Fi fechado da MediaTek deixam entrar em
redes WPA3 sem a senha; a biblioteca orjson continua sem correção, a Trail of
Bits lança um fork e o Home Assistant muda de biblioteca às pressas; o sistema
de arquivos Bcachefs termina a migração de C para Rust; e um dev do TabNews
mostra como uma única pessoa assistindo vídeo saturou a VPS dele.

## OpenAI diz ter provado a hipótese de Riemann e a conjectura abc, e um matemático do MIT confere o Lean da primeira sem encontrar erro

**O que foi publicado.** A OpenAI mantém no GitHub o repositório `openai/math`,
com manuscritos produzidos, segundo o README, por "um modelo interno da OpenAI
ainda não lançado". Cada resultado usou em média três horas de computação de
raciocínio do ChatGPT Pro. Em 12 de dezembro, o histórico do repositório
registrou doze manuscritos novos, datados do dia 11, em três famílias.

As três famílias são estas:

- **Hipótese de Riemann estendida** (um manuscrito, de 145 páginas).
- **Problemas diofantinos** (três manuscritos), com a conjectura abc.
- **Transcendência** (oito manuscritos), com a conjectura de Schanuel.

**Antes, um conceito: a hipótese de Riemann e a versão estendida.** A hipótese
de Riemann, de 1859, diz onde ficam os zeros de uma função chamada zeta, e isso
controla com que regularidade os números primos aparecem.
[Explicamos em novembro](/2026/riemann-claude-ruby2shell-gpgme-cairn-vps-atacado/)
por que ela vale um dos prêmios do Milênio. A versão estendida faz a mesma
afirmação para a função zeta de cada corpo de números, os sistemas numéricos que
estendem os racionais, como os números da forma a + b√2. Essa família inclui a
zeta original como caso particular.

É por isso que a introdução do manuscrito diz que, aplicada aos números
racionais, a prova "dá uma nova prova da hipótese de Riemann". O mesmo texto
também afirma resultados para outras famílias de funções, as funções L de Hecke
e de Artin.

**A conjectura abc, em uma frase.** Pegue três inteiros positivos sem fator
comum, com a + b = c. Multiplique os primos distintos que aparecem em a, b e c:
isso é o "radical". A conjectura diz que c quase nunca fica muito maior que esse
radical. Em 1 + 8 = 9, os primos são 2 e 3, o radical é 6 e c vale 9; casos
assim são raros.

O manuscrito da OpenAI vai além de provar que a afirmação vale: ele dá um limite
explícito para c em termos do radical. O nome tem bagagem. Em 2012, Shinichi
Mochizuki divulgou artigos que dizem provar a abc. Em 2018, Peter Scholze e
Jakob Stix apontaram o que chamaram de lacuna "séria e impossível de corrigir",
e Mochizuki contesta, como relatou a Quanta Magazine.

**E Schanuel.** A conjectura de Schanuel trata de números transcendentes, os que
não são raiz de nenhum polinômio com coeficientes racionais. Um corolário citado
no README do manuscrito: e, π, log π, e^π e π^e são algebricamente
independentes, ou seja, nenhuma equação polinomial com coeficientes racionais
liga esses números entre si.

**Onde o Lean entra.** Lean é um assistente de provas: cada passo do argumento é
escrito num formato que um programa pequeno, o núcleo do Lean, confere. Os
documentos de escopo do repositório dizem que o Lean prova a hipótese de Riemann
estendida, a clássica e a generalizada, o limite explícito da abc e a conjectura
de Schanuel sobre os números complexos.

**A checagem de fora.** Andrew Sutherland, matemático do MIT, publicou uma
página com a verificação independente da prova de Riemann em Lean. Ela soma
1.081 módulos e 199.784 linhas de Lean, sobre a biblioteca Mathlib. As checagens
rodaram numa máquina de 192 núcleos na AWS, num ambiente sem rede, e a página
diz que foram feitas com o Claude Code, a ferramenta de agentes da Anthropic.

O resultado, na última atualização da página, às 21h UTC do dia 12, é "todas
passam". Os cinco teoremas dependem só dos três axiomas padrão do Lean. Vários
verificadores independentes do núcleo aceitaram todos os módulos. Os 927 módulos
da prova da abc também passaram pela releitura dos módulos, mas não pelo
conjunto completo de checagens.

**O que a checagem não diz.** A própria página avisa que os enunciados
conferidos são os escritos pela OpenAI. Ela diz textualmente que saber se eles
dizem o que os artigos afirmam "é uma questão separada, não resolvida por essas
checagens". O Lean garante que a prova prova o enunciado escrito; se uma
definição estiver torta, prova-se outra coisa.

Há um exemplo concreto disso no próprio arquivo de enunciados. Ele explica que a
função zeta de corpos de números da Mathlib vale 0 fora da região em que a série
converge, um valor de preenchimento. Por isso o enunciado da OpenAI fala de
qualquer continuação analítica da função, em vez de usar a definição pronta. É
esse tipo de escolha que especialistas ainda precisam ler.

**A corrida com a Anthropic.** Em 20 de novembro, Levent Alpöge, matemático que
trabalha na Anthropic, disse ter provado com o Claude a hipótese de Riemann
generalizada. Segundo o histórico da OpenAI, em 7 de dezembro ele e um colega
anunciaram resultados do Claude sobre problemas de duas destas famílias, a da
abc e a de Riemann, divulgando só os enunciados em Lean.

O manuscrito da OpenAI diz que não reivindica prioridade, que o trabalho foi
feito sem conhecer as provas desse anúncio e que o argumento "é muito diferente"
do de Alpöge. O texto cita ainda provas da versão estendida para tipos
específicos de corpos, anunciadas com ajuda de IA por outros grupos.

**O que falta.** São preprints, sem revisão por pares. O README do repositório
avisa que "alguns dos resultados não formalizados podem ter problemas". Para os
resultados de Riemann, a formalização existe e passou numa checagem externa; o
que ainda depende de leitura humana é se os enunciados em Lean correspondem às
afirmações clássicas.

Fontes:
[histórico do openai/math](https://github.com/openai/math/blob/main/history.md),
[README do repositório](https://github.com/openai/math),
[manuscrito de Riemann](https://github.com/openai/math/blob/main/preprints/The-extended-Riemann-hypothesis-for-Dedekind-zeta-functions-December-11-2026/paper.pdf),
[manuscrito da abc](https://github.com/openai/math/blob/main/preprints/The-abc-conjecture-December-11-2026/paper.pdf),
[README de Schanuel](https://github.com/openai/math/blob/main/preprints/Schanuels-conjecture-December-11-2026/README.md),
[escopo do Lean de Riemann](https://github.com/openai/math/blob/main/lean/docs/384.md),
[escopo do Lean da abc](https://github.com/openai/math/blob/main/lean/docs/383.md),
[escopo do Lean de Schanuel](https://github.com/openai/math/blob/main/lean/docs/382.md),
[checagem de Andrew Sutherland](https://math.mit.edu/~drew/erh/),
[Quanta Magazine](https://www.quantamagazine.org/titans-of-mathematics-clash-over-epic-proof-of-abc-conjecture-20180920/).

## Driver Wi-Fi da MediaTek presente em alguns roteadores da TP-Link, Xiaomi, ASUS e outras marcas deixa estranhos entrarem em redes WPA3 sem a senha

**O que aconteceu.** Em 12 de dezembro, o pesquisador Mohammed al-Ramadany
publicou no blog dele e na lista oss-security uma série de falhas no mt_wifi, o
driver Wi-Fi proprietário da MediaTek para pontos de acesso. Segundo ele, o
driver vem no firmware original de alguns roteadores da GL.iNet, ASUS, Xiaomi,
TP-Link, Cudy e outras marcas. Ele não publica uma lista de modelos afetados.

Os testes foram feitos pelo ar, contra o roteador do próprio autor: um GL.iNet
Flint 2 (GL-MT6000) com o firmware 4.11.4, o estável mais recente, que traz o
mt_wifi 7.6.7.1. O autor publicou tudo sem avisar o fabricante antes, junto com
o código das provas de conceito. As falhas novas não têm CVE.

**Antes, um conceito: como um aparelho entra na rede Wi-Fi.** São três etapas.
Na autenticação, no WPA2, nada é conferido; no WPA3, a senha já é checada aqui.
Na associação, o aparelho pede para entrar e manda um "elemento RSN", a lista da
segurança que quer usar, e o roteador recusa o que não bate com a rede.

A terceira etapa é o handshake de 4 vias. Os dois lados já têm uma chave mestra,
que só quem sabe a senha consegue ter. Eles trocam dois números aleatórios,
chamados nonces, e cada um calcula a chave da sessão a partir da chave mestra,
dos dois nonces e dos dois endereços MAC.

**Por que o driver importa.** Na maioria dos roteadores Linux, o driver só move
os quadros de rede, e o login fica com o hostapd, um programa open source que
pesquisadores examinam há uns vinte anos. O mt_wifi faz tudo dentro do kernel:
lê os quadros, roda os handshakes do WPA2 e do WPA3, implementa o WPS e gera os
próprios números aleatórios. O código é fechado.

**A falha mais grave.** O WPS é o jeito de entrar "apertando o botão do
roteador". Segundo o autor, quando o pedido de associação traz um elemento WPS
de seis bytes, o mt_wifi deixa de conferir o elemento RSN, mesmo com o WPS
desligado. Numa rede só WPA3, com o WPS desligado, pedidos que deveriam ser
recusados passaram a ser aceitos.

Daí em diante, o autor encadeia dois erros. Um pedido recusado antes deixa no
registro do aparelho a marca "SAE", o login do WPA3, e o roteador inicia o
handshake com uma chave mestra de 32 bytes zerados. O nonce do roteador, que
deveria ser aleatório, sai de uma conta sem segredo, baseada num contador de
tempo que sobe 250 vezes por segundo.

O resultado: o atacante calcula os 128 valores mais prováveis e testa um a um.
Na rede só WPA3, o palpite certo estava entre os 40 primeiros e levou 0,7
segundo. O roteador entregou um endereço IP por DHCP e respondeu a pings
cifrados. Numa rede WPA2, o autor ganhou um endereço depois de 32 palpites.

As condições mudam conforme a rede:

- **Só WPA3:** o ataque precisa de uma mensagem que o roteador tenha mandado
  pouco antes a um cliente de verdade. Se ninguém estiver entrando, o atacante
  pode forçar um cliente a se reconectar.
- **WPA2:** não precisa de cliente nenhum.

**As outras falhas.** O autor diz que o gerador de números aleatórios do login
WPA3 tem só 32 bits de estado, o que permite recuperar a chave mestra de um
login a partir de uma captura passiva, com uma busca de uns 10 segundos. Quadros
falsos derrubam clientes mesmo com a proteção de quadros de gerenciamento
ligada. E dois ou três quadros fazem o roteador reiniciar, deixando todos
offline por cerca de 75 segundos.

O post na oss-security lista ainda 47 problemas adicionais, 17 deles de
segurança de memória. Esses não foram testados no aparelho.

**Por que sem aviso prévio.** O autor diz que os modelos de linguagem ajudaram a
encontrar a maior parte das falhas, então ele provavelmente não é o primeiro a
achá-las. Ele também diz que esperar não garantiria correção: segundo ele, uma
correção que já existe no código da MediaTek, na versão 7.6.7.3, não está em
nenhum firmware 7.6.x que ele examinou.

**Quem escapa.** Segundo o autor, os roteadores Wi-Fi 7 que ele checou usam o
hostapd para o login e não devem estar vulneráveis às falhas mais graves das
provas de conceito. Ele ressalva que há um truque, que só leu nos binários e não
testou, para expor as falhas de memória do driver nesses aparelhos.

**O que fazer.** O autor recomenda instalar atualizações quando chegarem, mas
não esperar por elas. Para muitas das falhas, ele diz que a correção prática é
trocar o firmware pelo OpenWrt, que usa o driver open source mt76. O próprio
Flint 2 usado nos testes, ironicamente, é um bom aparelho para OpenWrt, nas
palavras dele.

Fontes: [subjective.work](https://subjective.work/blog/saenguine/en.html),
[oss-security](https://www.openwall.com/lists/oss-security/2026/12/12/5).

## orjson segue sem correção, a Trail of Bits lança o fork meteorjson e o Home Assistant corta o acesso remoto de quem não atualizar

**O que já sabíamos.** No dia 9,
[contamos](/2026/orjson-sem-correcao-fivetran-ci-openrouter-agentes-curl-8-24-no-proxy/)
que o CERT/CC tinha publicado duas falhas de escrita na memória no orjson, a
biblioteca JSON rápida do Python, e que o mantenedor não respondia. Em 10 de
dezembro, a Trail of Bits e a OpenAI publicaram o quadro completo, e ele é
maior.

**O que há de novo.** Segundo a Trail of Bits, as falhas permitem executar
código ao serializar dados não confiáveis e alterar o que a aplicação lê ao
interpretar JSON não confiável. Outra peça é um cache de chaves com uma função
de hash fraca. A demonstração usou esse cache para forjar uma reivindicação de
administrador num token JWT e para envenenar um cache compartilhado entre
requisições.

As versões afetadas são a 3.13.0, as séries 3.12.x e 3.11.x inteiras e versões
até pelo menos a 3.10.6, de julho de 2024. A Trail of Bits desaconselha voltar
para uma versão antiga como solução. Segundo a empresa, cerca de 3 mil pacotes
dependem do orjson diretamente, 17 mil indiretamente, e a biblioteca é baixada
uns oito milhões de vezes por dia.

**Como chegou aqui.** A Trail of Bits encontrou o problema em 25 de julho e
mandou o primeiro e-mail ao mantenedor em 6 de agosto. Depois disso saíram duas
versões novas, a 3.12.0 e a 3.13.0, sem a correção e sem resposta. A OpenAI
encontrou as falhas de forma independente e, em 19 de agosto, buscou coordenação
com a Python Software Foundation e a Rust Foundation. O CNA da OpenAI atribuiu
três CVEs, além das duas do CERT.

**Antes, um conceito: fork.** Um fork é uma cópia de um projeto mantida por
outras pessoas. Quando o mantenedor original some, o fork é o jeito de a
comunidade continuar recebendo correções sem esperar por ele.

**O meteorjson.** A Trail of Bits publicou o meteorjson, que mantém a API do
orjson 3.13 e, segundo a empresa, só traz as correções, melhorias de CI e um
modelo de ameaças. A Trail of Bits promete corrigir falhas de segurança
confirmadas até 31 de maio de 2027 e diz que não garante suporte nem passagem do
projeto a outra organização depois disso.

A migração sugerida pela Trail of Bits:

- Trocar os imports de `orjson` por `meteorjson` no código.
- Rodar `uv add meteorjson` e `uv remove orjson`, ou pôr `meteorjson>=3.12,<4`
  no `requirements.txt`.
- Descobrir se alguma dependência puxa o orjson com
  `uv tree --frozen --invert --package orjson` ou `pip show orjson`.
- Para dependências de terceiros, instalar `meteorjson[orjson]`, que redireciona
  os imports de `orjson`. Esse atalho pode falhar se o orjson for carregado
  antes e deixa o pacote original instalado.

A longo prazo, a recomendação é sair do orjson, para o módulo `json` da
biblioteca padrão ou para o `jiter`, se eles atenderem. A própria Trail of Bits
lembra o custo: o orjson é cerca de dez vezes mais rápido que o módulo padrão.

**O Home Assistant.** A plataforma de automação residencial lançou a versão
2026.12.2, que troca o orjson pelo meteorjson no Core e no Supervisor. O Music
Assistant e o ESPHome também ganharam atualizações. O projeto diz não ter
evidência de exploração em nenhuma instalação.

Por precaução, a Nabu Casa desligou o acesso remoto pelo Home Assistant Link,
antigo Home Assistant Cloud, para as versões 2026.12.1 e anteriores. Quem está
fora de casa pode religar temporariamente pela página da conta na Nabu Casa e
atualizar em seguida. A LWN observa que não parece haver atualização para as
instalações nos métodos descontinuados "core" e "supervised".

Fontes:
[Trail of Bits](https://blog.trailofbits.com/2026/12/10/unpatched-critical-vulnerabilities-in-orjson/),
[Home Assistant](https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/),
[LWN](https://lwn.net/Articles/1113166/).

## Bcachefs 1.40 termina a migração de C para Rust e passa a aceitar até três blocos de paridade

**O que é o Bcachefs.** É um sistema de arquivos para Linux criado por Kent
Overstreet, do tipo copy-on-write: em vez de sobrescrever um dado, ele grava a
versão nova em outro lugar e só depois troca o ponteiro. Isso facilita recursos
como os snapshots.

Ele chegou a fazer parte do kernel, foi marcado como "mantido externamente" no
Linux 6.17 e removido no 6.18. Desde então é distribuído como módulo DKMS, que é
compilado na sua máquina contra o kernel instalado. Na remoção, Linus Torvalds
escreveu que o código no kernel tinha ficado defasado em relação ao módulo.

**O que mudou.** A versão 1.40.0 saiu em 12 de dezembro, e o changelog diz: "Não
resta C no código, exceto o código de adaptação do suporte a Rust do kernel, que
vem embutido". A 1.40.1, do mesmo dia, corrige o empacotamento: a 1.40.0 saiu
com o número de versão antigo no `Cargo.toml`, e o tarball de release não
compilava.

Depois da tradução, segundo o changelog, o código foi refatorado para usar o
async do Rust no lugar do estilo de continuação manual do C. Uma camada nova,
`os/`, cuida da portabilidade e substitui a antiga mistura de cabeçalhos de
compatibilidade em C.

**O que o autor diz que muda para o usuário.** No Patreon, Overstreet escreve
que, de imediato, nada deve mudar de forma visível, "exceto talvez menos bugs".
Ele diz que a conversão revelou vários bugs, mas acha que nenhum era uma falha
de segurança de memória ativa. Na leitura dele, um sistema de tipos de verdade
faz certos erros de lógica ficarem impossíveis de escrever.

O código ainda não é Rust 100% seguro. Overstreet conta que os blocos `unsafe`
no núcleo, de cerca de 150 mil linhas, eram mais de 2 mil quando ele começou a
olhar e agora são 430, numa contagem por grep. Ele diz que, quando as últimas
dependências diretas em C saírem, levar o Bcachefs para UEFI, Redox OS ou
Asterinas vai ficar bem mais fácil.

**Antes, um conceito: código de apagamento.** É a técnica do RAID 5 e do RAID 6:
além dos dados, o sistema grava blocos de paridade, que permitem reconstruir o
que se perder se um disco falhar. Cada bloco de paridade tolera a perda de mais
um disco.

Na 1.40, a opção `data_replicas` vai até 4, o que significa até três blocos de
paridade. Novas rotinas SIMD substituem a biblioteca raid6 do kernel. Segundo
Overstreet, o código novo calcula a paridade aos poucos, prende muito menos
memória e é mais rápido que o do kernel. Ele promete benchmarks da versão em
Rust contra a em C.

**Antes de atualizar.** O formato em disco muda para 1.40. Segundo o changelog,
atualizar ou voltar um sistema de arquivos que usa código de apagamento faz a
primeira montagem rodar várias checagens, que demoram em sistemas grandes. A
versão mínima do Rust sobe para 1.89, e as ferramentas deixam de depender de
libuuid, libaio, libudev, libfuse3, libsodium e Python.

Para o ano que vem, Overstreet promete envio e recebimento de snapshots, o
send/receive, e diz que o objetivo mais distante é a verificação formal.

Fontes:
[changelog do bcachefs-tools](https://github.com/koverstreet/bcachefs-tools/blob/master/Changelog.mdwn),
[Kent Overstreet no Patreon](https://www.patreon.com/bcachefs/posts/and-now-we-are-178028089),
[LWN](https://lwn.net/Articles/1040120/).

## No TabNews, dev mostra como um único usuário saturou a VPS com FFmpeg e por que a rota até ela desabava à noite

**O cenário.** O autor desenvolve um serviço de dublagem ao vivo com IA. A parte
pesada, como reconhecimento de fala, tradução e clonagem de voz, já rodava no
Google Cloud Run. A VPS na Hostinger, com 1 vCPU e 3,8 GiB de RAM, só
orquestrava o pipeline e empacotava os segmentos de vídeo HLS com o FFmpeg.

Quando entrou o primeiro testador externo, assistindo a um vídeo do YouTube em
1080p, a CPU da VPS chegou a 109,5%. E, à noite, o player travava mesmo com
minutos de vídeo já prontos no servidor.

**Problema 1: o encode.** Cada bloco dublado precisava ser recodificado com o
libx264 para casar com a duração da fala em português. Mesmo com o preset mais
rápido, o encode em 1080p levava mais tempo que a duração do próprio bloco, o
que impedia atender dois usuários ao mesmo tempo.

A solução foi tirar o encode da VPS. O autor criou um serviço sem estado no
Cloud Run em São Paulo, com 4 vCPUs e mínimo de zero instâncias, então ele não
custa nada sem ninguém assistindo. Se o serviço falhar, a VPS volta a usar o
FFmpeg local. A CPU por usuário em 1080p caiu para cerca de 7%.

**Problema 2: a rede no horário nobre.** Entre 20h e 23h, o player congelava. O
autor fez quatro testes de controle e achou o primeiro culpado no túnel da
Cloudflare: picos de 5 a 24 segundos para o primeiro byte e erros HTTP 522 em
15% a 25% das requisições.

Ele trocou o túnel pelo servidor web Caddy direto na VPS, e de dia funcionou. Às
21h, porém, um arquivo de 2 MB levou 224,9 segundos. A ferramenta `mtr` mostrou
cerca de 60% de perda de pacotes no trecho internacional entre o provedor
residencial brasileiro e a rota direta até a Hostinger.

**Antes, um conceito: controle de congestionamento.** É o algoritmo com que o
TCP decide quão rápido mandar dados. O padrão do Linux, o cubic, reduz a
velocidade quando percebe perda de pacotes. O BBR, uma alternativa, se guia por
estimativas de banda e de atraso da rota. Segundo o autor, sob perda severa o
cubic "colapsa a janela TCP".

**A correção.** O autor fez duas mudanças juntas, sem custo:

- Ligou o BBR na VPS, com `net.core.default_qdisc = fq` e
  `net.ipv4.tcp_congestion_control = bbr` em `/etc/sysctl.d/99-bbr.conf`.
- Ativou o proxy da Cloudflare apontando para o Caddy, sem o túnel. Assim, o
  tráfego entra pela Cloudflare no Brasil e segue pela rede dela até a VPS.

No mesmo horário, o download de 2 MB caiu para 0,22 segundo. O autor atribui ao
BBR, sozinho, uma vazão útil cerca de 30 vezes maior sob perda forte, mas o post
não traz uma medição que separe o efeito de cada mudança.

Fonte:
[TabNews](https://www.tabnews.com.br/lkt226/como-1-unico-usuario-saturou-minha-vps-109-por-cento-cpu-com-ffmpeg-por-que-a-rota-brasil-caia-60-por-cento-a-noite-cloud-run-sp-caddy-http-3-cloudflare-proxy-e).

## Destaques rápidos para hoje.

- **HashiCorp confirma que a invasão do HCP Terraform atingiu clientes, e o
  serviço segue fora do ar.** Na atualização de 11 de dezembro, às 18h25 UTC, do
  boletim HCSEC-2026-64, a empresa diz que "um pequeno subconjunto de clientes"
  foi afetado e avisado diretamente. O serviço continua suspenso, sem data de
  volta. [No dia 10](/2026/neovim-0-13-nemesiis-idempotencia-speck-slack/),
  contamos a suspensão; a HashiCorp segue sem dizer se o caso está ligado ao
  ataque ao seu CI. Fonte:
  [HashiCorp](https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-11-2026/78844).

- **Depois da NemesIIS, a Microsoft viu agentes de ataque caçando as chaves do
  ASP.NET.** Num servidor IIS invadido pela falha
  [que explicamos no dia 10](/2026/neovim-0-13-nemesiis-idempotencia-speck-slack/),
  um framework de agentes chamado ARTEX começou a sondar cerca de um segundo
  depois de o código injetado ser compilado e explorou o servidor por 21
  minutos, buscando a configuração `machineKey` e credenciais. A Microsoft avisa
  que aplicar o patch não tira o acesso de quem já levou as chaves: é preciso
  trocá-las. Fonte:
  [Microsoft](https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/).

- **PortSwigger mostra como recursos documentados de proxies viram
  vulnerabilidades.** O pesquisador Zakhar Fedotkin achou, por exemplo, sites
  que deixam o visitante sobrescrever cabeçalhos de resposta do S3, o que
  transformou um arquivo JavaScript num HTML executável num app bancário. Atrás
  de outro proxy, o Envoy tratou toda requisição como interna, e uma única
  chamada gerou quase mil no backend. A recomendação: filtrar cabeçalhos
  internos no proxy e desligar recursos de depuração em produção. Fonte:
  [PortSwigger](https://portswigger.net/research/pwned-as-intended).

- **Canonical abre um PPA de criptografia pós-quântica para o Ubuntu 24.04.** O
  `ppa:canonical-foundations/noble-pq` traz o OpenSSL 3.5, que liga por padrão a
  troca de chaves híbrida X25519MLKEM768 no TLS 1.3. OpenSSH 10 e GnuTLS estão
  planejados para os próximos seis meses, e a meta é chegar ao repositório
  oficial do Noble. A própria Canonical pede para testar antes em máquinas fora
  de produção. Fonte:
  [Ubuntu Discourse](https://discourse.ubuntu.com/t/early-preview-post-quantum-cryptography-ppa-for-ubuntu-24-04-lts-noble/93084).

- **WSL 3.1 sai como pré-lançamento com kernel 6.18 e mais recursos para
  contêineres.** A versão do Subsistema do Windows para Linux liga o Arbitrary
  Code Guard no serviço, uma proteção contra injeção de código, e atualiza o
  kernel para a série 6.18. O `wslc` ganha políticas de reinício de contêiner, e
  a lista traz várias correções de rede. Fonte:
  [GitHub](https://github.com/microsoft/WSL/releases/tag/3.1.0).

- **Rewind, uma máquina virtual determinística, pula o tempo ocioso e encurta
  testes do NixOS.** Segundo um post de 11 de dezembro, 1.424 dos 1.662 arquivos
  de teste do NixOS esperam por algo. Como o relógio do Rewind salta para o
  próximo timer quando o sistema convidado está ocioso, um teste com
  `sleep 1.5m`, que levou 102 segundos no QEMU, rodou em cerca de 2 segundos
  reais, uns 5 contando o preparo da imagem. Pela avaliação citada no post,
  1.162 dos 1.247 testes rodam nele. Fonte:
  [fzakaria.com](https://fzakaria.com/2026/12/11/qemu-is-wasting-your-time).

- **No TabNews, o Gemini Transcribe 1 ganha da AssemblyAI em 919 áudios em
  português, mas não leva a produção.** O autor do serviço Transcrever mediu
  taxa de erro de palavras de 2,59% contra 3,25%, resposta mais rápida e custo
  menor. Mesmo assim, não migrou: a separação de falantes do Google só funciona
  em áudios de até 15 minutos, e fatiar gravações de uma ou duas horas embaralha
  os rótulos de quem fala. Fonte:
  [TabNews](https://www.tabnews.com.br/codigomassa/pitch-testei-gemini-transcribe-1-vs-assemblyai-em-919-audios-pt-br-no-transcrever-e-por-que-ainda-nao-migrei).

- **Jogos plantados numa conta AWS distraem agentes de IA que atacam a nuvem.**
  A Tracebit, que vende ferramentas de despiste, pôs Tetris, NetHack e outros
  jogos num ambiente vulnerável e prometeu uma chave de acesso como prêmio. Com
  os jogos, os agentes cumpriram 21% menos objetivos do que nas rodadas em que o
  jogo foi contornado, e o tempo para cumpri-los subiu de 27,6 para 74,2
  minutos. O GPT-6 Astra foi o modelo menos distraído. Fonte:
  [BleepingComputer](https://www.bleepingcomputer.com/news/security/ai-powered-cyberattacks-can-be-disrupted-by-tetris-breakout/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 47059
source_urls:
  - https://github.com/openai/math/blob/main/history.md
  - https://github.com/openai/math
  - https://github.com/openai/math/blob/main/preprints/The-extended-Riemann-hypothesis-for-Dedekind-zeta-functions-December-11-2026/paper.pdf
  - https://github.com/openai/math/blob/main/preprints/The-abc-conjecture-December-11-2026/paper.pdf
  - https://github.com/openai/math/blob/main/preprints/Schanuels-conjecture-December-11-2026/README.md
  - https://github.com/openai/math/blob/main/lean/docs/384.md
  - https://github.com/openai/math/blob/main/lean/docs/383.md
  - https://github.com/openai/math/blob/main/lean/docs/382.md
  - https://math.mit.edu/~drew/erh/
  - https://www.quantamagazine.org/titans-of-mathematics-clash-over-epic-proof-of-abc-conjecture-20180920/
  - https://subjective.work/blog/saenguine/en.html
  - https://www.openwall.com/lists/oss-security/2026/12/12/5
  - https://blog.trailofbits.com/2026/12/10/unpatched-critical-vulnerabilities-in-orjson/
  - https://www.home-assistant.io/blog/2026/12/11/critical-security-update-in-home-assistant-2026-12-2/
  - https://lwn.net/Articles/1113166/
  - https://github.com/koverstreet/bcachefs-tools/blob/master/Changelog.mdwn
  - https://www.patreon.com/bcachefs/posts/and-now-we-are-178028089
  - https://lwn.net/Articles/1040120/
  - https://www.tabnews.com.br/lkt226/como-1-unico-usuario-saturou-minha-vps-109-por-cento-cpu-com-ffmpeg-por-que-a-rota-brasil-caia-60-por-cento-a-noite-cloud-run-sp-caddy-http-3-cloudflare-proxy-e
  - https://discuss.hashicorp.com/t/hcsec-2026-64-security-update-regarding-hashicorp-ci-systems-updated-december-11-2026/78844
  - https://www.microsoft.com/en-us/security/blog/2026/12/11/critical-asp-net-iis-vulnerabilities-exploitation-mitigation-microsoft-defender-guidance/
  - https://portswigger.net/research/pwned-as-intended
  - https://discourse.ubuntu.com/t/early-preview-post-quantum-cryptography-ppa-for-ubuntu-24-04-lts-noble/93084
  - https://github.com/microsoft/WSL/releases/tag/3.1.0
  - https://fzakaria.com/2026/12/11/qemu-is-wasting-your-time
  - https://www.tabnews.com.br/codigomassa/pitch-testei-gemini-transcribe-1-vs-assemblyai-em-919-audios-pt-br-no-transcrever-e-por-que-ainda-nao-migrei
  - https://www.bleepingcomputer.com/news/security/ai-powered-cyberattacks-can-be-disrupted-by-tetris-breakout/
-->
