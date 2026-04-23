import { describe, it, expect } from 'vitest';
import { getHealthLabel } from './healthLabel.js';

describe('getHealthLabel', () => {
  it('returns INFLAMED for 0-24%', () => {
    expect(getHealthLabel(0)).toBe('INFLAMED');
    expect(getHealthLabel(1)).toBe('INFLAMED');
    expect(getHealthLabel(24)).toBe('INFLAMED');
  });

  it('returns RESPONDING for 25-49%', () => {
    expect(getHealthLabel(25)).toBe('RESPONDING');
    expect(getHealthLabel(49)).toBe('RESPONDING');
  });

  it('returns HEALING for 50-74%', () => {
    expect(getHealthLabel(50)).toBe('HEALING');
    expect(getHealthLabel(74)).toBe('HEALING');
  });

  it('returns CALM for 75-100%', () => {
    expect(getHealthLabel(75)).toBe('CALM');
    expect(getHealthLabel(99)).toBe('CALM');
    expect(getHealthLabel(100)).toBe('CALM');
  });

  it('handles the four boundary values cleanly', () => {
    // 24→INFLAMED, 25→RESPONDING, 49→RESPONDING, 50→HEALING, 74→HEALING, 75→CALM
    expect(getHealthLabel(24)).toBe('INFLAMED');
    expect(getHealthLabel(25)).toBe('RESPONDING');
    expect(getHealthLabel(49)).toBe('RESPONDING');
    expect(getHealthLabel(50)).toBe('HEALING');
    expect(getHealthLabel(74)).toBe('HEALING');
    expect(getHealthLabel(75)).toBe('CALM');
  });
});
