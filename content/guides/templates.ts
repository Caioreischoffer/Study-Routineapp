import type { TaskKind } from '@/lib/types';
import type { Guide } from '../types';

/** Guide by kind of task, used when the course has no lesson-specific guide. */
export const TEMPLATES: Record<TaskKind, Guide> = {
  review: {
    doThis: [
      'Abra a aba Revisão e responda cada cartão por escrito, sem olhar nada.',
      'Clique em Conferir e compare com os pontos do cartão.',
      'Avalie com honestidade: faltou a ideia central ou precisou de dica é Errei.',
    ],
    watchOut: ['Não pule a resposta escrita: é ela que fixa a memória.', 'Detalhe faltando não derruba a nota; a ideia central sim.'],
    example: { title: 'Resposta boa para "list comprehension"', body: '1) Cria uma lista nova a partir de outra numa linha. 2) Uso quando o for só monta uma lista; sem ela, o código fica longo. 3) [n*2 for n in nums if n > 0] dobra os positivos.' },
  },
  lesson: {
    doThis: [
      'Abra o link da aula e assista em blocos de 25 a 50 min (use o timer do card).',
      'Pause a cada exemplo e reproduza o código ou o raciocínio no seu caderno ou editor.',
      'No fim, escreva um resumo de 3 a 5 linhas: o que resolve, como se usa, um erro comum.',
      'Marque a aula como concluída e crie 2 a 4 cartões com o botão Criar cartão.',
    ],
    watchOut: ['Assistir sem praticar dá sensação de aprendizado, não aprendizado.', 'Se travou mais de 15 min num ponto, anote a dúvida e siga; volte na sexta de revisão.'],
    example: { title: 'Resumo de aula em 4 linhas', body: 'Aula: exceções. Resolve: o programa não quebra com entrada errada. Como: try/except ValueError em volta do int(input()). Erro comum: except genérico escondendo bugs.' },
  },
  practice: {
    doThis: [
      'Leia o exercício inteiro e escreva entrada e saída esperadas antes de codar.',
      'Resolva primeiro o caso mais simples, rode, e só depois trate os casos de borda.',
      'Teste com entradas estranhas: vazio, maiúsculas, número negativo.',
    ],
    watchOut: ['Copiar solução pronta tira o aprendizado; use dica, não resposta.', 'Errou? Transforme o erro num cartão de revisão.'],
    example: { title: 'Plano antes do código', body: 'Entrada: "7:30". Saída: 7.5. Passos: separar por ":", converter horas e minutos, minutos/60, somar. Borda: "07:05".' },
  },
  cards: {
    doThis: [
      'Escolha os 2 a 4 conceitos mais importantes do dia.',
      'Use Criar cartão: conceito no título, pontos principais um por linha.',
      'Escreva os pontos com suas palavras e inclua um exemplo curto.',
    ],
    watchOut: ['Um conceito por cartão; cartão com três ideias vira decoreba.', 'Evite copiar frases da aula: reescreva.'],
    example: { title: 'Cartão "escopo de variável"', body: 'Pontos: variável criada dentro de def só existe ali · global só se declarar global · prefira return a global · exemplo: x = 1; def f(): x = 2 não muda o x de fora.' },
  },
  quiz: {
    doThis: [
      'Responda sem consultar, como numa prova, com tempo marcado.',
      'Corrija e anote por que cada erro aconteceu (não sabia, confundi, li errado).',
      'Transforme cada erro em um cartão de revisão.',
    ],
    watchOut: ['Acertar no chute conta como erro na análise.', 'Refaça as erradas no dia seguinte.'],
    example: { title: 'Análise de erro', body: 'Questão 4: confundi S3 com EBS. Motivo: confundi. Cartão: "S3 = objetos via HTTP; EBS = disco de uma EC2".' },
  },
  project: {
    doThis: [
      'Defina uma entrega pequena para hoje (uma tela, uma função, um README).',
      'Trabalhe em blocos de foco e faça commit a cada parte que funciona.',
      'Termine escrevendo no README o que mudou e o próximo passo.',
    ],
    watchOut: ['Escopo cresce sozinho: anote ideias novas e não faça hoje.', 'Commit pequeno com mensagem clara: "adiciona validação de email".'],
    example: { title: 'Entrega do dia', body: 'Hoje: página inicial do portfólio com nome, foto e 3 projetos. Commit: "cria página inicial". Próximo: animação do título.' },
  },
  plan: {
    doThis: [
      'Revise a semana: o que deu certo, o que travou, quantos cartões vencidos.',
      'Escolha um foco para a próxima semana e marque os dias sem estudo.',
      'Clique em Planejar semana para criar a próxima.',
    ],
    watchOut: ['Domingo decide; de segunda a sábado não se renegocia o plano.', 'Planeje menos do que acha que consegue.'],
    example: { title: 'Revisão curta', body: 'Deu certo: 4 de 5 dias. Travou: quinta, cansaço depois do treino. Muda: aula mais curta na quinta. Foco: terminar a semana 3 do CS50P.' },
  },
  other: {
    doThis: ['Leia a tarefa e defina como saber que terminou.', 'Faça em um bloco de foco.', 'Marque como concluída.'],
    watchOut: ['Tarefa vaga demora mais: escreva o resultado esperado.', 'Se passar de 2 blocos, quebre em partes.'],
    example: { title: 'Tarefa clara', body: 'Em vez de "estudar Git": "fazer 3 commits no repositório do portfólio e um push".' },
  },
};
