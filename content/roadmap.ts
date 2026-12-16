/** 2027 roadmap (from v2). Each goal has a stable key for the checklist. */
export const PHASES = [
  { end: '2027-02-28', when: 'dez 2026 – fev 2027', title: 'Base: Python, IA e hábito', goals: ['CS50P quase no fim (o curso encerra em 30/06/2027)', 'AWS AI Practitioner terminado e prova marcada', 'Git e GitHub todo dia, com commits pequenos', 'Portfólio pessoal animado no ar (Rei dos Sites aos sábados)', '30 cartões de revisão ativos'] },
  { end: '2027-05-31', when: 'mar – mai 2027', title: 'Construir com IA', goals: ['Alura: formação de IA com LLMs no lugar do AWS AI Practitioner', 'APIs de modelos de linguagem: prompts, saída estruturada, ferramentas', 'RAG e agentes (Rei dos Sites: IA e OpenClaw)', 'FastAPI e SQL básico', 'Projeto: assistente que responde sobre os documentos de um negócio'] },
  { end: '2027-08-31', when: 'jun – ago 2027', title: 'Pensar como Forward Deployed Engineer', goals: ['Deploy: Docker, Vercel e AWS Cloud Practitioner', 'Primeiros clientes com o método do Google Maps (Rei dos Sites)', 'Avaliar respostas de IA (evals) antes de entregar', 'Integrar com o que o cliente já usa: planilhas, WhatsApp, CRM', 'Currículo, LinkedIn e GitHub arrumados; candidaturas a partir de julho'] },
  { end: '2027-12-31', when: 'set – dez 2027', title: 'Candidaturas e entrevistas', goals: ['5 candidaturas por semana', 'Opcional: AWS Generative AI Developer Professional', 'Treinar entrevista: lógica, Python e explicar seus projetos', 'Contribuir em um projeto open source', 'Meta: estágio ou vaga júnior com IA'] },
];

export const goalKey = (phase: number, goal: number) => `p${phase}g${goal}`;

/** Index of the phase that contains `today` (yyyy-mm-dd); the last one after the plan ends. */
export function currentPhase(today: string): number {
  const i = PHASES.findIndex((p) => today <= p.end);
  return i < 0 ? PHASES.length - 1 : i;
}

export const PARKED = ['Jogos no Roblox', 'Canais dark (YouTube, Instagram, TikTok)', 'Livros de colorir na Amazon', 'Revenda na Amazon ou Mercado Livre'];

export const SKILLS = [
  { name: '/lesson', desc: 'Lição visual em HTML sobre um conceito, partindo do problema que ele resolve. Use na sexta, no conceito mais difícil da semana.', example: '/lesson o que é uma list comprehension' },
  { name: '/quiz', desc: '5 a 8 perguntas, uma por vez, corrigidas em o quê, por quê, alternativa e custo. Use na sexta sobre o que estudou.', example: '/quiz decoradores em Python' },
  { name: '/spaced-repetition', desc: 'Cartões com recordação ativa e agendador FSRS, com três perguntas novas por revisão.', example: '/spaced-repetition add escopo de variáveis' },
];
