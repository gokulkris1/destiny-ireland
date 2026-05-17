import { describe, it, expect } from 'vitest';
import { DOMAINS, DOMAIN_MAP, ALL_FIELDS } from './domains';

describe('domains constants', () => {
  it('contains the expected top-level domains', () => {
    expect(DOMAINS.length).toBeGreaterThanOrEqual(6);
    const ids = new Set(DOMAINS.map((d) => d.id));
    expect(ids.has('sci-tech')).toBe(true);
    expect(ids.has('business')).toBe(true);
    expect(ids.has('healthcare')).toBe(true);
  });

  it('creates DOMAIN_MAP entries for each domain id', () => {
    for (const d of DOMAINS) {
      expect(DOMAIN_MAP[d.id]).toBeDefined();
      expect(DOMAIN_MAP[d.id].label).toBe(d.label);
    }
  });

  it('has no duplicate domain ids', () => {
    const ids = DOMAINS.map((d) => d.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('has no duplicate subfield ids within each subdomain', () => {
    for (const d of DOMAINS) {
      for (const sd of d.subDomains) {
        const subIds = sd.subFields.map((sf) => sf.id);
        expect(new Set(subIds).size).toBe(subIds.length);
      }
    }
  });

  it('builds ALL_FIELDS from all subfield labels', () => {
    const expected = DOMAINS.flatMap((d) => d.subDomains.flatMap((sd) => sd.subFields.map((sf) => sf.label)));
    expect(ALL_FIELDS.length).toBe(expected.length);
    expect(ALL_FIELDS).toContain('Data Science & Analytics');
    expect(ALL_FIELDS).toContain('Supply Chain Management');
  });

  it('ensures each domain has a display color and background', () => {
    for (const d of DOMAINS) {
      expect(typeof d.color).toBe('string');
      expect(d.color.length).toBeGreaterThan(0);
      expect(typeof d.bgColor).toBe('string');
      expect(d.bgColor.length).toBeGreaterThan(0);
    }
  });
});
