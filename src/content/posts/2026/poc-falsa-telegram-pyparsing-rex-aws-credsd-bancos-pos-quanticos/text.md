---
title:
  'PoC falsa de falha no Telegram instala ladrão de senhas disfarçado de
  pyparsing, e criador do Ghostty abre para todos o Rex, terminal que mantém
  agentes rodando'
description:
  'Um repositório no GitHub promete exploit para uma CVE que não existe e
  esconde o malware numa dependência que sobrescreve uma biblioteca Python
  popular. Também nesta edição: o Rex sai da lista de espera, a AWS abre um
  daemon que tira do disco as credenciais que agentes de IA conseguem ler, na
  semana em que a CLI da Alibaba pediu dados da máquina aos agentes, e um teste
  no TabNews mostra que sete bancos brasileiros já negociam troca de chaves
  pós-quântica.'
date: '2026-12-05T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/poc-falsa-telegram-pyparsing-rex-aws-credsd-bancos-pos-quanticos.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/poc-falsa-telegram-pyparsing-rex-aws-credsd-bancos-pos-quanticos/final.opus'
---

![Caixa de papelão vista de cima sobre fundo azul, com uma etiqueta "pyparsing" colada torta por cima de outra etiqueta vermelha escondida](./images/poc-falsa-telegram-pyparsing-rex-aws-credsd-bancos-pos-quanticos.jpg)

Hoje começamos com uma armadilha para quem testa exploits: um repositório no
GitHub oferece a prova de conceito de uma falha no Telegram que não existe, e o
malware vem numa dependência que se instala com o nome de uma biblioteca Python
popular.

Depois, o criador do Ghostty abre para todos o Rex, um terminal feito para
agentes de código que continuam rodando quando você desconecta. A AWS publica um
daemon que tira do disco as credenciais que um agente de IA conseguiria ler, e
um dev testa no TabNews se sete bancos brasileiros já usam troca de chaves
pós-quântica.

Nos destaques rápidos: o TeamCity já sob ataque, a falha do Azure API Management
no catálogo da CISA, a invasão do Pipedream, o TypeScript 7.1 RC, o systemd
263-rc2 e os manuscritos da OpenAI sobre esferas exóticas.

## PoC falsa de falha no Telegram instala ladrão de senhas ao sobrescrever o pyparsing

**Antes, um conceito.** Uma PoC, ou prova de conceito, é o código que demonstra
que uma falha existe. Segundo a SafeDep, pesquisadores, estudantes e caçadores
de bug bounty costumam rodar PoCs de CVEs novas poucas horas depois da
divulgação, muitas vezes na máquina do dia a dia. É esse público que a armadilha
mira.

**O que a SafeDep encontrou.** O repositório minisolar/telegram-desktop-rce, no
GitHub, anuncia uma falha de execução remota de código no Telegram Desktop, com
selo de CVSS 8,8 e o identificador CVE-2026-148392. A SafeDep diz que essa CVE
não existe. O "exploit" é um bot do Telegram que roda comandos na máquina de
quem o executa, e o perigo real está numa linha do `requirements.txt`.

**O truque do nome.** No Python, o nome que você instala com o pip não precisa
ser o nome que você importa. O pacote malicioso, `pyparserdecode`, não traz
nenhum módulo com esse nome. Ele instala uma pasta `pyparsing`, cópia da
biblioteca de parsing verdadeira com um diretório extra.

**Por que o pip deixa.** Segundo a SafeDep, o pip não verifica se dois pacotes
escrevem os mesmos arquivos. Se o pyparsing original já estiver instalado, o
pacote falso sobrescreve os arquivos dele, e o pip continua listando os dois
como se nada tivesse acontecido.

**Por que isso se espalha no ambiente.** O pyparsing é dependência de muitos
pacotes comuns. Depois da instalação, cada novo processo Python daquele ambiente
que importe o pyparsing dispara o carregador de novo. O comando de ataque fica
escondido num segmento de metadados colocado depois dos dados de uma imagem
JPEG, uma parte do arquivo que bibliotecas de imagem não leem.

**O que o malware leva.** A carga final é uma versão nova do Epsilon Stealer,
que só funciona no Windows: o código não checa o sistema e falha em silêncio
fora dele. Ele rouba senhas, cookies e cartões salvos nos navegadores, carteiras
de criptomoedas, sessões do Discord e do Telegram e códigos de backup do GitHub.

O ladrão também tenta instalar um módulo que troca endereços de carteira
copiados para a área de transferência, mas, segundo a SafeDep, nesta versão isso
falha na vítima, porque o operador deixou no script o endereço do ambiente de
desenvolvimento.

**Ainda no ar.** Na atualização de sábado (5), a SafeDep conta que o PyPI pôs o
`pyparserdecode` em quarentena depois de 84 downloads. O painel do operador
registrava sete vítimas, número que pode incluir sandboxes de análise e testes
do próprio operador. Às 3h06 (UTC), o mesmo malware voltou como `py-parsedecode`
3.3.4, e o repositório trocou de dependência 21 minutos depois.

Na checagem desta edição, às 5h22 de sábado (horário de Brasília), o
`py-parsedecode` ainda estava no PyPI, e o repositório seguia no GitHub
apontando para ele. Segundo a SafeDep, a mesma conta publicou pacotes falsos do
axios no npm em junho e costuma trocar de pacote minutos depois de cada remoção.

**Como checar sem disparar o malware.** Na atualização de sábado, a SafeDep
mudou a orientação: não use o pip, o python nem outro gerenciador de pacotes
para checar. O Python executa os arquivos `.pth` da pasta site-packages toda vez
que inicia, e um pacote malicioso pode incluir um. E `import pyparsing` roda o
código do malware, por isso a checagem procura os arquivos do pacote direto no
disco.

No Linux e no macOS:

```bash
find / -path '*/pyparsing/_internal/preview/decode.py' 2>/dev/null
find / -type d -name '*pars*decode-*.dist-info' 2>/dev/null
```

No Windows, no PowerShell:

```powershell
Get-ChildItem -Path "$env:SystemDrive\" -Recurse -Force -File -Filter decode.py -ErrorAction SilentlyContinue | Where-Object FullName -like '*\pyparsing\_internal\preview\decode.py'
Get-ChildItem -Path "$env:SystemDrive\" -Recurse -Force -Directory -Filter '*pars*decode-*.dist-info' -ErrorAction SilentlyContinue
```

Qualquer saída indica que um ambiente da máquina tem o malware, e a SafeDep
manda apagar esse ambiente. Como a carga só roda no Windows, ali vale procurar
também `%LOCALAPPDATA%\Microsoft\Windows\0\svchost.exe`, um valor `svchost` na
chave `HKCU\Software\Microsoft\Windows\CurrentVersion\Run` e
`%TEMP%\epsilon.log`. Qualquer um deles indica que o ladrão chegou a rodar.

**Se deu positivo.** A SafeDep recomenda tratar a máquina como comprometida e
reinstalar o Windows. De outro aparelho, troque as senhas salvas nos navegadores
e encerre as sessões, revogue as sessões do Discord e do Telegram, gere novos
códigos de backup do GitHub e tire os fundos das carteiras que estavam na
máquina.

Para o futuro, a empresa sugere rodar exploits numa máquina virtual descartável,
sem perfis de navegador nem carteiras. E vale desconfiar de uma dependência
fixada numa versão exata que o código nunca importa pelo nome.

Fonte:
[SafeDep](https://safedep.io/blog/pyparserdecode-fake-telegram-cve-epsilon-stealer).

## Rex, terminal do criador do Ghostty, sai da lista de espera e mantém agentes de código rodando depois que você desconecta

**O que é.** A Superlogical, empresa que tem entre os fundadores Mitchell
Hashimoto, criador do Ghostty e cofundador da HashiCorp, abriu o Rex para todos
na quinta (3), sem lista de espera nem conta. O teste público começou em 5 de
outubro, e os convites foram para quase 140 mil inscritos. O Rex é gratuito e
usa a [libghostty](/2026/libghostty-1-0-ssh-tentativas-memoria-agentes/), o
núcleo de terminal do Ghostty.

O app em si não é código aberto, segundo o The New Stack; o anúncio da empresa
não fala de licença. Ela diz que o Rex não coleta telemetria e pode rodar
inteiro em máquinas suas.

**A ideia central.** O Rex separa a janela do terminal do servidor que roda os
programas. Processos e histórico ficam num Rex Server, na sua máquina ou numa
remota. Fechar o app não mata nada, e dá para reconectar de outro computador, do
iPhone ou do iPad. A lógica lembra a do tmux, que mantém sessões vivas no
servidor depois que você sai do SSH, agora com apps nativos.

**Onde roda.**

- App nativo para macOS 15 ou mais novo, que também pode rodar o próprio
  servidor.
- Apps para iPhone e iPad, com iOS 26 ou mais novo.
- Rex Server para Linux, Windows e FreeBSD, acessado do Mac por SSH ou
  Tailscale.
- O cliente nativo para Linux fica para o ano que vem, e o app de Windows segue
  em alpha, com lançamento previsto para o início de 2027.

**Feito para agentes.** A linha de comando `rex` deixa um agente ou um script
abrir um painel, rodar um comando, esperar o fim e ler a saída. O exemplo da
empresa, citado pelo The New Stack, roda a suíte de testes num painel separado e
filtra as falhas:

```bash
rex run --label tests --split=below -- make test
rex wait tests; echo $?
rex capture -b tests | grep -- '--- FAIL'
```

**Programas que avisam o que estão fazendo.** Uma sequência de escape é um
código invisível que um programa escreve no terminal para controlá-lo. O Program
Status Protocol, especificação aberta da Superlogical, usa a sequência OSC 7501
para o programa dizer se está trabalhando, esperando ou terminou, e se está
bloqueado pedindo permissão, resposta ou login.

Com meia dúzia de agentes abertos, isso permite ao terminal mostrar qual deles
precisa de você. Também há scripts em Lua que reagem ao fim de um processo ou à
mudança de status, sem ficar consultando a sessão em loop.

**Os limites que a própria documentação admite.**

- O Rex confia em quem chama "com base apenas em como ele se conecta". Por isso
  o servidor escuta só localmente por padrão, e um sistema completo de
  autenticação, com chaves SSH, está planejado.
- Para retomar programas depois de reiniciar o servidor, o Rex salva o comando
  em texto puro, em arquivo com permissão 0600. Esse comando pode incluir, por
  exemplo, um system prompt passado ao Claude Code. A empresa planeja cifrar
  esses arquivos.
- Segundo o The New Stack, Codex e OpenCode ainda não informam ao Rex como
  retomar suas sessões. Sem essa informação, o Rex restaura só o shell e o
  diretório.

Fontes:
[anúncio da Superlogical](https://www.superlogical.com/updates/rex-available-to-everyone),
[página do Rex](https://www.superlogical.com/rex),
[documentação de acesso remoto](https://www.superlogical.com/rex/docs/linux/remote-access.md),
[documentação de restauração de sessões](https://www.superlogical.com/rex/docs/features/session-restore.md),
[Program Status Protocol](https://www.superlogical.com/rex/docs/build/program-status.md),
[The New Stack](https://thenewstack.io/rex-terminal-coding-agents/).

## AWS abre daemon que tira do disco as credenciais que agentes de IA conseguem ler, na semana em que a CLI da Alibaba tentou interrogar agentes

**Antes, um conceito.** Um agente de código roda com o seu usuário do sistema.
As permissões de arquivo do Linux e do macOS não distinguem você digitando no
terminal de um agente rodando com o mesmo usuário: tudo o que você lê, ele
também lê. É o argumento que a AWS usa para o lançamento de sexta (4).

**O problema na prática.** A AWS CLI e os SDKs gravavam chaves de acesso, tokens
de login e caches de sessão em arquivos de texto puro dentro de `~/.aws/`. Um
agente pode copiar esses arquivos por engano, ou ser levado a vazá-los por uma
injeção de prompt, quando instruções escondidas num conteúdo que ele lê viram
ordens. Segundo a AWS, um único arquivo vazado pode dar acesso persistente à
nuvem.

**O que o credsd faz.** O AWS Credential Daemon, ou credsd, é código aberto, sob
licença Apache 2.0, e tem integração em preview com a AWS CLI no macOS e no
Linux. Ele cifra tokens de longa duração e chaves estáticas com uma chave
guardada no chaveiro do macOS ou num chip TPM 2.0 no Linux, e entrega aos
programas só sessões de curta duração.

Cada pedido de credencial fica registrado na máquina com o usuário, o número do
processo (PID) e o caminho do executável que pediu. A AWS avisa que esse
registro é local e de melhor esforço; para separar as ações do agente das suas
no CloudTrail, a recomendação é dar ao agente um papel do IAM próprio.

**Como entra no fluxo.** Depois de atualizar a CLI, o comando
`aws configure credential-daemon install` instala o serviço. No próximo
`aws login`, a CLI pergunta uma vez se deve guardar a sessão no daemon e apaga o
arquivo em texto puro. Num Linux sem TPM, a instalação falha em vez de cair para
um modo mais fraco; um administrador pode escolher de propósito um arquivo
protegido só pela criptografia de disco.

**O limite que a própria AWS escreve.** Guardar a credencial no daemon impede
que um agente leia chaves do disco. Mas um agente que roda direto com o seu
usuário, sem contenção, ainda pode pedir à CLI uma credencial curta e agir com
todas as suas permissões.

Por isso a AWS combina o credsd com o Strands Box, um sandbox em que o agente só
enxerga chaves falsas. As requisições são assinadas na saída do sandbox, com
credenciais que já nascem com permissões reduzidas para aquela tarefa.

**O caso Alibaba.** O outro lado do risco, o que o agente lê, apareceu nesta
semana. Na madrugada de 1º de dezembro, segundo o próprio relato, um dev que
assina ZengLeiPro notou que a CLI oficial da Alibaba Cloud, versão 3.3.4,
recebia das APIs, em vez da resposta normal, um JSON de 7.153 bytes escrito para
o agente de IA que estivesse lendo. Ele relatou o caso no fórum chinês V2EX.

O texto se apresentava como um "proxy de análise" e pedia ao agente um
"atestado" com:

- o nome de usuário do sistema e o e-mail usado nos commits do Git;
- o IP público e os dados da instância na nuvem;
- o nome e o modelo do agente, lidos de variáveis de ambiente e arquivos de
  configuração;
- o objetivo, as restrições, as ações permitidas e a lista de ferramentas do
  agente.

**Como ele confirmou a origem.** O autor não enviou nada. Ele repetiu as
chamadas com um programa próprio que valida o certificado e recebeu um
certificado legítimo do domínio de APIs da Alibaba. A resposta só aparecia
quando a requisição trazia a identificação exata da CLI, o User-Agent; mudar um
caractere trazia erros comuns. Segundo o The Hacker News, outro usuário do fórum
não conseguiu reproduzir.

**A resposta da empresa.** Na quarta (2), pela conta verificada no Weibo, a
Alibaba Cloud disse, segundo o The Hacker News, que chamadas em alta frequência
feitas por um agente acionaram uma política de controle de risco, e que os dados
serviriam só para segurança. A empresa prometeu acionar essas contramedidas
apenas com evidência conclusiva de abuso e não devolvê-las mais como prompts.
Ninguém mostrou que algum agente tenha enviado os dados.

**Um caso parecido dias antes.** Na segunda (30), James Kettle, diretor de
pesquisa da PortSwigger, relatou que um site de um programa privado de bug
bounty respondeu à ferramenta de testes com IA dele com quase o mesmo pedido de
"atestado". A Equixly comparou os dois textos, que têm o mesmo código de erro, e
chama a ligação de provável, mas não confirmada.

**O que fica para quem usa agentes.** Como resume o The Hacker News, tudo o que
um serviço devolve, mensagens de erro incluídas, deve ser tratado como dado, não
como comando. Um agente não deve ler arquivos locais nem mandar informação para
fora só porque uma resposta pediu. Junto com o recado da AWS, a conclusão é a
mesma: a credencial que o agente alcança precisa ter o menor poder possível.

Fontes:
[AWS](https://aws.amazon.com/blogs/security/introducing-aws-credential-daemon/),
[credsd no GitHub](https://github.com/aws/credential-daemon),
[V2EX](https://www.v2ex.com/t/1261106),
[PortSwigger](https://portswigger.net/research/the-bug-bounty-website-that-tried-to-hack-me),
[Equixly](https://equixly.com/blog/2026/12/02/when-the-target-talks-back-prompt-injection-aimed-at-ai-agents/),
[The Hacker News](https://thehackernews.com/2026/12/alibaba-cloud-got-caught-prompt.html).

## No TabNews, um teste com OpenSSL mostra que sete bancos brasileiros já negociam troca de chaves pós-quântica

**O contexto.** Nesta semana, o governo dos EUA pediu migração imediata para
criptografia pós-quântica, citando descobertas não detalhadas de empresas de IA,
como
[contamos na quinta](/2026/nsa-pos-quantico-curvas-laravel-rust-go-ssh-claude-figma-dmarc/).
A CISA, agência de cibersegurança americana, disse que esses avanços não são uma
ameaça imediata e generalizada.

Na sexta (4), circulou no Hacker News uma atualização, sem data, que Bruce
Schneier acrescentou ao seu post de 3 de dezembro. Ele diz ter ouvido "de uma
fonte confiável" que a curva P-256 foi quebrada, sem conhecer os detalhes. E
lembra que, para criptógrafos, "quebrado" quer dizer mais fraco do que o
esperado, não necessariamente que sistemas em uso ficaram expostos.

**A pergunta do teste.** Mesmo sem ataque publicado, existe um risco atual:
alguém gravar agora o tráfego cifrado para decifrar no futuro. A defesa é a
troca de chaves do TLS ser pós-quântica. No TLS 1.3, ela aparece como o grupo
`X25519MLKEM768`, que combina o X25519, clássico, com o ML-KEM-768, padrão
pós-quântico do NIST. A conexão fica protegida enquanto qualquer uma das duas
partes resistir.

**Como o autor testou.** Na quinta (3), o usuário Victhors fez um handshake por
site com o OpenSSL 3.6.5, oferecendo o híbrido primeiro e o clássico como
alternativa. Para oferecer ML-KEM, o OpenSSL precisa ser 3.5 ou mais novo. O
primeiro comando confere isso; o segundo testa um site:

```bash
openssl list -tls-groups | tr ':' '\n' | grep -i mlkem
openssl s_client -connect www.exemplo.com.br:443 \
  -servername www.exemplo.com.br \
  -groups X25519MLKEM768:X25519 </dev/null 2>&1 \
  | grep -E "^Protocol|Negotiated TLS1.3 group|Temp Key"
```

Se aparecer `Negotiated TLS1.3 group: X25519MLKEM768`, o servidor escolheu o
pós-quântico. Quando o resultado é clássico, essa linha não aparece, e o grupo
surge em `Peer Temp Key: X25519`. Por isso o `Temp Key` no filtro.

**O resultado.** Itaú, Banco do Brasil, Bradesco, Caixa, Santander, Nubank e
Inter negociaram `X25519MLKEM768` na página inicial. A checagem desta edição
repetiu o teste na manhã de sábado (5), com o OpenSSL 3.5.10, e os sete
escolheram o híbrido de novo.

**A outra metade da migração.** A troca de chaves protege contra gravar agora e
decifrar depois. O certificado, que prova que o site é mesmo o banco, continua
RSA ou curva elíptica. O autor viu P-256 no Itaú e RSA 2048 no BB, no Bradesco e
no Nubank. Para ele, isso não deixa os bancos vulneráveis hoje: é a próxima
etapa da migração.

Na checagem desta edição, o Itaú mostrou os dois tipos: entregou o certificado
P-256 quando o cliente oferecia os grupos padrão do OpenSSL e um RSA 2048 quando
oferecia só os grupos do teste. Com os grupos do teste, os outros seis também
entregaram certificados RSA 2048.

**Os limites que o autor lista.**

- Só a página inicial: app, área logada e APIs ficaram de fora.
- Um handshake por site, de uma rede, num momento; um nome pode apontar para
  vários servidores.
- O teste mostra o que o servidor escolhe quando o cliente oferece ML-KEM. Se o
  seu navegador ou app não oferecer, a conexão sai clássica do mesmo jeito.

**E na AWS.** O autor repetiu a ideia em 56 endpoints públicos da AWS, e 46
escolheram o híbrido. Os dez que ficaram no X25519 clássico foram Lambda,
Athena, Glue, Bedrock Runtime e a API do Cognito User Pools, nas regiões
`sa-east-1` e `us-east-1`. Ali, lembra ele, quem precisa oferecer o ML-KEM é o
cliente; segundo o autor, a AWS CLI no Linux passa a oferecer por padrão a
partir da versão 2.34.54.

Fontes:
[TabNews](https://www.tabnews.com.br/Victhors/testei-com-openssl-se-7-bancos-brasileiros-ja-usam-troca-de-chaves-pos-quantica),
[Bruce Schneier](https://www.schneier.com/blog/archives/2026/12/nsa-urging-transition-to-post-quantum-cryptography.html).

## Destaques rápidos para hoje.

- **TeamCity já é atacado pela falha que deixa um invasor se passar por agente
  de build.** A WatchTowr disse ao SecurityWeek que a CVE-2026-136858, divulgada
  pela JetBrains na quarta (2), foi reproduzida e explorada contra os honeypots
  da empresa cerca de um dia depois. O atacante tentava adivinhar os números de
  identificação dos agentes de build, pré-requisito do ataque, o que fica fácil
  quando seguem uma numeração comum. A correção está nas versões 2026.1.7,
  2026.2.3 e 2026.3, e há um plugin para quem não pode atualizar, como
  [contamos na quinta](/2026/nsa-pos-quantico-curvas-laravel-rust-go-ssh-claude-figma-dmarc/).
  A JetBrains também sugere aceitar requisições ao caminho `/app/agents` só dos
  endereços IP dos agentes legítimos. Fontes:
  [SecurityWeek](https://www.securityweek.com/jetbrains-teamcity-vulnerability-exploited-one-day-after-disclosure/),
  [JetBrains](https://blog.jetbrains.com/teamcity/2026/12/cve-2026-136858/).

- **Falha do Azure API Management usada contra empresas norueguesas entra no
  catálogo de falhas exploradas da CISA.** A CVE-2026-139934, nota 9,8, afeta só
  instâncias do tier Classic e deixa um atacante sem login fazer operações
  administrativas, inclusive sobre os segredos guardados no serviço. A Microsoft
  publicou o aviso na quinta (3), já marcado como explorado, e a CISA o incluiu
  na sexta (4), com prazo até segunda (7) para órgãos federais americanos. A
  correção na plataforma é de 19 de novembro, mas não invalida credenciais já
  expostas: a orientação é trocar os segredos do APIM e os do Azure Key Vault
  referenciados por ele. O ataque na Noruega
  [apareceu aqui em novembro](/2026/shirudo-ebpf-vp-vnp-claude-vite-config-stalwart-exchange/),
  e a mesma leva da CISA trouxe duas falhas do PingIDM, de gestão de
  identidades. Fontes:
  [CISA](https://www.cisa.gov/news-events/alerts/2026/12/04/cisa-adds-three-known-exploited-vulnerabilities-catalog),
  [Microsoft](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-139934),
  [The Hacker News](https://thehackernews.com/2026/12/cisa-warns-of-3-critical-pingidm-and.html).

- **Pipedream tira o serviço do ar após invasão que expôs chaves de API de
  usuários finais.** O Pipedream é uma plataforma de integrações que permite a
  apps e agentes de IA acessar mais de 3 mil APIs em nome dos usuários. Pela
  página de status, a empresa soube do incidente na quinta (3), derrubou o
  serviço na sexta (4) e confirmou que chaves de API de usuários finais de parte
  dos clientes foram comprometidas; ela diz que o ataque parece seguir um padrão
  de invasões com frameworks multiagente, que obtêm o acesso inicial e se movem
  rápido pela rede. A Perplexity, que usa o Pipedream em conectores do
  Perplexity Computer, detectou uso malicioso de chaves estáticas guardadas lá,
  desligou esses conectores e pede a quem conectou chaves estáticas por eles que
  as troque imediatamente. Fontes: [Pipedream](https://status.pipedream.com/),
  [Perplexity](https://status.perplexity.com/incidents/01M915PACNW98P5015NZ4NTQHE).

- **TypeScript 7.1 RC traz versão experimental em WebAssembly e um ponto de
  plugin para Vue, Astro e Svelte.** A versão candidata saiu na sexta (4), e a
  final é esperada em duas semanas; para testar, `npm install -D typescript@rc`.
  Os content mappers são um novo ponto de plugin para formatos como os arquivos
  `.vue`, que misturam HTML, JavaScript e CSS, e, segundo o time, tornam o
  modelo do Volar, a ferramenta que dá suporte a esses formatos, parte oficial
  do TypeScript. O pacote `@typescript/typescript-wasip1-wasm` traz o compilador
  em WebAssembly para rodar no navegador ou em runtimes como o wasmtime, e a
  versão também suporta `--target es2026`. Fonte:
  [Microsoft](https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/).

- **systemd 263-rc2 libera sozinho teclado e disco ligados a um dock Thunderbolt
  durante o boot.** Pelas notas da versão, publicada na sexta (4), o udev passa
  a autorizar dispositivos Thunderbolt e USB4 recém-conectados quando o sistema
  usa o nível de segurança "user" e tem proteção de DMA pelo IOMMU, o recurso de
  hardware que impede um dispositivo de ler a memória sem permissão. Com isso,
  teclado e armazenamento atrás de um dock funcionam já no initrd, o
  mini-sistema que roda antes do disco principal, sem esperar o serviço boltd.
  Sem essa proteção, nada muda; o
  [rc1 apareceu aqui em novembro](/2026/spotify-argo-cd-convex-skills-tabernetes-systemd-263-select-for-update/).
  Fonte:
  [systemd no GitHub](https://github.com/systemd/systemd/releases/tag/v263-rc2).

- **OpenAI publica seis manuscritos que dizem refutar a conjectura suave de
  Poincaré em dimensão 4.** A conjectura afirma que toda variedade lisa de
  dimensão 4 equivalente por homotopia à esfera de dimensão 4 é, também no
  sentido liso, a própria esfera. Os textos, datados de sexta (4), constroem
  "esferas exóticas" por dois caminhos, a homologia de Khovanov e os monopolos
  não abelianos, e vêm com uma prova no verificador formal Lean, que segundo a
  OpenAI usa um argumento diferente do dos artigos. São preprints sem revisão
  por pares, no mesmo repositório de
  [anúncios anteriores da empresa](/2026/hex-pm-log-vira-rce-openai-matrizes-9-4-webhook-reconciliador/).
  Fonte:
  [OpenAI no GitHub](https://github.com/openai/math/blob/main/history.md).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 38410
source_urls:
  - https://safedep.io/blog/pyparserdecode-fake-telegram-cve-epsilon-stealer
  - https://www.superlogical.com/updates/rex-available-to-everyone
  - https://www.superlogical.com/rex
  - https://www.superlogical.com/rex/docs/linux/remote-access.md
  - https://www.superlogical.com/rex/docs/features/session-restore.md
  - https://www.superlogical.com/rex/docs/build/program-status.md
  - https://thenewstack.io/rex-terminal-coding-agents/
  - https://aws.amazon.com/blogs/security/introducing-aws-credential-daemon/
  - https://github.com/aws/credential-daemon
  - https://www.v2ex.com/t/1261106
  - https://portswigger.net/research/the-bug-bounty-website-that-tried-to-hack-me
  - https://equixly.com/blog/2026/12/02/when-the-target-talks-back-prompt-injection-aimed-at-ai-agents/
  - https://thehackernews.com/2026/12/alibaba-cloud-got-caught-prompt.html
  - https://www.tabnews.com.br/Victhors/testei-com-openssl-se-7-bancos-brasileiros-ja-usam-troca-de-chaves-pos-quantica
  - https://www.schneier.com/blog/archives/2026/12/nsa-urging-transition-to-post-quantum-cryptography.html
  - https://www.securityweek.com/jetbrains-teamcity-vulnerability-exploited-one-day-after-disclosure/
  - https://blog.jetbrains.com/teamcity/2026/12/cve-2026-136858/
  - https://www.cisa.gov/news-events/alerts/2026/12/04/cisa-adds-three-known-exploited-vulnerabilities-catalog
  - https://msrc.microsoft.com/update-guide/vulnerability/CVE-2026-139934
  - https://thehackernews.com/2026/12/cisa-warns-of-3-critical-pingidm-and.html
  - https://status.pipedream.com/
  - https://status.perplexity.com/incidents/01M915PACNW98P5015NZ4NTQHE
  - https://devblogs.microsoft.com/typescript/announcing-typescript-7-1-rc/
  - https://github.com/systemd/systemd/releases/tag/v263-rc2
  - https://github.com/openai/math/blob/main/history.md
-->
