# Plano 2027 v3 — Phase 1 (Foundation, Rotina, Estudos, Revisão, Plano) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the single-file app with a Next.js + TypeScript PWA that has the new tabs, a flexible day schedule, study cards with links and guides, and the study fire streak, with data stored locally first and in Supabase at the end.

**Architecture:** Pure logic in `lib/` (schedule, week, srs, streaks, migration), fully unit-tested with Vitest. A `Store` interface with two implementations (browser `localStorage`, Supabase `docs` table) keeps the v2 document model (`settings/main`, `cards/{id}`, `courses/{id}`, `weeks/{id}`) plus `days/{yyyy-mm-dd}` and `roadmap/main`. React client pages read and write through one `AppData` context.

**Tech Stack:** Node 22 LTS (portable), Next.js 15 App Router, TypeScript (strict), Tailwind CSS 4, Vitest + @testing-library/react (jsdom), @supabase/supabase-js.

**Spec:** `docs/superpowers/specs/2026-12-16-app-v3-design.md`

## Global Constraints

- UI copy in pt-BR; code identifiers in English.
- Tabs: `Rotina · Estudos · Treino · Alimentação · Revisão · Plano` (bottom bar < 768 px, top bar ≥ 768 px). Treino and Alimentação are placeholder pages in this phase that show today's session / meal times from the schedule.
- Design tokens from v2: primary `#5266e0` (button bg in both themes), hover `#3f50c9`, cool grey ramp `#f8f9fb…#161a24`, input border light `#858ea2` / dark `#646d82`, small text light `#5f687c`, check green `#1f8a4c`, error toast `#b3242b`, DM Sans, body ≥ 16 px, targets ≥ 44 px, light + dark via `prefers-color-scheme`.
- Status pills: soft background + text, never colour alone; every delete confirms with a red button; every failed save/load shows an error toast.
- Timezone America/Sao_Paulo; dates as local `yyyy-mm-dd` strings, never `Date.toISOString()` for day keys.
- Default day (spec §5.1b): wake 06:30 · mobility 07:00 (15 min) · breakfast 07:45 · study 08:30–12:00 · morning snack 10:15 · lunch 12:30 · pre-workout snack = training − 45 min · training 15:30 · dinner 19:00 · evening snack 21:00 · wind-down 21:15 · evening mobility 21:45 (10 min) · lights out 22:30. Sunday has no training.
- No personal data (email, body data) in the repo.
- `legacy/index.html` (the v2 app) stays working until v3 is deployed.

## Review Focus

1. **Schedule at day edges:** `now` before wake-up or after lights out → `currentBlock` returns `null` and "Agora" says "Fora da rotina", never crashes or shows yesterday. Test in Task 2.
2. **Variant + today's edit together:** "Treino de manhã" then moving training to 09:00 → the pre-workout snack follows to 08:15 and study does not overlap training. Test in Task 2.
3. **v2 backup with missing fields** (old cards without `hist`, courses without `prat`, weeks without `planned`) → import fills defaults instead of throwing. Test in Task 5.
4. **Streak across a week boundary and off days:** Sunday off between two done days keeps the streak; a missed day breaks it; today not finished yet does not break it. Test in Task 4.
5. **Corrupt or foreign data in localStorage** (non-JSON value) → that document is skipped with an error toast, the rest loads. Test in Task 5.

---

### Task 1: Toolchain and project scaffold

**Files:**
- Move: `index.html` → `legacy/index.html`
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `vitest.config.ts`, `vitest.setup.ts`, `app/layout.tsx`, `app/globals.css`, `app/page.tsx` (redirect to `/rotina`), `public/manifest.webmanifest`, `public/icon-192.png`, `public/icon-512.png`, `.env.example`, `tests/smoke.test.ts`
- Modify: `.gitignore` (add `.next/`, `node_modules/`, `.env*.local`, `coverage/`)

- [ ] **Step 1:** Install Node 22 LTS portable zip into `%LOCALAPPDATA%\node`, add it to the user PATH. Verify: `node -v` prints `v22.*`.
- [ ] **Step 2:** Write `tests/smoke.test.ts`: `expect(1 + 1).toBe(2)` and that `app/globals.css` defines `--pri-btn: #5266e0`.
- [ ] **Step 3:** Create the Next.js project files by hand (no interactive generator), install `next react react-dom @supabase/supabase-js` and dev deps `typescript @types/react @types/node tailwindcss @tailwindcss/postcss vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom`. Scripts: `dev`, `build`, `start`, `test` (`vitest run`), `typecheck` (`tsc --noEmit`).
- [ ] **Step 4:** `globals.css`: Tailwind import + the v2 CSS variables (light/dark) mapped to Tailwind theme colours `bg`, `sf`, `sf2`, `ln`, `ln-in`, `ink`, `ink2`, `ink3`, `pri`, `pri-btn`, `pri-bg`, `pri-tx`, `ok-*`, `wn-*`, `dg-*`, `nu-*`.
- [ ] **Step 5:** Run `npm test` → PASS; `npm run build` → succeeds.
- [ ] **Step 6:** Commit `chore: scaffold Next.js app, move v2 to legacy/`.

### Task 2: Flexible day schedule (`lib/schedule.ts`)

**Files:** Create `lib/date.ts`, `lib/schedule.ts`; Test `tests/schedule.test.ts`, `tests/date.test.ts`

**Interfaces — Produces:**
- `lib/date.ts`: `iso(d: Date): string`, `parseIso(s: string): Date`, `addDays(d: Date, n: number): Date`, `mondayOf(d: Date): Date`, `weekdayIndex(d: Date): number` (Mon = 0 … Sun = 6), `toMinutes(hhmm: string): number`, `fromMinutes(m: number): string`.
- `lib/schedule.ts`:
  - `type BlockKind = 'wake'|'mobility'|'meal'|'study'|'training'|'free'|'winddown'|'sleep'`
  - `type Block = { key: string; kind: BlockKind; start: string; end?: string; title: string; mealKey?: MealKey; anchor?: { to: string; offset: number } }`
  - `type MealKey = 'breakfast'|'snack_am'|'lunch'|'snack_pre'|'dinner'|'snack_pm'`
  - `type DayVariant = 'default'|'morning_training'|'no_training'|'free'`
  - `type DayEdits = Record<string /*block key*/, { start?: string; end?: string }>`
  - `DEFAULT_DAY: Block[]` (spec times; keys `wake, mob_am, breakfast, study, snack_am, lunch, snack_pre, training, dinner, snack_pm, winddown, mob_pm, sleep`; `snack_pre.anchor = { to: 'training', offset: -45 }`)
  - `effectiveSchedule(date: Date, opts: { defaults?: Block[]; variant?: DayVariant; edits?: DayEdits; trainingTitle?: string }): Block[]` — sorted by start.
  - `currentBlock(blocks: Block[], now: Date): { current: Block | null; next: Block | null }`

- [ ] **Step 1: Write failing tests** in `tests/schedule.test.ts`:
  - `default weekday`: Wednesday → `training.start === '15:30'`, `snack_pre.start === '14:45'`, `lunch.start === '12:30'`, blocks sorted.
  - `sunday has no training`: Sunday → no block with `kind === 'training'` and no `snack_pre`.
  - `morning_training variant`: `training.start === '07:00'`, `mob_am` moved after training, `study.start === '13:30'` and `study.end === '17:00'`, `snack_pre.start === '06:15'`, no two of study/training overlap.
  - `today edit moves anchor`: variant `morning_training` + `edits.training.start = '09:00'` → `snack_pre.start === '08:15'`.
  - `no_training`: no training, no snack_pre; `free`: no study block.
  - `currentBlock before wake`: 05:00 → `current === null`, `next.key === 'wake'`.
  - `currentBlock after sleep`: 23:30 → `current.key === 'sleep'`, `next === null`.
  - `currentBlock mid study`: 09:10 → `current.key === 'study'` (snack_am at 10:15 does not cut study since study has an explicit `end`; `current` is the latest block started whose end, if any, is after now; ties go to the later start).
- [ ] **Step 2:** `npx vitest run tests/schedule.test.ts` → FAIL (module missing).
- [ ] **Step 3:** Implement. Variant `morning_training` rule: training at `07:00` for 90 min, `mob_am` at `08:45`, `breakfast` at `09:00`, study `13:30–17:00`, other meals unchanged. Anchored blocks resolved after edits.
- [ ] **Step 4:** Tests PASS. Also `tests/date.test.ts`: `iso(new Date(2026,11,16)) === '2026-12-16'`, `weekdayIndex` Sunday = 6, `mondayOf` of a Sunday is the previous Monday.
- [ ] **Step 5:** Commit `feat: flexible day schedule`.

### Task 3: Week template, lesson assignment, review scheduler (`lib/week.ts`, `lib/srs.ts`)

**Files:** Create `lib/types.ts`, `lib/week.ts`, `lib/srs.ts`; Test `tests/week.test.ts`, `tests/srs.test.ts`

**Interfaces — Produces** (`lib/types.ts`, same shapes as v2 so backups import as-is):
- `Task = { t: string; m: number; done: boolean; c?: string; q?: 'aulas'|'prat'; p?: string; li?: number; kind?: TaskKind; minutes?: number }` (`minutes` = focus minutes logged)
- `TaskKind = 'review'|'lesson'|'practice'|'cards'|'quiz'|'project'|'plan'|'other'`
- `Day = { f: string; tasks: Task[]; life: Record<string, boolean>; off?: boolean }`
- `Week = { id: string; days: Day[]; planned: boolean; focus?: string; review?: { win: string; block: string } }`
- `Lesson = { t: string; done: boolean; url?: string }`; `Course = { id: string; name: string; plat: string; st: CourseStatus; o: number; aulas: Lesson[]; prat: Lesson[]; next?: string; pct?: number }`; `CourseStatus = 'ativo'|'apoio'|'recesso'|'estacionado'|'concluído'`
- `Card = { id: string; con: string; top: string; pts: string[]; due: string; ivl: number; ease: number; reps: number; hist: { d: string; r: number; a: string }[]; created: string }`
- `lib/week.ts`: `templateWeek(id: string, uni: boolean): Week`, `assignLessons(week: Week, courses: Course[]): AssignedWeek` where each task gains `view: { title: string; source: string; progress: string; lessonIndex: number | null; url?: string }`, `weekPercent(w: Week): number`, `dayStatus(d: Day): 'done'|'partial'|'todo'|'off'|'empty'`, `SEED_COURSES: Course[]` (the four ids `cs50p`, `aws-aip`, `rds-web`, `ms-prof` from v2).
- `lib/srs.ts`: `schedule(card: Pick<Card,'ease'|'ivl'|'reps'>, rating: 1|2|3|4): { ivl: number; ease: number; reps: number }`, `dueCards(cards: Card[], today: string): Card[]`.

- [ ] **Step 1: Failing tests.** `srs`: new card rated 1/2/3/4 → ivl 1/1/3/5; card `{ivl:3,ease:2.5,reps:1}` rated 3 → ivl 8, rated 4 → ivl 10 and ease 2.65; ease never below 1.3. `week`: `templateWeek` Monday focus `Python`, Friday focus `Revisão`; with `uni=true` Monday tasks contain `Faculdade`; `assignLessons` gives two CS50P lesson tasks in one week consecutive lessons 0 and 1; a done task keeps its stored `li`; a course list fully done → title `lista concluída`; `weekPercent` weights by minutes.
- [ ] **Step 2:** Run → FAIL.
- [ ] **Step 3:** Implement by porting v2 `tpl`, `assign`, `sched`, `due` (`legacy/index.html` lines with `function tpl`, `function assign`, `function sched`). Lesson `url` flows into `view.url`; when the course content file (Task 6) has a URL for the lesson, it wins over a pasted one.
- [ ] **Step 4:** Run → PASS. **Step 5:** Commit `feat: week template, lesson assignment, review scheduler`.

### Task 4: Streaks (`lib/streaks.ts`)

**Files:** Create `lib/streaks.ts`; Test `tests/streaks.test.ts`

**Interfaces — Produces:**
- `type DayResult = 'done'|'missed'|'off'|'pending'`
- `studyResult(day: Day | undefined): DayResult` (off → `off`; no tasks → `off`; all done → `done`; else `missed`)
- `computeStreak(results: Map<string, DayResult>, today: string): { current: number; best: number; lastSeven: { date: string; result: DayResult }[] }` — today counts if `done`, is ignored (not breaking) if not done; `off` days are skipped; first `missed` ends the current streak.

- [ ] **Step 1: Failing tests:** done Fri, off Sat, off Sun, done Mon, today Tue pending → current 2; same with Sat missed → current 1; today done → +1; best tracks longest run in history; `lastSeven` has 7 entries ending today.
- [ ] **Step 2–4:** Run FAIL → implement → PASS. **Step 5:** Commit `feat: streaks`.

### Task 5: Storage and v2 import (`lib/store/*`)

**Files:** Create `lib/store/types.ts`, `lib/store/local.ts`, `lib/store/supabase.ts` (stub implementing the interface, finished in Task 11), `lib/store/backup.ts`; Test `tests/store.test.ts`, `tests/backup.test.ts`

**Interfaces — Produces:**
- `interface Store { get<T>(path: string): Promise<T | null>; set(path: string, data: unknown): Promise<void>; del(path: string): Promise<void>; list<T>(collection: string): Promise<(T & { id: string })[]> }`
- `createLocalStore(storage: Storage, prefix = 'plano27v3:'): Store & { errors: string[] }` — unparsable values are skipped and their paths pushed to `errors`.
- `DayRecord = { date: string; variant: DayVariant; edits: DayEdits; meals: Partial<Record<MealKey, boolean>>; training: boolean; mobility: { am: boolean; pm: boolean } }` stored at `days/{date}`.
- `exportBackup(store: Store): Promise<BackupV3>`; `parseBackup(json: unknown): BackupV3` (accepts v2 `{app:'plano27',version:1}` and v3 `{app:'plano27',version:3}`, fills defaults: card `hist: []`, `ease: 2.5`, `reps: 0`; course `aulas: []`, `prat: []`; week `planned: true`; throws `Error('este arquivo não é um backup deste app')` otherwise); `restoreBackup(store: Store, data: BackupV3): Promise<void>` (replaces cards/courses/settings, overwrites weeks/days by id).

- [ ] **Step 1: Failing tests:** local store round-trip set/get/list/del with an in-memory `Storage`; a key holding `"{bad"` is skipped and reported in `errors`; `parseBackup` on a v2 fixture `tests/fixtures/backup-v2.json` (copy of the shape the v2 export writes, with one card missing `hist`) fills defaults; rejects `{x:1}` with the exact message; `restoreBackup` removes a card not in the backup.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: store and backup import`.

### Task 6: Study content (`content/`)

**Files:** Create `content/types.ts`, `content/courses/cs50p.ts`, `content/guides/templates.ts`, `content/routine.ts` (training week from v2 `TRAIN`), `content/roadmap.ts` (v2 `PHASES`, `PARKED`, `SKILLS`), `content/index.ts`; Test `tests/content.test.ts`

**Interfaces — Produces:**
- `Guide = { doThis: string[]; watchOut: string[]; example: { title: string; body: string; code?: string } }`
- `CourseContent = { id: string; lessons: { title: string; url: string; guide: Guide; practice?: { title: string; url: string; guide: Guide } }[] }`
- `cs50p: CourseContent` — CS50P 2022 weeks 0–9 (Functions/Variables, Conditionals, Loops, Exceptions, Libraries, Unit Tests, File I/O, Regular Expressions, OOP, Et Cetera), lesson URL `https://cs50.harvard.edu/python/2022/weeks/N/`, practice = that week's problem set on the same page. Guides concrete: what to watch in the lecture, what to note, a short Python example of the week's core idea.
- `guideForTask(task: Task, course?: CourseContent, lessonIndex?: number | null): Guide` — specific guide if content has one, else template by `TaskKind` (`review`, `lesson`, `practice`, `cards`, `quiz`, `project`, `plan`, `other`).
- `contentFor(courseId: string): CourseContent | undefined`

- [ ] **Step 1: Failing tests:** cs50p has 10 lessons; every URL starts with `https://cs50.harvard.edu/python/2022/weeks/`; every guide has ≥ 2 `doThis`, ≥ 2 `watchOut`, non-empty example body; `guideForTask` returns a template for a task with no course; templates exist for all 8 kinds.
- [ ] **Step 2–4:** FAIL → write content → PASS. **Step 5:** Commit `feat: study content and guides`.

### Task 7: App data context and UI kit

**Files:** Create `lib/app-data.tsx` (React context), `components/ui/{Card,Pill,Button,Dialog,ConfirmDialog,Toast,ProgressBar,Checkbox}.tsx`, `components/StreakFire.tsx`, `components/Nav.tsx`, modify `app/layout.tsx`; Test `tests/ui.test.tsx`

**Interfaces — Produces:**
- `useAppData(): { ready: boolean; settings: Settings; cards: Card[]; courses: Course[]; week(id: string): Week; day(date: string): DayRecord; saveWeek(w: Week): void; saveDay(d: DayRecord): void; saveCard(c: Card): void; deleteCard(id: string): void; saveCourse(c: Course): void; deleteCourse(id: string): void; saveSettings(s: Settings): void; toast(msg: string, error?: boolean): void; confirm(opts: { title: string; body: string; yes?: string }): Promise<boolean> }` — writes are queued per path; failures toast `Não consegui salvar: …`.
- `Settings = { uni: boolean; defaults?: Block[]; notifications?: Record<string, boolean> }`
- `<StreakFire area="study"|"training"|"food" count={n} lit={boolean} />` — accessible label `"Sequência de estudos: 12 dias"`.

- [ ] **Step 1: Failing tests:** `Pill` renders text + tone class; `ConfirmDialog` resolves `false` on Cancelar, `true` on the red button; `StreakFire` has the aria-label; `Nav` marks the current route `aria-current="page"` and has 6 links.
- [ ] **Step 2–4:** FAIL → implement → PASS (`npm run typecheck` clean). **Step 5:** Commit `feat: app data context and UI kit`.

### Task 8: Rotina page

**Files:** Create `app/rotina/page.tsx`, `components/rotina/{Header,AreaCard,Timeline,ChangeDaySheet}.tsx`; Test `tests/rotina.test.tsx`

- [ ] **Step 1: Failing tests** (render with a fake store and fixed `now` 09:10 on a Wednesday): header shows `Agora: Estudo`; study card shows `0/4`; checking the last study task lights the study fire (`aria-label` contains `dias`, fire `lit`); meal list shows `Almoço 12:30` and checking it saves `days/2026-12-16` with `meals.lunch = true`; `ChangeDaySheet` choosing `Treino de manhã` makes the timeline show `Treino 07:00`; editing lunch to 13:00 shows `Voltar ao padrão`.
- [ ] **Step 2–4:** FAIL → implement (layout per spec §5.2 sketch; timeline shows past dimmed, current highlighted, next 2, `Ver dia inteiro` expands) → PASS. **Step 5:** Commit `feat: Rotina page`.

### Task 9: Estudos and Revisão pages

**Files:** Create `app/estudos/page.tsx`, `app/estudos/semana/page.tsx`, `app/estudos/cursos/page.tsx`, `components/estudos/{StudyCard,FocusTimer,GuideView,WeekList,PlanWeekDialog,CourseList,CourseDialog}.tsx`, `app/revisao/page.tsx`, `components/revisao/{ReviewSession,CardTable,CardDialog}.tsx`; Test `tests/estudos.test.tsx`, `tests/revisao.test.tsx`

- [ ] **Step 1: Failing tests:** today's CS50P task card shows the lesson title from content, a link with `href` to the week page and `target="_blank"`, and the three guide headings `O que fazer`, `Preste atenção em`, `Exemplo`; `Concluir` marks the lesson done in the course; `Criar cartão` opens CardDialog with topic `CS50P`; FocusTimer finishing a 25-min session adds 25 to `task.minutes` (fake timers); course create/delete/seed behave as in v2 (seed button lists missing ids); review session: answer → Conferir → rating 3 sets due +3 days for a new card; desktop (≥ 1024 px) shows guide panel beside list.
- [ ] **Step 2–4:** FAIL → implement (port v2 behaviour: week navigation, Sunday planning dialog with off days, "Faculdade em aula", past unrecorded week note) → PASS. **Step 5:** Commit `feat: Estudos and Revisão`.

### Task 10: Plano page, Treino/Alimentação placeholders

**Files:** Create `app/plano/page.tsx`, `components/plano/{Roadmap,Settings,Backup}.tsx`, `app/treino/page.tsx`, `app/alimentacao/page.tsx`; Test `tests/plano.test.tsx`

- [ ] **Step 1: Failing tests:** roadmap goals are checkboxes saved to `roadmap/main`; current phase (by date) shows pill `Agora`; Settings edits default lunch time to 13:00 and the Rotina schedule uses it; Backup export produces `version: 3`; importing the v2 fixture asks to confirm with button `Substituir` and then shows the imported card count; Treino page lists today's session from `content/routine.ts` with a `Concluir treino` check saved to `days/{date}.training`; Alimentação lists today's meal times from the schedule with check-off.
- [ ] **Step 2–4:** FAIL → implement → PASS. **Step 5:** Commit `feat: Plano, Treino and Alimentação placeholders`.

### Task 11: Supabase, auth and PWA install

**Files:** Create `supabase/migrations/0001_docs.sql`, finish `lib/store/supabase.ts`, `app/entrar/page.tsx` (magic-link sign-in), `public/sw.js` (offline shell only in this phase), modify `app/layout.tsx` (manifest, theme-color, SW registration), `README.md`; Test `tests/supabase-store.test.ts` (against a fake client)

- [ ] **Step 1:** Migration: `create table docs (user_id uuid not null default auth.uid() references auth.users, path text not null, data jsonb not null, updated_at timestamptz not null default now(), primary key (user_id, path));` RLS enabled; policies select/insert/update/delete `using (user_id = auth.uid())`.
- [ ] **Step 2: Failing test:** Supabase store maps `set('cards/x', d)` to an upsert of `{path:'cards/x', data:d}` and `list('cards')` to `path like 'cards/%'` returning ids `x`.
- [ ] **Step 3:** Implement; app uses Supabase store when `NEXT_PUBLIC_SUPABASE_URL` is set and a session exists, else local store with a banner `Salvando só neste aparelho`.
- [ ] **Step 4:** `npm test`, `npm run typecheck`, `npm run build` all pass; screenshot Rotina and Estudos at 412×915 (S25 Ultra CSS viewport) and 1280×900, light and dark, via headless Edge.
- [ ] **Step 5:** Create the Supabase project and Vercel project, set env vars, deploy; README documents install on Android (Chrome → Adicionar à tela inicial) and backup migration from v2. Commit `feat: Supabase store, sign-in, PWA`.
