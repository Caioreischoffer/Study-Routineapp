# Design

## Princípios

- App em telas, com abas no topo. A tela **Hoje** mostra o que fazer agora.
- Uma cor de destaque por tela, usada no botão principal.
- Bordas de 1px em vez de sombras. Cantos de 6 a 10px.
- Texto do corpo com 16px ou mais e áreas de toque com 44px ou mais. Funciona em 360px de largura e nos temas claro e escuro.

## Temas (Caio X, dez. 2026)

Três temas em `app/globals.css`, escolhidos em **Mais → Cores**: **Noite verde** (padrão), **Brasa** e **Areia**. Cada um tem uma cor de destaque (`--pri`), neutros próprios e uma cor por área (`--c-estudo`, `--c-corpo`, `--c-comida`, `--c-mente`, `--c-lazer`). Texto sobre o destaque usa `--pri-on`, nunca branco fixo. `tests/theme.test.ts` confere o contraste AA.

Imagem antes de texto: foto do exercício, lombada real do livro, ícone do alimento. Explicações ficam atrás de um toque.

Fonte: DM Sans.

## Regras aplicadas

- Etiquetas de status: Concluído, Parcial, Não iniciado, Atrasado, Hoje, Ativo, Pausado.
- Apagar uma tarefa ou um cartão abre uma janela de aviso com botão vermelho.
- Erros de salvar ou carregar aparecem numa notificação, nunca como tela vazia.
- Rótulo pequeno em destaque acima de cada título, menor que o título.

## Histórico

Houve uma versão anterior, "Linear, mais quente" (menu lateral, fundo creme, destaque âmbar, referência boords.com no [Refero Styles](https://styles.refero.design/)). Ela foi comparada com esta, e esta foi a escolhida.
