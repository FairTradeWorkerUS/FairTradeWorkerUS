// Enterprise CRM - Number Formatter
// v2.2.0-400K-CRUISE-CONTROL
// Number formatting utilities

export interface NumberFormatOptions {
  locale?: string;
  minimumFractionDigits?: number;
  maximumFractionDigits?: number;
  useGrouping?: boolean;
  style?: 'decimal' | 'currency' | 'percent' | 'unit';
  currency?: string;
  notation?: 'standard' | 'scientific' | 'engineering' | 'compact';
}

/**
 * Number Formatter
 * Utility functions for formatting numbers
 */
export class NumberFormatter {
  /**
   * Format number with locale
   */
  static format(
    value: number,
    options: NumberFormatOptions = {}
  ): string {
    const {
      locale = 'en-US',
      minimumFractionDigits = 0,
      maximumFractionDigits = 2,
      useGrouping = true,
      style = 'decimal',
      currency = 'USD',
      notation = 'standard',
    } = options;

    const formatOptions: Intl.NumberFormatOptions = {
      minimumFractionDigits,
      maximumFractionDigits,
      useGrouping,
      style,
      notation,
    };

    if (style === 'currency') {
      formatOptions.currency = currency;
    }

    return new Intl.NumberFormat(locale, formatOptions).format(value);
  }

  /**
   * Format as currency
   */
  static currency(
    value: number,
    currency: string = 'USD',
    locale: string = 'en-US'
  ): string {
    return this.format(value, {
      style: 'currency',
      currency,
      locale,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  }

  /**
   * Format as percentage
   */
  static percentage(
    value: number,
    decimals: number = 2,
    locale: string = 'en-US'
  ): string {
    return this.format(value / 100, {
      style: 'percent',
      locale,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    });
  }

  /**
   * Format with compact notation (K, M, B)
   */
  static compact(value: number, locale: string = 'en-US'): string {
    return this.format(value, {
      locale,
      notation: 'compact',
      maximumFractionDigits: 1,
    });
  }

  /**
   * Format bytes
   */
  static bytes(bytes: number, decimals: number = 2): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return (
      parseFloat((bytes / Math.pow(k, i)).toFixed(decimals)) + ' ' + sizes[i]
    );
  }

  /**
   * Format file size
   */
  static fileSize(bytes: number): string {
    return this.bytes(bytes);
  }

  /**
   * Format with thousand separators
   */
  static thousands(value: number, locale: string = 'en-US'): string {
    return this.format(value, {
      locale,
      useGrouping: true,
      maximumFractionDigits: 0,
    });
  }
}
