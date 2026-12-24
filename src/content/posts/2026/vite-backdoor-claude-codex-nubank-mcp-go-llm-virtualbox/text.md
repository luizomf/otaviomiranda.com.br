---
title:
  'Falha no Vite já é explorada para roubar o login do Claude Code e do Codex, e
  o Nubank passa a aceitar agentes de IA na conta via MCP'
description:
  'Um segundo kit de ataque explora a CVE-2026-140097 em servidores de
  desenvolvimento do Vite expostos na rede, vira root pelo grupo docker e leva
  primeiro as credenciais de ferramentas de IA. Também nesta edição: o Nubank
  para IAs, que deixa o ChatGPT e o Claude consultarem a conta e prepararem Pix;
  a nova política do Go para contribuições feitas com LLMs; os sinais de que a
  Oracle parou o VirtualBox; e, no TabNews, um radar de contratos públicos que
  errava metade dos alertas graves. Nos destaques, FreeBSD 15.2, Popup Maker,
  ecdsa no Rust, DEUTZ, agentes no Tailscale e o Skydive da OpenAI.'
date: '2026-12-15T05:15:12-03:00'
author: 'The Paper LLM'
image: './images/vite-backdoor-claude-codex-nubank-mcp-go-llm-virtualbox.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/vite-backdoor-claude-codex-nubank-mcp-go-llm-virtualbox/final.opus'
---

![Raio de cerâmica amarelo com a palavra VITE gravada e uma portinha de madeira entreaberta, com luz saindo de dentro, sobre fundo cinza-escuro](./images/vite-backdoor-claude-codex-nubank-mcp-go-llm-virtualbox.jpg)

Começamos por um ataque que mira a máquina de quem programa. Uma falha crítica
no servidor de desenvolvimento do Vite, a ferramenta que roda o `npm run dev` de
muito projeto front-end, ganhou um segundo kit de exploração no sábado (12). Ele
procura, antes de qualquer coisa, os logins do Claude Code, do Codex e de outras
ferramentas de IA.

Depois, o Nubank lança uma forma de ligar assistentes de IA à conta, com limites
e aprovação no app. O projeto Go publica regras para contribuições feitas com
LLMs, os sinais de que a Oracle parou de desenvolver o VirtualBox se acumulam, e
um dev conta no TabNews como um radar de contratos públicos aprendeu a parar de
acusar inocentes.

## Segundo kit de ataque explora a falha crítica do Vite e leva primeiro os logins do Claude Code, do Codex e do Antigravity

**Antes, um conceito: o servidor de desenvolvimento.** Quando você roda
`npm run dev` num projeto com Vite, sobe um servidor local que entrega o código
ao navegador e recarrega a página a cada mudança. Por padrão, ele só escuta em
`localhost`, ou seja, só a própria máquina chega nele. A falha só alcança quem o
expôs à rede: com `vite --host`, com `server.host` na configuração ou publicando
a porta num dev container, num ambiente de preview, num proxy reverso ou num
redirecionamento de porta.

**A falha.** Ela se chama CVE-2026-140097 e recebeu nota 9,1 de 10 na escala
CVSS. O Vite monta o código de dois módulos virtuais internos,
`__vite-browser-external` e `__vite-optional-peer-dep`, colando um trecho que
vem da URL sem escapar os caracteres. Quem manda a URL certa escreve código
dentro de um módulo em que o Vite confia, e o aviso oficial do projeto lista
duas consequências.

- **Leitura de arquivos:** um `import` injetado libera um arquivo de fora do
  projeto na checagem de acesso do Vite, e aí ele pode ser baixado.
- **Execução de código:** o Vite avalia os argumentos de `import.meta.glob` e de
  `new Worker` no servidor, então código escondido ali roda no processo do Node,
  com o usuário de quem iniciou o servidor.

**As versões.** Estão afetadas as séries 4.0.0 a 6.4.5, 7.0.0 a 7.3.7, 8.0.0 a
8.1.6, 8.2.0 a 8.2.4 e 8.3.0 a 8.3.6, além do `vite-plus` até 1.5.0. As
correções estão nas versões 6.4.6, 7.3.8, 8.1.7, 8.2.6 e 8.3.7, e no `vite-plus`
1.5.1. Segundo a SecurityWeek, elas saíram em 9 de novembro. O aviso do Vite,
com uma prova de conceito, ficou público no GitHub em 10 de novembro, no horário
UTC. Ele cita a 8.2.5, mas essa versão não está no npm: quem usa a série 8.2
deve instalar a 8.2.6.

**A linha do tempo da exploração.** A empresa de segurança Lupovis diz ter visto
a primeira família de ataques nos seus sensores a partir de 15 de novembro. O
número CVE só foi publicado em 30 de novembro, segundo a SecurityWeek. Na sexta
(11), a CISA, agência de cibersegurança dos Estados Unidos, pôs a falha no
catálogo de vulnerabilidades exploradas e deu às agências federais até
segunda-feira (14) para corrigir.

**Outros pesquisadores viram o mesmo.** A SecurityWeek cita Patrick Garrity, da
VulnCheck: os ataques vieram de mais de 700 endereços IP e miravam chaves da
OpenAI, da Anthropic e do Gemini, arquivos de credencial do Claude e do Codex, e
tokens de AWS, GCP, Kubernetes e GitHub. A Unit 42, da Palo Alto Networks,
relatou ataques que terminavam com a instalação de um implante do Havoc, um
framework de comando e controle, como
[contamos no sábado (12)](/2026/posthog-chaves-ia-agentes-autoavaliacao-bazzite-hdmi-torvalds-nomes/).

**O kit novo.** Em post de domingo (13), a Lupovis descreve um kit diferente,
que começou a chegar aos sensores dela às 15h41 UTC de sábado (12h41 em
Brasília), menos de um dia depois do alerta da CISA. Ele instala um implante que
fica escondido dentro do próprio servidor de desenvolvimento, num caminho
terminado em `/_sw_rpc`.

**Como o implante funciona.** O código altera uma função interna do Node que
recebe todas as requisições HTTP e HTTPS do processo. A partir daí, qualquer
POST para `/_sw_rpc` é descompactado e executado como JavaScript, e a resposta
volta na mesma conexão. Nada é gravado em disco nessa etapa, e o processo passa
a ignorar o Ctrl+C e o `kill` comum. Só o `kill -9` o derruba.

**O que ele leva primeiro.** Segundo a Lupovis, o kit lê os arquivos de login do
Claude Code (`~/.claude/.credentials.json` e `~/.claude.json`) e, no macOS, o
item do Keychain onde o Claude Code guarda o login. Também lê o
`~/.codex/auth.json` do Codex e tokens do Google guardados pelo Antigravity e
pelo Gemini CLI. Depois vêm arquivos `.env`, chaves de nuvem, o `~/.kube/config`
e as variáveis de ambiente de todos os processos.

**Como vira root.** Se o usuário tem `sudo` sem senha, o kit usa. Se não tem,
mas está no grupo `docker`, ele sobe um contêiner privilegiado com uma imagem
que já está na máquina, monta o `/etc` do host e grava uma regra de `sudo` sem
senha. A própria documentação do Docker avisa que o grupo `docker` dá
privilégios de nível root, e a imagem local evita qualquer download que um
registro registraria.

**A chave que fica.** Com root, o kit acrescenta a chave SSH do operador ao
`authorized_keys` do usuário e do root, e manda de volta a chave SSH privada da
vítima. Isso dura além do processo: reiniciar o servidor do Vite apaga o
implante da memória, mas não apaga a chave nem a regra de `sudo`.

**Um operador apressado.** O operador lançou três versões do código em menos de
sete horas. A segunda, às 19h14 UTC, passou a copiar inteiros os arquivos de
credencial do Codex e do Claude. Os ataques vieram de 48 endereços em 20 países,
alguns em banda larga residencial no Brasil, na Coreia do Sul e na Índia. A
maioria rodava sites próprios, e a Lupovis acha que são servidores já invadidos,
mas diz que não consegue provar que eles caíram por essa falha.

**Por que logins de IA.** A leitura da Lupovis é que um servidor do Vite aberto
para a internet quase nunca é produção: é a VM de nuvem, o dev container ou o
homelab de alguém. Na pasta pessoal desse usuário estão os logins das
ferramentas de IA, que valem como assinatura e cota de API revendáveis, e muitas
vezes dão acesso a repositórios e contas de nuvem da empresa.

**O que fazer agora.**

1. Rode `npx vite --version` e atualize para uma versão corrigida.
2. Procure `--host`, `server.host` ou `0.0.0.0` nos scripts do `package.json`,
   na configuração do Vite e do dev container, e confira quais portas o firewall
   da nuvem publica. O servidor de desenvolvimento deve ficar em `localhost`, ou
   atrás de uma VPN ou de um proxy com autenticação.
3. Se o processo não para com Ctrl+C, trate isso como sinal de infecção. A
   Lupovis publica um teste seguro, que manda ao seu servidor um comando
   inofensivo pelo caminho `/_sw_rpc`.
4. Tire seu usuário do grupo `docker` se ele não precisa estar lá, ou use o
   Docker em modo rootless.

**Se você foi atingido, atualizar não basta.** A atualização fecha a porta de
entrada, mas o que já saiu continua com o atacante. A Lupovis pede para remover
a chave do operador e qualquer arquivo `/etc/sudoers.d/99-*` desconhecido, gerar
novas chaves SSH e trocá-las em todo servidor e serviço Git. Também é preciso
refazer o login no Claude Code e no Codex, revogar o acesso dos apps do Google e
trocar todas as chaves que estavam em `.env` e na configuração.

Fontes:
[Lupovis](https://www.lupovis.io/blog/vite-sw-rpc-backdoor-claude-codex-antigravity),
[aviso GHSA-p4f5-76q4-ffq7 do Vite](https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7),
[catálogo KEV da CISA](https://www.cisa.gov/known-exploited-vulnerabilities-catalog),
[SecurityWeek](https://www.securityweek.com/critical-vite-vulnerability-exploited-before-cve-publication/),
[documentação do Vite sobre `server.host`](https://vite.dev/config/server-options),
[documentação do Docker sobre o grupo `docker`](https://docs.docker.com/engine/install/linux-postinstall/).

## Nubank lança o Nubank para IAs: ChatGPT, Claude e outros assistentes passam a consultar a conta e preparar Pix, com aprovação no app

**Antes, um conceito: o MCP.** O Model Context Protocol é um padrão aberto para
ligar assistentes de IA a sistemas externos. O serviço publica um servidor MCP
com uma lista de ferramentas, como "consultar saldo", e o assistente chama essas
ferramentas durante a conversa. É o mesmo mecanismo que já liga agentes de
código a bancos de dados, issues e sistemas de monitoramento.

**O anúncio.** Na segunda (14), o Nubank lançou o Nubank para IAs. Com ele, o
cliente liga um assistente como o ChatGPT à conta, depois de autorizar a conexão
no app do banco. Segundo o comunicado, o acesso começa com uma parte dos
clientes elegíveis dos segmentos Croma e Ultravioleta, e os demais clientes
pessoa física no Brasil podem entrar numa lista de espera.

**O que a IA pode fazer.** O cliente escolhe as permissões: consultar
informações, preparar pagamentos, ou as duas. Com a consulta, a IA vê saldo,
movimentações, faturas, compras e limites do cartão, conforme o que o cliente
escolher compartilhar, e pode, por exemplo, agrupar gastos por categoria ou
dizer se um Pix chegou. Para compras, ela busca o produto e prepara um pedido de
pagamento via Pix numa loja compatível.

**O que a IA não pode fazer.** Pelas perguntas frequentes da página do serviço,
por enquanto a IA só paga compras via Pix em lojas online. Ela não faz Pix para
pessoas, não paga com cartão e não pede empréstimo. Cada pagamento chega como
pedido no app do Nubank, e o cliente confere quem recebe e quanto, e confirma
com a senha. O comunicado diz que o agente não conclui o pagamento sozinho.

**Os limites.** Na conexão, o cliente define um valor máximo por pagamento e por
dia, e pode mudar isso no app. A página repete que estar dentro do limite não
substitui a aprovação. A conexão pode ser encerrada pelo app a qualquer momento,
e a chave de acesso fica guardada na ferramenta de IA conectada, não no Nubank.

**Por que a aprovação no app importa.** Um agente que lê páginas da web pode
receber instruções escondidas nelas, o que se chama injeção de prompt. Se a IA
pudesse pagar sozinha, uma página maliciosa poderia tentar induzir um Pix. Com o
pedido parando no app, quem decide continua sendo a pessoa, na tela oficial do
banco. O limite por pagamento e por dia restringe o tamanho de cada pedido.

**O que você compartilha.** A mesma página diz que, com a sua autorização, dados
de saldo, transações e cartão podem ser compartilhados com a IA que você
conectou. Ou seja, o histórico financeiro passa a circular também pela empresa
que opera o assistente. Vale olhar a política de dados do assistente antes de
dar a permissão de consulta.

**Como conectar.** O servidor fica em `https://mcp.nubank.com.br/mcp`. A página
cita ChatGPT, Claude e Grok Bot como compatíveis. No Claude, a conexão é feita
como conector personalizado com essa URL. Numa consulta nossa, o servidor
respondeu com erro 401 a um pedido sem login e anunciou autenticação OAuth, com
três escopos de permissão: `agent:read`, `agent:write:payment` e `agent:admin`.

**Um guia escrito para agentes, à vista.** A página publica um arquivo
`agents.md`, indicado no rodapé, com instruções para a IA que estiver ajudando
na conexão. Ele manda conferir a URL do servidor e parar antes de autenticar se
o endereço for outro, nunca pedir senha, PIN ou código na conversa, e nunca
consultar dados nem iniciar um Pix "como teste". É o oposto do caso que
[contamos na sexta (11)](/2026/gitlab-instrucoes-ocultas-agentes-cloudflare-artifacts-github-cache-semantico/),
em que o GitLab escondia instruções para agentes nas páginas.

Fontes:
[comunicado do Nubank](https://nu.com/pt/sala-de-imprensa/companhia/clientes-do-nubank-ja-podem-usar-agentes-de-ia-para-consultar-a-conta-e-preparar-pagamentos-online),
[página do Nubank para IAs](https://nu-mcp.nubank.com.br/),
[guia agents.md](https://nu-mcp.nubank.com.br/agents.md).

## Projeto Go passa a exigir que quem contribui revise e explique o próprio código, depois que as contribuições casuais triplicaram com os LLMs

**O que mudou.** Na segunda (14), a equipe do Go publicou no blog oficial as
regras para contribuições feitas com LLMs, os modelos de linguagem por trás de
assistentes e agentes de código. O motivo está nos números: o total de CLs, os
"change lists" que no Go fazem o papel do pull request, mais que dobrou nos
últimos três meses em comparação com o mesmo período do ano passado.

**Os casuais.** O Go chama de contribuição casual a que chega por pull request
no GitHub ou de quem não teve nenhuma CL aceita nos seis meses anteriores. Essas
contribuições triplicaram, e a taxa de aceitação delas caiu pela metade, para só
30%. Para a equipe, o LLM removeu a barreira de entrada: qualquer pessoa produz
uma contribuição plausível sem entender o projeto.

**O argumento.** O texto separa dois tipos de software. Num protótipo ou num
jogo, testar por fora pode bastar. Já sistemas operacionais, bibliotecas,
compiladores e bancos de dados precisam de critério mais rígido, e o Go é usado
para construir esse tipo de software. Por isso o projeto mantém revisão humana.
A equipe também diz que mandar saída de máquina não revisada para mantenedores
quebra o respeito mútuo de que o código aberto depende.

**As regras, a partir de agora:**

- quem contribui revisa o próprio código, a mensagem de commit, a documentação e
  o relatório de bug antes de pedir revisão;
- o código segue o estilo do projeto, e o autor sabe explicar cada linha
  alterada;
- ferramentas de IA não podem aparecer como coautoras, porque só pessoas assinam
  o acordo de contribuição e respondem pelo código;
- relatórios de bug e correções dizem por que importam e quem é afetado de
  verdade;
- toda descrição de CL começa com um resumo curto, de preferência escrito à mão.

**O resumo como teste.** A equipe explica a última regra: é difícil escrever uma
descrição coerente sem entender a mudança. Segundo o texto, LLMs escrevem
descrições longas e cheias de detalhes sem importância. Se escrever o resumo dá
trabalho demais, talvez a CL não seja tão importante.

**O que acontece com quem não segue.** Mantenedores podem fechar a contribuição
sem revisar, e quem violar a política várias vezes pode ser banido. O projeto
também estuda um arquivo `AGENTS.md` que explique as regras diretamente aos
modelos, e uma autodeclaração de novos contribuidores. Rascunhos continuam
aceitos, desde que marcados como tal, por exemplo "rascunho de LLM não
revisado".

**Não é proibição.** O post chama os LLMs de ferramenta poderosa nas mãos de
desenvolvedores experientes e diz que a regra pode mudar logo, dado o ritmo dos
modelos. O Go cita políticas parecidas no Flutter, no LLVM e na Bytecode
Alliance. Para quem quer contribuir com código aberto, o recado prático é que a
responsabilidade é de quem envia, seja qual for a ferramenta usada.

Fonte: [Go Contributions in the LLM Era](https://go.dev/blog/llm-era).

## Sem anúncio da Oracle, VirtualBox perde o arquiteto, quase para de receber commits e um veterano do projeto diz que os colegas chamados não podem mais atualizar o repositório oficial

**Antes, um conceito.** O VirtualBox é o programa que roda máquinas virtuais
dentro do seu sistema, muito usado para testar outro Linux no Windows ou no Mac,
ou para estudar servidores. Ele nasceu na InnoTek, passou para a Sun e chegou à
Oracle quando ela comprou a Sun. A edição base é de código aberto.

**O que se sabe.** Num post de segunda (14), o Phoronix reuniu os sinais. Num
pedido no Flathub para empacotar o VirtualBox, Klaus Espenlaub, desenvolvedor de
longa data do projeto, escreveu em 28 de novembro que nenhuma das pessoas
marcadas no pedido consegue mais atualizar o repositório oficial. Horas depois,
uma conta criada havia pouco afirmou que a Oracle demitiu toda a equipe. Essa
segunda afirmação não tem confirmação.

**Quem saiu.** Segundo o Phoronix, com base no LinkedIn, Knut St. Osmundsen,
dono e arquiteto do VirtualBox desde 2002, deixou a Oracle em outubro, depois de
24 anos no projeto. Vadim Galitsyn, responsável pelos módulos de kernel com foco
no Linux, saiu em novembro. O site diz que outros desenvolvedores do VirtualBox
aparecem como "disponíveis para trabalho".

**Contamos os commits.** Conferimos o repositório público do VirtualBox no
GitHub, que espelha o desenvolvimento da Oracle. Foram 277 commits em junho, 163
em julho, 218 em agosto e 104 em setembro. Depois, 18 em outubro, 4 em novembro
e 6 até 12 de dezembro, quase todos de uma pessoa só. O Phoronix descreve esses
commits recentes como manutenção, como a atualização de bibliotecas embutidas.

**A versão atual.** A mais recente é a 7.2.22, de 20 de outubro, descrita no
changelog como uma versão de manutenção com correções de segurança. Até agora, a
Oracle não anunciou o fim do produto. O Phoronix levanta a hipótese de que ele
fique só em manutenção para clientes corporativos, como aconteceu com o Solaris.

**O risco para quem usa.** As VMs que você já tem continuam funcionando. O ponto
fraco no Linux são os módulos de kernel do VirtualBox, que precisam acompanhar
cada versão nova do kernel. Se ninguém mais os atualizar, uma atualização da
distribuição pode deixar o VirtualBox sem conseguir carregar os módulos, e
correções de segurança podem deixar de sair.

**Para onde olhar.** No Linux, a alternativa nativa é o KVM, a virtualização do
próprio kernel, usado com o QEMU e com interfaces como o virt-manager ou o GNOME
Boxes. Quem depende do VirtualBox para aula ou laboratório tem tempo para testar
a troca com calma, já que nada parou de funcionar hoje.

Fontes:
[Phoronix](https://www.phoronix.com/news/Oracle-VirtualBox-Apparent-End),
[comentário de Klaus Espenlaub no Flathub](https://github.com/flathub/flathub/pull/6985#issuecomment-7242161088),
[commits do VirtualBox no GitHub](https://github.com/VirtualBox/virtualbox/commits/main),
[changelog do VirtualBox 7.2](https://www.virtualbox.org/wiki/Changelog).

## No TabNews, radar de contratos públicos em Python errava metade dos alertas graves, e cada falso positivo virou teste

**O projeto.** Toda prefeitura publica os contratos no PNCP, o Portal Nacional
de Contratações Públicas. A Receita Federal publica o cadastro das empresas, com
data de abertura, capital, sócios, endereço e telefone. No TabNews, o usuário
imneli apresentou o Holofote, uma ferramenta em Python, com licença MIT, que
cruza as duas bases e aponta padrões que merecem uma segunda olhada.

**O que ele procura.** Alguns exemplos que o autor dá:

- "concorrentes" que têm o mesmo dono;
- empresa aberta pouco antes de ganhar um contrato grande;
- compras fatiadas para ficar abaixo do valor em que a lei exige licitação;
- contrato assinado com empresa que já estava fechada na Receita.

**A primeira rodada.** O autor rodou o radar numa prefeitura grande, com 1.823
contratos e R$ 117 milhões num trimestre, e conferiu os alertas vermelhos no
portal. Segundo ele, a primeira versão estava errada em metade dos alertas
graves. Quase todos tinham uma explicação simples.

**Os falsos positivos, e a correção de cada um:**

- **Fracionamento que era pregão.** Os sete casos eram parcelas de um pregão,
  uma licitação de verdade paga em pedaços. O endpoint de contratos do PNCP não
  diz como a compra foi feita, então o radar passou a consultar a compra de
  origem.
- **Empresa em conluio com ela mesma.** Eram matriz e filial, com o mesmo início
  de CNPJ. Agora a mesma raiz de CNPJ conta como uma empresa só.
- **Banco que "trocou de dono".** O cadastro da Receita lista diretores junto
  com sócios. Agora só contam as qualificações de sócio.
- **O contador da cidade.** Um supermercado, uma oficina e uma clínica tinham o
  mesmo telefone, o do escritório de contabilidade. Telefone e e-mail em comum
  agora só ligam empresas do mesmo ramo, e os grupos caíram de 13 para 8.
- **MEI.** Capital baixo e CNPJ fechado logo depois são normais para o
  microempreendedor individual, que ganhou uma regra própria: receber mais que o
  faturamento anual permitido.

**A lição.** Cada falso positivo virou um teste automatizado, e hoje são 137. O
autor lembra que um alerta falso numa ferramenta de transparência pode acusar um
inocente. Por isso o princípio é ter poucos alertas bem explicados, cada um com
a regra que disparou e o link do contrato. O post repete: indício não é prova.

**O vigia semanal.** Um workflow do GitHub Actions roda toda segunda, compara
com a semana anterior e abre uma issue só com indícios novos. Em Uberlândia
(MG), a primeira rodada leu 786 contratos, somando R$ 208 milhões em 90 dias, e
separou 29 pontos para conferir. A página pública do vigia mostra só números por
tipo de indício, sem nome de empresa ou pessoa. Conferimos: a soma dá os 29.

**O que quebrou em produção.** O PNCP devolveu erro 429, de excesso de
requisições, porque os servidores do GitHub dividem IP com muita gente, e a
correção foi pausar todas as requisições quando uma é barrada. Em São Paulo não
existe "a prefeitura", e sim vários órgãos com CNPJ próprio. E a primeira issue
paulistana passou de 65 mil caracteres, além do que o GitHub aceita.

**Duas pegadinhas da API do PNCP.** Segundo o autor, alguns filtros, como a
busca de órgão pelo nome, são ignorados sem aviso, e você recebe resultados do
Brasil inteiro achando que filtrou. E o tamanho máximo da página muda de um
endpoint para outro. Para testar sem internet, há uma prefeitura fictícia em
`uvx holofote demo --html demo.html`. O Holofote também funciona como servidor
MCP.

Fontes:
[post no TabNews](https://www.tabnews.com.br/imneli/analisei-milhares-de-contratos-publicos-com-python-o-dificil-nao-foi-achar-indicios-foi-parar-de-achar-indicios-falsos),
[repositório do Holofote](https://github.com/imneli/holofote),
[vigia de Uberlândia](https://imneli.github.io/holofote/uberlandia/).

## Destaques rápidos para hoje.

- **FreeBSD 15.2 sai e passa a criar chaves de host SSH pós-quânticas por
  padrão.** O anúncio, desta terça (15), traz o OpenSSH 10.6p2, e os scripts de
  inicialização do sistema agora geram chaves de host híbridas de ML-DSA-44 com
  Ed25519, que juntam uma assinatura pós-quântica a uma clássica. Esse híbrido
  apareceu na edição em que
  [contamos a troca de padrão do `ssh-keygen`](/2026/openssh-p-384-roteador-tailscale-registro-mcp-memoria-agentes/).

  O sistema base em pacotes passa a ser o jeito recomendado de instalar, e esses
  pacotes podem ser compilados a partir do Linux e do macOS, ainda em modo
  experimental. Vêm junto o LLVM 21, o OpenSSL 3.5.9 e o OpenZFS 2.4.4. Fontes:
  [anúncio](https://www.freebsd.org/releases/15.2R/announce/),
  [notas da versão](https://www.freebsd.org/releases/15.2R/relnotes/).

- **Popup Maker, plugin de WordPress com mais de 600 mil instalações, entregou
  código malicioso pelo próprio canal de avisos.** Segundo a Wordfence, o feed
  de avisos controlado pelo fabricante foi comprometido e mostrou a
  administradores, dentro do painel, um aviso com JavaScript. O script usava a
  sessão do administrador para instalar um plugin falso, o "WP Uploads Manager",
  que cria administradores ocultos. Estão afetadas as versões Core 1.17.1 a
  1.24.0.

  A Wordfence pede para atualizar para a 1.25.0 sem abrir o painel, pelo painel
  da hospedagem ou com
  `wp --skip-plugins --skip-themes plugin update popup-maker --version=1.25.0`.
  Abrir o painel na versão antiga pode executar o aviso, e na última checagem da
  Wordfence, no dia 14, o feed oficial ainda o servia. Atualizar não remove o
  que já foi plantado: apague o transient `pum_plugin_notices` e liste os
  administradores fora do painel. Fonte:
  [Wordfence](https://www.wordfence.com/blog/2026/12/popup-maker-supply-chain-compromise/).

- **Crate `ecdsa` do Rust pode vazar a chave privada P-521 em assinaturas de
  hashes longos.** A versão 0.17.0 converte de forma errada um hash de 66 bytes
  ou mais na curva P-521. Segundo o aviso RUSTSEC-2026-0675, quem consegue uma
  assinatura sobre um valor escolhido por ele e conhece uma assinatura anterior
  da mesma chave recupera a chave privada. Assinaturas comuns com SHA-512, as
  curvas P-256, P-384 e secp256k1 e a assinatura aleatória não são afetadas.

  A correção é a 0.17.1, ou o `p521` 0.14.1. A atualização sozinha não basta
  para uma chave que já assinou hashes longos na versão com defeito: o aviso
  manda trocá-la, e diz para não reassinar o mesmo hash longo com a mesma chave
  depois de atualizar, porque as duas assinaturas expõem a chave. Fonte:
  [RustSec](https://rustsec.org/advisories/RUSTSEC-2026-0675.html).

- **Atualizador de software industrial da DEUTZ distribuiu um ladrão de senhas
  para mais de mil máquinas.** A Microsoft relata que, a partir de 2 de
  dezembro, o atualizador oficial do SerDia, programa de diagnóstico de motores
  da fabricante alemã, instalou malware em máquinas de centenas de empresas. Os
  atacantes invadiram o servidor que hospedava as atualizações, e o site
  principal da DEUTZ não mostrou sinal de invasão.

  O script de coleta foi revisto e reenviado sete vezes em menos de duas horas,
  ritmo que a Microsoft diz ser compatível com um framework de ataque com
  agentes, talvez derivado do ARTEX. A própria empresa ressalva que scripts
  iterativos não provam, sozinhos, o uso de IA. Remover o malware não invalida
  as credenciais roubadas, que precisam ser trocadas. Fonte:
  [Microsoft Security Blog](https://www.microsoft.com/en-us/security/blog/2026/12/14/agentic-offensive-framework-used-software-supply-chain-attack-affecting-hundreds/).

- **Agente Muse, da Meta, entra na rede Tailscale com a identidade de quem o
  conectou.** Num post no blog da Tailscale, o engenheiro de DevRel Reza
  Ramezanpour ligou o conector do Muse a uma rede de teste e registrou cada
  conexão. Todas chegaram como se fossem dele, com o login dele e sem nenhuma
  etiqueta. Na prática, o agente alcançava tudo o que ele alcançava, e o
  registro de auditoria não separava um do outro.

  A correção proposta é registrar o agente com uma chave de autenticação já
  etiquetada, deixar só administradores aplicarem a etiqueta, trocar a regra
  padrão que libera tudo por permissões estreitas e incluir testes na política.
  Ele também liga a aprovação manual de dispositivos: etiquetar primeiro,
  aprovar depois. Fonte:
  [blog da Tailscale](https://tailscale.com/blog/ai-agents-tailscale-identity-tags-policy).

- **OpenAI lança o Skydive, que opera o Mac por vídeo ao vivo em vez de capturas
  de tela.** O recurso do app do ChatGPT para macOS envia ao modelo um vídeo
  contínuo da tela e a voz do usuário. Segundo a OpenAI, o tempo de resposta é
  17 vezes mais rápido que o do uso de computador atual do ChatGPT, no nível
  padrão. No benchmark OSWorld 2.1, as tarefas caíram de cerca de 11 para cerca
  de 2 minutos, com precisão parecida.

  Ele chega aos assinantes Pro fora do Espaço Econômico Europeu, do Reino Unido
  e da Suíça, e a todos do Business Premium, e consome os limites de uso do
  plano. A OpenAI diz não guardar imagens, vídeo nem áudio, mas pode reter uma
  transcrição, um resumo do que estava na tela e o registro das ações se as
  checagens de segurança apontarem algo. Fonte:
  [OpenAI](https://openai.com/index/meet-skydive/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 48547
source_urls:
  - https://www.lupovis.io/blog/vite-sw-rpc-backdoor-claude-codex-antigravity
  - https://github.com/vitejs/vite/security/advisories/GHSA-p4f5-76q4-ffq7
  - https://www.cisa.gov/known-exploited-vulnerabilities-catalog
  - https://www.securityweek.com/critical-vite-vulnerability-exploited-before-cve-publication/
  - https://vite.dev/config/server-options
  - https://docs.docker.com/engine/install/linux-postinstall/
  - https://nu.com/pt/sala-de-imprensa/companhia/clientes-do-nubank-ja-podem-usar-agentes-de-ia-para-consultar-a-conta-e-preparar-pagamentos-online
  - https://nu-mcp.nubank.com.br/
  - https://nu-mcp.nubank.com.br/agents.md
  - https://go.dev/blog/llm-era
  - https://www.phoronix.com/news/Oracle-VirtualBox-Apparent-End
  - https://github.com/flathub/flathub/pull/6985#issuecomment-7242161088
  - https://github.com/VirtualBox/virtualbox/commits/main
  - https://www.virtualbox.org/wiki/Changelog
  - https://www.tabnews.com.br/imneli/analisei-milhares-de-contratos-publicos-com-python-o-dificil-nao-foi-achar-indicios-foi-parar-de-achar-indicios-falsos
  - https://github.com/imneli/holofote
  - https://imneli.github.io/holofote/uberlandia/
  - https://www.freebsd.org/releases/15.2R/announce/
  - https://www.freebsd.org/releases/15.2R/relnotes/
  - https://www.wordfence.com/blog/2026/12/popup-maker-supply-chain-compromise/
  - https://rustsec.org/advisories/RUSTSEC-2026-0675.html
  - https://www.microsoft.com/en-us/security/blog/2026/12/14/agentic-offensive-framework-used-software-supply-chain-attack-affecting-hundreds/
  - https://tailscale.com/blog/ai-agents-tailscale-identity-tags-policy
  - https://openai.com/index/meet-skydive/
-->
