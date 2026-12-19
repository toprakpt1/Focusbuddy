import { afterEach, describe, expect, it, vi } from 'vitest';
import { checkGithubStar, isValidGithubUsername } from '../githubStar';

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  vi.restoreAllMocks();
});

function mockFetchPages(pages: Array<{ status?: number; body: unknown; headers?: Record<string, string> }>) {
  let i = 0;
  globalThis.fetch = vi.fn(async () => {
    const p = pages[Math.min(i++, pages.length - 1)];
    return {
      ok: (p.status ?? 200) >= 200 && (p.status ?? 200) < 300,
      status: p.status ?? 200,
      headers: { get: (k: string) => p.headers?.[k.toLowerCase()] ?? null },
      json: async () => p.body,
    } as unknown as Response;
  }) as unknown as typeof fetch;
}

describe('isValidGithubUsername', () => {
  it('accepts normal names and rejects bad ones', () => {
    expect(isValidGithubUsername('toprakpt1')).toBe(true);
    expect(isValidGithubUsername('a')).toBe(true);
    expect(isValidGithubUsername('-bad')).toBe(false);
    expect(isValidGithubUsername('has space')).toBe(false);
    expect(isValidGithubUsername('')).toBe(false);
  });
});

describe('checkGithubStar', () => {
  it('returns starred when login is on the stargazers list (case-insensitive)', async () => {
    mockFetchPages([{ body: [{ login: 'Someone' }, { login: 'ToprakPT1' }] }]);
    await expect(checkGithubStar('@toprakpt1')).resolves.toBe('starred');
  });

  it('paginates and returns not_starred at the end', async () => {
    const full = Array.from({ length: 100 }, (_, i) => ({ login: `user${i}` }));
    mockFetchPages([{ body: full }, { body: [{ login: 'other' }] }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('not_starred');
    expect((globalThis.fetch as unknown as ReturnType<typeof vi.fn>).mock.calls.length).toBe(2);
  });

  it('returns invalid_username without calling the API', async () => {
    globalThis.fetch = vi.fn() as unknown as typeof fetch;
    await expect(checkGithubStar('bad name!')).resolves.toBe('invalid_username');
    expect(globalThis.fetch).not.toHaveBeenCalled();
  });

  it('returns rate_limited on 403 with exhausted quota, retry-after, abuse message, and on 429', async () => {
    mockFetchPages([{ status: 403, headers: { 'x-ratelimit-remaining': '0' }, body: {} }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('rate_limited');
    mockFetchPages([{ status: 403, headers: { 'retry-after': '60' }, body: {} }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('rate_limited');
    mockFetchPages([{ status: 403, body: { message: 'You have exceeded a secondary rate limit' } }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('rate_limited');
    mockFetchPages([{ status: 429, body: {} }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('rate_limited');
  });

  it('returns error on a plain 403 (e.g. repo access) instead of rate_limited', async () => {
    mockFetchPages([{ status: 403, body: { message: 'Repository access blocked' } }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('error');
  });

  it('returns error on network failure or server error', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error('offline');
    }) as unknown as typeof fetch;
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('error');
    mockFetchPages([{ status: 500, body: {} }]);
    await expect(checkGithubStar('toprakpt1')).resolves.toBe('error');
  });
});
