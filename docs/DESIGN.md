# Design

## Princípios

- App em telas, com abas no topo. A tela **Hoje** mostra o que fazer agora.
- Uma cor de destaque por tela, usada no botão principal.
- Bordas de 1px em vez de sombras. Cantos arredondados.
- Texto do corpo com 16px ou mais e áreas de toque com 44px ou mais. Funciona em 360px de largura.

## Hoje · Ace07x

Em /rotina, hoje.css aplica o fundo obsidiana e cartões de grafite com borda visível. O azul #168DCA destaca a atividade atual e #52BDE8 realça texto e ícones. A coroa fica dourada ao concluir o dia. O anel mede todas as tarefas que contam no dia, e o traço indica um essencial fora da agenda. No celular, Hoje exibe a atividade atual e as três seguintes. No computador, a agenda inteira rola dentro do cartão. Com três ou mais tarefas atrasadas durante os estudos, o botão de cinco minutos usa o cronômetro de foco existente. Treino usa uma malha local sob demanda e imagens estáticas por treino. Consulte public/3d/graphite.txt para os créditos.

## Eclipse

As seis abas compartilham a paleta em app/globals.css. A preferência de fundo antiga continua nos dados, sem efeito visual. A data usa 18 px no celular e 22 px no computador. A linha azul sob o dia do ano acompanha o progresso anual.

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

- app/layout.tsx contém a abertura diária de 3,5 s. Nas demais visitas dura 520 ms. Com movimento reduzido, a marca fica estática por 350 ms.
- components/ui/Hero.tsx mostra o título e o objeto 3D sobre fundo liso. O eclipse aparece apenas na abertura e em Hoje. As classes vidro e vidrinho usam grafite.
- components/inicio/Body.tsx compartilha a figura interativa entre Hoje e Treino. A imagem estática substitui o WebGL quando necessário.
- components/inicio/Tell.tsx e lib/tell.ts interpretam o texto em português no próprio aparelho.
- components/inicio/Cards.tsx reúne agenda, treino, água, foco e semana.
- O retrato local em public/inicio/ace-portrait.webp deve ficar abaixo de 150 kB. A marca do ícone vem de public/eclipse.svg.
