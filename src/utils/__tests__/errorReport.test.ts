import { describe, expect, it } from 'vitest';
import { buildErrorReport, toError } from '../errorReport';

describe('toError', () => {
    it('passes Error instances through by reference', () => {
        const err = new Error('boom');
        expect(toError(err)).toBe(err);
    });

    it('wraps thrown strings', () => {
        expect(toError('kablo yandı').message).toBe('kablo yandı');
    });

    it('uses .message from thrown objects', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        expect(toError({ message: 'nesne patladı' } as any).message).toBe('nesne patladı');
    });

    it('falls back for null/undefined', () => {
        expect(toError(null)).toBeInstanceOf(Error);
        expect(toError(null).message).toBe('Unknown error');
        expect(toError(undefined).message).toBe('Unknown error');
    });

    it('stringifies numbers and other primitives', () => {
        expect(toError(42).message).toBe('42');
    });

    it('ignores non-string .message and stringifies the object', () => {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const err = toError({ message: 7 } as any);
        expect(err).toBeInstanceOf(Error);
        expect(err.message).toContain('7');
    });
});

describe('buildErrorReport', () => {
    it('carries message and stack', () => {
        const err = new Error('beyaz ekran');
        const report = buildErrorReport(err);
        expect(report.message).toBe('beyaz ekran');
        expect(report.stack).toContain('beyaz ekran');
        expect(report.componentStack).toBeUndefined();
    });

    it('falls back when message is empty', () => {
        const report = buildErrorReport(new Error(''));
        expect(report.message).toBe('Unknown error');
    });

    it('attaches trimmed componentStack', () => {
        const report = buildErrorReport(new Error('x'), '\n  in FocusScreen\n');
        expect(report.componentStack).toBe('in FocusScreen');
    });

    it('caps stack lengths so error reports stay small', () => {
        const big = 's'.repeat(5000);
        const err = new Error('x');
        err.stack = big;
        const report = buildErrorReport(err, big);
        expect(report.stack!.length).toBeLessThanOrEqual(2000);
        expect(report.componentStack!.length).toBeLessThanOrEqual(2000);
    });
});
