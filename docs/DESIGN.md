# Design

## Princípios

- App em telas, com abas no topo. A tela **Hoje** mostra o que fazer agora.
- Uma cor de destaque por tela, usada no botão principal.
- Bordas de 1px em vez de sombras. Cantos de 6 a 10px.
- Texto do corpo com 16px ou mais e áreas de toque com 44px ou mais. Funciona em 360px de largura.

## Hoje · Ace07x

Em /rotina, hoje.css aplica o fundo obsidiana e cartões de grafite com borda visível. O azul #168DCA destaca a atividade atual e #52BDE8 realça texto e ícones. A coroa fica dourada ao concluir o dia. O anel mede todas as tarefas que contam no dia, e o traço indica um essencial fora da agenda. No celular, Hoje exibe a atividade atual e as três seguintes. No computador, a agenda inteira rola dentro do cartão. Com três ou mais tarefas atrasadas durante os estudos, o botão de cinco minutos usa o cronômetro de foco existente. Treino usa uma malha local sob demanda e imagens estáticas por treino. Consulte public/3d/graphite.txt para os créditos.

## Temas (Caio X, dez. 2026)

Nas demais telas: **vidro escuro sobre uma pintura**. Ele fica em `app/globals.css`. Em **Mais → Fundo e cor do app** dá para escolher uma de 5 pinturas, e cada uma muda a cor de destaque (`--pri`). Não há mais temas claro e escuro.

Imagem antes de texto: foto do exercício, lombada real do livro, ícone do alimento. Explicações ficam atrás de um toque.

Fonte: DM Sans.

## Regras aplicadas

- Etiquetas de status: Concluído, Parcial, Não iniciado, Atrasado, Hoje, Ativo, Pausado.
- Apagar uma tarefa ou um cartão abre uma janela de aviso com botão vermelho.
- Erros de salvar ou carregar aparecem numa notificação, nunca como tela vazia.
- Rótulo pequeno em destaque acima de cada título, menor que o título.

## Histórico

Houve uma versão anterior, "Linear, mais quente" (menu lateral, fundo creme, destaque âmbar, referência boords.com no [Refero Styles](https://styles.refero.design/)). Ela foi comparada com esta, e esta foi a escolhida.

## Peças do visual

- **`.vidro`**: todo cartão. **`.vidrinho`**: abas, chips e botões secundários. Só a tela inicial mostra a pintura nítida e por isso só nela o vidro desfoca o fundo; nas outras a pintura já vem suave, o que pesa menos no celular.
- **`<Hero art="…">`** (`components/ui/Hero.tsx`): topo de toda tela, com título grande e fino e um objeto 3D em movimento.
- **`<Object3D name="…">`** (`components/ui/Object3D.tsx`): vídeo WebM com fundo transparente em `public/3d/`. Parado (imagem) no Safari e para quem pede menos movimento.
- **`<Icon3D name="…">`**: ícones pequenos (Fluent Emoji 3D, MIT), em `public/3d/e-*.webp`.
- Objetos: `livros` (Estudo), `cartas` (Revisão), `halter` e `corpo-*` (Treino), `tigela` (Comida), `vela` (Mente), `calendario`, `sino` (Avisos), `trofeu` (Metas), `engrenagem` (Mais). Para criar outro: uma função nova em `tools/arte/objetos.py`, depois `tools/arte/video.py`.
- **Animações:** cada tela entra peça por peça (`.tela`), barras crescem, botões afundam ao toque, marcações dão um salto. Tudo para com `prefers-reduced-motion`.
- Diálogos abrem no `<body>` (portal), porque um cartão de vidro prenderia um elemento fixo.

## Tela inicial (Hoje)

Inspirada no painel "Locked in".

- `components/inicio/Scene.tsx` desenha a pintura de todas as telas e a abertura (uma vez por visita; um toque pula).
- `components/inicio/Tell.tsx` e `lib/tell.ts`: a caixa de texto. Lê português no próprio aparelho, sem IA. O que não entende vira item da lista de hoje.
- `components/inicio/Cards.tsx`: missões, hoje, treino, água, foco e semana.
- `lib/inicio.ts`: dia do ano, nível (10 XP por tarefa, 1 XP a cada 5 min de foco, 200 por nível), pinturas e frases.
- Pinturas em `public/cenas/`, todas em domínio público: Church 1860, Aivazovsky 1850, Bierstadt 1868 (duas), Cole 1836.
- Frasco, ampulheta e corpo em `public/inicio/`, feitos por `tools/arte/objetos.py` no Blender. O corpo é o modelo do MakeHuman (CC0).
- No computador, o menu fica à esquerda em todas as telas.
