import { GatewayTimeoutException } from '@nestjs/common';

export const ASK_LIMITS = Symbol('ASK_LIMITS');

export interface LimitOptions {
  /** Requests per client address and minute. */
  perMinute: number;
  /** Model calls per UTC day, for the whole API. */
  dailyCap: number;
  /** Longest time a question may take, in milliseconds. */
  timeoutMs: number;
}

const positive = (value: string | undefined, fallback: number): number => {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : fallback;
};

export const limitsFromEnv = (env: NodeJS.ProcessEnv): LimitOptions => ({
  perMinute: positive(env.ASK_RATE_PER_MINUTE, 10),
  dailyCap: positive(env.ASK_DAILY_CAP, 200),
  timeoutMs: positive(env.ASK_TIMEOUT_MS, 60_000),
});

/**
 * In-memory protection for POST /ask: a fixed one-minute window per client address and a daily cap on
 * model calls. ponytail: state is per process and lost on restart, and a fixed window allows a short
 * burst at the window edge; use a shared store and a sliding window if the API ever runs more than once.
 */
export class AskLimits {
  private readonly windows = new Map<string, { start: number; count: number }>();
  private day = '';
  private calls = 0;

  constructor(
    readonly options: LimitOptions,
    private readonly now: () => number = Date.now,
  ) {}

  /** False when this client has used up its requests for the current minute. */
  allowRequest(client: string): boolean {
    const now = this.now();
    if (this.windows.size > 1000) {
      for (const [key, w] of this.windows) if (now - w.start >= 60_000) this.windows.delete(key);
    }
    const w = this.windows.get(client);
    if (!w || now - w.start >= 60_000) {
      this.windows.set(client, { start: now, count: 1 });
      return true;
    }
    w.count += 1;
    return w.count <= this.options.perMinute;
  }

  /** False when today's model calls are used up; otherwise counts one. */
  takeModelCall(): boolean {
    const day = new Date(this.now()).toISOString().slice(0, 10);
    if (day !== this.day) {
      this.day = day;
      this.calls = 0;
    }
    if (this.calls >= this.options.dailyCap) return false;
    this.calls += 1;
    return true;
  }
}

/** Rejects with 504 after `ms`. ponytail: the underlying model call is not cancelled, it finishes unseen. */
export async function withTimeout<T>(work: Promise<T>, ms: number): Promise<T> {
  let timer: NodeJS.Timeout | undefined;
  const late = new Promise<never>((_, reject) => {
    timer = setTimeout(() => {
      reject(new GatewayTimeoutException('The answer took too long'));
    }, ms);
  });
  try {
    return await Promise.race([work, late]);
  } finally {
    clearTimeout(timer);
  }
}
