// Device-wide limits. Keep timestamps only, never account, reading or post data.
const minute = 60_000;
const day = 24 * 60 * minute;
const minimumGap = 30 * minute;
const warmup = 2 * minute;

type History = { attempts: number[]; quietSince: number };

export class TaskAdPolicy {
  private completed = 0;
  private lastTask = 0;
  private history: History;

  constructor(private activeSince: number, saved: string | null) {
    const state = saved ? JSON.parse(saved) : { attempts: [], quietSince: 0 };
    if (
      !Array.isArray(state?.attempts) ||
      !state.attempts.every(Number.isFinite) ||
      !Number.isFinite(state.quietSince)
    ) throw new Error('Invalid local ad history');
    this.history = state;
  }

  resume(now: number) {
    this.activeSince = now;
  }

  // Called on an existing reward modal or when a full-screen ad closes.
  pause(now: number) {
    this.history.quietSince = now;
    this.completed = 0;
  }

  serialize() {
    return JSON.stringify(this.history);
  }

  // Only a new, explicit task boundary can cause a show. Loading never does.
  complete(now: number, ready: boolean): 'skip' | 'preload' | 'show' {
    this.history.attempts = this.history.attempts.filter(at => now - at < day);
    if (
      this.history.attempts.length >= 2 ||
      (this.history.quietSince && now - this.history.quietSince < minimumGap) ||
      (this.lastTask && now - this.lastTask < 10_000)
    ) return 'skip';

    this.lastTask = now;
    this.completed += 1;
    if (!ready) return 'preload';
    if (this.completed < 2 || now - this.activeSince < warmup) return 'skip';

    // Reserve before calling the SDK. Even a failed presentation cannot cause
    // another attempt on the following tap.
    this.history.attempts.push(now);
    this.pause(now);
    return 'show';
  }
}

export function hasNewReading(before: number[][], after: number[][]) {
  return after.some((row, book) =>
    row.some((count, chapter) => count > (before[book]?.[chapter] ?? 0)),
  );
}
