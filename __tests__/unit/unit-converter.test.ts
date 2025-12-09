// Tests - Unit: Unit Converter
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { UnitConverter } from '@/lib/units/unit-converter';

describe('Unit Converter', () => {
  it('should convert length units', () => {
    expect(UnitConverter.convertLength(1, 'm', 'cm')).toBe(100);
    expect(UnitConverter.convertLength(1000, 'm', 'km')).toBe(1);
    expect(UnitConverter.convertLength(1, 'ft', 'in')).toBeCloseTo(12, 1);
  });

  it('should convert weight units', () => {
    expect(UnitConverter.convertWeight(1, 'kg', 'g')).toBe(1000);
    expect(UnitConverter.convertWeight(1000, 'g', 'kg')).toBe(1);
  });

  it('should convert temperature units', () => {
    expect(UnitConverter.convertTemperature(0, 'c', 'f')).toBe(32);
    expect(UnitConverter.convertTemperature(32, 'f', 'c')).toBeCloseTo(0, 1);
    expect(UnitConverter.convertTemperature(0, 'c', 'k')).toBe(273.15);
  });

  it('should format length', () => {
    expect(UnitConverter.formatLength(1.5, 'm')).toBe('1.50 m');
    expect(UnitConverter.formatLength(100, 'cm', 0)).toBe('100 cm');
  });
});
