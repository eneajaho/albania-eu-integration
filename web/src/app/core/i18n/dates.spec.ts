import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { I18n } from './i18n';

describe('I18n dates and numbers', () => {
  it('writes Albanian months by hand and English via Intl', () => {
    const i18n = TestBed.inject(I18n);
    i18n.set('sq');
    expect(i18n.date('2027-05-11')).toBe('11 maj 2027');
    expect(i18n.date('2026-12')).toBe('dhjetor 2026');
    expect(i18n.date('2025')).toBe('2025');
    expect(i18n.number(398.5)).toBe('398,5');
    i18n.set('en');
    expect(i18n.date('2027-05-11')).toBe('11 May 2027');
    expect(i18n.number(398.5)).toBe('398.5');
    i18n.set('sq');
  });
});
