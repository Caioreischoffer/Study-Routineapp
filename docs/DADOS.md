# Onde cada dado fica

Tudo é um documento na tabela `docs` do Supabase (`user_id`, `path`, `data`). O app salva primeiro no aparelho e depois envia. Ao voltar para a tela, ele busca o que mudou, então uma alteração feita pelo Claude aparece sozinha.

| `path` | O que é | Exemplo de `data` |
|---|---|---|
| `books/{id}` | Livro; junta com a lista inicial de `content/books.ts` | `{"id":"meditacoes","page":40,"status":"lendo"}` |
| `lifts/{data}` | Treino do dia, por exercício (ids em `content/workouts.ts`) | `{"date":"2027-01-04","workout":"push","sets":{"supino_maquina":[{"kg":20,"reps":10}]}}` |
| `journal/{data}` | Página do diário | `{"date":"2027-01-04","title":"…","text":"…"}` |
| `days/{data}` | Marcações, refeição escolhida e mudanças do dia | `{"training":true,"done":{"meditation":true}}` |
| `settings/main` | Horários movidos e avisos ligados | `{"times":{"week":{"lunch":"12:30"}}}` |

Para alterar um documento, **junte** com o que existe (`data = data || '{"page":40}'`), nunca troque tudo. O diário é pessoal: não copie para repositórios nem para a memória de outras IAs.

## Rotina

A rotina de 2027 fica em `lib/routine2027.ts` e vale a partir de 2027-01-04. Dias anteriores usam a antiga, para o histórico não mudar.

## Notificações

`supabase/functions/notify/main.ts` usa a mesma lógica do app (`lib/notify.ts`). Mudou a rotina ou os avisos? Rode `npm run build:notify` e publique a função de novo. As chaves são criadas pela própria função e ficam na tabela `notify_config`, que só o servidor lê.

## Fotos dos exercícios

De [free-exercise-db](https://github.com/yuhonas/free-exercise-db), publicado como domínio público (Unlicense).
