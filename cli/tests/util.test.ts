import { describe, it, expect } from 'vitest';
import { includes, colors, promisePool } from '../util';

describe('includes', () => {
  const arr = ['a', 'b', 'c'] as const;

  it('returns true when value is in array', () => {
    expect(includes(arr, 'a')).toBe(true);
    expect(includes(arr, 'b')).toBe(true);
    expect(includes(arr, 'c')).toBe(true);
  });

  it('returns false when value is not in array', () => {
    expect(includes(arr, 'd')).toBe(false);
    expect(includes(arr, '')).toBe(false);
  });
});

describe('colors', () => {
  it('wraps text in ANSI red codes', () => {
    expect(colors.red('error')).toBe('\x1b[31merror\x1b[0m');
  });

  it('wraps text in ANSI green codes', () => {
    expect(colors.green('ok')).toBe('\x1b[32mok\x1b[0m');
  });

  it('wraps text in ANSI yellow codes', () => {
    expect(colors.yellow('warn')).toBe('\x1b[33mwarn\x1b[0m');
  });

  it('wraps text in ANSI dim codes', () => {
    expect(colors.dim('dimmed')).toBe('\x1b[2mdimmed\x1b[22m');
  });

  it('wraps text in ANSI bold codes', () => {
    expect(colors.bold('bold')).toBe('\x1b[1mbold\x1b[22m');
  });
});

describe('promisePool', () => {
  it('processes all items', async () => {
    const results = await promisePool([1, 2, 3], 2, async (n) => n * 2);
    expect(results).toEqual([2, 4, 6]);
  });

  it('maintains order regardless of resolution time', async () => {
    const results = await promisePool([3, 1, 2], 2, async (n) => {
      await new Promise((r) => setTimeout(r, n * 10));
      return n;
    });
    expect(results).toEqual([3, 1, 2]);
  });

  it('handles empty array', async () => {
    const results = await promisePool([], 4, async (n) => n);
    expect(results).toEqual([]);
  });

  it('respects concurrency limit', async () => {
    let running = 0;
    let maxRunning = 0;

    await promisePool([1, 2, 3, 4, 5], 2, async (n) => {
      running++;
      maxRunning = Math.max(maxRunning, running);
      await new Promise((r) => setTimeout(r, 20));
      running--;
      return n;
    });

    expect(maxRunning).toBeLessThanOrEqual(2);
  });

  it('handles concurrency larger than items', async () => {
    const results = await promisePool([1, 2], 10, async (n) => n * 3);
    expect(results).toEqual([3, 6]);
  });
});
