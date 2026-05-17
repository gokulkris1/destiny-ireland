import { describe, it, expect } from 'vitest';
import { VISA_STEPS, CITY_GUIDES, CONTACT } from './content';

describe('content constants', () => {
  it('contains exactly 7 visa steps in sequence', () => {
    expect(VISA_STEPS.length).toBe(7);
    const steps = VISA_STEPS.map((s) => s.step);
    expect(steps).toEqual([1, 2, 3, 4, 5, 6, 7]);
  });

  it('contains required details for documentation step', () => {
    const docStep = VISA_STEPS.find((s) => s.step === 4);
    expect(docStep).toBeDefined();
    expect((docStep?.documents ?? []).length).toBeGreaterThan(5);
  });

  it('has embassy and registration metadata for later steps', () => {
    const embassy = VISA_STEPS.find((s) => s.step === 5);
    const registration = VISA_STEPS.find((s) => s.step === 7);
    expect(embassy?.contacts?.delhi).toBeDefined();
    expect(registration?.registrationInfo?.dublin).toBeDefined();
  });

  it('contains city guide essentials', () => {
    expect(CITY_GUIDES.length).toBeGreaterThanOrEqual(4);
    const dublin = CITY_GUIDES.find((c) => c.slug === 'dublin');
    expect(dublin).toBeDefined();
    expect(dublin?.universities.length).toBeGreaterThan(2);
  });

  it('ensures each city has a coherent cost block', () => {
    for (const c of CITY_GUIDES) {
      expect(c.livingCostMonthly.total).toContain('€');
      expect(c.avgRentMax).toBeGreaterThan(c.avgRentMin);
    }
  });

  it('exposes all contact channels', () => {
    expect(CONTACT.whatsappIE.startsWith('+')).toBe(true);
    expect(CONTACT.whatsappIN.startsWith('+')).toBe(true);
    expect(CONTACT.email).toContain('@');
    expect(CONTACT.website.startsWith('https://')).toBe(true);
  });
});
