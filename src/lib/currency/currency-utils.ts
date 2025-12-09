// Enterprise CRM - Currency Utils
// v2.2.0-400K-CRUISE-CONTROL
// Currency formatting and conversion utilities

export interface CurrencyFormat {
  symbol: string;
  decimal: string;
  thousands: string;
  precision: number;
}

export const CURRENCY_FORMATS: Record<string, CurrencyFormat> = {
  USD: { symbol: '$', decimal: '.', thousands: ',', precision: 2 },
  EUR: { symbol: '€', decimal: ',', thousands: '.', precision: 2 },
  GBP: { symbol: '£', decimal: '.', thousands: ',', precision: 2 },
  JPY: { symbol: '¥', decimal: '.', thousands: ',', precision: 0 },
  CNY: { symbol: '¥', decimal: '.', thousands: ',', precision: 2 },
};

/**
 * Currency Utils
 * Utility functions for currency operations
 */
export class CurrencyUtils {
  /**
   * Format amount as currency
   */
  static format(amount: number, currency: string = 'USD'): string {
    const format = CURRENCY_FORMATS[currency] || CURRENCY_FORMATS.USD;
    const sign = amount < 0 ? '-' : '';
    const absAmount = Math.abs(amount);

    const fixed = absAmount.toFixed(format.precision);
    const parts = fixed.split('.');
    const integer = parts[0];
    const decimal = parts[1] || '';

    const formattedInteger = integer.replace(/\B(?=(\d{3})+(?!\d))/g, format.thousands);
    const formattedDecimal = decimal ? format.decimal + decimal : '';

    return `${sign}${format.symbol}${formattedInteger}${formattedDecimal}`;
  }

  /**
   * Parse currency string to number
   */
  static parse(currencyString: string, currency: string = 'USD'): number {
    const format = CURRENCY_FORMATS[currency] || CURRENCY_FORMATS.USD;
    let cleaned = currencyString.trim();

    // Remove symbol
    cleaned = cleaned.replace(format.symbol, '');

    // Remove thousands separator
    cleaned = cleaned.replace(new RegExp(`\\${format.thousands}`, 'g'), '');

    // Replace decimal separator with standard dot
    cleaned = cleaned.replace(format.decimal, '.');

    // Remove any remaining non-numeric characters except minus sign
    cleaned = cleaned.replace(/[^\d.-]/g, '');

    return parseFloat(cleaned) || 0;
  }

  /**
   * Convert cents to dollars
   */
  static centsToDollars(cents: number): number {
    return cents / 100;
  }

  /**
   * Convert dollars to cents
   */
  static dollarsToCents(dollars: number): number {
    return Math.round(dollars * 100);
  }

  /**
   * Calculate percentage of amount
   */
  static percentage(amount: number, percent: number): number {
    return (amount * percent) / 100;
  }

  /**
   * Add percentage to amount
   */
  static addPercentage(amount: number, percent: number): number {
    return amount + this.percentage(amount, percent);
  }

  /**
   * Subtract percentage from amount
   */
  static subtractPercentage(amount: number, percent: number): number {
    return amount - this.percentage(amount, percent);
  }

  /**
   * Calculate percentage change
   */
  static percentageChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) return newValue > 0 ? 100 : 0;
    return ((newValue - oldValue) / oldValue) * 100;
  }
}
