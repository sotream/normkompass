import { describe, expect, it } from 'vitest';
import { AskLimits, limitsFromEnv } from './limits.js';

const options = { perMinute: 2, dailyCap: 2, timeoutMs: 1 };

describe('AskLimits', () => {
  it('limits per client and resets after a minute', () => {
    let now = Date.UTC(2026, 0, 1, 12);
    const limits = new AskLimits(options, () => now);
    expect([limits.allowRequest('a'), limits.allowRequest('a'), limits.allowRequest('a')]).toEqual([
      true,
      true,
      false,
    ]);
    expect(limits.allowRequest('b')).toBe(true);
    now += 60_000;
    expect(limits.allowRequest('a')).toBe(true);
  });

  it('caps model calls per UTC day', () => {
    let now = Date.UTC(2026, 0, 1, 23, 59);
    const limits = new AskLimits(options, () => now);
    expect([limits.takeModelCall(), limits.takeModelCall(), limits.takeModelCall()]).toEqual([
      true,
      true,
      false,
    ]);
    now += 2 * 60_000;
    expect(limits.takeModelCall()).toBe(true);
  });
});

describe('limitsFromEnv', () => {
  it('has defaults and ignores invalid values', () => {
    expect(limitsFromEnv({})).toEqual({ perMinute: 10, dailyCap: 200, timeoutMs: 60_000 });
    expect(
      limitsFromEnv({ ASK_DAILY_CAP: '5', ASK_RATE_PER_MINUTE: 'x', ASK_TIMEOUT_MS: '-1' }),
    ).toEqual({
      perMinute: 10,
      dailyCap: 5,
      timeoutMs: 60_000,
    });
  });
});
