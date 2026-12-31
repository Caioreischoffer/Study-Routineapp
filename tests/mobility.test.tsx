import { existsSync } from 'node:fs';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import TreinoPage from '@/app/treino/page';
import { MobilityPlayer } from '@/components/treino/MobilityPlayer';
import { EVENING, MORNING, routineSeconds, type MobilityRoutine } from '@/content/mobility';
import { NOW, renderWithData } from './helpers/render';

vi.mock('next/navigation', () => ({ usePathname: () => '/treino' }));

const ROUTINE: MobilityRoutine = {
  id: 'am',
  title: 'Teste',
  rest: 5,
  steps: [
    { name: 'Gato-camelo', seconds: 10, cues: ['Devagar.', 'Respire.'] },
    { name: 'Flexor do quadril', seconds: 10, side: 'each', cues: ['Glúteo apertado.', 'Sem arquear.'] },
  ],
};

const oscillators: { frequency: { value: number } }[] = [];
const wake = { request: vi.fn(), release: vi.fn() };

beforeEach(() => {
  oscillators.length = 0;
  wake.request.mockReset();
  wake.release.mockReset();
  class FakeAudio {
    currentTime = 0;
    destination = {};
    state = 'running';
    resume = () => Promise.resolve();
    createOscillator() {
      const o = { frequency: { value: 0 }, type: 'sine', connect: (n: unknown) => n, start: vi.fn(), stop: vi.fn() };
      oscillators.push(o);
      return o;
    }
    createGain() {
      return { gain: { value: 0, setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() }, connect: (n: unknown) => n };
    }
  }
  vi.stubGlobal('AudioContext', FakeAudio);
  wake.request.mockImplementation(() => Promise.resolve({ release: wake.release.mockResolvedValue(undefined), addEventListener: vi.fn() }));
  Object.defineProperty(navigator, 'wakeLock', { value: { request: wake.request }, configurable: true });
  Object.defineProperty(navigator, 'vibrate', { value: vi.fn(() => true), configurable: true });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

const fake = () => {
  vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval', 'Date'] });
  vi.setSystemTime(NOW);
};
const tick = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const heading = () => screen.getByRole('heading', { level: 2 });

describe('mobility routines', () => {
  it('morning is about 15 min and evening about 10 min', () => {
    expect(Math.abs(routineSeconds(MORNING) - 15 * 60)).toBeLessThanOrEqual(60);
    expect(Math.abs(routineSeconds(EVENING) - 10 * 60)).toBeLessThanOrEqual(60);
  });
  it('every step shows a person doing it', () => {
    for (const r of [MORNING, EVENING]) for (const s of r.steps) for (const e of ['mp4', 'webp']) expect(existsSync(`public/movimentos/${s.video}.${e}`), s.name).toBe(true);
  });
  it('mirrors the clip for the right side only', () => {
    const one: MobilityRoutine = { ...ROUTINE, steps: [{ ...MORNING.steps[2] }] };
    const { container } = render(<MobilityPlayer routine={one} onDone={() => {}} onExit={() => {}} />);
    const flip = () => container.querySelector('video')!.style.transform;
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    expect(flip()).toBe('');
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    expect(flip()).toBe('scaleX(-1)');
  });
  it('every step has 2–3 short cues and transitions are 5–8 s', () => {
    for (const r of [MORNING, EVENING]) {
      expect(r.rest).toBeGreaterThanOrEqual(5);
      expect(r.rest).toBeLessThanOrEqual(8);
      for (const s of r.steps) {
        expect(s.cues.length).toBeGreaterThanOrEqual(2);
        expect(s.cues.length).toBeLessThanOrEqual(3);
      }
    }
  });
});

describe('MobilityPlayer', () => {
  it('advances with time and runs each-side steps left then right', () => {
    fake();
    const done = vi.fn();
    render(<MobilityPlayer routine={ROUTINE} onDone={done} onExit={() => {}} />);
    expect(heading()).toHaveTextContent('Prepare-se');
    expect(screen.getByText(/Próximo: Gato-camelo/)).toBeInTheDocument();
    expect(screen.getByRole('timer')).toHaveTextContent('00:05');
    tick(5000);
    expect(heading()).toHaveTextContent('Gato-camelo');
    expect(screen.getByRole('timer')).toHaveTextContent('00:10');
    expect(screen.getByText('Devagar.')).toBeInTheDocument();
    tick(3000);
    expect(screen.getByRole('timer')).toHaveTextContent('00:07');
    tick(7000 + 5000);
    expect(heading()).toHaveTextContent('Flexor do quadril');
    expect(screen.getByText('Lado esquerdo')).toBeInTheDocument();
    tick(10000);
    expect(heading()).toHaveTextContent('Flexor do quadril');
    expect(screen.getByText('Lado direito')).toBeInTheDocument();
    expect(done).not.toHaveBeenCalled();
    tick(10000);
    expect(done).toHaveBeenCalledTimes(1);
  });

  it('beeps and vibrates at the start of a step and holds a screen wake lock', () => {
    fake();
    render(<MobilityPlayer routine={ROUTINE} onDone={() => {}} onExit={() => {}} />);
    expect(wake.request).toHaveBeenCalledWith('screen');
    const before = oscillators.length;
    tick(5000);
    expect(oscillators.length).toBeGreaterThan(before);
    expect(navigator.vibrate).toHaveBeenCalled();
  });

  it('skips with Pular and goes back with Voltar', () => {
    fake();
    render(<MobilityPlayer routine={ROUTINE} onDone={() => {}} onExit={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    expect(heading()).toHaveTextContent('Gato-camelo');
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    expect(screen.getByText('Lado esquerdo')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Voltar' }));
    expect(screen.getByText(/Próximo: Flexor do quadril/)).toBeInTheDocument();
  });

  it('Pausar freezes the countdown and releases the wake lock', async () => {
    fake();
    render(<MobilityPlayer routine={ROUTINE} onDone={() => {}} onExit={() => {}} />);
    tick(2000);
    expect(screen.getByRole('timer')).toHaveTextContent('00:03');
    await act(async () => { await Promise.resolve(); });
    fireEvent.click(screen.getByRole('button', { name: 'Pausar' }));
    await waitFor(() => expect(wake.release).toHaveBeenCalled());
    tick(10000);
    expect(screen.getByRole('timer')).toHaveTextContent('00:03');
    fireEvent.click(screen.getByRole('button', { name: 'Continuar' }));
    tick(1000);
    expect(screen.getByRole('timer')).toHaveTextContent('00:02');
  });

  it('Som turns the beeps off', () => {
    fake();
    render(<MobilityPlayer routine={ROUTINE} onDone={() => {}} onExit={() => {}} />);
    const som = screen.getByRole('button', { name: 'Som' });
    expect(som).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(som);
    expect(som).toHaveAttribute('aria-pressed', 'false');
    const before = oscillators.length;
    tick(5000);
    expect(oscillators.length).toBe(before);
  });

  it('Sair leaves without finishing', () => {
    fake();
    const done = vi.fn();
    const exit = vi.fn();
    render(<MobilityPlayer routine={ROUTINE} onDone={done} onExit={exit} />);
    fireEvent.click(screen.getByRole('button', { name: 'Sair' }));
    expect(exit).toHaveBeenCalled();
    expect(done).not.toHaveBeenCalled();
  });
});

describe('Treino · mobilidade guiada', () => {
  it('finishing the morning walkthrough checks morning mobility', async () => {
    renderWithData(<TreinoPage />);
    const start = await screen.findByRole('button', { name: /Começar passo a passo.*manhã/ });
    expect(screen.queryByText(/próxima fase/)).not.toBeInTheDocument();
    fireEvent.click(start);
    expect(screen.getByRole('dialog', { name: 'Mobilidade da manhã' })).toBeInTheDocument();
    for (let i = 0; i < 100 && screen.queryByRole('dialog'); i++) fireEvent.click(screen.getByRole('button', { name: 'Pular' }));
    await waitFor(() => expect(screen.getByRole('button', { name: /manhã \(feita hoje\)/ })).toBeInTheDocument());
    expect(screen.queryByRole('button', { name: /noite \(feita hoje\)/ })).toBeNull();
  });
});
