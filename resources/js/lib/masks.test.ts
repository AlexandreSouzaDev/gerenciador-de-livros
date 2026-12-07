import { describe, expect, it } from 'vitest';
import { maskCep, maskIsbn, onlyDigits } from './masks';

describe('masks', () => {
    it('formats ISBN-13 as it is typed', () => {
        expect(maskIsbn('9780306406157')).toBe('978-0-306-40615-7');
        expect(maskIsbn('97803')).toBe('978-0-3');
        expect(maskIsbn('978-0-306-40615-7')).toBe('978-0-306-40615-7');
    });

    it('keeps ISBN-10 with X check digit', () => {
        expect(maskIsbn('080442957x')).toBe('0-8044-2957-X');
    });

    it('formats CEP', () => {
        expect(maskCep('29010000')).toBe('29010-000');
        expect(maskCep('2901')).toBe('2901');
        expect(maskCep('29010-0000')).toBe('29010-000');
    });

    it('extracts digits', () => {
        expect(onlyDigits('29.010-000')).toBe('29010000');
    });
});
