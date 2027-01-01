/** Guided sessions for someone who never meditated. `at` is when each line comes, in seconds. */
export type Line = { at: number; text: string };
export type Session = { id: string; title: string; icon: string; minutes: number; lines: Line[] };

const S = (id: string, title: string, icon: string, minutes: number, lines: [number, string][]): Session => ({ id, title, icon, minutes, lines: lines.map(([at, text]) => ({ at, text })) });

export const SESSIONS: Session[] = [
  S('primeira', 'Primeira vez', 'broto', 3, [
    [0, 'Sente de um jeito confortável. Pode ser na cadeira, com os pés no chão.'],
    [12, 'Feche os olhos ou olhe para um ponto parado.'],
    [22, 'Solte os ombros. Solte a mandíbula.'],
    [34, 'Respire normalmente. Você não precisa mudar nada.'],
    [48, 'Sinta o ar entrando pelo nariz.'],
    [62, 'E sinta o ar saindo.'],
    [78, 'Sua mente vai fugir. Isso é normal, não é erro.'],
    [92, 'Quando perceber, volte para o ar. Esse voltar já é meditar.'],
    [120, 'Continue. Só sentir, sem se cobrar.'],
    [150, 'Mais três respirações, no seu tempo.'],
    [168, 'Mexa os dedos devagar e abra os olhos. Você meditou.'],
  ]),
  S('respirar', 'Respiração', 'vento', 5, [
    [0, 'Sente confortável e feche os olhos.'],
    [12, 'Faça uma respiração funda e solte devagar.'],
    [26, 'Agora deixe a respiração no ritmo dela.'],
    [42, 'Escolha um ponto: o nariz, o peito ou a barriga.'],
    [58, 'Fique com a sensação do ar nesse ponto.'],
    [80, 'Conte em silêncio: um ao inspirar, dois ao soltar, até dez.'],
    [120, 'Perdeu a conta? Comece de novo no um, sem problema.'],
    [165, 'Veja se há tensão no rosto ou nas mãos. Solte.'],
    [205, 'Continue contando, com calma.'],
    [245, 'Pare de contar e só respire.'],
    [275, 'Pense em uma coisa que você quer fazer bem hoje.'],
    [290, 'Abra os olhos quando quiser.'],
  ]),
  S('corpo', 'Relaxar o corpo', 'derreter', 10, [
    [0, 'Sente ou deite de um jeito confortável. Feche os olhos.'],
    [15, 'Respire fundo duas vezes e solte devagar.'],
    [40, 'Leve a atenção para os pés. Sinta o contato com o chão.'],
    [75, 'Suba para as pernas. Deixe que fiquem pesadas.'],
    [115, 'Sinta o quadril apoiado.'],
    [150, 'Perceba a barriga subindo e descendo.'],
    [195, 'Agora as costas. Solte onde estiver duro.'],
    [240, 'Os ombros. Deixe cair um pouco mais.'],
    [280, 'Os braços e as mãos. Abra os dedos.'],
    [320, 'O pescoço e a mandíbula. Solte a língua do céu da boca.'],
    [360, 'A testa e os olhos. Descanse.'],
    [400, 'Sinta o corpo inteiro de uma vez.'],
    [450, 'Se a mente fugir, volte para os pés.'],
    [510, 'Fique assim, sem precisar fazer nada.'],
    [565, 'Respire fundo. Mexa as mãos e os pés.'],
    [585, 'Abra os olhos devagar.'],
  ]),
];

/** The line being said at `second`. */
export const lineAt = (s: Session, second: number) => s.lines.filter((l) => l.at <= second).at(-1)!;
