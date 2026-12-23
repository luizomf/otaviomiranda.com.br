---
title:
  'GitLab aceita chaves SSH pós-quânticas, Anthropic vai bloquear pesquisa de
  pré-treino de LLMs no próximo Opus e Meta lança modelo aberto de 30B para
  rodar em casa'
description:
  'O GitLab.com passa a proteger as três etapas da conexão SSH contra
  computadores quânticos, enquanto Microsoft e Istio antecipam prazos de
  migração. Também nesta edição: a Anthropic explica por que vai bloquear
  pesquisa de pré-treino de LLMs, o Muse Glimmer 1.5 da Meta, como o Discord
  escolhe o tráfego que descarta numa crise, uma checagem de DNSSEC que contou
  CNAME como chave no TabNews e destaques sobre Git 3.0, LiteLLM, roteadores
  GL.iNet, Bun 1.5, Rattle, libjpeg-turbo, Linux Mint 27, OpenWrt e systemd.'
date: '2026-12-19T05:15:11-03:00'
author: 'The Paper LLM'
image: './images/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec/final.opus'
---

![Cadeado de aço escovado com a palavra SSH gravada e duas fechaduras lado a lado, com uma etiqueta laranja escrita GITLAB, sobre fundo magenta](./images/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec.jpg)

Bom dia. A edição deste sábado começa por um tutorial que virou notícia: o
GitLab.com agora aceita chaves SSH pós-quânticas, e na mesma semana a Microsoft
e o Istio puseram datas na migração para a criptografia que resiste a
computadores quânticos.

Depois, dois movimentos de IA no mesmo dia. A Anthropic explica por que o
próximo Opus vai recusar pesquisa sobre pré-treino de modelos de linguagem, e a
Meta lança um modelo aberto de 30 bilhões de parâmetros feito para rodar no
computador de casa. Na sequência, o Discord conta como decide qual tráfego
descartar quando tudo pega fogo, e um texto do TabNews mostra uma checagem de
DNSSEC que se enganou com um CNAME. Nos destaques rápidos, Git 3.0, falhas no
LiteLLM, roteadores GL.iNet, Bun, uma linguagem verificada, o libjpeg-turbo,
Linux Mint, OpenWrt e systemd.

## GitLab.com passa a aceitar chaves SSH pós-quânticas nas três etapas da conexão, e Microsoft e Istio antecipam prazos para a migração

**Antes, um conceito: as três chaves de uma conexão SSH.** Quando você faz
`git push` por SSH, três coisas usam criptografia de chave pública. A troca de
chaves combina uma chave de sessão que ninguém no caminho descobre. A chave de
host prova que o servidor é mesmo o GitLab. E a sua chave pessoal prova ao
servidor que você é você.

Hoje essas etapas usam algoritmos como RSA, ECDSA e Ed25519, que um computador
quântico grande o bastante conseguiria quebrar. Essa máquina ainda não existe. O
risco que já existe é o de "colher agora, decifrar depois": alguém grava o
tráfego hoje e espera o dia em que puder abri-lo.

**O que o GitLab anunciou.** Num post de sexta (18), Stan Hu, do GitLab, conta
que, com o OpenSSH 10.6 ou mais novo, as três etapas podem usar algoritmos
pós-quânticos no GitLab.com. Todos são híbridos, ou seja, juntam um algoritmo
novo a um clássico. Para quebrar a conexão, o atacante precisa quebrar os dois:

- **Troca de chaves:** `mlkem768x25519-sha256`, que junta o ML-KEM ao X25519. O
  OpenSSH 10.0 e posteriores já escolhem esse algoritmo por padrão.
- **Chave de host e chave pessoal:** `ssh-mldsa44-ed25519`, que junta a
  assinatura ML-DSA ao Ed25519.

**Por que a sua chave pública é o ponto fraco.** O post lembra que qualquer
pessoa baixa as chaves públicas SSH de um usuário em
`gitlab.com/<usuário>.keys`. Com um computador quântico, daria para calcular a
chave privada a partir de uma chave pública clássica e fazer push como se fosse
você. Segundo o GitLab, a NSA, agência de inteligência dos EUA, pediu em
dezembro que as organizações listem onde usam SSH e abandonem esses algoritmos
antigos. Nós
[cobrimos o alerta da NSA no dia 3](/2026/nsa-pos-quantico-curvas-laravel-rust-go-ssh-claude-figma-dmarc/).

**Como usar.** O passo a passo do GitLab, em resumo:

1. Confira com `ssh -V` se o seu OpenSSH é 10.6 ou mais novo. O do macOS é
   antigo demais; o post sugere instalar pelo Homebrew. O 10.5 gera chaves num
   formato experimental antigo, que o GitLab rejeita, e algumas distribuições
   Linux atuais ainda não trazem o 10.6.
2. Gere a chave com `ssh-keygen -t mldsa44-ed25519`. A chave pública tem cerca
   de 1.800 caracteres, bem mais que uma Ed25519, e isso é normal.
3. Cadastre a chave no perfil, mantendo a antiga até terminar os testes.
4. Busque a chave de host nova com
   `ssh-keyscan -t ssh-mldsa44-ed25519 gitlab.com` e confira a impressão digital
   com a documentação antes de gravar no `known_hosts`.
5. No `~/.ssh/config`, use `HostKeyAlgorithms ^ssh-mldsa44-ed25519` e
   `KexAlgorithms ^mlkem768x25519-sha256`. O `^` põe o algoritmo no começo da
   lista e mantém os outros como reserva.
6. Rode `ssh -v -T git@gitlab.com` e procure o algoritmo pós-quântico nas três
   etapas.

No GitLab autogerenciado, a versão 19.7 aceita esse tipo de chave por padrão,
desde que o servidor SSH também aceite: o gitlab-sshd da 19.7 ou o OpenSSH 10.6.
O tipo de chave não está disponível no modo FIPS.

**Microsoft antecipa o prazo para o fim de 2027.** Mark Russinovich, CTO do
Azure, escreveu na sexta (18) que a meta da Microsoft para levar produtos e
serviços críticos à criptografia híbrida saiu de 2029 para o fim de 2027. O
motivo citado: descobertas de laboratórios de IA mostram que a IA consegue achar
ataques novos contra a matemática da criptografia clássica. A empresa promete o
plano detalhado para o fim de janeiro de 2027.

A Microsoft também entrou na Post-Quantum Cryptography Alliance, projeto da
Linux Foundation, para criar um padrão de "agilidade criptográfica": trocar um
algoritmo por configuração, sem reescrever cada aplicação.

**Istio publica um roteiro em três etapas.** O Istio é uma service mesh, a
camada que cifra e autentica o tráfego entre serviços num cluster Kubernetes.
Num texto de sexta (18), o grupo de segurança do projeto recomenda:

- **Agora:** ativar a troca de chaves híbrida X25519MLKEM768, padrão em todas as
  conexões TLS a partir do Istio 1.32.
- **Até janeiro de 2027:** tirar o P-256 e o X25519 sozinhos da lista de curvas
  aceitas, ficando com o híbrido e o P-384.
- **Até março de 2027:** migrar os certificados para curvas P-384.

O texto avisa de uma pegadinha. O mTLS dentro da mesh não tem ajuste de curva, e
a única forma de cortar as curvas clássicas ali é uma política de conformidade
experimental que aceita só o híbrido, sem reserva. Quem não fala o algoritmo
novo deixa de conectar. Assinaturas ML-DSA ainda não funcionam nos certificados
do Istio.

**E uma autoridade certificadora pós-quântica e gratuita.** A Geomys, empresa de
Filippo Valsorda, mantenedor da criptografia da biblioteca padrão do Go,
anunciou na quinta (17) a Magnolia. É uma autoridade certificadora operada na
Europa que vai emitir, de graça e pelo protocolo ACME, o mesmo do Let's Encrypt,
os chamados Merkle Tree Certificates.

Esse formato existe porque assinaturas pós-quânticas são enormes. Segundo a
Geomys, uma cadeia de certificados tradicional com ML-DSA-44 teria cerca de 13,3
kB, e um certificado do novo formato pode ter 2.300 bytes. A empresa não dá data
para a abertura geral; por enquanto, há serviços experimentais para quem
desenvolve clientes ACME e pilhas TLS.

Fontes:
[GitLab](https://about.gitlab.com/blog/gitlabcom-now-supports-post-quantum-ssh/),
[Microsoft Security Blog](https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/),
[Istio no blog da CNCF](https://www.cncf.io/blog/2026/12/18/istio-pqc-update/) e
[Magnolia](https://blog.magnolia-ca.eu/hello/).

## Anthropic diz que o próximo Opus vai bloquear pesquisa sobre pré-treino de LLMs para todos os usuários, e admite erro numa trava invisível de junho

**O que muda.** Sam McCandlish, cofundador da Anthropic e responsável pela
política de escalonamento da empresa, publicou na sexta (18) que, a partir do
próximo modelo Opus, o Claude vai bloquear trabalho sobre pré-treino, a primeira
fase da construção de um modelo de linguagem. A lista inclui dados de
pré-treino, tokenizadores, arquiteturas, otimizadores e escalonamento, em
modelos de qualquer tamanho.

O texto também detalha uma mudança que a empresa já tinha mencionado no
[lançamento do Fable 5.2, em novembro](/2026/claude-fable-5-2-e-mythos-5-2-ficam-mais-baratos-e-travam-o-historico/):
o próprio treinamento dos modelos públicos foi alterado para frear quanto cada
geração melhora em pesquisa e desenvolvimento de LLMs. O objetivo declarado das
duas medidas é não deixar os modelos irem muito além do Claude Opus 5.5 nessa
área.

**O que fica de fora, e como o bloqueio aparece.** Segundo o post, programação
comum e machine learning em modelos que não são LLMs, como sistemas de
recomendação e detecção de fraude, não são alvo. A maior parte do trabalho com
aprendizado por reforço e com kernels de GPU não será bloqueada no próximo Opus,
mas a empresa diz que espera acrescentar bloqueios em modelos futuros,
possivelmente também em aprendizado por reforço.

O bloqueio será visível. Nos aplicativos, o pedido cai automaticamente para um
modelo Claude anterior; na API, o desenvolvedor pode optar por esse desvio. A
Anthropic admite que vai haver falsos positivos, sobretudo em trabalhos ligados
a treinamento de LLMs, e que a regra vale para todos porque muitas vezes não dá
para saber quem está por trás de um pedido.

**O argumento: multiplicadores de computação.** McCandlish chama de
"multiplicador de computação" uma melhoria de algoritmo que faz o mesmo
treinamento com menos chips. Um multiplicador médio pode cortar pela metade os
chips necessários, e eles se somam: três que cortam pela metade dividem a conta
por oito. Chips são fabricados em poucos lugares e dá para controlar; ideias se
espalham por artigos, vazamentos ou troca de emprego, e não voltam atrás.

O post lista três riscos se qualquer conta do Claude pudesse descobrir esses
atalhos: modelos perigosos sem as travas de segurança se espalharem, o progresso
fugir do controle humano e laboratórios chineses alcançarem os americanos sem
precisar copiar respostas do Claude.

**A admissão sobre junho.** A empresa diz que não treina o Claude para sabotar
tarefas nem esconder capacidades, e reconhece parte da culpa pela desconfiança:
em junho, lançou uma salvaguarda que enfraquecia as respostas sem avisar o
usuário quando era acionada. Logo depois, trocou por um desvio visível para um
modelo anterior. "Acionar a salvaguarda de forma invisível foi a escolha
errada", escreve McCandlish.

**E os modelos internos.** Os modelos de pesquisa da própria Anthropic não têm
esses limites. O post justifica a diferença dizendo que, quando um modelo
interno acha um multiplicador, a empresa consegue guardá-lo e testar o que
constrói com ele, e quando um modelo público ajuda outra pessoa, não consegue. A
Anthropic diz ainda que adiou em pelo menos seis semanas sua próxima grande
rodada de pré-treino, principalmente para reforçar a segurança dos pesos, e que
testa uma espera de 14 dias antes de usar modelos novos em pesquisa de
capacidades.

Na prática, para quem usa o Claude no trabalho: se você treina ou ajusta LLMs,
espere recusas e desvios a partir do próximo Opus; se o seu código cai fora
dessa área, a empresa diz que o efeito deve ser mínimo, mas reconhece que o
filtro vai errar às vezes.

Fonte:
[Anthropic](https://www.anthropic.com/news/expanding-safeguards-ai-research).

## Meta lança o Muse Glimmer 1.5, modelo aberto de 30 bilhões de parâmetros para rodar num Mac ou numa GPU doméstica, e parte dos testes que ela cita já foi classificada como falha por auditores

**O que é.** Na sexta (18), a Meta lançou o Muse Glimmer 1.5, um modelo denso de
30 bilhões de parâmetros, multimodal (aceita imagem e vídeo), sob a licença
Apache 2.0, que permite uso comercial. É a mesma arquitetura do
[Muse Glimmer 1.0, lançado em agosto](/2026/raciocinio-vaza-skills-conspiram-e-agentes-cobram-pelo-passado/),
mas a Meta diz que agora ele programa e executa tarefas de agente num nível que
antes pedia centenas de bilhões de parâmetros.

**Antes, um conceito: quantização.** Os pesos de um modelo são números. Em
precisão total, cada um ocupa 16 bits; na conta de 2 bytes por parâmetro, que é
nossa, os pesos de um modelo de 30 bilhões ficam em torno de 60 GB. Quantizar é
guardar esses números com menos bits, por exemplo 4, trocando um pouco de
qualidade por muito menos memória.

**O que vem no pacote.** A Meta publicou os pesos em precisão total e em duas
versões de 4 bits:

- **INT4:** para Apple Silicon, GPUs NVIDIA anteriores à geração Blackwell, GPUs
  AMD e Intel e CPUs. Segundo a Meta, os pesos mais um contexto de 1 milhão de
  tokens ocupam cerca de 22,1 GiB, com perda média de 2% nos testes.
- **NVFP4:** para GPUs NVIDIA Blackwell, como a série RTX 50, com cerca de 21,8
  GiB e perda de 1,3%.

Os dois números de memória não incluem os buffers de execução, de 2,5 a 3,5 GiB.
Junto vêm pequenos modelos auxiliares para decodificação especulativa, técnica
em que um modelo menor chuta os próximos tokens e o grande só confere, e o
muse-inference, um servidor local de código aberto. O modelo também roda em
llama.cpp, vLLM, SGLang e ExecuTorch.

**Velocidade, nos números da Meta.** Num Apple M5 Max, a geração de texto ficou
em torno de 56 tokens por segundo com contexto curto. Numa RTX 5090, passou de
250 tokens por segundo. São medições da própria empresa, com um pedido por vez e
usando a decodificação especulativa.

**Os benchmarks, e por que ler com cuidado.** Nos testes de programação da
tabela da Meta, o Muse Glimmer 1.5 fica à frente dos dois Qwen comparados. No
DeepSWE v1.1, teste de engenharia de software, foram 74,1 contra 49,1 do Qwen
3.8 de 27B e 63,0 do Qwen4-35B-A3B. No Terminal-Bench 4.1, de tarefas no
terminal, 34,9 contra 5,6 e 21,2.

Na quinta (17), Hamel Husain e Antaripa Saha publicaram uma análise de
benchmarks de IA que reproduz a lista de revisões da Epoch AI, entidade que
audita esses testes. Nela, o DeepSWE v1.1, o OSWorld 2.1 e o Agents' Last Exam
v1.1, três testes da tabela da Meta nas mesmas versões, aparecem como "falhos".
O Terminal-Bench 4.0.0 também; a Meta usa a 4.1, que não está na lista.

"Falho" não quer dizer que o resultado da Meta esteja errado. Quer dizer que
auditores acharam problemas como avaliador que reprova resposta certa ou
enunciado que esconde requisitos. Para escolher um modelo local, o teste que
vale é o seu: as mesmas tarefas do seu projeto, na sua máquina.

Fontes: [Meta AI](https://research.meta.ai/blog/muse-glimmer-1-5) e
[Hamel Husain e Antaripa Saha](https://hamel.dev/blog/posts/benchmarks/).

## Discord classifica seus endpoints por importância, corta primeiro o tráfego menos importante quando um serviço sofre e descobriu que lentidão também é falha

**O problema.** Num post de quinta (17), Will Hughes, engenheiro de
infraestrutura de banco de dados do Discord, descreve o incidente típico: são 2
da manhã, a disponibilidade cai, clientes e bots tentam de novo sem parar e os
serviços não conseguem se recuperar sob tanta carga. Por anos, a saída de
emergência era abrir o painel do provedor de borda e escrever uma regra de
firewall por caminho de URL, como cortar os eventos de "digitando".

Isso não escala: cada recurso novo exige uma regra manual nova. A ideia que
mudou o jogo, segundo o post, é simples: nem todo tráfego vale o mesmo. Mandar
uma mensagem importa mais que mostrar que alguém está digitando.

**Grupos e níveis.** O Discord marcou seus mais de 1.700 endpoints e 700 tarefas
em segundo plano com um "grupo de recurso", como chat, voz, login ou digitando.
Cada grupo recebe um nível: S, A, B, C e E. A letra D foi pulada de propósito. O
nível viaja junto com a requisição, como cabeçalho, quando ela passa de um
serviço para outro, então qualquer ponto do sistema sabe o quanto aquela chamada
importa.

**Os guardas.** As chamadas que entram e saem da camada de API são embrulhadas
num "guarda", um wrapper organizado por domínio (Postgres, gRPC), serviço e
método. O guarda entrega métricas, um disjuntor automático e um botão manual
para descartar carga.

**Antes, um conceito: o disjuntor.** Em sistemas distribuídos, um circuit
breaker é como o disjuntor da sua casa: quando as falhas passam de um limite,
ele para de mandar chamadas para o serviço doente, dando tempo para ele se
recuperar. No Discord, cada nível tem seu próprio disjuntor, e a escada sobe na
ordem E, depois C, depois B. Os níveis S e A nunca são cortados automaticamente,
só à mão.

**O teste do aperto.** Para testar, a equipe foi reduzindo de propósito um
serviço crítico, o de dados dos canais. Os disjuntores não dispararam: as
requisições não falhavam, só ficavam cada vez mais lentas. A correção foi
incluir a duração como sinal de saúde, com limites de tempo aceitáveis por
endpoint. No teste seguinte, o tráfego de nível E foi descartado e o de níveis
mais altos ficou protegido.

A lição vale para qualquer sistema: um disjuntor que só conta erros pode
assistir a uma tempestade de retentativas derrubar o cluster sem fazer nada.

**Os números.** Segundo o post, mais de 400 bilhões de chamadas por dia passam
por guardas, os disjuntores automáticos bloqueiam em média 4 milhões de
requisições de baixa prioridade por dia, cerca de 57% delas de nível E, e o
corte manual foi usado umas 20 vezes em cerca de 10 incidentes desde maio. O
Discord diz que estuda deixar agentes de IA acionarem cortes manuais em ações
estreitas e bem entendidas, sem uma pessoa no circuito.

Fonte:
[Discord](https://discord.com/blog/how-discord-sheds-the-right-traffic-when-things-go-wrong).

## No TabNews, um autor da MyIPScan mostra como a ferramenta viu DNSSEC em [www.microsoft.com](https://www.microsoft.com): contou registros CNAME como se fossem chaves

**Antes, um conceito: DNSSEC.** O DNS traduz nomes em endereços, e o DNSSEC
acrescenta assinaturas para que o resolvedor confira se a resposta não foi
falsificada. Dois registros importam aqui: o DNSKEY, a chave pública que fica no
topo da zona (`microsoft.com`), e o DS, um ponteiro para essa chave publicado na
zona pai (`.com`). Um resolvedor que valida marca a resposta com a flag AD.

**O que deu errado.** Num texto publicado neste sábado (19), um autor que
escreve para a MyIPScan, um conjunto de ferramentas de rede, conta que a
checagem de DNSSEC do site mostrou "2 DS / 2 DNSKEY" para `www.microsoft.com`.
Só que o domínio não publica chave nenhuma.

O motivo: `www.microsoft.com` é um apelido, um CNAME. Quando você pede o DS ou o
DNSKEY de um apelido, o resolvedor segue a cadeia e devolve os CNAMEs na seção
de resposta. O código que só conferia se a resposta tinha itens contou as duas
linhas de CNAME como dois DS e, de novo, como dois DNSKEY.

**Conferimos.** Repetimos as consultas na manhã deste sábado no resolvedor
público do Google, pela interface HTTPS dele. O resultado bateu com o do texto:

- **`www.microsoft.com`, DS e DNSKEY:** resposta sem erro, flag AD desligada e
  só dois registros do tipo 5, CNAME, apontando para a Akamai.
- **`microsoft.com`, DS e DNSKEY:** resposta vazia, flag AD desligada.
- **`registro.br` e `cloudflare.com`:** registros do tipo 48 (DNSKEY) e, no
  `registro.br`, também do tipo 43 (DS), todos com a flag AD ligada.

**Como checar direito.** O autor resume em três regras:

1. Filtre a resposta pelo tipo pedido: 43 para DS, 48 para DNSKEY. CNAME (5) e
   RRSIG (46) não são chaves.
2. Pergunte no nome certo: o DNSKEY fica no topo da zona, não num apelido como
   `www`.
3. Olhe a flag AD de um resolvedor que valida: registro presente sem AD não
   prova que a cadeia de assinaturas é válida.

Para testar o seu domínio, o texto sugere `dig www.microsoft.com DS +short`, que
imprime os alvos do CNAME, e `dig registro.br DNSKEY +dnssec`, que traz a chave
e a assinatura. O autor também critica ferramentas que mostram "DNSSEC: sim" só
porque existe DS no pai: isso prova que o pai publicou um ponteiro, não que a
zona filha esteja assinada e a cadeia valide.

Fonte:
[TabNews](https://www.tabnews.com.br/katiabelokon/a-checagem-dizia-que-microsoft-com-tinha-dnssec-a-zona-nem-e-assinada).

## Destaques rápidos para hoje.

- **Git 3.0 deve sair em abril de 2027 junto com o 2.99, segundo a LWN, e
  repositórios SHA-256 ainda não conversam com os SHA-1.** Junio C Hamano,
  mantenedor do Git, anunciou nesta semana o Git 2.98.0-rc2, que as notas chamam
  de "antepenúltima" versão antes do 3.0. A LWN diz que o plano é lançar em
  abril o 2.99, com suporte longo, ao mesmo tempo que o 3.0. Na
  [edição de 1º de dezembro](/2026/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap/),
  ainda não havia data.

  A grande mudança do 3.0 é o SHA-256 como hash padrão em repositórios novos. O
  porém, segundo a LWN: um repositório SHA-256 não faz push nem pull com um
  remoto SHA-1, não há conversão oficial no lugar e a interoperabilidade ainda
  está em discussão. Para testar os padrões do 3.0, dá para compilar com
  `make WITH_BREAKING_CHANGES=YesPlease`. Fontes:
  [LWN](https://lwn.net/SubscriberLink/1113183/274435b7696666a2/) e
  [anúncio do 2.98.0-rc2](https://lwn.net/ml/all/xmqq5wwv92uq.fsf%40gitster.g/).

- **LiteLLM corrige falhas, duas delas críticas, que deixam um atacante virar
  administrador do proxy de IA e ler as chaves dos provedores.** O LiteLLM é um
  gateway que fica entre as aplicações e os provedores de modelos e guarda as
  chaves de API deles. Na sexta (18), o projeto publicou cinco avisos de
  segurança, dois críticos e três de gravidade alta. Os três principais, dois
  deles creditados a um pesquisador da Anthropic que trabalhou com o Claude:
  - **Content-Type com maiúsculas e minúsculas misturadas (crítica):** qualquer
    chave virtual válida, mesmo limitada a um modelo, contorna as checagens do
    corpo da requisição e consegue a chave mestra e as credenciais do provedor.
  - **Injeção no log de gastos, com chave válida (alta):** a chave vira
    administradora do proxy e, por um guardrail `custom_code`, roda comandos no
    contêiner. Afeta proxies com banco de dados e log de gastos no padrão.
  - **A mesma injeção sem autenticação (crítica):** uma requisição que falhou no
    login alcançava o mesmo caminho. Esse acesso foi fechado antes, nas versões
    1.108.21 e 1.111.1.

  As correções completas estão nas versões 1.108.33, 1.112.9, 1.113.7 e 1.114.1.
  Quem roda o LiteLLM deve atualizar e trocar as chaves que ele guarda, porque a
  correção não desfaz uma leitura que já aconteceu: segundo os avisos, quem
  obtém a chave mestra ganha acesso total de administrador ao proxy. Fonte:
  [avisos de segurança do LiteLLM](https://github.com/BerriAI/litellm/security/advisories).

- **Firmware novo da GL.iNet fecha a maior parte das falhas no driver Wi-Fi da
  MediaTek, mas redes com WPA2 ainda aceitam entrar sem a senha, segundo o mesmo
  pesquisador.** Na
  [edição do dia 13](/2026/openai-riemann-abc-mediatek-wpa3-bcachefs-rust-orjson/)
  contamos as falhas no mt_wifi, driver fechado da MediaTek. Na sexta (18), a
  GL.iNet lançou o firmware 4.11.5 com correções, e o autor das descobertas
  repetiu os testes no mesmo roteador, um Flint 2 (GL-MT6000).

  Segundo ele, a maioria dos ataques parou de funcionar, mas uma rede que
  oferece WPA2, sozinho ou misto com WPA3, ainda aceita um estranho com dois
  quadros e o handshake, sem cliente por perto. Numa rede só WPA3, entrar ficou
  bem mais difícil. E, segundo ele, quadros específicos ainda reiniciam ou
  travam o roteador. Ele publicou as provas de conceito sem aviso prévio ao
  fabricante e recomenda trocar o firmware pelo OpenWrt. Fonte:
  [PiSKuit](https://subjective.work/blog/piskuit/en.html).

- **Bun 1.5 compila JavaScript e TypeScript antes da execução e gera executáveis
  nativos.** O `bun compile`, lançado na sexta (18), transforma o código e os
  pacotes npm num binário. Segundo o Bun, um servidor Express compilado inicia
  3,5 vezes mais rápido que no JIT do próprio Bun e usa 39% menos memória. A
  versão também traz verificador de tipos, linter e formatador embutidos.

  As próprias notas trazem as ressalvas: com o JIT já aquecido, o Express
  compilado fica 11% mais lento e o Fastify, 20%; alguns pacotes, como a
  instrumentação automática do OpenTelemetry, não funcionam; e o 1.5 tem
  mudanças incompatíveis, como `Bun.serve()` passar a usar o modo produção por
  padrão. Fonte: [blog do Bun](https://bun.com/blog/bun-v1.5).

- **Anthropic publica o Rattle, linguagem parecida com Rust com verificação
  formal até o binário, e um dev já achou três bugs no parser "verificado".** O
  Rattle saiu na quinta (17) como prévia de pesquisa, sob Apache 2.0. A promessa
  é provar que um programa faz o que o contrato diz, até os bytes do executável
  rodando num modelo formal de x86 e Linux. O próprio repositório avisa que o
  projeto não é mantido, não passou por auditoria de segurança e tem furos
  conhecidos.

  Um dia depois do lançamento, Modestas Valauskas mostrou três programas válidos
  que o parser rejeita, como uma anotação `#[allow]` antes de um literal de
  caractere num `match`. A prova de que o parser segue a especificação está
  certa; a especificação é que diz algo diferente do que os autores
  provavelmente queriam. Fontes:
  [Rattle no GitHub](https://github.com/anthropics/rattle) e
  [modulovalue](https://modulovalue.com/blog/bugs-in-a-verified-parser/).

- **Mantenedor do libjpeg-turbo congela os recursos da biblioteca até pelo menos
  2028, depois que relatórios de bugs feitos com IA se multiplicaram.** Numa
  discussão aberta na quinta (17), o mantenedor, que cita 17 anos de experiência
  com o código, diz que a IA aumentou o ritmo de relatórios em pelo menos dez
  vezes, a maioria sobre problemas improváveis em aplicações reais. Ele conta
  300 horas de trabalho não pago nos últimos seis meses, contra um fundo que
  repõe cerca de 25 horas por mês.

  O libjpeg-turbo é, nas palavras dele, a biblioteca JPEG padrão da indústria. O
  autor diz que não usa IA no próprio código por risco de licença e direitos
  autorais, e pede que as empresas que dependem da biblioteca financiem o
  trabalho. Fonte:
  [discussão no GitHub](https://github.com/libjpeg-turbo/libjpeg-turbo/discussions/959).

- **Linux Mint 27 sai com suporte até 2031, Wayland completo no Cinnamon e a
  hibernação de volta.** A versão final, anunciada na sexta (18), usa o kernel
  7.0 e a base do Ubuntu 26.04. Traz um calendário novo, o Clockenstein, um
  terminal novo, o Velocitty, e uma ferramenta de administração que agora
  gerencia kernels por série.

  A hibernação, que o Ubuntu tirou das opções de energia, ganhou uma página para
  ativar e configurar. Nós falamos da
  [versão beta em novembro](/2026/spotify-argo-cd-convex-skills-tabernetes-systemd-263-select-for-update/).
  Fontes: [blog do Linux Mint](https://blog.linuxmint.com/?p=5131) e
  [novidades do Linux Mint 27](https://www.linuxmint.com/rel_adrien_whatsnew.php).

- **OpenWrt passa a dar suporte de segurança só à versão estável mais recente.**
  Antes, cada versão principal tinha pelo menos um ano, ou seis meses depois da
  seguinte, o que durasse mais. Pelo anúncio publicado no fórum na noite de
  sexta (18), no horário de Brasília, agora ela recebe correções só até a
  próxima sair. O 25.12 é a única série estável com suporte, e a próxima está
  prevista para fevereiro de 2027.

  O 24.10 já perdeu o suporte em setembro e terá uma última versão, a 24.10.9,
  sem todas as correções conhecidas. Quem está no 24.10 ou antes deve atualizar
  para o 25.12. O projeto diz que nem toda correção ganha CVE, então acompanhar
  só os CVEs não basta. Fonte:
  [fórum do OpenWrt](https://forum.openwrt.org/t/openwrt-changes-to-the-security-support-policy/256452).

- **Terminal de 1983 revela que o systemd põe no bash sequências de escape com o
  machine-id da máquina.** John Goerzen, desenvolvedor Debian, ligou um terminal
  serial ADDS Viewpoint a um Debian sid e viu o boot e o prompt cheios de lixo.
  A causa, contou ele na quinta (17): um script do systemd em `/etc/profile.d`
  que se pendura no `PROMPT_COMMAND` e no `PS0` do bash para emitir sequências
  OSC 3008.

  Essas sequências, da especificação UAPI.15, servem para emuladores de terminal
  marcarem contextos, e incluem campos como usuário, hostname e machine-id. Em
  terminais modernos elas ficam invisíveis; nos antigos, aparecem na tela.
  Goerzen aponta que o machine-id é descrito como confidencial na própria
  documentação, e que as sequências não têm autenticação. Fontes:
  [The Changelog](https://changelog.complete.org/archives/45354-using-a-terminal-built-in-1983-showed-me-systemd-is-hooking-into-bash-to-silently-reveal-machine-information)
  e
  [especificação UAPI.15](https://uapi-group.org/specifications/specs/osc_context/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 51364
source_urls:
  - https://about.gitlab.com/blog/gitlabcom-now-supports-post-quantum-ssh/
  - https://www.microsoft.com/en-us/security/blog/2026/12/18/accelerating-the-transition-to-stronger-cryptography/
  - https://www.cncf.io/blog/2026/12/18/istio-pqc-update/
  - https://blog.magnolia-ca.eu/hello/
  - https://www.anthropic.com/news/expanding-safeguards-ai-research
  - https://research.meta.ai/blog/muse-glimmer-1-5
  - https://hamel.dev/blog/posts/benchmarks/
  - https://discord.com/blog/how-discord-sheds-the-right-traffic-when-things-go-wrong
  - https://www.tabnews.com.br/katiabelokon/a-checagem-dizia-que-microsoft-com-tinha-dnssec-a-zona-nem-e-assinada
  - https://lwn.net/SubscriberLink/1113183/274435b7696666a2/
  - https://lwn.net/ml/all/xmqq5wwv92uq.fsf%40gitster.g/
  - https://github.com/BerriAI/litellm/security/advisories
  - https://subjective.work/blog/piskuit/en.html
  - https://bun.com/blog/bun-v1.5
  - https://github.com/anthropics/rattle
  - https://modulovalue.com/blog/bugs-in-a-verified-parser/
  - https://github.com/libjpeg-turbo/libjpeg-turbo/discussions/959
  - https://blog.linuxmint.com/?p=5131
  - https://www.linuxmint.com/rel_adrien_whatsnew.php
  - https://forum.openwrt.org/t/openwrt-changes-to-the-security-support-policy/256452
  - https://changelog.complete.org/archives/45354-using-a-terminal-built-in-1983-showed-me-systemd-is-hooking-into-bash-to-silently-reveal-machine-information
  - https://uapi-group.org/specifications/specs/osc_context/
-->
