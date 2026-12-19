// Vitest setup: RN globali + deterministik hijyen. RN/expo modulleri
// vitest.config.ts alias'lariyla mock'lanir; burada sadece global hijyen.
import { beforeEach, vi } from 'vitest';

// Metro/RN globali: analytics.ts logEvent'te kullanilir.
(globalThis as unknown as Record<string, unknown>).__DEV__ = false;

beforeEach(() => {
  vi.restoreAllMocks();
});
