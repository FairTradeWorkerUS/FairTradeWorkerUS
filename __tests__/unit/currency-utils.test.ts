// Tests - Unit: Currency Utils
// v2.2.0-400K-CRUISE-CONTROL

import { describe, it, expect } from 'vitest';
import { CurrencyUtils } from '@/lib/currency/currency-utils';

describe('Currency Utils', () => {
  it('should format USD currency', () => {
    expect(CurrencyUtils.format(1234.56, 'USD')).toBe('$1,234.56');
    expect(CurrencyUtils.format(0, 'USD')).toBe('$0.00');
    expect(CurrencyUtils.format(-100, 'USD')).toBe('-$100.00');
  });

  it('should parse currency string', () => {
    expect(CurrencyUtils.parse('$1,234.56', 'USD')).toBe(1234.56);
    expect(CurrencyUtils.parse('$100', 'USD')).toBe(100);
    expect(CurrencyUtils.parse('-$50.00', 'USD')).toBe(-50);
  });

  it('should convert cents to dollars', () => {
    expect(CurrencyUtils.centsToDollars(1234)).toBe(12.34);
    expect(CurrencyUtils.centsToDollars(0)).toBe(0);
  });

  it('should convert dollars to cents', () => {
    expect(CurrencyUtils.dollarsToCents(12.34)).toBe(1234);
    expect(CurrencyUtils.dollarsToCents(0)).toBe(0);
  });

  it('should calculate percentage', () => {
    expect(CurrencyUtils.percentage(100, 10)).toBe(10);
    expect(CurrencyUtils.percentage(200, 15)).toBe(30);
  });

  it('should calculate percentage change', () => {
    expect(CurrencyUtils.percentageChange(100, 110)).toBe(10);
    expect(CurrencyUtils.percentageChange(100, 90)).toBe(-10);
  });
});
