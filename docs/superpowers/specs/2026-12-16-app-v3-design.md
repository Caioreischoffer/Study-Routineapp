# Plano 2027 v3: design

Date: 2026-12-16 · Status: approved (2026-12-16)

## 1. Intent

A personal app, used by one person (Caio), that answers "what do I do now, and how?" at every moment of the day, and keeps him consistent with streaks.

- **Phone first** (Samsung Galaxy S25 Ultra, Android, Chrome). Everything must work one-handed on the phone.
- **PC for studying.** The Estudos tab also gets a comfortable desktop layout, because that is where lessons are done.
- **Why:** today the routine, studies and training are mixed on one "Hoje" screen, tasks are just text ("CS50P: 1 aula"), and nothing reminds him during the day. He wants each topic in its own place, tasks that teach him how to do them (link + guide + example), a Duolingo-style fire for doing the work, and notifications for the routine and meals.

## 2. Goals, non-goals, anti-goals

**Goals**
1. Clear separation by topic: Rotina, Estudos, Treino, Alimentação, Revisão, Plano.
2. Rotina tab = today, split into three parts: Rotina de Estudos, Rotina de Treino/Exercícios, Plano alimentar (meals).
3. Every study task is a card with a **link** to the actual lesson and a short **guide**: what to do, what to pay attention to, and an example of how to do it.
4. A **fire / streak** per area (study, training, food), lit when the day's tasks of that area are done.
5. **Guided walkthrough for stretching/mobility only**: tap Start, follow each stretch with a countdown, a sound at start and stop of each stretch, screen kept on.
6. **Push notifications** for the daily routine blocks and for every meal, arriving even when the app is closed.
7. Same data on phone and PC.
8. Bring over all existing data (cards, courses, weeks) from the current app.

**Non-goals**
- No walkthrough/timer for gym workouts, kickboxing, swimming or basketball. Workouts are a checklist (exercise, sets × reps, weight used).
- No multi-user features, sharing, social, or public sign-up. One account.
- No native Android app, no Play Store.
- No calorie tracking of what was actually eaten (the meal plan is followed and checked off, not logged gram by gram).

**Anti-goals (it fails if…)**
- Notifications arrive late, twice, or at night; he turns them off and the app becomes useless.
- Guides are vague filler ("study the lesson carefully") instead of concrete instructions and examples.
- The phone UI needs scrolling and tapping through several screens to see what to do now.
- Nutrition content makes unsupported claims (height growth, testosterone, unnecessary supplements) or includes seafood or tomato.
- Demo videos for stretches show wrong form (no AI-generated exercise videos).

## 3. Constraints

- Single user; his personal details (email, body data) never appear in the public repo. Body data lives only in the database.
- Free tiers: Vercel Hobby (cron only once a day, so it cannot drive notifications), Supabase Free (pg_cron available; projects pause after 7 days with no activity; daily use prevents this).
- Android Chrome PWA: Web Push works with the app closed; Wake Lock API keeps the screen on during the stretching walkthrough; audio works while the screen is on. Samsung battery optimisation can delay pushes, so onboarding must tell him to set the app to "Unrestricted" battery use.
- Timezone: America/Sao_Paulo (no daylight saving since 2019).
- Language of the UI: Portuguese (pt-BR). Code and identifiers: English.
- Nutrition values from TACO / TBCA (fallback USDA FoodData Central), with sources noted.
- The repo is on GitHub; the current single file `index.html` must keep working until v3 replaces it.

## 4. Approaches considered

| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | **Next.js + TypeScript PWA**, hosted on Vercel, data and auth in Supabase, notifications sent by Supabase (pg_cron + Edge Function + Web Push) | One codebase for phone and PC; reliable pushes on Android; needs two free accounts (already connected) | **Chosen** ("something only I will use") |
| B | Expo / React Native Android app + web build for PC | Most reliable alarms, offline; but sideloaded APK, weaker PC side, double the work per feature | Rejected |
| C | Keep the Claude artifact / static app with no server | Cannot notify when closed | Rejected |

## 5. What gets built

### 5.1 Navigation

Bottom tab bar on the phone (thumb reach), top tabs on desktop:

`Rotina · Estudos · Treino · Alimentação · Revisão · Plano`

Badges: Revisão shows due-card count; Rotina shows the next block's time.

### 5.1b Flexible day (decided 2026-12-16)

The routine is never fixed. There is a **default day per weekday**, and **any single day can be changed** without touching the defaults.

- Default times (starting values, editable in Configurações): wake 06:30 · mobility (15 min) 07:00 · breakfast 07:45 · study 08:30–12:00 · morning snack 10:15 · lunch 12:30 · pre-workout snack 14:45 · training 15:30 · dinner 19:00 · evening snack 21:00 · wind-down 21:15 · evening mobility (10 min) 21:45 · lights out 22:30.
- **Day variants** (one tap on the Rotina screen, "Mudar o dia"): *Treino de manhã* (training moves to the morning, study moves to the afternoon), *Sem treino*, *Dia livre* (no study), *Personalizado* (edit any block's time).
- **Anchored blocks:** meals and snacks are tied to what they serve: pre-workout snack = training start − 45 min, post-training meal follows training, so moving training moves them too. Free blocks keep their time unless edited.
- Any block can be moved for **today only** (drag or edit time); a "voltar ao padrão" button undoes it.
- Notifications, the timeline and "Agora" always use **that day's effective schedule** (default + variant + today's edits), computed by one pure function (`lib/schedule`), tested.

### 5.2 Rotina (home, today)

```
┌─────────────────────────────┐
│ Quarta, 16 dez   🔥 12  💪 4  🥗 3 │  ← three streaks
│ Agora: 08:30 Estudo (até 12:00)    │  ← current block
├─────────────────────────────┤
│ 📚 Rotina de Estudos   2/4  >     │  today's study cards (titles), tap → Estudos
│ 🏋️ Treino            Kickboxing > │  today's session + mobility manhã/noite buttons
│ 🍽️ Refeições   próx. 12:30 Almoço >│  today's 6 meals, check each one
├─────────────────────────────┤
│ Linha do dia (compact timeline)    │  past dimmed, current highlighted, next 2 shown;
│                                    │  "ver dia inteiro" expands
└─────────────────────────────┘
```

- Tapping a meal or study item checks it off in place.
- The fire animates when the last item of an area is completed ("Dia de estudo completo 🔥 13").

### 5.3 Estudos

- **Today**: the day's study cards, in order (from the weekly plan, as today).
- **Study card** (expanded):
  - Title, course, duration, "Aula 3 de 9".
  - **Link button** to the lesson (opens the real page: CS50P week page, Udemy lecture, etc.).
  - **Guide** (3 short sections): *O que fazer* (steps), *Preste atenção em* (2–4 pitfalls), *Exemplo* (a concrete worked example: code snippet, sample notes, or sample flashcard).
  - Buttons: Concluir · Foco 25/50 (focus timer, minutes logged to the task) · Criar cartão (opens a new flashcard prefilled with the lesson as topic).
- **Course map**: per course, lessons as a list with status; current lesson highlighted.
- **Content**: guides live in typed data files in the repo, one per course (`content/courses/cs50p.ts`, …), with per-lesson link and guide. For courses whose lesson pages are behind login (Udemy, Rei dos Sites, Microlins), the lesson list and URLs are entered by Caio (paste list, like today) and each lesson gets a guide from a **per-task-type template** (aula com anotações, problem set, simulado, projeto) until a specific guide is written.
- **Desktop**: two columns (today's cards + open guide side by side).
- Weekly planning (Sunday) and the week view move here (they are about studies), reusing today's logic: template week, off days, focus of the week, "Faculdade em aula" switch.

### 5.4 Treino

- **Today**: the session (e.g. "Academia: Full Body A") as a checklist: exercise, sets × reps, last weight used, input for today's weight, link to a form-demo video. "Concluir treino" lights the training fire.
- **Classes** (kickboxing, natação, basquete): a single check item with notes field.
- **Mobilidade manhã / noite: guided walkthrough**
  - Start screen: list of stretches and total time.
  - Player: one stretch at a time, full screen: name, demo clip (embedded YouTube, started at the right second), short cue text ("costas retas, respire fundo"), big countdown, progress dots.
  - Sound + vibration at the start and end of each stretch; 5-second "prepare" countdown before each; "troca de lado" cue for one-sided stretches.
  - Pause, skip, back; screen kept on (Wake Lock); finishing marks the mobility habit done and counts toward the training streak.
- **Week**: the weekly training schedule (editable), 12-week progression notes, sleep rules (moved from today's "Corpo" sub-tab).
- Workout programmes (Full Body A/B/C exercise lists) are written as content files; starter programme chosen for a beginner at 107 kg (machines and basic free weights, 2–3 sets, RIR 1–3, as the current progression rules say).

### 5.5 Alimentação

- **Today**: the day's meals with time, foods and portions, kcal/protein per meal, day totals; check off each meal (food streak = all main meals checked; the optional evening snack does not count).
- **Semana**: 7-day plan (Mon–Sun), less repetition, following the brief in §8.
- **Lista de compras**: generated from the week, grouped (proteínas, laticínios, grãos, frutas, verduras, sementes, outros), raw weights, checkboxes, estimated cost.
- **Preparo**: batch-cooking plan (Sunday) with storage/freezing notes.
- **Guia**: the nutrition assessment (targets, why, training vs rest days, micronutrients, monitoring), written as a readable page with references.
- **Progresso** (light): weekly weigh-in average and waist, stored in the database only; monthly photo reminder (photos stay on the phone, not uploaded).

### 5.6 Revisão

Same spaced-repetition flow as today (recall → check → rate). Additions: "Criar cartão" from any study card; daily due count feeds the Rotina badge. Card reviews count toward the study streak only through the "Revisar cartões" study task (no separate streak).

### 5.7 Plano

Roadmap 2027 (4 phases) with each goal as a checkbox; current phase highlighted; parked ideas; skills commands; **Configurações** (notification toggles per type, wake/sleep times, routine editor, training schedule editor, meal times); **Backup** (export/import JSON, including import of the v2 backup file).

### 5.8 Streaks (the fire)

- Three streaks: **Estudos** (all study tasks of the day done), **Treino** (the day's session or class done, plus mobility manhã and noite), **Alimentação** (all 5 main meals checked).
- A day marked as off (planned rest / "dia sem estudo") neither breaks nor extends that streak.
- Shown as 🔥 with the number of days; a week strip shows lit / unlit / off days; best streak kept.
- Streaks are computed from stored daily records, not stored as counters (so editing a past day fixes them).

### 5.9 Notifications

- Types (each can be turned off): routine blocks, meals, study start reminder ("08:30 · Estudo: CS50P aula 3, 90 min"), evening wind-down ("21:15 · Lista de amanhã"), streak at risk ("20:00 · faltam 2 tarefas para o fogo de hoje", only if not done).
- Quiet hours: nothing between sleep time and wake time.
- Each notification opens the app on the relevant tab; actions on meal notifications: "Feito" (checks the meal without opening).
- Mechanism: browser subscribes to Web Push (VAPID) and stores the subscription in Supabase. A pg_cron job runs every minute and calls an Edge Function that computes which notifications are due for the current minute (from the routine, meal times and today's state), sends them, and records them in a `sent_notifications` table (unique per day + key) so nothing is sent twice.
- Onboarding screen: install the app, allow notifications, set battery to "Unrestricted", send a test notification.

## 6. How it is made (decided)

- **Next.js (App Router) + TypeScript**, static/client-heavy pages; **Tailwind CSS** with the existing design tokens (indigo primary `#5266e0`, cool grey ramp, soft status pills, DM Sans, light + dark, 44 px targets, WCAG AA as fixed in v2).
- **Supabase**: Postgres + Auth (email magic link, his account only; sign-ups disabled) + Row Level Security on every table + pg_cron + Edge Function for push.
- **Vercel** hosting from the GitHub repo.
- **PWA**: web manifest, service worker (offline shell, push handler, notification actions).
- **Tests**: Vitest for logic (scheduler, streaks, review scheduling, notification due-time computation, lesson assignment); Playwright smoke test on a phone viewport.
- **Data migration**: import the v2 backup JSON (`app: "plano27"`) into the new tables.
- **Repo layout**:
  ```
  app/            routes: rotina, estudos, treino, alimentacao, revisao, plano
  components/     UI pieces (Card, Pill, StreakFire, StudyCard, StretchPlayer…)
  lib/            pure logic (schedule, streaks, srs, notifications, assign)
  content/        typed data: courses + guides, workouts, stretches, meals, roadmap
  supabase/       migrations, edge function (send-notifications)
  public/         icons, sounds, manifest
  legacy/         current index.html, kept until v3 replaces it
  ```

## 7. Build order (each phase usable on its own)

1. **Foundation + Rotina + Estudos + Revisão + Plano/Backup**: project, auth, data model, migration import, navigation, study cards with links and guides (CS50P fully written; template guides for the rest), study streak, Rotina home with study part and timeline.
2. **Treino**: schedule, workout checklists, stretching walkthrough, training streak.
3. **Alimentação**: nutrition guide, 7-day plan, shopping list, prep plan, food streak.
4. **Notifications**: push, scheduler, settings, onboarding.

## 8. Nutrition content brief (for phase 3)

Source: Caio's brief (19 y, male, 177 cm, 107 kg, Rio de Janeiro, moderate budget; no seafood, no tomato in any form). Starting targets to verify, not assume: ~2,600 kcal, 177 g protein, 287 g carbs, 86 g fat, calcium 1,000–1,500 mg, vitamin D 600 IU, fibre 30–38 g, fluids 2.5–3.5 L. A quick check agrees on BMR (Mifflin-St Jeor ≈ 2,086 kcal) and that 2,600 kcal is a moderate deficit for the planned activity; all meal values are recalculated with TACO/TBCA. Deliverables follow his brief sections A–G (assessment, 7-day plan with per-meal kcal/protein/carbs/fat/calcium and daily totals, training vs rest days, micronutrients with attention to vitamin D and omega-3, shopping list with cost in R$ and assumptions, meal prep, monitoring). Evidence-based only, references for key claims, no supplement or height promises; the guide states plainly that nutrition supports normal development but cannot add height once growth plates have closed.

## 9. Left to the builder

- Exact component breakdown, state management, and table schema details (within: one row per day per area for completions; weeks as JSONB like v2 is acceptable).
- Choice of specific demo clips (must be from reputable physio/coach channels, form checked).
- Animation details of the fire.
- Exact wording of guides and notifications (concrete, pt-BR, short).
