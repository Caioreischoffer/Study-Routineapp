# Caio X

App pessoal de rotina: estudos, treino, alimentação, revisão e o plano de carreira. Next.js + TypeScript, instalável no celular (PWA). Os dados ficam no aparelho, ou no Supabase quando você entra com sua conta.

## Rodar no computador

Precisa do Node 22.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # testes (Vitest)
npm run typecheck
npm run build
```

Sem `.env.local`, o app salva tudo só no navegador (aparece "Salvando só neste aparelho").

## Sincronizar com o Supabase

1. Crie um projeto no Supabase.
2. Rode os arquivos de `supabase/migrations/` em ordem no SQL Editor (no `0002`, troque a URL pela do seu projeto). Ele cria a tabela `docs` com RLS: cada usuário só lê e grava as próprias linhas.
3. Em Authentication → URL Configuration, coloque a URL do app (ex.: `https://seu-app.vercel.app`) em Site URL e em Redirect URLs.
4. Copie `.env.example` para `.env.local` e preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` (Settings → API). Na Vercel, as mesmas duas variáveis vão em Settings → Environment Variables.
5. Abra `/entrar`, receba o link no e-mail e toque nele no mesmo aparelho.

## Instalar no Android (Galaxy S25 Ultra)

1. Abra o endereço do app no Chrome.
2. Menu ⋮ → **Adicionar à tela inicial** → **Instalar**.
3. O app abre em tela cheia, com ícone próprio, e funciona sem internet (as páginas ficam em cache).

## Trazer os dados do app antigo (v2)

1. No app antigo (`legacy/index.html`): Plano → Backup → **Baixar backup**.
2. No app novo: Plano → Backup → **Escolher arquivo…** → **Substituir**.
   Cartões, cursos, semanas e configurações entram; campos que faltam no backup antigo recebem valores padrão.

## Estrutura

- `app/` páginas: `rotina` (Hoje), `calendario`, `estudos` (hoje, trilha, semana, cursos), `treino`, `alimentacao`, `mente` (meditação, diário, livros), `revisao`, `plano`, `mais`, `entrar`.
- [`docs/DADOS.md`](docs/DADOS.md): onde cada dado fica e como atualizar.
- `lib/` lógica pura e testada: horários do dia (`schedule`), semana de estudos (`week`), revisão espaçada (`srs`), sequências (`streaks`), armazenamento (`store/`).
- `tools/movimentos/` gera os vídeos dos alongamentos (`public/movimentos/`).
- `content/` guias das aulas (CS50P), modelos de guia por tipo de tarefa, semana de treino, fases do plano.
- `components/` interface; `components/ui/` peças comuns.
- `tests/` testes; `legacy/` o app v2, que continua funcionando até o v3 estar no ar.
- `docs/DESIGN.md` paleta e decisões de design; `docs/superpowers/` desenho e plano do v3.

## Skills usados

- [`refero-design`](skills/refero-design/SKILL.md), criado neste projeto: antes de criar uma interface, o Claude pesquisa referências reais em refero.design e segue as regras do estilo escolhido. Para instalar, copie a pasta para `~/.claude/skills/`.
- [ganeko-skills](https://github.com/YudiG12/ganeko-skills): `/lesson`, `/quiz` e `/spaced-repetition`, usados na sexta-feira de revisão.
