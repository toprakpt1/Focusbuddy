// Saf hata-normalizasyon mantığı — RN bağımsız, vitest ile test edilir.
// AppErrorBoundary ince kalır; kararlar burada, observable contract burada.

export interface ErrorReport {
    message: string;
    stack?: string;
    componentStack?: string;
}

const MAX_STACK_LEN = 2000;
const FALLBACK_MESSAGE = 'Unknown error';

// throw edilen her şey Error olabilir: string, null, {message}, ...
export function toError(thrown: unknown): Error {
    if (thrown instanceof Error) return thrown;
    if (typeof thrown === 'string') return new Error(thrown);
    if (
        typeof thrown === 'object' &&
        thrown !== null &&
        'message' in thrown &&
        typeof (thrown as { message: unknown }).message === 'string'
    ) {
        return new Error((thrown as { message: string }).message);
    }
    if (thrown === null || thrown === undefined) return new Error(FALLBACK_MESSAGE);
    if (typeof thrown === 'object') {
        try {
            const json = JSON.stringify(thrown);
            if (json) return new Error(json);
        } catch {
            // dairesel referans — String fallback'e düş
        }
    }
    return new Error(String(thrown));
}
export function buildErrorReport(error: Error, componentStack?: string): ErrorReport {
    const report: ErrorReport = { message: error.message || FALLBACK_MESSAGE };
    if (error.stack) report.stack = error.stack.slice(0, MAX_STACK_LEN);
    const trimmed = componentStack?.trim();
    if (trimmed) report.componentStack = trimmed.slice(0, MAX_STACK_LEN);
    return report;
}
