import { GITHUB_REPO } from '../constants/github';

export type StarCheckResult =
    | 'starred'
    | 'not_starred'
    | 'invalid_username'
    | 'rate_limited'
    | 'error';

const USERNAME_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,37}[a-zA-Z0-9])?$/;

export function isValidGithubUsername(name: string): boolean {
    return USERNAME_RE.test(name);
}

/**
 * GitHub kullanıcı adının repoyu yıldızlayıp yıldızlamadığını herkese açık
 * stargazers API'sinden kontrol eder. Token veya sunucu gerekmez.
 */
export async function checkGithubStar(
    rawUsername: string,
    opts?: { timeoutMs?: number; maxPages?: number }
): Promise<StarCheckResult> {
    const username = rawUsername.trim().replace(/^@/, '');
    if (!isValidGithubUsername(username)) return 'invalid_username';

    const timeoutMs = opts?.timeoutMs ?? 10000;
    const maxPages = opts?.maxPages ?? 10;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    const target = username.toLowerCase();

    try {
        for (let page = 1; page <= maxPages; page++) {
            const url = `https://api.github.com/repos/${GITHUB_REPO.owner}/${GITHUB_REPO.name}/stargazers?per_page=100&page=${page}`;
            const res = await fetch(url, {
                headers: {
                    Accept: 'application/vnd.github+json',
                    'User-Agent': 'FocusBuddy',
                },
                signal: controller.signal,
            });

            if (res.status === 429) return 'rate_limited';
            if (res.status === 403) {
                if (res.headers.get('x-ratelimit-remaining') === '0' || res.headers.get('retry-after') !== null) {
                    return 'rate_limited';
                }
                // İkincil (abuse) limit: GitHub 403 + "rate limit" mesajı döner.
                try {
                    const data = (await res.json()) as { message?: unknown };
                    if (typeof data?.message === 'string' && /rate limit/i.test(data.message)) {
                        return 'rate_limited';
                    }
                } catch {
                    // gövde okunamazsa genel hata dön
                }
                return 'error';
            }
            if (!res.ok) return 'error';

            const list = (await res.json()) as Array<{ login?: string }>;
            if (!Array.isArray(list)) return 'error';
            if (list.some((u) => typeof u?.login === 'string' && u.login.toLowerCase() === target)) {
                return 'starred';
            }
            if (list.length < 100) return 'not_starred';
        }
        // Çok fazla sayfa: kontrol edilemedi kabul et.
        return 'not_starred';
    } catch {
        return 'error';
    } finally {
        clearTimeout(timer);
    }
}
