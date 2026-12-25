---
title: 'Tools - Ferramentas para desenvolvedores'
description:
  'Várias ferramentas para desenvolvedores que venho tirando do papel
  atualmente. Tools é onde vou manter todas no mesmo lugar.'
date: 2026-03-25T18:07:00-0300
author: 'Otávio Miranda'
---

Com o advento da IA _("Inteligência" Artificial)_, venho tirando muitas
ferramentas para desenvolvedores que tinha vontade de criar do papel.

Tools _(esta página)_ é onde vou agregar todas essas ferramentas.

**Links rápidos para as ferramentas**

- **[OMXTerm](https://github.com/luizomf/omxterm)**
- **[omq](https://github.com/luizomf/omqueue-rs)**
- **[secret-proxy](https://github.com/luizomf/secret-proxy)**
- **[sannux](https://github.com/luizomf/sannux)**
- **[omskills](https://github.com/luizomf/omskills)**
- **[Markdown Editor](/editor/)**
- **[WireGuard Config Generator](https://wireguard.otaviomiranda.com.br/)**
- **[SSH Toolkit](https://sshtoolkit.otaviomiranda.com.br/)**
- **[Loudterm TTS](https://github.com/luizomf/loudterm)**
- **[dotfiles](https://github.com/luizomf/dotfiles)**
- **[Om Theme - VS Code](https://marketplace.visualstudio.com/items?itemName=omthemes.omthemes)**
- **[BGRemover](https://github.com/luizomf/bgremover)**

---

## OMXTerm

O **OMXTerm** é o meu terminal, e é nele que eu trabalho todo dia. Tem abas,
várias janelas, temas, transparência com blur e fontes com ligaduras e ícones já
incluídas. Ele roda o shell que você já usa, então seu prompt, seus aliases e
seu histórico continuam iguais. Tem para macOS (Apple Silicon), Windows e Linux.

- Link: **[OMXTerm](https://github.com/luizomf/omxterm)**

---

## omq - Fila de tarefas e agendador

Você entrega um comando e o **omq** roda em segundo plano: agora, em um horário
marcado ou de tempos em tempos, como no `cron`. A diferença é que ele guarda o
que o comando imprimiu e como terminou. Se o computador estava desligado na
hora, a tarefa roda depois, uma vez só. É um programa só, sem servidor e sem
root, para macOS e Linux.

- Link: **[omq](https://github.com/luizomf/omqueue-rs)**

---

## secret-proxy - Chaves de API longe dos agentes

Se você deixa um agente de IA rodar comandos na sua máquina, ele consegue ler as
chaves de API do seu ambiente e do seu `.env`. Com o **secret-proxy**, o que
fica lá é um valor falso. A chave verdadeira só entra na saída da requisição, e
só quando ela vai para a API dona daquela chave.

Ele protege contra acidente (um `cat .env`, um log, um pacote curioso), não
contra um programa que vá atrás das chaves de propósito. O código foi escrito e
revisado por agentes de IA, sem revisão humana. Roda nas minhas máquinas, mas
leia os limites no repositório antes de usar.

- Link: **[secret-proxy](https://github.com/luizomf/secret-proxy)**

---

## sannux - Agentes de IA dentro do Docker

O nome vem de _Sandbox Linux_. São modelos prontos de Docker para rodar Claude
Code, Codex, Gemini CLI, opencode, Pi e outros agentes dentro de um container. O
agente ganha um Linux completo e a pasta do projeto, sem enxergar a sua home de
verdade. Também [tem vídeo](https://youtu.be/wqe0VU5L5aU).

- Link: **[sannux](https://github.com/luizomf/sannux)**

---

## omskills - Skills para agentes de código

Instruções prontas que ensinam o agente a planejar, dividir o trabalho em
tickets, revisar código e passar o contexto para outra sessão. Funcionam no
Claude Code, no Codex, no Pi e em outros que leem `SKILL.md`. Nasceram como uma
adaptação das [skills do Matt Pocock](https://github.com/mattpocock/skills).

- Link: **[omskills](https://github.com/luizomf/omskills)**

---

## Markdown Editor

Criei este [Markdown Editor](/editor/) na esperança de escrever em qualquer
lugar, mesmo sem o meu editor favorito (`nvim`). Na verdade, ele acabou sendo
muito mais do que isso. Por rodar no navegador, sempre estou com ele aberto para
anotações em geral.

- Link: **[Markdown Editor](/editor/)**

---

## WireGuard Config Generator

**WireGuard Config Generator** é um gerador de configurações para o WireGuard.
Isso é uma mão na roda para quem não tem uma rede grande o suficiente para um
gerenciador, mas grande para se perder nos arquivos de configuração. Testei com
10 máquinas, funcionou perfeitamente. Ele gerencia o processo de criação das
configurações e evita erros bobos, como IP ou chaves no peer incorreto.

- Link:
  **[WireGuard Config Generator](https://wireguard.otaviomiranda.com.br/)**

---

## SSH Toolkit

Seguindo a mesma lógica do WireGuard Config Generator, também criei o **SSH
Toolkit**. Um monte de ferramentas que te ajudam a configurar o SSH de ponta a
ponta. Inclusive, explicando o que é cada uma das configurações. Também gera os
comandos que precisa executar.

- Link: **[SSH Toolkit](https://sshtoolkit.otaviomiranda.com.br/)**

---

## Loudterm TTS

Loudterm TTS é um aplicativo que usa o modelo Kokoro-82M para converter texto em
fala. Funciona com 8 idiomas, incluindo PT-BR. Também tem uma qualidade
impressionante para algo gratuito. Eu ouço artigos em inglês e português
enquanto faço outras coisas. Tudo gerado por ele.

- Link: **[Loudterm TTS](https://github.com/luizomf/loudterm)**

---

## dotfiles

Todo o meu ambiente Dev está aqui.

- Link: **[dotfiles](https://github.com/luizomf/dotfiles)**

---

## OM Theme - Tema para VS Code

É o tema Dracula, só que mais escuro. Fiz enquanto usava o VS Code e as pessoas
gostam bastante dele: já passou de 275 mil instalações.

- Link:
  **[Om Theme - VS Code](https://marketplace.visualstudio.com/items?itemName=omthemes.omthemes)**

---

## BGRemover - Remove o fundo de imagens

Remove o fundo de imagens mantendo o personagem principal e fundo transparente.
Garanto que você já deve ter pagado algum software para fazer isso.

- Link: **[BGRemover](https://github.com/luizomf/bgremover)**
