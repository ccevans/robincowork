import { STEPS, CATEGORIES, getStep, validateSteps, listSteps, STEP_SLUGS } from '../lib/steps.js';

describe('STEPS registry', () => {
  test('has at least 15 steps defined', () => {
    expect(Object.keys(STEPS).length).toBeGreaterThanOrEqual(15);
  });

  test('every step has required fields', () => {
    for (const [slug, step] of Object.entries(STEPS)) {
      expect(step.name).toBeTruthy();
      expect(step.description).toBeTruthy();
      expect(step.category).toBeTruthy();
      expect(CATEGORIES[step.category]).toBeDefined();
      expect(Array.isArray(step.skills)).toBe(true);
    }
  });

  test('every step with an agent has skills', () => {
    for (const [slug, step] of Object.entries(STEPS)) {
      if (step.agent) {
        expect(step.skills.length).toBeGreaterThan(0);
      }
    }
  });

  test('shell step has no agent', () => {
    expect(STEPS.shell.agent).toBeNull();
    expect(STEPS.shell.skills).toEqual([]);
  });
});

describe('CATEGORIES', () => {
  test('has all expected categories', () => {
    expect(CATEGORIES.research).toBeDefined();
    expect(CATEGORIES.create).toBeDefined();
    expect(CATEGORIES.review).toBeDefined();
    expect(CATEGORIES.distribute).toBeDefined();
    expect(CATEGORIES.utility).toBeDefined();
  });

  test('each category has a label', () => {
    for (const cat of Object.values(CATEGORIES)) {
      expect(cat.label).toBeTruthy();
    }
  });
});

describe('getStep', () => {
  test('returns step definition for valid slug', () => {
    const step = getStep('research');
    expect(step.name).toBe('Research');
    expect(step.agent).toBe('robin-researcher');
  });

  test('returns null for invalid slug', () => {
    expect(getStep('nonexistent')).toBeNull();
  });
});

describe('validateSteps', () => {
  test('valid slugs pass validation', () => {
    const { valid, missing } = validateSteps(['research', 'write', 'publish']);
    expect(valid).toBe(true);
    expect(missing).toEqual([]);
  });

  test('invalid slugs fail validation', () => {
    const { valid, missing } = validateSteps(['research', 'fake-step', 'write']);
    expect(valid).toBe(false);
    expect(missing).toEqual(['fake-step']);
  });

  test('empty array passes', () => {
    const { valid } = validateSteps([]);
    expect(valid).toBe(true);
  });
});

describe('listSteps', () => {
  test('lists all steps without filter', () => {
    const all = listSteps();
    expect(all.length).toBe(Object.keys(STEPS).length);
    expect(all[0].slug).toBeTruthy();
  });

  test('filters by category', () => {
    const research = listSteps('research');
    expect(research.length).toBeGreaterThan(0);
    for (const step of research) {
      expect(step.category).toBe('research');
    }
  });

  test('returns empty for unknown category', () => {
    const result = listSteps('nonexistent');
    expect(result).toEqual([]);
  });
});

describe('STEP_SLUGS', () => {
  test('matches Object.keys(STEPS)', () => {
    expect(STEP_SLUGS).toEqual(Object.keys(STEPS));
  });
});
