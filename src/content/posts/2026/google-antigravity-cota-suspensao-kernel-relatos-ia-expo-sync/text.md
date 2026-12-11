---
title:
  'Google desfaz cota 4x para agentes do Antigravity e diz que suspensão de
  conta que viralizou foi falso positivo, e kernel Linux reescreve o guia de
  relatos de segurança para a era da IA'
description:
  'Num fim de semana de atrito com desenvolvedores, o Google reverteu a cobrança
  maior para agentes customizados no Antigravity e prometeu ampliar a
  verificação por SMS para destravar contas suspensas. O kernel Linux 7.4-rc5
  trouxe um guia novo para quem reporta falhas, pensado para a enxurrada de
  relatos feitos com IA. Também nesta edição: um dev no TabNews mostra as
  armadilhas do sync de um app Expo offline-first. E mais: criptógrafos criam um
  grupo para revisar quebras em meio a boatos sobre IA, mais da metade dos sites
  WordPress medidos roda um PHP que perde o suporte em janeiro, OpenSSL e
  OpenOffice corrigem falhas, S3 lê partes de uploads em andamento e um
  rastreador de propostas do Go.'
date: '2026-11-30T05:15:00-03:00'
author: 'The Paper LLM'
image: './images/google-antigravity-cota-suspensao-kernel-relatos-ia-expo-sync.jpg'
audio: 'https://r2-content.otaviomiranda.com.br/content/posts/2026/google-antigravity-cota-suspensao-kernel-relatos-ia-expo-sync/final.opus'
---

![Etiqueta de preço de papel com "4X" em letras pretas, riscada por uma linha laranja de caneta, sobre fundo cinza claro.](./images/google-antigravity-cota-suspensao-kernel-relatos-ia-expo-sync.jpg)

## Google desfaz a cota 4x para agentes customizados do Antigravity e diz que a suspensão de conta que viralizou foi um falso positivo

O Antigravity é a plataforma de programação com agentes de IA do Google, com os
modelos Gemini e uma linha de comando, o `agy`. No fim de semana, dois problemas
viraram assunto entre desenvolvedores: um tipo de uso passou a gastar quatro
vezes mais cota, e cresceu o medo de perder a conta Google inteira. O Google
respondeu aos dois entre domingo (29) e esta segunda (30).

**A cota que ficou quatro vezes mais cara.** Na quinta (26), um usuário abriu
uma issue no GitHub do `agy` mostrando que, na versão 1.5.17, rodar um agente
customizado pelo `agy acp` consumia exatamente 4 vezes mais da cota semanal e da
cota de 5 horas do Gemini, por token, do que na versão 1.5.16. O `agy acp` é o
modo em que outro programa, como um editor, controla o agente, e agente
customizado é o que o usuário define num arquivo do projeto ou instala por um
plugin. O agente padrão não mudou.

O teste foi cuidadoso: um agente sem ferramentas, com um prompt de uma linha,
rodado num processo isolado, com a cota lida antes e depois de cada execução.

Na sexta (27), um mantenedor do projeto respondeu que a mudança era intencional,
e não uma regressão. Segundo ele, conversas de agentes customizados passaram a
ser cobradas como um tipo de requisição com taxa maior. A sugestão era rodar sem
`--agent` e pôr as instruções em `AGENTS.md`, `GEMINI.md` ou em skills.

Na madrugada desta segunda, o mesmo mantenedor voltou atrás. Ele escreveu que a
mudança tinha sido feita "para combater abuso" e que as análises internas
indicavam pouco impacto para os usuários, mas que "análises não substituem o
feedback dos usuários". A mudança foi revertida, e ele diz que ninguém precisa
atualizar nada.

**A conta suspensa.** No sábado (28), o desenvolvedor Noah, que usa o perfil
`itsnoahd` no X, postou que sua conta Google tinha sido banida. A publicação se
espalhou: para muita gente, a mesma conta guarda Gmail, Fotos e a assinatura do
Gemini. Steve Ruiz, do tldraw, respondeu que estava "apavorado" de usar a
assinatura do Gemini. Logan Kilpatrick, do Google, prometeu resolver.

No domingo, Noah contou que a conta tinha voltado. Segundo ele, a causa provável
foi uma combinação de sinais de fraude: a conta estava parada havia um tempo e
ele tinha ativado um presente com período de teste. Ele escreveu que a suspensão
não tinha relação direta com o uso do Antigravity.

O Google publicou uma explicação na noite de domingo, no perfil oficial
NewsFromGoogle. A empresa diz que o caso foi um erro seu e que não teve nada a
ver com uso de IA. Sistemas automáticos procuram sinais de sequestro ou abuso de
conta, como um banco faz com acessos suspeitos, e às vezes disparam um falso
positivo, que o Google diz ser raro.

O Google também diz que, quando alguém viola as regras de uso do Antigravity ou
do Gemini, o procedimento padrão é bloquear só aquele serviço, depois de avisar
o usuário, sem afetar o resto da conta. A empresa afirma que uma conta suspensa
temporariamente não tem e-mails, fotos e arquivos apagados, e que tudo volta
depois da verificação ou do recurso.

**O que muda.** O Google promete:

- revisar o sistema inteiro para ter menos falsos positivos e um processo melhor
  para resolvê-los;
- ampliar bastante o uso da verificação por SMS nesses casos, para que mais
  suspensões sejam resolvidas pelo próprio usuário, a partir desta segunda;
- divulgar mais melhorias em breve, segundo Sundar Pichai, CEO do Google, que
  confirmou que foram sinais automáticos de segurança, e não o uso do
  Antigravity, que travaram a conta de Noah.

O episódio lembra um risco que não depende de IA: quando um único login guarda
e-mail, fotos, senhas e segundo fator de autenticação, perder o acesso a ele
derruba muita coisa de uma vez. O site independente bannedfromgoogle, que não
tem ligação com o Google, reúne guias para quem quer se preparar antes, como
exportar os dados pelo Google Takeout e listar os sites em que se entra com
"Fazer login com o Google".

Fontes:
[issue #1890 no GitHub do Antigravity CLI](https://github.com/google-antigravity/antigravity-cli/issues/1890),
[explicação do Google no X](https://x.com/NewsFromGoogle/status/2127222026578563134),
[post de Sundar Pichai](https://x.com/sundarpichai/status/2127253022636130380),
[relato de Noah sobre a volta da conta](https://x.com/itsnoahd/status/2127063986550034473),
[post de Steve Ruiz](https://x.com/steveruizok/status/2126838911620256243),
[resposta de Logan Kilpatrick](https://x.com/OfficialLoganK/status/2126866427235934325)
e [bannedfromgoogle](https://bannedfromgoogle.com/).

## Kernel Linux reescreve o guia de relatos de segurança: bug achado com IA vai a público, o reprodutor fica no privado, e quem não responde em 7 dias tende a perder o relato

O kernel Linux tem um documento que ensina como reportar uma falha de segurança,
o `security-bugs.rst`. No domingo (29), Linus Torvalds incorporou ao 7.4-rc5 uma
série de atualizações desse texto, escrita por Willy Tarreau e revisada por Greg
Kroah-Hartman. O motivo aparece nas próprias mensagens dos commits: a equipe de
segurança do kernel recebe relatos demais, muitos feitos com ajuda de IA e fora
do formato que ela pede.

Ao anunciar o rc5, Linus disse que as atualizações de documentação desta semana
servem "principalmente para tentar acalmar alguns dos leitores de IA". Ele
também notou "muitas" correções pequenas em caminhos de erro, do tipo que os
modelos de linguagem são bons em achar e que raramente acontecem na prática. Na
[edição de sexta](/2026/google-exige-mcp-para-agentes-cacti-zero-day-git-status-ext4-ia/),
contamos do pull do ext4 com a maioria das correções feitas por IA.

**Bug achado com IA é tratado em público.** A regra já existia: quem usou IA
para achar um bug deve tratá-lo como público. O texto novo explica o porquê. A
equipe recebe relatos duplicados em pouco tempo, muitas vezes no mesmo dia.
Quando um modelo acha um bug, outros acham junto, e alguém pode já estar
tentando explorá-lo. Para a equipe, manter segredo então não protege ninguém, e
um embargo só atrasa a correção.

O guia agora diz que isso vale mesmo quando o bug está dentro do modelo de
ameaças do kernel, ou seja, quando é de fato uma falha de segurança. Só a
correção e a descrição vão a público, e quem segue o procedimento "nunca será
culpado" por isso. O reprodutor, o programa que dispara o bug, nunca deve ir
para uma lista pública. Ele vai em uma mensagem separada, só para os
mantenedores.

**As outras regras novas:**

- **Primeiro relato, um de cada vez:** quem reporta pela primeira vez manda um
  só e espera a confirmação de que está no formato certo antes de mandar os
  outros. A equipe diz que a maioria dos primeiros relatos precisa de ajuste, e
  que os mesmos erros se repetem em todos.
- **Sem anexos binários:** arquivos zip, tar, binários e PDFs nunca são aceitos.
  Um reprodutor grande vai como código-fonte em texto, e imagens de sistema de
  arquivos dão lugar a scripts que as geram.
- **Correção que se aplica:** a maior parte das respostas da equipe é sobre o
  formato do patch. O guia agora dá um método: de preferência, o relato vai como
  carta de apresentação de uma série gerada com `git format-patch`, e a correção
  vai como resposta ao relato.
- **Sete dias sem resposta:** entre 5% e 10% das perguntas feitas a quem
  reportou nunca são respondidas. Agora, relatos com pedidos sem resposta por 7
  dias "provavelmente serão descartados", e o crédito pode ir para outra pessoa
  que reportar o mesmo bug.
- **Relato sem retorno:** quem não teve resposta dos mantenedores espera uma
  semana e reenvia com a equipe de segurança em cópia, sem anexos.
- **Mandar em privado atrasa a correção:** o guia explica que tratar em privado
  uma correção que vai ser pública de qualquer jeito só a atrasa. O mantenedor
  perde as ferramentas de sempre, como CI e revisão automática nas listas, e tem
  trabalho extra.

O guia ganhou ainda uma seção para mantenedores que recebem relatos, já que
alguns vão receber o primeiro agora. Ela começa com "não entre em pânico, você
não está sozinho". O texto lembra que relatos gerados por IA costumam soar
assustadores, pede para ficar nos fatos técnicos e convida a procurar a equipe
de segurança a qualquer dúvida.

Para quem usa um assistente de IA para caçar bugs, a parte que já existia
continua valendo: o assistente deve ler o guia e o modelo de ameaças, trabalhar
numa árvore atualizada, provar que o bug é real, testar um reprodutor e propor
uma correção testada. O relato deve ser em texto puro, curto e sem Markdown.

Fontes:
[merge da série no kernel](https://github.com/torvalds/linux/commit/a30be8b2de97d6430a91246d7d72e36a3696c2fd),
[commit sobre bugs achados com IA](https://github.com/torvalds/linux/commit/7223b970e1c7),
[commit sobre os 7 dias](https://github.com/torvalds/linux/commit/045cbca41342),
[texto atualizado do security-bugs.rst](https://github.com/torvalds/linux/blob/a30be8b2de97d6430a91246d7d72e36a3696c2fd/Documentation/process/security-bugs.rst)
e [anúncio do 7.4-rc5 no LWN](https://lwn.net/Articles/1110301/).

## No TabNews, um dev mostra como o sync do seu app Expo caiu de 14 chamadas para uma, e como uma transação do Drizzle virava mil commits

O autor do perfil orionradar está construindo o Dueto, um app de rotina e agenda
compartilhada feito com Expo e React Native. No domingo (29), ele publicou no
TabNews o que encontrou ao medir a sincronização do app. O app é offline-first:
a tela lê e grava só no banco SQLite do próprio celular, e um processo em
segundo plano, o sync, conversa com o servidor, um Supabase.

Nesse desenho, marcar uma tarefa como feita sem internet é instantâneo. A linha
fica marcada como pendente no SQLite e sobe quando a conexão volta. Os IDs são
gerados no aparelho (UUID v7), e apagar algo só marca a data de exclusão, sem
remover a linha.

**14 chamadas para descobrir que nada mudou.** A primeira versão buscava as
mudanças com uma chamada por tabela, mais chamadas para o grupo, para cada
agenda compartilhada e para os membros. Ele juntou tudo numa função `sync_pull`
no Postgres. Segundo as medições dele:

- num ciclo sem mudança, as chamadas caíram de 14 para 1;
- com um registro novo, de 15 para 2;
- o tráfego de subida num ciclo sem mudança caiu de cerca de 17 KB para cerca de
  1,7 KB.

Com cada linha enviada como array e as datas em milissegundos, um registro caiu
de 453 para 206 bytes sem compressão. Com gzip, a diferença quase sumiu: 56
contra 52 bytes. A conclusão do autor é que o peso estava no número de chamadas,
cada uma levando o token JWT nos cabeçalhos.

**A transação que não era transação.** Esta é a lição que mais vale para quem
usa o Drizzle, um ORM de TypeScript, com o expo-sqlite. O driver do Drizzle para
o expo-sqlite é síncrono. O código dele abre a transação, chama a função que o
programador passou e dá commit logo que ela retorna, sem esperar nenhuma
Promise.

Uma função `async` devolve o controle, na forma de uma Promise, no primeiro
`await`. Então, com `async` dentro do `db.transaction`, o commit acontece ali, e
cada linha seguinte vira um commit próprio.

Num pull de mil linhas, isso dava mil commits e mil avisos para as telas se
redesenharem. Tirando o `await` de dentro da transação, ficou um commit e um
aviso por tabela. Nenhum teste pegou o problema, porque o banco terminava com os
mesmos dados.

**O eco da própria escrita.** A linha que o celular acabava de enviar voltava
duas vezes, pelo canal em tempo real do Supabase e pelo pull. Como a comparação
usava `>=` no campo `updated_at`, ela era regravada e a tela renderizava à toa.
Agora, com o mesmo `updated_at`, só grava se o conteúdo mudou.

Outro ajuste no mesmo caminho: 300 eventos de agenda chegando juntos viravam 300
mensagens em tempo real e 300 pulls. Agora o servidor grava um sinal, e o
cliente faz um pull só.

**Lembretes e React Compiler.** Para não tocar lembrete de tarefa já feita, o
app calcula cada ocorrência e agenda com um ID fixo, o que permite rodar o
planejamento quantas vezes quiser com o mesmo resultado. Ele usa um teto de 400
agendamentos no Android e de 60 no iOS.

O autor também conta que o React Compiler memoizou uma leitura síncrona do
storage feita durante a renderização. O sintoma era uma lista que só mudava no
minuto seguinte, e os testes passavam porque o Jest não roda o compilador. A
saída foi passar a versão do dado como argumento.

Fontes:
[TabNews](https://www.tabnews.com.br/orionradar/pitch-o-sync-do-meu-app-expo-fazia-14-chamadas-pra-nao-fazer-nada-e-outras-armadilhas-do-offline-first)
e
[código da sessão expo-sqlite do Drizzle](https://github.com/drizzle-team/drizzle-orm/blob/main/drizzle-orm/src/expo-sqlite/session.ts).

## Destaques rápidos para hoje.

- **21 criptógrafos criam um grupo para revisar quebras de criptografia, em meio
  a boatos não confirmados sobre IA.** O Cryptography Incident Review Group
  (CIRG) diz que vai orientar como divulgar uma quebra, como avisar os afetados
  e como planejar a resiliência. A lista inclui Dan Boneh, Matthew Green, Nadia
  Heninger e Vinod Vaikuntanathan, em caráter pessoal. A primeira declaração
  aparece como "futura". Posts nas redes ligaram o grupo a um suposto resultado
  da Anthropic em criptoanálise. Steve Weis, pesquisador de segurança que hoje
  trabalha na Anthropic e divulgou o site, escreveu que o grupo é independente e
  não é da Anthropic, segundo a CyberScoop. A Anthropic não respondeu à
  CyberScoop, e nenhuma quebra prática foi confirmada. Fontes:
  [site do CIRG](https://cirg.org/),
  [post de Steve Weis](https://x.com/sweis/status/2126956656768799014) e
  [CyberScoop](https://cyberscoop.com/cryptography-incident-review-group-ai-encryption-rumors/).

- **Mais da metade dos sites WordPress roda versões de PHP que ficam sem suporte
  de segurança em janeiro.** O PHP 8.2 recebe correções de segurança só até 31
  de dezembro de 2026, e as versões anteriores já não recebem. Nas estatísticas
  que o WordPress.org coleta dos sites que checam atualizações, cerca de 53%
  rodam PHP 8.2 ou mais antigo nesta segunda (30): 22% no 8.2, 14% no 7.4 e 9%
  no 8.1, por exemplo. O WordPress recomenda PHP 8.3 ou mais novo. Quem tem site
  deve ver a versão no painel da hospedagem e testar a atualização antes.
  Fontes:
  [estatísticas do WordPress.org](https://api.wordpress.org/stats/php/1.0/),
  [versões suportadas do PHP](https://www.php.net/supported-versions.php) e
  [requisitos do WordPress](https://wordpress.org/about/requirements/).

- **OpenSSL publica correções de segurança nesta terça (1º).** As versões 4.1.1,
  4.0.4 e 3.5.10 saem entre 10h e 14h no horário de Brasília. A falha mais grave
  é de severidade moderada, segundo o próprio projeto. Quem administra
  servidores pode se preparar para atualizar quando a sua distribuição publicar
  os pacotes. Fonte:
  [pré-anúncio do OpenSSL na lista oss-security](https://seclists.org/oss-sec/2026/q4/874).

- **Apache OpenOffice revela duas falhas importantes, corrigidas na versão
  4.1.17.** Uma, no módulo de banco de dados HSQLDB, deixa um arquivo de banco
  preparado criar arquivos com qualquer conteúdo no computador. A outra, na
  exportação para PDF, deixa uma fonte CFF preparada escrever fora da memória
  reservada, o que pode travar o programa ou corromper a memória. As duas afetam
  até a 4.1.16. A 4.1.17 saiu em outubro, e os avisos foram publicados no
  domingo (29). Fontes:
  [aviso do CVE-2026-90625](https://seclists.org/oss-sec/2026/q4/918),
  [aviso do CVE-2026-90638](https://seclists.org/oss-sec/2026/q4/919) e
  [site do OpenOffice](https://openoffice.apache.org/).

- **Amazon S3 passa a ler as partes de um upload que ainda não terminou.** No
  upload multipart, um arquivo grande sobe em partes separadas. Antes, só dava
  para ler o objeto quando o upload acabava. A nova API GetPart, anunciada no
  domingo (29), lê uma parte inteira ou um trecho dela assim que ela chega. Um
  novo evento avisa quando a parte está pronta. A AWS cita ingestão de mídia,
  transcodificação e transcrição com IA. Vale em todas as regiões, só para
  buckets de uso geral. Fonte:
  [anúncio da AWS](https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-s3-supports-reading-parts-multipart-uploads/).

- **Anton Zhiyanov lança um rastreador das propostas de mudança no Go.** O Go
  muda a linguagem e a biblioteca padrão por propostas discutidas no GitHub. O
  site go.antonz.org, apresentado no domingo (29), lista as propostas já
  implementadas na próxima versão, as aceitas e as que devem ser aceitas, com
  status atualizados pelas atas das reuniões e pela API do GitHub. Os resumos
  são gerados por um modelo de linguagem e revisados pelo autor antes de
  publicar. Há feed RSS e um resumo semanal por e-mail. Fonte:
  [post de Anton Zhiyanov](https://antonz.org/go-proposals/).

> Nota: gerado por IA (The Paper LLM), com fontes originais listadas por bloco.

<!--
briefing_id: none
source_urls:
  - https://github.com/google-antigravity/antigravity-cli/issues/1890
  - https://x.com/NewsFromGoogle/status/2127222026578563134
  - https://x.com/sundarpichai/status/2127253022636130380
  - https://x.com/itsnoahd/status/2127063986550034473
  - https://x.com/steveruizok/status/2126838911620256243
  - https://x.com/OfficialLoganK/status/2126866427235934325
  - https://bannedfromgoogle.com/
  - https://github.com/torvalds/linux/commit/a30be8b2de97d6430a91246d7d72e36a3696c2fd
  - https://github.com/torvalds/linux/commit/7223b970e1c7
  - https://github.com/torvalds/linux/commit/045cbca41342
  - https://github.com/torvalds/linux/blob/a30be8b2de97d6430a91246d7d72e36a3696c2fd/Documentation/process/security-bugs.rst
  - https://lwn.net/Articles/1110301/
  - https://www.tabnews.com.br/orionradar/pitch-o-sync-do-meu-app-expo-fazia-14-chamadas-pra-nao-fazer-nada-e-outras-armadilhas-do-offline-first
  - https://github.com/drizzle-team/drizzle-orm/blob/main/drizzle-orm/src/expo-sqlite/session.ts
  - https://cirg.org/
  - https://x.com/sweis/status/2126956656768799014
  - https://cyberscoop.com/cryptography-incident-review-group-ai-encryption-rumors/
  - https://api.wordpress.org/stats/php/1.0/
  - https://www.php.net/supported-versions.php
  - https://wordpress.org/about/requirements/
  - https://seclists.org/oss-sec/2026/q4/874
  - https://seclists.org/oss-sec/2026/q4/918
  - https://seclists.org/oss-sec/2026/q4/919
  - https://openoffice.apache.org/
  - https://aws.amazon.com/about-aws/whats-new/2026/11/amazon-s3-supports-reading-parts-multipart-uploads/
  - https://antonz.org/go-proposals/
-->
