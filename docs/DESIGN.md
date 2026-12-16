# Design

## Princípios

- App em telas, com abas no topo. A tela **Hoje** mostra o que fazer agora.
- Uma cor de destaque por tela, usada no botão principal.
- Bordas de 1px em vez de sombras. Cantos de 6 a 10px.
- Texto do corpo com 16px ou mais e áreas de toque com 44px ou mais. Funciona em 360px de largura e nos temas claro e escuro.

## Paleta em 3 níveis (método do livro *Refactoring UI*)

- **Primária:** índigo, escala de 10 tons de `#eef0fd` a `#29326a`. Botão principal em `#5266e0` (contraste 4,8:1 com branco, AA).
- **Neutros:** cinza frio, escala de 10 tons de `#f8f9fb` a `#161a24`. Cobrem cerca de 90% da interface.
- **Apoio (status):** sucesso verde, atenção âmbar, perigo vermelho, neutro cinza. Sempre como etiqueta suave com texto, nunca só a cor.

Fonte: DM Sans.

## Regras aplicadas

- Etiquetas de status: Concluído, Parcial, Não iniciado, Atrasado, Hoje, Ativo, Pausado.
- Apagar uma tarefa ou um cartão abre uma janela de aviso com botão vermelho.
- Erros de salvar ou carregar aparecem numa notificação, nunca como tela vazia.
- Rótulo pequeno em destaque acima de cada título, menor que o título.

## Histórico

Houve uma versão anterior, "Linear, mais quente" (menu lateral, fundo creme, destaque âmbar, referência boords.com no [Refero Styles](https://styles.refero.design/)). Ela foi comparada com esta, e esta foi a escolhida.
