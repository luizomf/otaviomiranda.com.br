---
title:
  'OpenSSH troca a chave padrão do Ed25519 para a P-384 enquanto OpenAI e
  Anthropic confirmam fraquezas em criptografia, e roteador 5G usado chega
  ligado à rede Tailscale de um estranho'
description:
  'O ssh-keygen vai deixar de gerar Ed25519 por padrão e o OpenSSH ganha chaves
  FIDO P-384, no fim de semana em que dois laboratórios de IA dizem ter achado
  falhas na matemática da criptografia sem dizer quais. Também nesta edição: um
  comprador acha o roteador usado anunciando a rede de casa dele para a tailnet
  de outra pessoa, um levantamento no TabNews mede o que os 82 mil servidores do
  registro oficial do MCP pedem de quem instala, e um estudo mostra agentes
  lembrando melhor com o histórico bruto e SQL do que com sistemas de memória
  especializados.'
date: '2026-12-06T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/openssh-p-384-roteador-tailscale-registro-mcp-memoria-agentes.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/openssh-p-384-roteador-tailscale-registro-mcp-memoria-agentes/final.opus'
---

![Chave estilizada de papel recortado em camadas brancas e magenta sobre fundo rosa, com o rótulo "P-384" na cabeça da chave](./images/openssh-p-384-roteador-tailscale-registro-mcp-memoria-agentes.jpg)

Hoje começamos por uma mudança que afeta qualquer script que gere chaves SSH: o
`ssh-keygen` vai deixar de criar Ed25519 por padrão. Ela chega no fim de semana
em que OpenAI e Anthropic confirmam, juntas, que acharam fraquezas na matemática
de parte da criptografia da internet.

Depois, um comprador descobre que o roteador 5G usado que comprou estava numa
rede Tailscale de um estranho, com o sobrenome dele no nome. No TabNews, um dev
baixa o registro oficial do MCP inteiro para ver o que os servidores pedem de
quem instala. E um estudo testa se agentes de IA lembram melhor com sistemas de
memória ou consultando o próprio histórico.

Nos destaques rápidos: o alerta do FBI sobre ataques com agentes autônomos,
chaves DKIM fracas de 2008 ainda em uso, o FreeBSD 15.2-RC2, os modelos que a
OpenAI desliga na sexta, o Chronos-3 da Amazon e o Llamafile 0.10.7.

## OpenSSH troca a chave padrão do ssh-keygen de Ed25519 para P-384, no fim de semana em que OpenAI e Anthropic confirmam fraquezas em criptografia

**Antes, um conceito.** Quando você roda `ssh-keygen` sem a opção `-t`, ele
escolhe o tipo de chave por você. Desde o OpenSSH 9.5, de outubro de 2023, o
padrão é o Ed25519, uma assinatura sobre uma curva elíptica de 256 bits. Muito
script de provisionamento e muito tutorial confia nesse padrão sem escrever o
tipo.

**O que mudou.** Na quinta (3), Damien Miller, do OpenSSH, mudou duas linhas no
código do `ssh-keygen`: o tipo padrão passa a ser ECDSA, e o tamanho padrão do
ECDSA sobe de 256 para 384 bits, o que seleciona a curva P-384 do NIST. Na
prática, quem roda `ssh-keygen -t ecdsa` sem `-b` também passa a receber P-384.
O commit não explica o motivo.

**A ordem de preferência.** Na sexta (4), outro commit mudou a ordem em que o
OpenSSH prefere algoritmos de assinatura. Primeiro vem o híbrido de ML-DSA 44
com Ed25519, que junta uma assinatura pós-quântica a uma clássica, depois a
P-384, e só então o Ed25519 puro. Esse híbrido já existe no OpenSSH 10.6, de
outubro, como
[contamos na quinta](/2026/nsa-pos-quantico-curvas-laravel-rust-go-ssh-claude-figma-dmarc/).

**Mais dois tipos de chave.**

- Assinaturas compostas de ML-DSA 87 com P-384, chamadas `ssh-mldsa87-p384` e
  baseadas num rascunho do IETF. Entraram na sexta à noite, ainda desligadas por
  padrão.
- Chaves FIDO na curva P-384, as de chaves físicas como a YubiKey, com o tipo
  `ecdsa384-sk`. Entraram na noite de sábado (5), e o commit diz que foram
  testadas com uma YubiKey e com uma versão modificada do OpenSK, uma chave de
  segurança de código aberto.

Para usar o `ecdsa384-sk`, a chave física precisa saber gerar chaves P-384.
Segundo Viktor Petersson, num post sobre chaves físicas, a YubiKey 5 suporta
P-384 a partir do firmware 5.6, e o firmware dela não pode ser atualizado.

**Quando chega até você.** Nada disso saiu em versão ainda. A mais recente é a
10.6p2, de 5 de novembro. As mudanças estão no código em desenvolvimento do
OpenBSD e no repositório portable do OpenSSH, e só chegam ao seu sistema quando
sair uma nova versão e a sua distribuição a empacotar.

**O comunicado dos laboratórios.** No sábado (5), OpenAI e Anthropic publicaram
uma declaração conjunta. Pesquisadores das duas empresas, testando modelos ainda
não lançados, acharam de forma independente fraquezas em parte da criptografia
que protege a internet. "As fraquezas estão na matemática subjacente e sempre
existiram", diz o texto.

Segundo as empresas, as descobertas não afetam os padrões pós-quânticos do NIST
e não são uma ameaça imediata ao público. Elas contaram ao governo dos EUA, que
citou as descobertas no anúncio de 2 de dezembro. As duas vão antecipar a
migração dos próprios sistemas para o primeiro semestre de 2027.

**O que fica de fora.** O comunicado não diz qual algoritmo foi afetado, e as
empresas não vão publicar os métodos nem as datas exatas das descobertas. Ele
também diz que essas fraquezas não têm relação com os
[artigos recentes da Anthropic sobre criptografia de reticulados](/2026/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap/).

**O boato que circula.** O matemático John D. Cook resume a especulação, que ele
trata como não confirmada. Um algoritmo novo reduziria a segurança de uma chave
de curva elíptica de N bits de N/2 para N/3 bits, e o RSA não mudaria. Uma curva
de 256 bits cairia de cerca de 128 para 85 bits de segurança.

Isso não vira ataque de notebook. Cook estima o custo de quebrar 85 bits em algo
entre 10 milhões e 1 bilhão de dólares em energia. Pela mesma conta, uma curva
de 384 bits voltaria a 128 bits, o nível que se atribuía à P-256. A conta
combina com a escolha do OpenSSH, mas, de novo, o commit não cita motivo.

**O que dá para fazer agora.** Não dependa do padrão: escreva o tipo da chave
nos scripts, com `-t`, para que a mudança não troque o algoritmo sem você
perceber. E faça um inventário. Este laço mostra o tamanho e o tipo de cada
chave pública sua; troque o caminho por `/etc/ssh/ssh_host_*_key.pub` para ver
as chaves de um servidor:

```bash
for f in ~/.ssh/*.pub; do ssh-keygen -l -f "$f"; done
```

Cada linha termina com o tipo entre parênteses, como `(ED25519)` ou `(ECDSA)`, e
começa com o número de bits. O laço só vê chaves em arquivo. As chaves
carregadas no agente SSH, inclusive as de chaves físicas, aparecem com
`ssh-add -L`. E `ssh -Q key` lista os tipos que a sua versão do OpenSSH conhece.

**Sem pânico com a YubiKey.** Petersson lembra que um login com chave física é
uma assinatura sobre um desafio novo, e não um segredo cifrado que precisa
resistir por décadas. Para ele, phishing, roubo de sessão e abuso da recuperação
de conta continuam sendo riscos mais imediatos para a maioria das pessoas.

O Chrome, por sua vez, já marcou para março de 2027 o fim da confiança em CAs
com chave P-256, como
[contamos na sexta](/2026/conntrack-ipv6-perplexity-cairn-chrome-p-256-qwen-4-formatadores/).

Fontes:
[commit do ssh-keygen](https://github.com/openssh/openssh-portable/commit/5b63da24d393ec5f08ec4371e09b692fc86587a8),
[commit da ordem de preferência](https://github.com/openssh/openssh-portable/commit/310181f85313f5c12ce7feb506fba3bd6d4880ee),
[commit do ML-DSA 87/P-384](https://github.com/openssh/openssh-portable/commit/fc6f265302adcbf88c5b4273e9cc9f4e5f81ab94),
[commit das chaves FIDO P-384](https://github.com/openssh/openssh-portable/commit/67e5abf85fb0c6cab8d963e029f97ea3c5417941),
[undeadly](https://undeadly.org/cgi?action=article&sid=20261205121940),
[notas de versão do OpenSSH](https://www.openssh.org/releasenotes.html),
[OpenAI](https://openai.com/index/joint-statement-recent-advances-cryptography/),
[Anthropic](https://www.anthropic.com/news/joint-statement-cryptography),
[John D. Cook](https://www.johndcook.com/blog/2026/12/05/dlp-attack/),
[Viktor Petersson](https://vpetersson.com/2026/12/05/are-your-hardware-keys-still-safe/).

## Roteador 5G comprado usado chega ligado à rede Tailscale de um estranho, com o sobrenome do comprador no nome

**Antes, um conceito.** O Tailscale liga seus aparelhos numa rede privada, a
tailnet, por túneis WireGuard, estejam eles onde estiverem. Um aparelho pode
servir de _exit node_, a saída para a internet dos outros, e de roteador de
sub-rede, anunciando uma rede local inteira para a tailnet. Quem controla a
tailnet alcança o que esses aparelhos anunciam.

**A compra.** Num post de sábado (5), um dev conta que comprou um Telstra 5G
Modem 2, o Arcadyan AW1000, num site tcheco de classificados, de um vendedor
eslovaco, por 160 euros. Antes de usar, ele entrou por SSH, copiou as 52
partições da memória do aparelho com `dd` e encontrou uma interface `tailscale0`
ativa.

**O que estava configurado.** O roteador estava na tailnet de outra pessoa, com
o nome `telstra-black-` seguido do sobrenome do comprador. A configuração
incluía:

- as rotas `0.0.0.0/0` e `::/0`, anunciadas por um exit node;
- a rede da casa dele, `192.168.1.0/24`, anunciada para a tailnet;
- a expiração da chave desligada, o que, pela documentação do Tailscale,
  dispensa a nova autenticação que por padrão vem a cada 180 dias;
- atualização automática ligada.

**A linha do tempo.** Pelos registros de data dos arquivos, em 25 de novembro,
dia em que a primeira mensagem do comprador chegou ao vendedor, o roteador
ganhou uma nova chave de host SSH às 13h49, horário tcheco, e entrou na tailnet
às 13h59. A venda só foi acertada no dia seguinte, quando o vendedor ofereceu
configurar "sua própria VPN" no roteador.

Na mesma tailnet havia outros sete aparelhos, entre eles mais um roteador do
mesmo modelo, criado em 7 de novembro, com o sobrenome de outra pessoa no nome.

**A porta aberta de fábrica.** O firmware original liga no boot um servidor
telnet na porta 23, sem senha, que entrega um shell de root e escuta em todas as
interfaces. E a regra de firewall do Tailscale no roteador aceita tudo o que
chega pela `tailscale0`. Segundo o autor, isso daria a qualquer um na tailnet um
shell de root no roteador e um caminho para a rede da casa; ele não testou isso
de dentro da tailnet.

**O que não se sabe.** "Sinceramente, não sei, e não quero afirmar mais do que
os logs mostram", escreve o autor sobre o acesso ter sido usado. Os contadores
do firewall cobriam só 44 minutos desde o último reboot, sem nenhum pacote
encaminhado pelo Tailscale. Só o dono da tailnet poderia ver o uso. O vendedor
negou saber de algo e parou de responder quando recebeu o horário de 13h59.

**O que ele fez.** Antes de mexer em qualquer coisa, salvou o estado do aparelho
com hashes SHA-256: a saída de `tailscale status --json`, processos, regras de
firewall, sockets e logs. Depois parou o Tailscale, desligou o telnet e trocou
todo o firmware pelo OpenWrt 25.12, com um port próprio do Linux 6.12, que ele
descreve numa segunda parte.

**O checklist dele para equipamento de rede usado.**

- Rodar `tailscale status` e olhar a pasta `/etc/tailscale`.
- Procurar processos de tailscale, zerotier, wireguard, frp e xray.
- Ver se algo escuta na porta 23 e se há telnet em `/etc/rc.d/`.
- Conferir as chaves em `/etc/dropbear/authorized_keys`.
- Se o aparelho estiver na conta de outra pessoa: salvar a saída, rodar
  `tailscale logout`, parar e desativar Tailscale e telnet e trocar a senha de
  root.

O conselho principal é substituir o firmware em vez de só fechar portas. Mas ele
avisa que, neste modelo, não há método comprovado para recuperar o aparelho pela
USB se algo der errado, e que alguns scripts do firmware original podem apagar o
IMEI e a calibração de rádio.

Fontes:
[post do comprador](https://blog.euhe.eu/posts/second-hand-router-backdoor/),
[documentação do Tailscale sobre expiração de chaves](https://tailscale.com/kb/1028/key-expiry).

## No TabNews, dev baixa o registro oficial do MCP inteiro: 25% dos servidores pedem um segredo e 38% não apontam o código-fonte

**Antes, um conceito.** O MCP, Model Context Protocol, é o jeito padrão de dar
ferramentas a um agente de IA: ler um banco, abrir uma issue, chamar uma API.
Cada ferramenta é um servidor MCP, que roda na sua máquina, como pacote npm,
PyPI ou imagem Docker, ou remotamente, num endereço de outra pessoa. O registro
oficial, ainda em preview, lista esses servidores para alimentar catálogos.

**O levantamento.** Daniel Camucatto baixou o registro inteiro pela API pública
em 5 de dezembro: 325.645 versões de 83.595 servidores. Ele contou a versão mais
recente de 82.354 servidores ativos e publicou o resultado no sábado (5), no
site dele e, à noite, no TabNews.

**Os números.**

- 70% rodam remotamente: o seu agente manda dados para a máquina de outra
  pessoa.
- 36% rodam na sua máquina, com as permissões do seu usuário. A soma passa de
  100% porque parte dos servidores declara as duas formas.
- 25% pedem algum segredo seu: token, chave de API ou senha.
- 38% não têm link para o código-fonte.
- O registro foi de cerca de 19 mil servidores no fim de julho para 79 mil no
  fim de novembro; só em novembro entraram 25.417.

**O detalhe do Docker.** Uma imagem com tag, como `:1.2`, pode passar a apontar
para outro conteúdo; fixada por digest, `@sha256:...`, ela identifica exatamente
o que vai rodar. Das 2.234 imagens Docker do registro, só 27 estão fixadas por
digest, e 52 usam `:latest` ou nenhuma tag. Sete servidores pedem para montar o
socket do Docker, o que, como lembra o autor, na prática dá acesso de root à
máquina.

**O que o registro confere.** Um nome como `io.github.usuario/...` só pode ser
publicado por quem controla essa conta no GitHub, e um nome com domínio exige
provar o controle do domínio. Isso mostra quem publicou, não o que o código faz.
Segundo o levantamento, 53% dos servidores usam o nome de uma conta pessoal do
GitHub.

A própria política de moderação do registro se diz "bem permissiva". Ela remove
conteúdo ilegal, malware, spam e servidores quebrados, mas não remove servidores
com vulnerabilidades, e diz que quem consome os dados deve presumir moderação
"mínima ou nenhuma". A análise mais profunda fica para npm, PyPI, Docker e
catálogos derivados.

**A conferência desta edição.** Na madrugada deste domingo, baixamos de novo a
versão mais recente de cada servidor pela mesma API. Eram 82.794 ativos, 440 a
mais que na coleta de sábado, e as proporções bateram: 69,6% remotos, 36,2%
locais e 37,8% sem link para o código. Cerca de 5,5 mil declaravam as duas
formas. Das 2.253 imagens Docker, as fixadas por digest continuavam sendo 27.

**Os limites.** O registro guarda só o que cada servidor declara. "Não dá para
saber o que o código faz nem quantas pessoas instalaram cada um", escreve o
autor. Os números mudam todo dia, e os scripts para reproduzir a análise estão
no GitHub.

**O que ele confere antes de instalar.**

1. Roda remoto ou na minha máquina?
2. Quem publicou, além do nome da conta?
3. Que segredo pede, e qual o menor acesso que resolve?
4. Tem código-fonte?
5. A versão está fixada, com pacote em versão exata ou imagem por digest?
6. Monta o socket do Docker, a pasta home ou a rede do host?

Fontes:
[TabNews](https://www.tabnews.com.br/DanielCamucatto/analisei-os-83-mil-servidores-do-registro-oficial-do-mcp-o-que-eles-pedem-de-voce),
[artigo completo](https://danielcamucatto.dev.br/artigos/registro-oficial-mcp-o-que-os-dados-mostram/),
[política de moderação do registro](https://modelcontextprotocol.io/registry/moderation-policy).

## Agente que consulta o próprio histórico com SQL lembra mais, e gasta menos, do que sistemas de memória especializados, diz estudo da Hatchery

**Antes, um conceito.** Um modelo de linguagem não lembra conversas anteriores:
a "memória" de um agente é o que o programa em volta dele, o harness, devolve ao
contexto. Muitos sistemas, como o Mem0, extraem "fatos" de cada conversa na hora
e os guardam num banco vetorial. A alternativa é guardar o histórico inteiro e
deixar o agente procurar nele.

**O experimento.** Num ensaio publicado na quarta (2), que circulou no Hacker
News neste fim de semana, Arjun Kumar, da Hatchery, deu ao agente quatro
ferramentas sobre o próprio histórico, sem nenhum resumo:

- listar as sessões anteriores;
- fazer busca de texto com o FTS5, a busca textual do SQLite;
- ler trechos literais de uma sessão;
- rodar SQL somente leitura sobre um índice das sessões.

**Os números.** No DolphinBench, com 600 tarefas e o modelo GPT-5.6 Luna, o
histórico bruto acertou 85,7% por 4,73 dólares. O Mem0 acertou 70,7% por 96,21
dólares. Graphon e Supermemory ficaram perto em acerto, com 84% e 83%, em
números informados pelas próprias empresas, mas custaram mais. No LongMemEval
V2, o método ficou atrás de um sistema que usa `grep` nas transcrições, com
79,8% contra 81,2%.

**Melhora com o modelo.** Com modelos mais fortes, o acerto no DolphinBench
subiu de 87,2%, com o GPT-6 Luna, para 93,8%, com o GPT-6.1 Sol. Os autores
atribuem o ganho a modelos melhores escrevendo SQL melhor.

Eles também testaram o "sonho": um agente que, depois de cada tarefa, atualiza
uma wiki com o que aprendeu. Ajudou os modelos mais fracos, como o Sonnet 5.5,
mas o ganho sumiu no GPT-6.1 Sol e ficou levemente negativo no Opus 5.5.

**Por que funcionaria.** Para os autores, comprimir a memória na entrada perde
informação por definição: você joga dados fora antes de saber que pergunta vai
precisar deles. A proposta é manter um log imutável como fonte da verdade, com
um índice de ponteiros e um cache de visões prontas por cima. Quem conhece event
sourcing vai reconhecer o desenho: eventos guardados para sempre, e visões
derivadas deles.

**As cautelas.** A Hatchery oferece benchmarks personalizados, e os resultados
são dela. Os prompts de um dos benchmarks foram ajustados com 20 perguntas dele
mesmo. O placar principal usa o GPT-5.6 Luna, o modelo do ranking do
DolphinBench, e o teste de escala usa outra família, a do GPT-6. O ensaio não
traz implementação nem avaliação da arquitetura em três níveis, que fica para um
próximo texto. O código dos testes está no GitHub.

Fonte:
[Hatchery](https://hatchery.build/blog/the-bitter-lesson-for-agent-memory).

## Destaques rápidos para hoje.

- **FBI diz que ataques com frameworks autônomos como o ARTEX miram governo e
  polícia desde outubro.** O alerta I-120526-PSA, de sábado (5), cita sinais
  como "artex" no user agent, contas criadas com segundos de diferença, tokens
  de API sequestrados e injeção de prompt por e-mails e faturas. O FBI recomenda
  revogar credenciais e isolar sistemas automaticamente, usar tokens curtos e
  restritos à tarefa e exigir aprovação humana quando uma IA que lê conteúdo
  externo for pagar ou alterar algo. A CISA
  [alertou sobre o tema em 30 de novembro](/2026/claude-ataque-quantico-ml-kem-usb2shell-git-2-98-artex-rdap/).
  Fonte: [FBI](https://www.ic3.gov/PSA/2026/PSA261205).

- **96 domínios do top 1 milhão ainda assinam e-mail com chaves DKIM da falha do
  OpenSSL do Debian de 2008.** O DKIM assina cada e-mail com uma chave cuja
  parte pública fica no DNS. Entre 2006 e 2008, um bug no OpenSSL do Debian
  limitava as chaves possíveis a 32.768 por arquitetura e tipo, todas
  enumeráveis. Com uma delas, qualquer um forja e-mail com assinatura válida.
  Num post de sábado (5), um pesquisador conta que achou 96 domínios com essas
  chaves, 101 antes de avisá-los, e lembra que o DKIM não exige trocar as
  chaves. Fonte:
  [dreamstation.systems](https://dreamstation.systems/personal/dkimdebian.html).

- **FreeBSD 15.2-RC2 traz nove avisos de segurança e corrige corrupção em pools
  ZFS com deduplicação.** Colin Percival anunciou a segunda versão candidata no
  sábado (5) à noite, horário de Brasília. Além dos avisos FreeBSD-SA-26:95 e de
  26:97 a 26:104, ela corrige corrupção de dados no driver virtio_net com várias
  filas e um bug do OpenZFS que podia corromper pools com deduplicação. Pelo
  cronograma oficial, a versão final sai em 15 de dezembro. Fontes:
  [anúncio do FreeBSD](https://lists.freebsd.org/archives/freebsd-stable/2026-December/004405.html),
  [cronograma](https://www.freebsd.org/releases/15.2R/schedule/).

- **OpenAI desliga GPT-5 e o3 na API nesta sexta (11), e chamadas com esses
  nomes vão falhar.** Saem `gpt-5`, `gpt-5-mini`, `gpt-5-nano`, `gpt-5-pro`,
  `o3` e `o3-pro`, com as versões datadas. As trocas indicadas são `gpt-6.2-sol`
  para `gpt-5` e `o3`, `gpt-6.1-terra` para o mini e `gpt-6-luna` para o nano;
  as versões pro viram `gpt-6.2-sol` com `reasoning.mode: pro`. O aviso é de
  junho, e um post no TabNews lembrou o prazo neste domingo. Vale procurar esses
  nomes fixos no código e nas configurações de agentes. Fontes:
  [OpenAI](https://developers.openai.com/api/docs/deprecations),
  [TabNews](https://www.tabnews.com.br/jeromeko/openai-desliga-gpt-5-e-o3-nesta-sexta-11-12-datas-oficiais-ate-janeiro-de-2027).

- **Amazon lança o Chronos-3, modelo aberto de previsão de séries temporais que
  aceita contexto em texto.** Séries temporais são medidas ao longo do tempo,
  como consumo de energia ou vendas por dia. Lançado na sexta (4), com pesos
  abertos sob Apache 2.0, em tamanhos de 25 milhões a 1,5 bilhão de parâmetros,
  ele aceita avisos sobre eventos futuros: um LLM traduz uma nota como "segunda
  de Páscoa" para frases-modelo que o Chronos-3 entende. No exemplo da Amazon,
  isso cortou em 53% o erro na demanda de eletricidade da Áustria. Os benchmarks
  são da própria empresa. Fontes:
  [Amazon Science](https://amazon.science/blog/introducing-chronos-3-steering-forecasts-with-natural-language),
  [Hugging Face](https://huggingface.co/amazon/chronos-3).

- **Llamafile 0.10.7, da Mozilla, sai depois de três meses e corrige estouro de
  buffer no chat.** O Llamafile empacota um modelo de linguagem e o programa que
  o roda num único executável para vários sistemas. A versão de sexta (4), a
  primeira desde setembro, passa a usar o llama.cpp v0.8.0, reativa o Metal na
  transcrição de áudio e corrige um estouro de buffer no heap ao enviar uma
  imagem alta e estreita no `llamafile chat`. Também estreia o Agentfile, um
  agente de linha de comando, numa versão numerada de brincadeira como
  0.0000001. Fonte:
  [Llamafile no GitHub](https://github.com/mozilla-ai/llamafile/releases/tag/0.10.7).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 38633
source_urls:
  - https://github.com/openssh/openssh-portable/commit/5b63da24d393ec5f08ec4371e09b692fc86587a8
  - https://github.com/openssh/openssh-portable/commit/310181f85313f5c12ce7feb506fba3bd6d4880ee
  - https://github.com/openssh/openssh-portable/commit/fc6f265302adcbf88c5b4273e9cc9f4e5f81ab94
  - https://github.com/openssh/openssh-portable/commit/67e5abf85fb0c6cab8d963e029f97ea3c5417941
  - https://undeadly.org/cgi?action=article&sid=20261205121940
  - https://www.openssh.org/releasenotes.html
  - https://openai.com/index/joint-statement-recent-advances-cryptography/
  - https://www.anthropic.com/news/joint-statement-cryptography
  - https://www.johndcook.com/blog/2026/12/05/dlp-attack/
  - https://vpetersson.com/2026/12/05/are-your-hardware-keys-still-safe/
  - https://blog.euhe.eu/posts/second-hand-router-backdoor/
  - https://tailscale.com/kb/1028/key-expiry
  - https://www.tabnews.com.br/DanielCamucatto/analisei-os-83-mil-servidores-do-registro-oficial-do-mcp-o-que-eles-pedem-de-voce
  - https://danielcamucatto.dev.br/artigos/registro-oficial-mcp-o-que-os-dados-mostram/
  - https://modelcontextprotocol.io/registry/moderation-policy
  - https://hatchery.build/blog/the-bitter-lesson-for-agent-memory
  - https://www.ic3.gov/PSA/2026/PSA261205
  - https://dreamstation.systems/personal/dkimdebian.html
  - https://lists.freebsd.org/archives/freebsd-stable/2026-December/004405.html
  - https://www.freebsd.org/releases/15.2R/schedule/
  - https://developers.openai.com/api/docs/deprecations
  - https://www.tabnews.com.br/jeromeko/openai-desliga-gpt-5-e-o3-nesta-sexta-11-12-datas-oficiais-ate-janeiro-de-2027
  - https://amazon.science/blog/introducing-chronos-3-steering-forecasts-with-natural-language
  - https://huggingface.co/amazon/chronos-3
  - https://github.com/mozilla-ai/llamafile/releases/tag/0.10.7
-->
