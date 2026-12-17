import { describe, expect, it } from 'vitest';
import { en } from './en';
import { interpolate } from './i18n';
import { sq } from './sq';

describe('dictionaries', () => {
  it('have the same keys in both languages', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(sq).sort());
  });

  it('have no empty strings', () => {
    for (const dict of [sq, en]) {
      for (const [key, value] of Object.entries(dict)) expect(value, key).not.toBe('');
    }
  });

  it('use the same placeholders in both languages', () => {
    const holes = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join(',');
    for (const key of Object.keys(sq) as (keyof typeof sq)[]) expect(holes(en[key]), key).toBe(holes(sq[key]));
  });
});

describe('interpolate', () => {
  it('fills named holes and leaves unknown ones', () => {
    expect(interpolate('{n} nga {total}', { n: 4, total: 33 })).toBe('4 nga 33');
    expect(interpolate('{x}', {})).toBe('{x}');
  });
});
