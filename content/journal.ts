/** One opening question per day, in rotation. */
export const PROMPTS = [
  'Qual cena de hoje você contaria para um amigo?',
  'O que você fez hoje que o Caio de um ano atrás não faria?',
  'Que momento passou rápido demais?',
  'O que te tirou do sério, e o que estava no seu controle?',
  'Quem fez o seu dia melhor? O que essa pessoa fez?',
  'O que você aprendeu hoje, dentro ou fora do estudo?',
  'Se hoje fosse um capítulo, qual seria o título?',
  'O que você adiou? O que te segurou?',
  'Descreva um lugar onde você esteve: som, cheiro e luz.',
  'Do que você sentiu orgulho, mesmo sendo pequeno?',
  'Que conversa ficou na sua cabeça?',
  'O que você quer lembrar deste dia daqui a dez anos?',
];
export const promptFor = (date: string) => PROMPTS[Math.floor(Date.parse(`${date}T12:00:00Z`) / 864e5) % PROMPTS.length];
