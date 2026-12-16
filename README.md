# Plano de estudos 2027

Um app de estudos pessoal, num único arquivo HTML, para sair do primeiro ano de Engenharia de Software e chegar a um estágio ou vaga júnior com IA em 2027.

Ele organiza 3 horas de estudo por dia, mostra a aula exata de cada curso no dia certo, usa revisão espaçada para não esquecer o que foi estudado e acompanha a rotina do dia, das 06:30 às 22:30. A semana é planejada todo domingo.

## O que o app faz

| Tela | Para que serve |
|---|---|
| **Hoje** | Indicadores do dia, próxima tarefa com a aula do dia, timer de foco (25/50 min), tarefas, hábitos e a rotina do dia com o horário atual destacado |
| **Semana** | Os 7 dias com status (Concluído, Parcial, Não iniciado), tarefas editáveis e o planejamento de domingo |
| **Revisão** | Cartões com recordação ativa: responda de memória, confira e avalie (Errei, Difícil, Bom, Fácil) |
| **Cursos** | Cursos por prioridade (no máximo 2 ativos), listas de aulas para marcar e colar |
| **Plano** | Roteiro de 2027 em 4 fases, rotina de estudo, treinos e mobilidade (aba Corpo), plano de primeira renda e comandos de skills |

## Como usar

- **No navegador:** abra `index.html`. Sem servidor e sem instalar nada. Fora do Claude, os dados ficam salvos no `localStorage` do navegador.
- **Como artifact no Claude:** publicado com o banco de dados do artifact, os dados ficam na conta e aparecem iguais em qualquer aparelho.
- **No GitHub Pages:** ative Pages na branch principal (pasta raiz).

## Estrutura

```
index.html                  o app inteiro (HTML, CSS e JavaScript)
docs/DESIGN.md              paleta, referências e decisões de design
skills/refero-design/       skill do Claude Code: pesquisar no Refero antes de criar qualquer interface
```

## Skills usados

- [`refero-design`](skills/refero-design/SKILL.md), criado neste projeto. Antes de criar uma interface, o Claude pesquisa referências reais em refero.design e styles.refero.design, escreve um resumo de design e segue as regras de "faça e não faça" do estilo escolhido. Para instalar, copie a pasta para `~/.claude/skills/`.
- [ganeko-skills](https://github.com/YudiG12/ganeko-skills): `/lesson`, `/quiz` e `/spaced-repetition`, usados na sexta-feira de revisão.

## Tecnologia

HTML, CSS e JavaScript puros, num único arquivo. A única coisa carregada de fora são as fontes do Google Fonts.
