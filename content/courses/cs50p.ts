import type { CourseContent, Guide, LessonContent } from '../types';

const BASE = 'https://cs50.harvard.edu/python/2022';

/** Steps shared by every lecture; each week adds what is specific to it. */
const lecture = (focus: string[], watchOut: string[], example: Guide['example']): Guide => ({
  doThis: [
    'Abra a página da semana e assista à aula com legenda em português (ícone CC no player).',
    'Pause a cada exemplo de código e digite o mesmo código no VS Code (code.cs50.io ou local). Não só assista: rode.',
    ...focus,
    'No fim, escreva 3 a 5 linhas no seu caderno: o que a aula resolve, a sintaxe nova e um erro que você cometeu.',
  ],
  watchOut,
  example,
});

const pset = (items: string[], watchOut: string[], example: Guide['example']): Guide => ({
  doThis: [
    'Leia o enunciado inteiro de um problema antes de escrever código; anote entrada e saída esperadas.',
    ...items,
    'Teste com os exemplos do enunciado e rode o check50 antes do submit50.',
  ],
  watchOut: ['Leia a mensagem do check50 com calma: ela diz a entrada usada e o que era esperado.', ...watchOut],
  example,
});

const weeks: { title: string; lecture: Guide; psetTitle: string; pset: Guide }[] = [
  {
    title: 'Semana 0 · Funções e variáveis',
    lecture: lecture(
      ['Foque em: print, input, str, int, float, f-strings e def com return.'],
      ['input() sempre devolve texto: converta com int() ou float() antes de fazer conta.', 'Diferença entre imprimir (print) e devolver (return) um valor.', 'Indentação define o bloco da função.'],
      { title: 'Função com return e f-string', body: 'Separe ler, calcular e mostrar. A função só calcula.', code: 'def dobro(n):\n    return n * 2\n\nx = int(input("Número: "))\nprint(f"O dobro é {dobro(x)}")' },
    ),
    psetTitle: 'Problem Set 0: Indoor Voice, Playback Speed, Making Faces, Einstein, Tip Calculator',
    pset: pset(
      ['Comece pelo Indoor Voice (o mais curto) para pegar o ritmo.', 'Em Tip Calculator, só complete as duas funções pedidas: não mude o main.'],
      ['Strings têm métodos prontos: .lower(), .replace(), .strip(). Procure antes de reinventar.'],
      { title: 'Playback Speed', body: 'Troque cada espaço por "...".', code: 'texto = input()\nprint(texto.replace(" ", "..."))' },
    ),
  },
  {
    title: 'Semana 1 · Condicionais',
    lecture: lecture(
      ['Foque em: if, elif, else, operadores de comparação, and/or e match.'],
      ['= atribui, == compara.', 'A ordem dos elif importa: o primeiro verdadeiro vence.', 'Uma função pode retornar a própria comparação (return n % 2 == 0).'],
      { title: 'Par ou ímpar sem if desnecessário', body: 'Retorne o booleano direto.', code: 'def eh_par(n):\n    return n % 2 == 0\n\nprint("par" if eh_par(int(input("n: "))) else "ímpar")' },
    ),
    psetTitle: 'Problem Set 1: Deep Thought, Home Federal Savings Bank, File Extensions, Math Interpreter, Meal Time',
    pset: pset(
      ['Normalize a entrada primeiro (.strip().lower()) e só depois compare.', 'Em Meal Time, escreva a função convert() e teste com "7:30" antes de juntar tudo.'],
      ['Teste o caso com espaços e maiúsculas: o check50 testa.'],
      { title: 'Deep Thought', body: 'Aceite as três formas da resposta.', code: 'r = input("Resposta? ").strip().lower()\nif r in ("42", "forty-two", "forty two"):\n    print("Yes")\nelse:\n    print("No")' },
    ),
  },
  {
    title: 'Semana 2 · Loops',
    lecture: lecture(
      ['Foque em: while, for, range, listas, dicionários e break/continue.'],
      ['Loop infinito: garanta que a condição do while muda.', 'range(3) é 0, 1, 2: o fim não entra.', 'Percorrer um dicionário dá as chaves; use .items() para chave e valor.'],
      { title: 'Validar até acertar', body: 'Padrão que você vai usar o curso todo.', code: 'while True:\n    n = int(input("Positivo: "))\n    if n > 0:\n        break\nprint(n)' },
    ),
    psetTitle: 'Problem Set 2: camelCase, Coke Machine, Just setting up my twttr, Vanity Plates, Nutrition Facts',
    pset: pset(
      ['Em Vanity Plates, escreva uma função por regra (tamanho, começa com letras, números no fim) e junte no is_valid.', 'Nutrition Facts é um dicionário: copie os dados com cuidado.'],
      ['Vanity Plates tem muitas regras: liste todas antes de codar e teste uma por vez.'],
      { title: 'camelCase para snake_case', body: 'Percorra letra por letra.', code: 'nome = input("camelCase: ")\nsaida = ""\nfor c in nome:\n    saida += "_" + c.lower() if c.isupper() else c\nprint(saida)' },
    ),
  },
  {
    title: 'Semana 3 · Exceções',
    lecture: lecture(
      ['Foque em: try, except ValueError, else, pass e por que não usar except genérico.'],
      ['Capture só o erro que você espera (ValueError, KeyError), não tudo.', 'Coloque no try só a linha que pode falhar.', 'EOFError (Ctrl+D) termina entradas em loop.'],
      { title: 'Ler inteiro com segurança', body: 'Repete até ser um número.', code: 'def ler_int(msg):\n    while True:\n        try:\n            return int(input(msg))\n        except ValueError:\n            pass' },
    ),
    psetTitle: "Problem Set 3: Fuel Gauge, Felipe's Taqueria, Grocery List, Outdated",
    pset: pset(
      ['Em Fuel Gauge, trate ValueError e ZeroDivisionError separadamente.', 'Em Grocery List, use um dicionário para contar e sorted() para ordenar.'],
      ['Outdated aceita dois formatos de data: teste os dois e as datas inválidas.'],
      { title: 'Contar itens (Grocery List)', body: 'Dicionário + EOFError.', code: 'itens = {}\nwhile True:\n    try:\n        item = input().upper()\n    except EOFError:\n        break\n    itens[item] = itens.get(item, 0) + 1\nfor k in sorted(itens):\n    print(itens[k], k)' },
    ),
  },
  {
    title: 'Semana 4 · Bibliotecas',
    lecture: lecture(
      ['Foque em: import, from ... import, random, sys.argv, pip e requests com JSON.'],
      ['sys.argv[0] é o nome do arquivo; os argumentos começam em [1].', 'Confira len(sys.argv) antes de acessar, senão IndexError.', 'Instale pacotes com pip install no terminal, não no código.'],
      { title: 'Argumentos de linha de comando', body: 'Saia com mensagem se faltar argumento.', code: 'import sys\n\nif len(sys.argv) != 2:\n    sys.exit("Uso: python ola.py NOME")\nprint(f"olá, {sys.argv[1]}")' },
    ),
    psetTitle: 'Problem Set 4: Emojize, Frank Ian and Glen’s Letters, Adieu Adieu, Guessing Game, Little Professor, Bitcoin Price Index',
    pset: pset(
      ['Leia a documentação da biblioteca citada no enunciado (emoji, pyfiglet, inflect, requests).', 'Em Little Professor, implemente get_level e generate_integer exatamente com esses nomes.'],
      ['Bitcoin Price Index depende de API: trate requests.RequestException.'],
      { title: 'Ler JSON de uma API', body: 'Padrão do Bitcoin Price Index.', code: 'import requests\n\ntry:\n    r = requests.get("https://api.exemplo.com/preco")\n    preco = r.json()["preco"]\nexcept requests.RequestException:\n    sys.exit("Erro de rede")' },
    ),
  },
  {
    title: 'Semana 5 · Testes unitários',
    lecture: lecture(
      ['Foque em: assert, pytest, funções test_ e testar casos de borda.'],
      ['Teste a função, não o input(): por isso o código fica dentro de funções.', 'Um teste por comportamento, com nome que explica o caso.', 'Rode pytest na pasta certa (arquivo test_*.py).'],
      { title: 'Teste com pytest', body: 'Arquivo test_calc.py ao lado de calc.py.', code: 'from calc import dobro\n\ndef test_positivo():\n    assert dobro(2) == 4\n\ndef test_zero():\n    assert dobro(0) == 0' },
    ),
    psetTitle: 'Problem Set 5: Testing my twttr, Back to the Bank, Re-requesting a Vanity Plate, Refueling',
    pset: pset(
      ['Reaproveite seu código das semanas 1–3 e reorganize em funções antes de escrever os testes.', 'Escreva testes que falhariam se o código estivesse errado (maiúsculas, números, pontuação).'],
      ['O check50 roda seus testes contra versões erradas do código: teste os casos de borda.'],
      { title: 'Testar vários casos', body: 'Pense em maiúsculas e números.', code: 'from twttr import shorten\n\ndef test_vogais():\n    assert shorten("twitter") == "twttr"\n\ndef test_maiusculas():\n    assert shorten("AEIOU") == ""\n\ndef test_numeros():\n    assert shorten("CS50") == "CS50"' },
    ),
  },
  {
    title: 'Semana 6 · Arquivos (File I/O)',
    lecture: lecture(
      ['Foque em: open com with, modos r/w/a, csv.reader e csv.DictReader, e PIL para imagens.'],
      ['Use with open(...) para o arquivo fechar sozinho.', 'Modo "w" apaga o arquivo; "a" acrescenta.', 'DictReader usa a primeira linha como nomes das colunas.'],
      { title: 'Ler um CSV', body: 'Cada linha vira um dicionário.', code: 'import csv\n\nwith open("alunos.csv") as f:\n    for linha in csv.DictReader(f):\n        print(linha["nome"], linha["casa"])' },
    ),
    psetTitle: 'Problem Set 6: Lines of Code, Pizza Py, Scourgify, CS50 P-Shirt',
    pset: pset(
      ['Valide os argumentos (quantidade e extensão) antes de abrir arquivos.', 'Trate FileNotFoundError com sys.exit e mensagem.'],
      ['Em Lines of Code, ignore linhas em branco e comentários (lstrip antes de checar).'],
      { title: 'Contar linhas de código', body: 'Ignore vazias e comentários.', code: 'n = 0\nwith open(sys.argv[1]) as f:\n    for linha in f:\n        l = linha.lstrip()\n        if l and not l.startswith("#"):\n            n += 1\nprint(n)' },
    ),
  },
  {
    title: 'Semana 7 · Expressões regulares',
    lecture: lecture(
      ['Foque em: re.search, re.fullmatch, grupos (), ^ e $, quantificadores e flags.'],
      ['Use string raw r"..." nos padrões.', '. casa qualquer caractere: escape com \\. quando quiser ponto.', 'Prefira fullmatch ou ^...$ para validar a entrada inteira.'],
      { title: 'Validar e capturar', body: 'Grupos devolvem partes do texto.', code: 'import re\n\nif m := re.fullmatch(r"(\\w+)@(\\w+)\\.com", email):\n    print("usuário:", m.group(1))' },
    ),
    psetTitle: 'Problem Set 7: NUMB3RS, Watch on YouTube, Working 9 to 5, Regular um Regular Expressions, Response Validation',
    pset: pset(
      ['Teste seus padrões em regex101.com (modo Python) antes de colar no código.', 'Escreva os testes (test_numb3rs.py etc.) junto, como na semana 5.'],
      ['Em NUMB3RS, cada número vai de 0 a 255: regex sozinha não basta, converta e compare.'],
      { title: 'NUMB3RS', body: 'Regex para o formato, int() para o intervalo.', code: 'def validate(ip):\n    if not re.fullmatch(r"\\d+\\.\\d+\\.\\d+\\.\\d+", ip):\n        return False\n    return all(0 <= int(p) <= 255 for p in ip.split("."))' },
    ),
  },
  {
    title: 'Semana 8 · Programação orientada a objetos',
    lecture: lecture(
      ['Foque em: class, __init__, self, __str__, @property, @classmethod e herança.'],
      ['self é a própria instância: todo método recebe.', 'Valide no __init__ ou no setter e levante ValueError.', 'Use @property para atributo com validação.'],
      { title: 'Classe com validação', body: 'O objeto nunca nasce inválido.', code: 'class Aluno:\n    def __init__(self, nome, casa):\n        if not nome:\n            raise ValueError("nome vazio")\n        self.nome = nome\n        self.casa = casa\n\n    def __str__(self):\n        return f"{self.nome} de {self.casa}"' },
    ),
    psetTitle: 'Problem Set 8: Seasons of Love, Cookie Jar, CS50 Shirtificate',
    pset: pset(
      ['Em Cookie Jar, implemente cada método e teste no terminal antes de rodar o check50.', 'Leia a documentação de datetime (Seasons) e fpdf2 (Shirtificate).'],
      ['Cookie Jar: deposit e withdraw devem levantar ValueError nos limites.'],
      { title: 'Cookie Jar (parte)', body: 'Regras viram exceções.', code: 'def deposit(self, n):\n    if self.size + n > self.capacity:\n        raise ValueError("pote cheio")\n    self._size += n' },
    ),
  },
  {
    title: 'Semana 9 · Et cetera',
    lecture: lecture(
      ['Foque em: set, type hints, docstrings, argparse, unpacking (*args, **kwargs), map/filter e comprehensions.'],
      ['Comprehension curta é ótima; longa demais vira um for normal.', 'Type hints não mudam a execução: use mypy para checar.', 'Esta aula é um apanhado: anote o que quer usar no projeto final.'],
      { title: 'List comprehension com filtro', body: 'Uma linha no lugar de um for com if.', code: 'pares = [n * n for n in range(10) if n % 2 == 0]\nprint(pares)  # [0, 4, 16, 36, 64]' },
    ),
    psetTitle: 'Final Project',
    pset: pset(
      ['Escolha um projeto que você usaria (ex.: um organizador de estudos no terminal).', 'Tenha main e pelo menos 3 funções testadas com pytest, como o enunciado pede.', 'Grave o vídeo de até 3 minutos e escreva o README.'],
      ['Projeto pequeno e terminado vale mais que grande e pela metade.'],
      { title: 'Estrutura mínima', body: 'project.py, test_project.py, requirements.txt, README.md.', code: 'def main():\n    ...\n\ndef funcao_um():\n    ...\n\nif __name__ == "__main__":\n    main()' },
    ),
  },
];

export const cs50p: CourseContent = {
  id: 'cs50p',
  lessons: weeks.map(
    (w, i): LessonContent => ({
      title: w.title,
      url: `${BASE}/weeks/${i}/`,
      guide: w.lecture,
      practice: { title: w.psetTitle, url: i === 9 ? `${BASE}/project/` : `${BASE}/psets/${i}/`, guide: w.pset },
    }),
  ),
};
