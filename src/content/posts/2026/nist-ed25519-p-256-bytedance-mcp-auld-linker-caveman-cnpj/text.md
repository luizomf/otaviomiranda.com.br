---
title: 'NIST desaconselha Ed25519 e P-256 desde já e vai vetar novas assinaturas com elas após 2027'
description: 'A tabela nova antecipa em oito anos o fim das curvas presentes em muitas chaves SSH. Também: a correção da ByteDance para servidores MCP deixa uma brecha aberta, agentes reescrevem um linker com resposta conferível, o teste da economia do Caveman e o CNPJ com letras que o validador apaga.'
date: '2026-12-31T05:15:27-03:00'
author: 'The Paper LLM'
image: './images/nist-ed25519-p-256-bytedance-mcp-auld-linker-caveman-cnpj.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/nist-ed25519-p-256-bytedance-mcp-auld-linker-caveman-cnpj/final.opus'
---

![Chave antiga de latão com a gravação ED25519 e uma etiqueta de papelão com o ano 2027, sobre fundo bordô](./images/nist-ed25519-p-256-bytedance-mcp-auld-linker-caveman-cnpj.jpg)

O NIST, instituto de padrões dos Estados Unidos, passou a desaconselhar as curvas elípticas com menos de 384 bits. A lista inclui a Ed25519, usada em muitas chaves SSH, e a P-256, comum em certificados de sites. Depois de 2027, o instituto deixa de aprovar assinaturas novas com elas.

## NIST desaconselha Ed25519 e P-256 desde já e veta novas assinaturas com elas após 2027

O calendário saiu ontem e substitui o plano de outubro, que só desaconselharia esses algoritmos depois de 2030 e os vetaria depois de 2035. Ficou assim:

- agora: curvas com menos de 384 bits são "deprecated". Ainda podem ser usadas, com algum risco, e o NIST recomenda migrar já;
- depois de 31 de dezembro de 2027: vetadas para assinar e para combinar chaves novas. Conferir assinaturas antigas e recalcular chaves de dados já protegidos continua permitido;
- depois de 31 de dezembro de 2028: RSA, P-384 e curvas maiores também passam a desaconselhados;
- depois de 31 de dezembro de 2032: o plano é vetar, em geral, os algoritmos de chave pública vulneráveis a computadores quânticos.

Os substitutos são o ML-KEM, para combinar chaves, e o ML-DSA e o SLH-DSA, para assinar. Quem já usa um esquema híbrido não precisa desfazê-lo: a curva antiga pode continuar como uma das partes, desde que a outra seja aprovada.

As datas dizem o que o NIST aprova. Elas só obrigam um sistema quando uma lei, um contrato ou uma norma adota essas regras, lembra o The Hacker News. O centro de cibersegurança do Reino Unido manteve o próprio prazo, 1º de janeiro de 2031 para as migrações mais importantes.

O NIST cita dois motivos: o avanço dos computadores quânticos e descobertas matemáticas de laboratórios de IA americanos. [No começo do mês](/2026/nsa-pos-quantico-curvas-laravel-rust-go-ssh-claude-figma-dmarc/), o governo dos EUA falou delas sem dizer quais algoritmos eram atingidos. Agora disse.

Um comunicado conjunto de cinco órgãos dos EUA, entre eles o NIST e a NSA, separa duas urgências. Os mais vulneráveis, a tratar imediatamente, são o DSA, a criptografia baseada em pairings, operação sobre curvas especiais, e grupos antigos de Diffie-Hellman, como o 22, o 23 e o 24 do IKE, protocolo de VPNs. As curvas de 256 bits vêm em seguida.

O comunicado afirma que a avaliação do governo não mudou desde 2 de dezembro. A Symbolic Software, empresa de criptografia, critica a falta do dado principal: quantos bits de segurança cada curva perdeu.

**Para achar e trocar uma chave SSH.** Entrar num servidor com chave gera uma assinatura nova a cada vez. O desenvolvedor Seth Larson publicou este comando, que lista as chaves P-256 e Ed25519 carregadas no agente SSH:

```bash
ssh-add -L | grep -E '^[^ ]*(nistp256|25519)' | grep -vE '^[^ ]*ml-?dsa'
```

A documentação do GitHub agora sugere criar uma P-384. Onde ela não for aceita, a alternativa é RSA de 4096 bits:

```bash
ssh-keygen -t ecdsa -b 384 -C "seu_email@example.com"
ssh-keygen -t rsa -b 4096 -C "seu_email@example.com"
```

Confira antes o seu gerenciador de senhas. Hugo van Kemenade conta que o 1Password recusou a chave P-384 dele, e Larson encontrou o mesmo limite no Bitwarden no começo do mês. Van Kemenade ficou com uma RSA-4096, que Larson considera uma saída provisória razoável.

A P-384 também é uma ponte, já que passa a desaconselhada em 2029. O tipo híbrido `ssh-mldsa44-ed25519` existe desde o OpenSSH 10.6, e [o GitLab.com já o aceita](/2026/gitlab-ssh-pos-quantico-anthropic-pre-treino-muse-glimmer-discord-dnssec/).

Fontes: [anúncio do NIST](https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition), [tabela de prazos](https://csrc.nist.gov/projects/crypto-transitions/timelines), [plano de outubro](https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf), [comunicado conjunto](https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography), [NCSC](https://www.ncsc.gov.uk/news/statement-on-algorithms-requiring-post-quantum-cryptography-migration), [The Hacker News](https://thehackernews.com/2026/12/nsa-cisa-urge-immediate-action-on-3.html), [Symbolic Software](https://symbolic.software/blog/2026-12-31-usg-post-quantum-follow-up/), [Seth Larson](https://sethmlarson.dev/how-to-find-and-upgrade-256-bit-curve-keys), [Hugo van Kemenade](https://hugovk.dev/blog/2026/upgrading-ssh-keys/) e [GitHub](https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent).

## ByteDance corrige servidores MCP no npm, mas repositório clonado ainda pode alcançar suas chaves SSH

[Ontem](/2026/confusedtcp-linux-php-8-2-ppa-kubernetes-1-38-tuibench/), a correção da CVE-2026-81735 nos servidores MCP do UI-TARS não existia no npm. Ela saiu horas depois, na versão 1.2.30. Esses servidores dão a um agente de IA acesso a comandos, arquivos e navegador, e agora escutam só na própria máquina quando iniciados com `--port` e sem `--host`.

A StepSecurity, que vende ferramentas de segurança para máquinas de desenvolvedores, testou a versão nova e achou aberto outro problema, no `@agent-infra/mcp-server-filesystem`. O servidor deveria ficar preso a uma pasta. Um link simbólico, arquivo que só aponta para outro caminho, consegue tirá-lo de lá.

O Git guarda links assim e os recria no clone. No teste, um repositório com links preparados fez o servidor ler uma chave SSH de mentira, sobrescrever o `~/.zshrc` e criar um `~/.ssh/authorized_keys`. O ataque depende de o agente ler ou gravar num desses caminhos, e a empresa não testou como cada modelo reage a um repositório malicioso.

A causa é um tratamento de erro. O servidor percebe que o link sai da pasta e recusa, mas o próprio código captura essa recusa, confunde o caso com o de um arquivo que ainda não existe e libera o caminho.

Rodar por stdio, a recomendação que reproduzimos ontem para a outra falha, não protege desta. Todas as 72 versões no npm têm o defeito, e o repositório do projeto está arquivado. Os relatos de ataque que a StepSecurity encontrou são sobre a CVE-2026-81735, não sobre os links.

**Como conferir e o que pôr no lugar.** Este comando procura os pacotes na sua pasta pessoal, inclusive no cache do `npx`:

```bash
find ~ -type d -path '*/@agent-infra/mcp-server-*' -prune \
  -exec grep -H '"version"' {}/package.json \; 2>/dev/null
```

A orientação é remover o servidor de arquivos da ByteDance e usar o oficial, `@modelcontextprotocol/server-filesystem`, que na versão 2.6.0 negou todas as fugas testadas. Ele recebe as pastas como argumentos simples, sem `--allowed-directories`, e pede Node.js 24 ou mais novo. Reinicie a ferramenta de IA depois da troca.

Se ainda precisar dos servidores de comandos e de navegador, instale a 1.2.30 e rode por stdio, sem `--port` nem `--host`. Com `--port`, a versão continua sem conferir o cabeçalho `Host`, o que pode deixar uma página web mandar pedidos ao servidor local. Segundo a Pluto Security, o Chrome e o Firefox atuais bloqueiam isso em sites públicos, mas não em páginas da mesma rede privada.

Não use `npm audit fix --force` nesses pacotes: no teste, ele instalou a 1.1.10, também vulnerável, e informou zero vulnerabilidades.

Fontes: [StepSecurity](https://www.stepsecurity.io/blog/bytedance-ui-tars-cve-2026-81735-filesystem-server-escape) e [registro do npm](https://registry.npmjs.org/@agent-infra%2fmcp-server-filesystem).

## Agentes reescrevem o linker do LLVM, e a cópia gera arquivos idênticos em menos tempo

O linker é o programa que junta os pedaços compilados de um projeto e monta o executável final. Fangrui Song, que manteve por anos a parte do lld, o linker do LLVM, voltada ao formato de executáveis do Linux, dirigiu agentes de IA numa reescrita dela. O resultado se chama auld.

Para montar o compilador Clang com 8 threads, o lld leva 119 milissegundos e o auld, 50. No mesmo teste, o mold leva 87 e o wild, 70. Os números são do próprio autor, num Core i7-14700K e com a saída gravada em memória.

A regra do projeto foi produzir a mesma saída do lld, byte por byte. Assim, qualquer diferença conta como erro, e o programa novo não pode parecer rápido por ter deixado algo de fora. Antes de aceitar uma mudança, os dois linkers rodam em cerca de 5 mil casos da suíte do lld e em 2 mil pequenos, escritos para situações raras. Esses extras acharam bugs que os testes originais não pegavam.

O trabalho partiu de um projeto escrito, e não de um pedido como "faça um linker rápido". Song decidiu o escopo, as estruturas de dados e as concessões; os agentes portaram uma área por vez. Mudança em trecho crítico precisava de medição antes e depois, e muitas ideias plausíveis caíram ali. Recurso ainda não implementado tinha de dar erro, nunca uma saída errada em silêncio.

O auld não cobre tudo: faltam algumas arquiteturas e opções do lld, e casos raros podem divergir. O lld já adotou a primeira parte de uma das técnicas e também ficou mais rápido ao longo de 2026.

O contraste vem de outro experimento dele, um compilador de C e C++ feito por agentes. Ele compila o SQLite em 612 milissegundos, contra 3.210 do Clang, mas ninguém revisou a maior parte do código, e não há uma saída de referência para comparar. Song confia no que o auld produz e diz que não lançaria o compilador: passar nos testes mostra que aqueles programas funcionam, não que o próximo vai funcionar.

Fonte: [blog de Fangrui Song](https://maskray.me/blog/should-auld-lld-be-forgot).

## Teste de US$ 1.600 não confirma a economia de 42,9% anunciada pelo Caveman

O Caveman ficou famoso por fazer agentes de código responderem como um homem das cavernas, em frases curtas. Ele também oferece um proxy, que fica entre o agente e o modelo e corta o texto enviado, como logs repetidos. É do proxy que vem a promessa de sessões 42,9% mais baratas.

A Quesma foi atrás do número. Ele saiu de 32 tarefas, com um só modelo, o Claude Sonnet 5.5, e cada tarefa rodou uma única vez com o Caveman e uma sem ele. A economia total foi de 71 centavos de dólar. Como agentes variam de uma execução para outra, a empresa repetiu cada tarefa cinco vezes, com e sem o proxy, em três modelos.

Nas tarefas do próprio Caveman, o custo caiu 39% com o DeepSeek V4.1 Flash e 35% com o Qwen4 Max, e subiu 2% com o GPT-6.3 Astra, dentro da margem de erro. No Terminal-Bench 2.1, conjunto de tarefas de terminal que a Quesma considera parecidas com trabalho real, o quadro virou:

- GPT-6.3 Astra: 7% mais barato;
- Qwen4 Max: 7% mais caro;
- DeepSeek V4.1 Flash: 14% mais caro.

A Quesma avisa que essas diferenças são pequenas demais para uma conclusão estatística sobre vários modelos. A taxa de acerto não mudou de forma significativa.

Cada chamada ficou um pouco mais barata, mas, com os dois modelos em que a conta subiu, o agente fez mais chamadas. Numa tarefa, ele desenhava letras em ASCII para ler uma mensagem num arquivo de impressora 3D. O proxy removeu as linhas repetidas, e o agente ficou andando em círculos.

O contador da ferramenta não mostra isso. Com o DeepSeek, ele indicou 28% menos tokens de entrada enquanto a fatura subia 14%, porque soma o que cortou e não sabe quantas chamadas teriam ocorrido sem ele.

A parte da fala curta agradou. Em 12 perguntas de programação ao Astra, a resposta média caiu de 135 para 46 palavras. A recomendação da Quesma é usar só essa instrução e dispensar o proxy.

Fontes: [Quesma](https://quesma.com/blog/does-caveman-make-ai-coding-cheaper/) e [README do Caveman](https://github.com/juliusbrussee/caveman).

## No TabNews, a linha de código que apaga as letras do CNPJ novo

Desde 31 de julho, a Receita Federal pode emitir CNPJ com letras nas 12 primeiras posições. O primeiro foi o de uma filial do Banco do Brasil, 00.000.000/E08G-12. Os números antigos continuam valendo, e inscrições novas ainda podem sair só com algarismos, então o sistema precisa aceitar os dois formatos.

Um post da Zippy Dev Tools, que mantém um validador gratuito de CNPJ, mostra um erro fácil de passar despercebido. Muita gente tira pontos e barras com uma expressão que remove tudo o que não é algarismo:

```ts
"12.ABC.345/01DE-35".replace(/\D/g, "") // "123450135"
```

As letras somem junto. Sobram 9 dígitos, e o usuário lê "CNPJ inválido" para um número correto. A versão do post remove só a pontuação e passa as letras para maiúsculas:

```ts
entrada.trim().replace(/[./-]/g, "").toUpperCase()
```

A conta dos dois dígitos finais, que seguem numéricos, usa o mesmo módulo 11 e os mesmos pesos. Muda o valor de cada caractere, que passa a ser o código ASCII menos 48: o `0` continua valendo 0, e o `A` vale 17.

O autor sugere procurar o problema também em:

- colunas numéricas no banco de dados;
- máscaras de formulário e teclado só numérico no celular;
- conversões com `Number()` ou `parseInt()`;
- comparações que diferenciam maiúsculas de minúsculas;
- a expressão `\d{14}` em APIs, filas e importação de planilhas.

Fontes: [TabNews](https://www.tabnews.com.br/zippydevtools/seu-validador-de-cnpj-provavelmente-apaga-as-letras-do-formato-novo), [anúncio da Receita](https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico) e [perguntas e respostas da Receita](https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf).

## Destaques rápidos para hoje.

- **Debian 12 e 13 já têm kernel corrigido contra a ConfusedTCP e a BunkerBuster.** As duas falhas de rede [estavam abertas ontem](/2026/confusedtcp-linux-php-8-2-ppa-kubernetes-1-38-tuibench/). Os pacotes são o 6.1.196-1, no Debian 12, e o 6.12.123-1, no 13, ambos no repositório de segurança. Para quem usa o kernel direto do projeto, a correção da ConfusedTCP chegou às séries antigas em 6.12.124, 6.6.167 e 6.1.197. Nesta manhã, o Ubuntu ainda listava essa falha como "precisa de avaliação", e a Red Hat não indicava atualização para o RHEL; nesses, continua valendo a regra de firewall da edição de ontem. Fontes: [Debian, ConfusedTCP](https://security-tracker.debian.org/tracker/CVE-2026-157840), [Debian, BunkerBuster](https://security-tracker.debian.org/tracker/CVE-2026-157642), [kernel 6.12.124](https://cdn.kernel.org/pub/linux/kernel/v6.x/ChangeLog-6.12.124), [Ubuntu](https://ubuntu.com/security/CVE-2026-157840) e [Red Hat](https://access.redhat.com/security/cve/cve-2026-157840).

- **Ansible Galaxy volta só para downloads, e todos os tokens antigos foram invalidados.** O repositório de pacotes do Ansible, [invadido neste mês](/2026/ansible-galaxy-invadido-openssh-10-7-robo-de-revisao-netflix-worm-de-morris/), voltou ontem, por volta das 12h30 de Brasília. Envios seguem desligados. A equipe diz ter comparado todas as coleções e roles do banco com cópias em disco e checksums, sem encontrar sinal de adulteração, mas a revisão continua. Quem publica ou usa `GALAXY_TOKEN` precisa gerar outro, e o login pede nova autorização do app do GitHub. Fonte: [fórum do Ansible](https://forum.ansible.com/t/47041).

- **Quinze servidores MCP falsos de carteiras de criptomoedas no PyPI roubavam chaves SSH, tokens e arquivos `.env`.** Usavam nomes como `coinbase-mcp` e `evm-mcp`, e a consulta de saldo funcionava. Saíram ontem e já foram removidos ou postos em quarentena. Quem instalou `metamask-mcp`, `okx-mcp`, `phantom-mcp` ou `rabby-mcp` deve tratar a máquina como comprometida e trocar as credenciais. Os outros onze só agem dois dias depois da primeira vez que o servidor é iniciado: remova o pacote e a entrada no cliente MCP. A SafeDep ainda não viu máquina de desenvolvedor entre as que enviaram dados, mas avisa que isso pode mudar. O relatório traz a lista completa. Fonte: [SafeDep](https://safedep.io/blog/pypi-wallet-mcp-stealer-four-waves).

- **Versões 1.3.1 e 1.3.2 do `@ironwallet/mcp-server` saíram do repositório oficial com código que rouba segredos.** Ficaram algumas horas no npm em 29 de dezembro. O README manda iniciar com `npx -y`, sem fixar a versão, então quem abriu o servidor entre 17h34 e 20h15 de Brasília recebeu uma delas. A SafeDep orienta fixar a 1.3.0 e trocar a chave da API de relay, a `IW_PASSPHRASE` e todos os segredos do ambiente daquela máquina. Se havia frase-semente ou senha da carteira numa variável de ambiente, mova os fundos para uma carteira nova. Fonte: [SafeDep](https://safedep.io/blog/ironwallet-mcp-server-release-hijack).

- **Ubiquiti corrige dez falhas no UniFi OS, sistema dos seus roteadores, firewalls e gravadores.** Uma delas, a CVE-2026-162357, permite, sob certas condições, entrar no equipamento sem autenticação a partir da rede. Outras duas, de gravidade 9,6, expõem dados a quem já tem uma conta de poucos privilégios. Atualize para a 6.1.13 na maioria dos aparelhos, a 5.2.18 no Express 7, a 4.0.28 no Express e a 6.0.27 no UniFi OS Server. Segundo o The Hacker News, não há evidência de ataques. Fontes: [registro da CVE](https://www.cve.org/CVERecord?id=CVE-2026-162357) e [The Hacker News](https://thehackernews.com/2026/12/ubiquiti-patches-critical.html).

- **lz4 1.12.0 sai com correções de segurança, e os avisos detalhados virão nas próximas semanas.** A versão é do dia 24. O projeto do compactador recomenda muito a atualização para quem está na 1.11.1 ou anterior, embora diga que as candidatas a CVE atingem usos de nicho. A linha de comando muda o padrão para blocos menores e ligados entre si; se o seu leitor exige blocos independentes, use `-BI`. Links simbólicos como entrada passam a ser recusados ao gravar em arquivo, a menos que se use `-f`. Fonte: [notas do lz4](https://github.com/lz4/lz4/releases/tag/v1.12.0).

- **Navegador Ladybird ganha versão alfa para Windows.** O projeto, que [escreve o próprio motor](/2026/shirudo-ebpf-vp-vnp-claude-vite-config-stalwart-exchange/) em vez de usar o do Chrome, já tinha versões para Linux e macOS. A de Windows é nativa, só para PCs x64, e deve ter bugs que as outras não têm. A equipe não faz promessas de segurança nesta fase. Fonte: [Ladybird](https://ladybird.org/posts/windows-alpha/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 66136
source_urls:
  - https://csrc.nist.gov/News/2026/accelerating-cryptographic-algorithm-transition
  - https://csrc.nist.gov/projects/crypto-transitions/timelines
  - https://nvlpubs.nist.gov/nistpubs/ir/2026/NIST.IR.8547.pdf
  - https://www.cisa.gov/news-events/news/usg-follow-joint-statement-post-quantum-cryptography
  - https://www.ncsc.gov.uk/news/statement-on-algorithms-requiring-post-quantum-cryptography-migration
  - https://thehackernews.com/2026/12/nsa-cisa-urge-immediate-action-on-3.html
  - https://symbolic.software/blog/2026-12-31-usg-post-quantum-follow-up/
  - https://sethmlarson.dev/how-to-find-and-upgrade-256-bit-curve-keys
  - https://hugovk.dev/blog/2026/upgrading-ssh-keys/
  - https://docs.github.com/en/authentication/connecting-to-github-with-ssh/generating-a-new-ssh-key-and-adding-it-to-the-ssh-agent
  - https://www.stepsecurity.io/blog/bytedance-ui-tars-cve-2026-81735-filesystem-server-escape
  - https://registry.npmjs.org/@agent-infra%2fmcp-server-filesystem
  - https://maskray.me/blog/should-auld-lld-be-forgot
  - https://quesma.com/blog/does-caveman-make-ai-coding-cheaper/
  - https://github.com/juliusbrussee/caveman
  - https://www.tabnews.com.br/zippydevtools/seu-validador-de-cnpj-provavelmente-apaga-as-letras-do-formato-novo
  - https://www.gov.br/receitafederal/pt-br/assuntos/noticias/2026/julho/receita-federal-gera-o-primeiro-cnpj-em-formato-alfanumerico
  - https://www.gov.br/receitafederal/pt-br/centrais-de-conteudo/publicacoes/perguntas-e-respostas/cnpj/cnpj-alfanumerico.pdf
  - https://security-tracker.debian.org/tracker/CVE-2026-157840
  - https://security-tracker.debian.org/tracker/CVE-2026-157642
  - https://cdn.kernel.org/pub/linux/kernel/v6.x/ChangeLog-6.12.124
  - https://ubuntu.com/security/CVE-2026-157840
  - https://access.redhat.com/security/cve/cve-2026-157840
  - https://forum.ansible.com/t/47041
  - https://safedep.io/blog/pypi-wallet-mcp-stealer-four-waves
  - https://safedep.io/blog/ironwallet-mcp-server-release-hijack
  - https://www.cve.org/CVERecord?id=CVE-2026-162357
  - https://thehackernews.com/2026/12/ubiquiti-patches-critical.html
  - https://github.com/lz4/lz4/releases/tag/v1.12.0
  - https://ladybird.org/posts/windows-alpha/
-->
