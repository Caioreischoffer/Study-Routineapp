/** Short practical notes for the Alimentação tab (pt-BR). Evidence-based, no crash diets, no supplements required. */

export type GuideSection = { title: string; items: string[] };

export const GUIDE: GuideSection[] = [
  {
    title: 'Preparo da semana (domingo e quarta)',
    items: [
      'Domingo (≈ 2 h): cozinhe arroz e feijão para 3 dias, grelhe o frango de segunda a quarta, refogue a carne moída, asse batata-doce e cozinhe ovos. Guarde em potes por refeição.',
      'Quarta à noite (≈ 1 h 30): segunda leva de arroz e feijão (ou lentilha), frango, músculo na panela de pressão, mandioca e legumes para quinta a sábado.',
      'Geladeira: comida pronta dura até 3–4 dias. O que for para depois, vai para o congelador e descongela na geladeira na véspera.',
      'Legumes: cozinhe al dente no vapor ou no micro-ondas; folhas e frutas, lave e corte no dia.',
      'Tempere com alho, cebola, limão, cheiro-verde, páprica, cominho e orégano. Molhos prontos ficam de fora.',
    ],
  },
  {
    title: 'Hidratação',
    items: [
      'Meta: 2,5 a 3,5 L de líquidos por dia, contando leite e água. Em dias quentes ou de treino, fique perto do teto.',
      'Um copo ao acordar, uma garrafa durante o estudo e 500 ml a 1 L ao longo do treino.',
      'Urina clara é um bom sinal; sede e urina escura pedem mais água.',
    ],
  },
  {
    title: 'Dias de treino e de descanso',
    items: [
      'O lanche pré-treino vem 45 a 60 min antes: carboidrato fácil (pão, banana, cuscuz) e pouca gordura.',
      'Depois do treino, o jantar já traz proteína e carboidrato; não precisa de shake.',
      'Domingo não tem pré-treino: essas calorias passam para o almoço e o jantar, e o total do dia continua o mesmo.',
      'Proteína dividida em 4 a 5 refeições de 30 a 45 g ajuda a recuperação muscular.',
      'Opcional: whey só se faltar tempo para uma refeição; creatina (3 a 5 g/dia) tem boa evidência, mas não é obrigatória.',
    ],
  },
  {
    title: 'Micronutrientes',
    items: [
      'Cálcio (1.000 a 1.500 mg/dia): leite, iogurte e queijo do plano já cobrem a maior parte; couve e brócolis ajudam.',
      'Vitamina D: 10 a 20 min de sol nos braços e pernas, fora do pico (antes das 10 h ou depois das 16 h), na maioria dos dias.',
      'Fibra (30 a 38 g/dia): feijão ou lentilha todo dia, aveia, frutas com casca e legumes. Aumente a água junto com a fibra.',
      'Varie as cores dos legumes e frutas ao longo da semana.',
    ],
  },
  {
    title: 'Como acompanhar',
    items: [
      'Peso 1 vez por semana, no mesmo dia, ao acordar, depois do banheiro e antes de comer. Olhe a média de 2 a 3 semanas, não um dia.',
      'Cintura com fita métrica a cada 2 semanas, na altura do umbigo, sem apertar.',
      'Se o peso e a cintura não mudarem por 2 a 3 semanas, ajuste ±200 kcal por dia (mais ou menos uma porção de arroz com azeite) e reavalie.',
      'Energia nos treinos, sono e fome também contam. Nada de dietas radicais.',
    ],
  },
];

export const REFERENCES: { label: string; url: string }[] = [
  { label: 'WHO — Healthy diet (fact sheet, 2020)', url: 'https://www.who.int/news-room/fact-sheets/detail/healthy-diet' },
  { label: 'ISSN Position Stand: protein and exercise (Jäger et al., 2017)', url: 'https://doi.org/10.1186/s12970-017-0177-8' },
  { label: 'ISSN Position Stand: nutrient timing (Kerksick et al., 2017)', url: 'https://doi.org/10.1186/s12970-017-0189-4' },
  { label: 'ACSM/AND/DC Joint Position: Nutrition and Athletic Performance (Thomas et al., 2016)', url: 'https://doi.org/10.1249/MSS.0000000000000852' },
  { label: 'TACO — Tabela Brasileira de Composição de Alimentos, NEPA-UNICAMP, 4ª ed., 2011', url: 'https://www.cfn.org.br/wp-content/uploads/2017/03/taco_4_edicao_ampliada_e_revisada.pdf' },
  { label: 'USDA FoodData Central (itens sem dado na TACO)', url: 'https://fdc.nal.usda.gov/' },
];
