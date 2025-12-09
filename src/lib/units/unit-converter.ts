// Enterprise CRM - Unit Converter
// v2.2.0-400K-CRUISE-CONTROL
// Unit conversion utilities

export type LengthUnit = 'mm' | 'cm' | 'm' | 'km' | 'in' | 'ft' | 'yd' | 'mi';
export type WeightUnit = 'g' | 'kg' | 'lb' | 'oz' | 't';
export type TemperatureUnit = 'c' | 'f' | 'k';

const LENGTH_CONVERSIONS: Record<LengthUnit, number> = {
  mm: 0.001,
  cm: 0.01,
  m: 1,
  km: 1000,
  in: 0.0254,
  ft: 0.3048,
  yd: 0.9144,
  mi: 1609.34,
};

const WEIGHT_CONVERSIONS: Record<WeightUnit, number> = {
  g: 0.001,
  kg: 1,
  lb: 0.453592,
  oz: 0.0283495,
  t: 1000,
};

/**
 * Unit Converter
 * Convert between different units
 */
export class UnitConverter {
  /**
   * Convert length units
   */
  static convertLength(value: number, from: LengthUnit, to: LengthUnit): number {
    const fromMeters = value * LENGTH_CONVERSIONS[from];
    return fromMeters / LENGTH_CONVERSIONS[to];
  }

  /**
   * Convert weight units
   */
  static convertWeight(value: number, from: WeightUnit, to: WeightUnit): number {
    const fromKg = value * WEIGHT_CONVERSIONS[from];
    return fromKg / WEIGHT_CONVERSIONS[to];
  }

  /**
   * Convert temperature units
   */
  static convertTemperature(value: number, from: TemperatureUnit, to: TemperatureUnit): number {
    // Convert to Celsius first
    let celsius = value;
    if (from === 'f') {
      celsius = (value - 32) * 5 / 9;
    } else if (from === 'k') {
      celsius = value - 273.15;
    }

    // Convert from Celsius to target
    if (to === 'f') {
      return celsius * 9 / 5 + 32;
    } else if (to === 'k') {
      return celsius + 273.15;
    }
    return celsius;
  }

  /**
   * Format length with unit
   */
  static formatLength(value: number, unit: LengthUnit, precision: number = 2): string {
    return `${value.toFixed(precision)} ${unit}`;
  }

  /**
   * Format weight with unit
   */
  static formatWeight(value: number, unit: WeightUnit, precision: number = 2): string {
    return `${value.toFixed(precision)} ${unit}`;
  }
}
