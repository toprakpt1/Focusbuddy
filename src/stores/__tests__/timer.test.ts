import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useTimerStore } from '../useTimerStore';
import { useUserStore } from '../useUserStore';
import { useSettingsStore } from '../useSettingsStore';
import { resetStores } from '../../test-utils/resetStores';

beforeEach(async () => {
  await resetStores();
  vi.useRealTimers();
});

describe('timer lifecycle', () => {
  it('start -> running with timestamp, pause/resume keep remaining', () => {
    const t = useTimerStore.getState();
    expect(t.status).toBe('idle');
    t.start();
    expect(useTimerStore.getState().status).toBe('running');
    expect(typeof useTimerStore.getState().startTimestamp).toBe('number');
    useTimerStore.getState().pause();
    expect(useTimerStore.getState().status).toBe('paused');
    useTimerStore.getState().resume();
    expect(useTimerStore.getState().status).toBe('running');
  });

  it('reset restores phase duration and clears completion', () => {
    useTimerStore.getState().start();
    useTimerStore.getState().reset();
    const s = useTimerStore.getState();
    expect(s.status).toBe('idle');
    expect(s.timeLeft).toBe(25 * 60);
    expect(s.lastCompletedPhase).toBeNull();
  });

  it('setPhase switches durations (work/short/long)', () => {
    useTimerStore.getState().setPhase('shortBreak');
    expect(useTimerStore.getState().timeLeft).toBe(5 * 60);
    useTimerStore.getState().setPhase('longBreak');
    expect(useTimerStore.getState().timeLeft).toBe(15 * 60);
    useTimerStore.getState().setPhase('work');
    expect(useTimerStore.getState().timeLeft).toBe(25 * 60);
  });

  it('setPhase follows custom focusDuration', () => {
    useSettingsStore.getState().setFocusDuration(45);
    useTimerStore.getState().setPhase('work');
    expect(useTimerStore.getState().timeLeft).toBe(45 * 60);
  });

  it('failSession marks abandoned without touching sessionsCompleted', () => {
    useTimerStore.getState().start();
    useTimerStore.getState().failSession();
    const s = useTimerStore.getState();
    expect(s.status).toBe('abandoned');
    expect(s.sessionsCompleted).toBe(0);
    expect(s.startTimestamp).toBeNull();
  });
});

describe('complete: work -> break cycling', () => {
  it('first work completion moves to shortBreak and awards user once', () => {
    useTimerStore.getState().complete();
    const t = useTimerStore.getState();
    expect(t.status).toBe('completed');
    expect(t.phase).toBe('shortBreak');
    expect(t.sessionsCompleted).toBe(1);
    expect(t.lastCompletedPhase).toBe('work');
    expect(t.timeLeft).toBe(5 * 60);
    const u = useUserStore.getState();
    expect(u.sessionsToday).toBe(1);
    expect(u.totalFocusTime).toBe(25 * 60);
  });

  it('every 4th work session moves to longBreak', () => {
    for (let i = 0; i < 3; i++) {
      useTimerStore.setState({ phase: 'work', status: 'running' });
      useTimerStore.getState().complete();
      // break bitir -> work'e don
      useTimerStore.getState().complete();
    }
    useTimerStore.setState({ phase: 'work', status: 'running' });
    useTimerStore.getState().complete();
    const t = useTimerStore.getState();
    expect(t.sessionsCompleted).toBe(4);
    expect(t.phase).toBe('longBreak');
    expect(t.timeLeft).toBe(15 * 60);
  });

  it('break completion returns to work with current focusDuration', () => {
    useSettingsStore.getState().setFocusDuration(45);
    useTimerStore.setState({ phase: 'shortBreak', status: 'running' });
    useTimerStore.getState().complete();
    const t = useTimerStore.getState();
    expect(t.phase).toBe('work');
    expect(t.timeLeft).toBe(45 * 60);
    expect(t.lastCompletedPhase).toBe('shortBreak');
  });

  it('break completion does not award focus XP', () => {
    const before = useUserStore.getState().sessionsToday;
    useTimerStore.setState({ phase: 'shortBreak', status: 'running' });
    useTimerStore.getState().complete();
    expect(useUserStore.getState().sessionsToday).toBe(before);
  });
});

describe('tick + syncTimer', () => {
  it('tick counts down from startTimestamp (elapsed-based)', () => {
    useTimerStore.setState({
      phase: 'work',
      status: 'running',
      totalTime: 25 * 60,
      timeLeft: 25 * 60,
      startTimestamp: Date.now() - 10_000,
    });
    useTimerStore.getState().tick();
    expect(useTimerStore.getState().timeLeft).toBe(25 * 60 - 10);
  });

  it('tick at zero auto-completes work', () => {
    useTimerStore.setState({
      phase: 'work',
      status: 'running',
      totalTime: 25 * 60,
      timeLeft: 1,
      startTimestamp: Date.now() - 25 * 60 * 1000,
    });
    useTimerStore.getState().tick();
    expect(useTimerStore.getState().status).toBe('completed');
    expect(useTimerStore.getState().phase).toBe('shortBreak');
  });

  it('tick is no-op unless running', () => {
    useTimerStore.setState({ status: 'paused', timeLeft: 100, startTimestamp: Date.now() - 50_000 });
    useTimerStore.getState().tick();
    expect(useTimerStore.getState().timeLeft).toBe(100);
  });

  it('syncTimer pauses running timer and clears timestamp (background resume)', () => {
    useTimerStore.setState({
      status: 'running',
      phase: 'work',
      timeLeft: 25 * 60,
      totalTime: 25 * 60,
      startTimestamp: Date.now() - 60_000,
    });
    useTimerStore.getState().syncTimer();
    const s = useTimerStore.getState();
    expect(s.status).toBe('paused');
    expect(s.startTimestamp).toBeNull();
    expect(s.timeLeft).toBeLessThan(25 * 60);
  });

  it('syncTimer refreshes idle work duration after settings change', () => {
    useSettingsStore.getState().setFocusDuration(45);
    useTimerStore.setState({ status: 'idle', phase: 'work', timeLeft: 25 * 60, totalTime: 25 * 60 });
    useTimerStore.getState().syncTimer();
    expect(useTimerStore.getState().timeLeft).toBe(45 * 60);
  });
});
