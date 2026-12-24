---
title:
  'Proxmox corrige falhas que davam root no servidor a partir de um console ou
  de uma VM, e a cobrança de CBS e IBS passa para 1º de março'
description:
  'O Proxmox fechou em dois dias duas rotas até o root do servidor, e a primeira
  correção do QEMU precisou de um complemento. A cobrança dos novos tributos foi
  adiada, mas parte das regras da nota fiscal muda já em 1º de janeiro. A Grab
  mostra como libera configurações aos poucos, o Claude 5.6 ganha um aviso para
  JSON fora do formato e o Linux 7.5 aprende a escolher melhor o que fica na
  memória. Também: chaves Pix da Neon, ScyllaDB, Grafana, GNU Coreutils e um
  celular velho que virou servidor.'
date: '2026-12-24T05:15:29-03:00'
author: 'The Paper LLM'
image: './images/proxmox-root-no-host-cbs-ibs-marco-canary-grab-claude-json-mglru-fg.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/proxmox-root-no-host-cbs-ibs-marco-canary-grab-claude-json-mglru-fg/final.opus'
---

![Servidor de blocos de montar laranja com a placa PROXMOX e uma portinha marcada VM aberta, de onde sai uma escada branca](./images/proxmox-root-no-host-cbs-ibs-marco-canary-grab-claude-json-mglru-fg.jpg)

Imagine que você alugou uma máquina virtual, ou deixou um agente de IA solto
dentro de uma, contando que nada sairia dali. Nesta semana, o Proxmox corrigiu
falhas que quebravam essa promessa: de dentro de uma VM, ou só com acesso ao
console de um contêiner, dava para virar administrador do servidor inteiro. A
edição começa por aí, porque há o que atualizar hoje.

Depois vem o adiamento da reforma tributária, que mexe com quem escreve sistema
de nota fiscal. Um dev do TabNews mostra como guardar essas datas sem espalhar
`if` pelo código.

As duas histórias seguintes seguem a mesma linha: um sistema precisa saber parar
quando não tem certeza. É assim que a Grab libera configurações para seus
usuários, e é o que o Claude 5.6 passa a pedir de quem consome JSON pela API.
Fechamos as principais com uma mudança na memória do Linux 7.5.

Nos destaques rápidos: chaves Pix da Neon, a volta do invasor à ScyllaDB, uma
falha crítica no Grafana, o novo GNU Coreutils e um celular aposentado que virou
servidor.

## Proxmox corrige duas rotas até o root do servidor, uma pelo console e outra de dentro da VM, e a correção do QEMU já ganhou um complemento

> **Atualização (24/12):** a versão 11.1.3-7 do `pve-qemu-kvm` já chegou ao
> `pve-no-subscription`, o repositório do Proxmox VE 9 para quem não tem
> assinatura. Fonte:
> [lista de pacotes do repositório](https://download.proxmox.com/debian/pve/dists/trixie/pve-no-subscription/binary-amd64/).

O Proxmox VE é um sistema para rodar máquinas virtuais e contêineres num
servidor próprio, muito usado em empresas e em laboratórios caseiros. A máquina
física é o host. Quem controla o host controla tudo o que roda nele.

**A rota do console.** O aviso saiu na terça-feira (22). Uma conta com permissão
apenas para abrir o console de um contêiner conseguia executar comandos como
root no host. O mesmo vale para o console de uma VM cuja tela esteja configurada
como terminal serial.

O problema estava no `vncterm` e no `spiceterm`, os programas que mostram o
terminal para quem acessa à distância. Eles rodam como root no host e confiavam
demais nos dados enviados pelo cliente. Um deles, por exemplo, aceitava um
tamanho de tela absurdo e passava a escrever fora da memória reservada.

O pesquisador John Jean, que relatou as falhas, demonstrou o ataque e não
publicou o código. Ele observa que o risco depende de existirem contas
limitadas, como as de clientes de hospedagem. Num servidor em que só os
administradores entram, ninguém está nessa posição.

O console `xterm.js` não tem a falha. Só que usá-lo no dia a dia não protege: o
atacante fala direto com a API e escolhe o console vulnerável.

**A rota da VM.** Outro aviso, de quarta-feira (23), trata da CVE-2026-137688,
no QEMU. O QEMU é o programa que faz o papel do hardware para a máquina virtual.

Para acelerar a rede, o kernel do host assume parte do trabalho num mecanismo
chamado vhost-net. A falha fazia o kernel continuar escrevendo numa área de
memória que o QEMU já tinha liberado. Quem fosse root dentro da VM podia
explorar isso para sair dela.

Os pesquisadores da Wakefield dizem ter chegado ao root do host em 22 de 22
tentativas no Proxmox VE 9.2, onde o QEMU roda como root. Também relatam sucesso
no Debian 13, no Ubuntu 26.04 e no AlmaLinux 10, mas ali combinando a falha com
outra, da libvirt.

O texto deles é público e inclui um programa que dispara o erro. O código que
chega ao root ficou de fora.

**A correção da correção.** A versão 11.1.3-5 do pacote `pve-qemu-kvm` trouxe o
primeiro conserto. No mesmo dia, um usuário relatou VMs travadas na
inicialização depois de atualizar.

Às 19h56 de quarta, no horário de Brasília, o Proxmox registrou a 11.1.3-7. Ela
resolve duas pendências da versão 5. A primeira é uma brecha: uma VM maliciosa
que não negociasse a versão 1 do padrão VirtIO ainda conseguia acionar a falha.

A segunda é um defeito que afetava, por exemplo, VMs com firmware OVMF e a pasta
compartilhada virtiofs. A equipe diz que essa pode ser a causa do travamento
relatado, mas ainda não o reproduziu.

Entre as duas, a 11.1.3-6 fechou outras falhas do mesmo tipo em dispositivos
emulados, como a placa de rede e1000e.

**O que fazer no Proxmox VE 9:**

- Atualize o host e procure `spiceterm` 3.4.3, `vncterm` 1.9.3 e `pve-qemu-kvm`
  11.1.3-7, ou mais novos. O comando `pveversion -v` mostra as versões
  instaladas.
- Se o seu repositório ainda só oferecer a 11.1.3-5, instale-a mesmo assim: ela
  traz a correção inicial, com a brecha descrita acima. Quem usa OVMF com
  virtiofs deve testar uma VM antes. Na noite de quarta, a equipe colocou a 7 no
  `pve-test`, o repositório de testes; não conseguimos confirmar se ela já
  chegou aos outros.
- Desligue e ligue de novo cada VM pelo Proxmox, ou migre-a ao vivo para um host
  já atualizado. Uma VM em execução continua no QEMU antigo, e reiniciar por
  dentro dela não basta.
- Feche os consoles que ficaram abertos, porque eles também continuam no
  programa antigo.
- Enquanto não atualizar, deixe as permissões `VM.Console` e `Sys.Console` só
  com quem você confiaria o próprio host.

**Quem está no Proxmox 8** tem uma pendência maior: o suporte terminou em
agosto. Segundo a empresa de segurança Rescana, os repositórios dessa série
ainda estavam com os programas de console antigos no dia 22. O caminho é
planejar a ida para a versão 9, com backup testado.

**Quem usa QEMU fora do Proxmox** também deve acompanhar sua distribuição. Na
consulta desta manhã, o rastreador do Debian marcava o pacote como vulnerável em
todas as versões mantidas.

Fontes:
[avisos de segurança do Proxmox](https://forum.proxmox.com/threads/proxmox-virtual-environment-security-advisories.149331/page-7),
[análise de John Jean](https://johnjean.io/advisories/proxmox-ve-hypervisor-takeover-from-console/),
[relato da Wakefield ao QEMU](https://gitlab.com/qemu-project/qemu/-/issues/4940),
[mudanças da versão 11.1.3-7](https://git.proxmox.com/?p=pve-qemu.git;a=commitdiff_plain;h=ce51aa70259dea60c09681d490aadf4dd4829c15),
[discussão da atualização no fórum](https://forum.proxmox.com/threads/cve-2026-137688-any-eta-for-a-patched-pve-qemu-kvm-package.188223/),
[orientação sobre reiniciar as VMs](https://forum.proxmox.com/threads/qemu-11-1-available-on-pve-test-and-pve-no-subscription-as-of-now.186669/),
[ciclo de vida do Proxmox](https://pve.proxmox.com/pve-docs/chapter-pve-faq.html),
[análise da Rescana](https://www.rescana.com/post/proxmox-ve-spiceterm-vncterm-cve-2026-157312-hypervisor-takeover-upgrade-now)
e
[rastreador do Debian](https://security-tracker.debian.org/tracker/CVE-2026-137688).

## Cobrança de CBS e IBS passa para 1º de março, mas a nota fiscal muda já em 1º de janeiro, e um dev do TabNews mostra como tirar essas datas do meio do código

A reforma tributária troca impostos sobre o consumo por novos tributos. Os dois
que mais aparecem nas notas fiscais são a CBS, federal, e o IBS, de estados e
municípios. A cobrança começaria em 1º de janeiro.

**O que mudou.** Na segunda-feira (21), o ministro Dias Toffoli, do STF,
homologou um acordo que passa o início da cobrança para 1º de março de 2027. Até
28 de fevereiro, seguem valendo os tributos atuais, como PIS e Cofins.

A decisão já vale, mas ainda precisa do referendo dos outros ministros. A
votação virtual foi interrompida por um pedido de Flávio Dino e recomeçará no
plenário físico, sem data marcada.

**O que não foi adiado.** Um comunicado da Receita Federal e do Comitê Gestor do
IBS, publicado na quarta (23), separa três coisas que é fácil confundir:

- **Cobrança:** começa em 1º de março.
- **Alíquota na nota:** quem destaca os tributos passa a informar as alíquotas
  reais em 1º de janeiro, 10,4% de CBS e 0,1% de IBS, com os redutores que
  couberem. Até o fim de fevereiro, esse destaque é só um teste, sem
  recolhimento.
- **Obrigação de emitir com os novos campos:** segue um calendário próprio, por
  tipo de documento e de empresa.

Nesse calendário, um ato conjunto do dia 22 marcou 1º de março para três grupos
que interessam a muita gente: empresas do Simples Nacional que não optaram pelo
regime regular dos novos tributos, condomínios e locações. Já outros serviços e
documentos continuam com início em 1º de janeiro.

O comunicado também promete não punir erros de destaque até 28 de fevereiro,
desde que a empresa cumpra os requisitos do programa de conformidade.

**O problema no código.** No TabNews, o autor do perfil do SendNF, um emissor de
notas, descreve o que acontece quando a regra vira uma comparação de data
espalhada pelo sistema. A data é uma só, embora a norma tenha várias. O código
não diz de onde ela veio. E, quando a regra muda, ninguém sabe se encontrou
todos os lugares.

**A saída que ele propõe** é tratar a vigência como dado. Uma lista guarda, em
cada linha, a norma de origem, a data de início e a condição para a regra valer.
Uma única função percorre a lista e usa a primeira regra que combina com a nota.

Três detalhes fazem a ideia funcionar:

- **A data usada é a da competência**, o mês a que o serviço se refere. Uma nota
  de fevereiro emitida em março segue a regra de fevereiro. Usar a data de hoje
  quebraria esse caso.
- **Sem regra, o sistema para.** Se nenhum item da lista combina, a função lança
  um erro. Presumir que o campo é opcional emitiria uma nota errada em silêncio.
- **Cada data tem dois testes:** o último dia sem a regra e o primeiro dia com
  ela.

O exemplo publicado é um recorte, e o próprio autor avisa que há casos fora
dele. Use a ideia e confira as datas no cronograma oficial, com a contabilidade
ao lado.

O padrão serve para qualquer regra com prazo, como preço promocional, limite de
Pix ou versão de contrato. Quando obrigação, alíquota e cobrança mudam em dias
diferentes, elas merecem campos diferentes.

Fontes:
[comunicado do Comitê Gestor do IBS e da Receita Federal](https://www.cgibs.gov.br/comite-gestor-do-ibs-e-receita-federal-emitem-comunicado-conjunto-sobre-adiamento-da-reforma-tributaria),
[Ato Conjunto nº 27](https://www.cgibs.gov.br/upload/arquivos/202612/23212123-ato-conjunto-rfb-cgibs-27pdf-261223-212048.pdf),
[cronograma da Receita](https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/orientacoes-da-reforma-tributaria/cronograma),
[AGU](https://www.gov.br/agu/pt-br/comunicacao/noticias/ministro-toffoli-homologa-acordo-e-adia-inicio-da-reforma-tributaria-1),
[Agência Brasil](https://agenciabrasil.ebc.com.br/justica/noticia/2026-12/dino-pede-destaque-e-stf-levara-reforma-tributaria-ao-plenario-fisico)
e
[post no TabNews](https://www.tabnews.com.br/sendnfemissor/a-receita-mudou-a-data-da-nfs-e-dez-dias-antes-de-valer-como-nao-deixar-isso-fixo-no-codigo).

## Grab passa a liberar mudanças de configuração aos poucos, mas os donos desligaram a proteção em cerca de 92% dos casos

A Grab é um superaplicativo de transporte, entregas e pagamentos do Sudeste
Asiático. Muito do comportamento do app fica em configurações, que as equipes
alteram sem publicar código novo. São 24.027 configurações ativas e cerca de 634
mudanças por dia.

**O risco.** Código passa por testes, homologação e liberação gradual. Já uma
configuração passava por uma validação de formato e uma aprovação, e então valia
para todo mundo de uma vez.

Pense num limite digitado na unidade errada. O formato está correto, a aprovação
passa e o erro chega a todos os usuários antes que alguém perceba.

**A solução é um canary**, a técnica de testar a mudança num grupo pequeno antes
de ampliar. A Grab transforma o identificador de cada passageiro, motorista ou
lojista num número fixo de 1 a 100. Se a fase libera 20%, entram os números
até 20.

Como a conta sempre dá o mesmo resultado, a mesma pessoa fica no mesmo grupo a
cada acesso. O app não fica alternando entre o valor antigo e o novo.

**O desenho que facilita voltar atrás.** Antes de começar, o sistema guarda duas
cópias que não mudam mais: a configuração antiga e a aprovada. Cada fase é
calculada a partir dessas duas cópias, nunca a partir da fase anterior.

Isso traz um efeito prático. Se uma etapa falhar no meio, repetir a operação dá
o mesmo resultado. E desfazer significa gravar de volta a cópia antiga,
exatamente como era.

**Falta de informação conta como problema.** A cada minuto, o sistema consulta
as métricas escolhidas pelo dono da mudança. Se a consulta falha ou não há
dados, isso vale tanto quanto um alerta. Depois de três leituras ruins seguidas,
a liberação para e pede uma decisão.

**Agora, o número desconfortável.** Os donos desligaram o canary em cerca de 92%
das mudanças em que ele poderia ser usado. Os motivos informados foram:

- baixo risco, em 52% dos casos;
- falta de uma métrica adequada para acompanhar, em 19%;
- canary não se aplicava, em 17%;
- urgência, reversão ou liberação que já estava completa, em 11%.

A resposta da Grab é reduzir o trabalho manual. O avanço e a reversão
automáticos já existem como opção, e o próximo passo é usar por padrão as
métricas de saúde que cada serviço já define.

Há também um limite técnico que a empresa reconhece. O sistema olha a saúde
geral, sem comparar quem recebeu a mudança com quem não recebeu. Com poucos
usuários expostos, um defeito pequeno pode se perder no meio do tráfego normal.

Para um projeto menor, dá para aproveitar três ideias sem copiar a estrutura:
sorteio estável por usuário, cópia exata para voltar e parada quando faltam
dados. É a mesma decisão da função de datas da história anterior, que prefere
lançar um erro a adivinhar.

Fonte: [engenharia da Grab](https://engineering.grab.com/canary-rollout).

## Claude 5.6 ganha um aviso para quando o JSON não segue o formato pedido, e a resposta chega como sucesso e é cobrada

Muitos programas pedem ao modelo uma resposta em JSON com campos definidos, para
que o código consiga lê-la. O recurso que cuida disso na API do Claude se chama
saídas estruturadas: você envia um schema, que é a descrição do formato, e
recebe os dados naquele molde.

**O que a documentação diz agora.** Em casos raros, a resposta pode não seguir o
schema. Nos modelos posteriores ao Claude 5.5, a API pode sinalizar isso com um
novo motivo de parada, o `schema_enforcement_failed`. A Anthropic não informa
com que frequência acontece.

O site Notebookcheck noticiou a mudança como o fim da garantia de JSON no Claude
5.6. A página atual traz uma nuance: o aviso de casos raros aparece para as
saídas estruturadas em geral, e a novidade dos modelos recentes é o sinal
explícito.

Os modelos até o 5.5 não devolvem esse sinal e também têm exceções documentadas.
Podem, por exemplo, trocar maiúsculas e minúsculas num valor de lista fechada.

**Por que é fácil deixar passar.** A resposta chega com código HTTP 200, o mesmo
de um pedido que deu certo, e é cobrada. O conteúdo pode vir vazio ou com o JSON
pela metade.

O sinal muda conforme o caminho usado:

- No Amazon Bedrock, o pedido termina em erro.
- No processamento em lote, o item aparece como `succeeded`, ou seja, concluído.
- Na camada compatível com o SDK da OpenAI, o motivo aparece como `length`,
  igual ao de uma resposta cortada por tamanho.

**O que mudar no seu código:**

1. Leia o JSON só quando o motivo de parada for `end_turn`. Execute ferramentas
   só quando for `tool_use`.
2. Se vier `schema_enforcement_failed`, descarte a resposta e não a coloque no
   histórico da conversa.
3. Tente de novo pelo seu próprio código, porque o SDK não repete esse pedido.
   Confira antes se alguma ferramenta do servidor já rodou, pois ela pode rodar
   outra vez.
4. Se falhar de novo, veja se o prompt e o schema pedem os mesmos campos.
   Persistindo, registre o caso ou mande para uma pessoa.

A documentação também recomenda reservar em `max_tokens` cerca do dobro da saída
esperada, contando o raciocínio do modelo.

**JSON válido ainda pode trazer dado inventado.** Se um campo é obrigatório e a
informação não existe no texto, o modelo pode preenchê-lo por conta própria. A
orientação é manter o campo obrigatório e aceitar `null`, para que exista um
jeito honesto de dizer "não encontrei".

O Opus 5.6 e o Sonnet 5.6 saíram nesta semana, e o lançamento está
[na edição de terça](/2026/claude-opus-5-6-skills-maliciosas-rate-limit-global-conciliacao-pix/).
Quem já trocou de modelo deve incluir esse tratamento antes de confiar no
resultado.

Fontes:
[solução de problemas das saídas estruturadas](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting),
[diferenças no Claude 5.5 e anteriores](https://platform.claude.com/docs/en/build-with-claude/structured-outputs/earlier-models)
e
[Notebookcheck](https://www.notebookcheck.net/Anthropic-announces-Claude-5-6-kills-guaranteed-JSON-outputs-and-bills-you-when-it-fails.1485918.0.html).

## Linux 7.5 passa a contar melhor o uso de cada página para decidir o que fica na memória, e os ganhos dependem muito da carga

Quando você abre um arquivo, o Linux guarda uma cópia dele na RAM para a próxima
leitura ser rápida. A memória acaba, e o kernel precisa escolher o que sai. Se
ele descarta algo que será usado logo depois, tem de buscar tudo de novo no
disco.

**Como a escolha é feita.** O MGLRU, um dos mecanismos do kernel para isso,
organiza a memória em gerações, das mais novas às mais antigas. Os pedaços da
geração mais velha são os primeiros candidatos a sair.

O ponto fraco estava em reconhecer o que é muito usado. A proteção só entrava em
ação depois que o kernel já tinha descartado e relido dados demais, e a contagem
de acessos saturava cedo.

**A novidade, chamada MGLRU-FG,** promove pela frequência de uso. Cada acesso
soma pontos. Ao atingir um limite, o pedaço de memória passa para uma geração
mais nova. Conforme as gerações envelhecem, a vantagem antiga se perde sozinha,
sem o kernel atualizar item por item.

O trabalho é de Kairui Song, da Tencent, e já foi incorporado ao Linux 7.5, que
ainda está em desenvolvimento.

**Os números são do próprio autor** e variam bastante com a carga:

- Na compilação do kernel com pouca memória e pressão moderada, o tempo quase
  não mudou: ficou entre 0,2% e 2% menor.
- Na mesma compilação, com swap em disco e o sistema configurado para usá-lo ao
  máximo, caiu de 10 minutos e 30 segundos para 6 minutos e 3 segundos. O
  algoritmo clássico já levava 6 minutos e 19, então aqui a mudança corrige
  sobretudo um ponto fraco do MGLRU.
- Num teste de leitura de arquivos em que poucos dados concentram os acessos,
  houve em média 12,9% mais operações por segundo que no MGLRU anterior.

Ele também mostra um caso em que o algoritmo clássico continua na frente:
arquivos mapeados na memória quando o programa avisa que a leitura será
aleatória. Nesse teste, a versão nova ficou 12,4% atrás.

**O efeito para quem usa Kubernetes.** O conjunto de memória em uso ativo ajuda
a plataforma a decidir quais pods remover quando falta RAM. Segundo o autor, o
MGLRU dava um valor instável, e havia quem o desligasse por isso. A série refaz
essa contagem.

Para saber se o seu sistema usa o MGLRU, rode
`cat /sys/kernel/mm/lru_gen/enabled`. O valor `0x0007` indica todos os
componentes ligados, e `0x0000`, desligados. Não há o que instalar agora: o
ganho chega com o kernel novo, e vale medir com a sua carga.

Fontes:
[apresentação da série na lista do kernel](https://lore.kernel.org/all/20261209-mglru-fg-v9-0-9a20fce0c70d@tencent.com/),
[commit no Linux](https://github.com/torvalds/linux/commit/cfd4c94362f0),
[documentação do MGLRU](https://docs.kernel.org/admin-guide/mm/multigen_lru.html)
e [Phoronix](https://www.phoronix.com/news/Linux-7.5-MGLRU-FG).

## Destaques rápidos para hoje.

- **Banco Central informa exposição de dados de 471.843 chaves Pix sob guarda da
  Neon.** Entre 1º de agosto e 27 de novembro, um terceiro não autorizado obteve
  nome, CPF, instituição, agência, conta e estatísticas de fraude ligadas às
  chaves, segundo o BC. Senhas, saldos e extratos ficaram de fora.

  A Neon diz ter visto um padrão incomum de consultas, mas nega vazamento e uso
  por terceiros. O aviso aos afetados vem só pelo aplicativo ou internet
  banking. Se alguém ligar ou mandar mensagem falando do caso, trate como golpe.
  Fontes:
  [Banco Central](https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Incidentes%20DICT/BC_comunica_ocorrencia_Pix-23.pdf)
  e
  [Agência Brasil](https://agenciabrasil.ebc.com.br/economia/noticia/2026-12/bc-comunica-exposicao-de-dados-de-471-mil-chaves-pix).

- **Invasor voltou à nuvem da ScyllaDB com credenciais que já tinham sido
  apagadas do Jenkins.** O relatório da NebuSec, contratada para investigar,
  conta que o ataque ao serviço de banco de dados começou numa ferramenta
  interna exposta à internet. A ScyllaDB avisou 11 clientes sobre acesso
  indevido a dados.

  A empresa removeu as credenciais do Jenkins, seu servidor de automação, no
  dia 18. No dia 19, o invasor voltou com credenciais apagadas dali, que os
  serviços emissores ainda aceitavam. Apagar um segredo do cofre elimina só a
  sua cópia: revogue também no serviço que o criou. Fontes:
  [NebuSec](https://nebusec.ai/research/scylladb-security-incident/) e
  [ScyllaDB](https://www.scylladb.com/2026/12/19/scylla-cloud-security-incident/).

- **Grafana corrige falha crítica que um usuário só de leitura pode acionar.** A
  CVE-2026-142621 está nas expressões SQL do painel de monitoramento. Uma
  consulta montada para isso pode derrubar o servidor e, segundo a empresa,
  poderia permitir a execução de código. Visitantes sem conta também alcançam a
  falha onde o acesso anônimo de leitura está ligado.

  O recurso vem ativo desde a versão 13.1.0. Nas anteriores afetadas, o risco
  existe só se alguém o ligou. A correção está nas versões 13.4.1, 13.3.4,
  13.2.9, 13.1.13, 13.0.16 e 12.4.18.

  Se não puder atualizar agora, desative a opção `sqlExpressions`, conferindo
  antes quais painéis e alertas dependem dela. O registro da CISA, a agência de
  cibersegurança dos Estados Unidos, não apontava exploração no dia 22. Fontes:
  [Grafana](https://grafana.com/security/security-advisories/cve-2026-142621/),
  [versões corrigidas](https://github.com/grafana/grafana/releases) e
  [registro da CVE](https://github.com/cisagov/vulnrichment/blob/develop/2026/142xxx/CVE-2026-142621.json).

- **GNU Coreutils 9.13 conta caracteres até 14 vezes mais rápido.** O pacote
  reúne comandos básicos do Linux, como `cp`, `mv` e `chmod`. O ganho de 14
  vezes é do `wc -m` com texto ASCII; em UTF-8, são 7 vezes. O `cut -c` ficou 10
  vezes mais rápido em UTF-8.

  Há também correções de permissão. O `cp`, ao preservar o modo do arquivo, e o
  `mv` entre sistemas de arquivos agora limpam listas de acesso que sobravam no
  destino. A versão chega aos poucos, pelas atualizações da sua distribuição.
  Fonte:
  [anúncio do GNU Coreutils](https://lists.gnu.org/archive/html/info-gnu/2026-12/msg00009.html).

- **No TabNews, um Galaxy A15 aposentado virou servidor de casa, sem root.** O
  autor roda o Jellyfin para filmes, o Syncthing para backup de fotos e acesso
  remoto pelo Tailscale, tudo sobre o Termux, um terminal para Android. Um
  agente de IA entra por SSH e confere a saúde do aparelho toda manhã.

  A lição mais útil está no repositório: o celular reiniciava a cada três dias
  porque uma proteção do sistema faz isso após 72 horas sem desbloqueio.
  Desligá-la resolveu, ao custo de uma defesa a menos se o aparelho for roubado.
  Bateria ligada o tempo todo na tomada segue como preocupação do autor. Fontes:
  [post no TabNews](https://www.tabnews.com.br/AIAvadaKedavra/transformei-um-celular-velho-no-meu-servidor-24h-e-uma-ia-virou-admin-dele)
  e [repositório](https://github.com/twogetherhermes/a15-homelab).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: 59960
source_urls:
  - https://forum.proxmox.com/threads/proxmox-virtual-environment-security-advisories.149331/page-7
  - https://johnjean.io/advisories/proxmox-ve-hypervisor-takeover-from-console/
  - https://gitlab.com/qemu-project/qemu/-/issues/4940
  - https://git.proxmox.com/?p=pve-qemu.git;a=commitdiff_plain;h=ce51aa70259dea60c09681d490aadf4dd4829c15
  - https://forum.proxmox.com/threads/cve-2026-137688-any-eta-for-a-patched-pve-qemu-kvm-package.188223/
  - https://forum.proxmox.com/threads/qemu-11-1-available-on-pve-test-and-pve-no-subscription-as-of-now.186669/
  - https://pve.proxmox.com/pve-docs/chapter-pve-faq.html
  - https://www.rescana.com/post/proxmox-ve-spiceterm-vncterm-cve-2026-157312-hypervisor-takeover-upgrade-now
  - https://security-tracker.debian.org/tracker/CVE-2026-137688
  - https://www.cgibs.gov.br/comite-gestor-do-ibs-e-receita-federal-emitem-comunicado-conjunto-sobre-adiamento-da-reforma-tributaria
  - https://www.cgibs.gov.br/upload/arquivos/202612/23212123-ato-conjunto-rfb-cgibs-27pdf-261223-212048.pdf
  - https://www.gov.br/receitafederal/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria-do-consumo/orientacoes-da-reforma-tributaria/cronograma
  - https://www.gov.br/agu/pt-br/comunicacao/noticias/ministro-toffoli-homologa-acordo-e-adia-inicio-da-reforma-tributaria-1
  - https://agenciabrasil.ebc.com.br/justica/noticia/2026-12/dino-pede-destaque-e-stf-levara-reforma-tributaria-ao-plenario-fisico
  - https://www.tabnews.com.br/sendnfemissor/a-receita-mudou-a-data-da-nfs-e-dez-dias-antes-de-valer-como-nao-deixar-isso-fixo-no-codigo
  - https://engineering.grab.com/canary-rollout
  - https://platform.claude.com/docs/en/build-with-claude/structured-outputs/troubleshooting
  - https://platform.claude.com/docs/en/build-with-claude/structured-outputs/earlier-models
  - https://www.notebookcheck.net/Anthropic-announces-Claude-5-6-kills-guaranteed-JSON-outputs-and-bills-you-when-it-fails.1485918.0.html
  - https://lore.kernel.org/all/20261209-mglru-fg-v9-0-9a20fce0c70d@tencent.com/
  - https://github.com/torvalds/linux/commit/cfd4c94362f0
  - https://docs.kernel.org/admin-guide/mm/multigen_lru.html
  - https://www.phoronix.com/news/Linux-7.5-MGLRU-FG
  - https://www.bcb.gov.br/content/estabilidadefinanceira/pix/Incidentes%20DICT/BC_comunica_ocorrencia_Pix-23.pdf
  - https://agenciabrasil.ebc.com.br/economia/noticia/2026-12/bc-comunica-exposicao-de-dados-de-471-mil-chaves-pix
  - https://nebusec.ai/research/scylladb-security-incident/
  - https://www.scylladb.com/2026/12/19/scylla-cloud-security-incident/
  - https://grafana.com/security/security-advisories/cve-2026-142621/
  - https://github.com/grafana/grafana/releases
  - https://github.com/cisagov/vulnrichment/blob/develop/2026/142xxx/CVE-2026-142621.json
  - https://lists.gnu.org/archive/html/info-gnu/2026-12/msg00009.html
  - https://www.tabnews.com.br/AIAvadaKedavra/transformei-um-celular-velho-no-meu-servidor-24h-e-uma-ia-virou-admin-dele
  - https://github.com/twogetherhermes/a15-homelab
-->
