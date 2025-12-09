// Enterprise CRM - DateTime Formatter
// v2.2.0-400K-CRUISE-CONTROL
// Date and time formatting utilities

export interface DateTimeFormatOptions {
  locale?: string;
  dateStyle?: 'full' | 'long' | 'medium' | 'short';
  timeStyle?: 'full' | 'long' | 'medium' | 'short';
  year?: 'numeric' | '2-digit';
  month?: 'numeric' | '2-digit' | 'long' | 'short' | 'narrow';
  day?: 'numeric' | '2-digit';
  hour?: 'numeric' | '2-digit';
  minute?: 'numeric' | '2-digit';
  second?: 'numeric' | '2-digit';
  timeZone?: string;
  hour12?: boolean;
}

/**
 * DateTime Formatter
 * Utility functions for formatting dates and times
 */
export class DateTimeFormatter {
  /**
   * Format date with options
   */
  static format(
    date: Date,
    options: DateTimeFormatOptions = {}
  ): string {
    const {
      locale = 'en-US',
      dateStyle,
      timeStyle,
      year,
      month,
      day,
      hour,
      minute,
      second,
      timeZone,
      hour12 = true,
    } = options;

    const formatOptions: Intl.DateTimeFormatOptions = {};

    if (dateStyle) formatOptions.dateStyle = dateStyle;
    if (timeStyle) formatOptions.timeStyle = timeStyle;
    if (year) formatOptions.year = year;
    if (month) formatOptions.month = month;
    if (day) formatOptions.day = day;
    if (hour) formatOptions.hour = hour;
    if (minute) formatOptions.minute = minute;
    if (second) formatOptions.second = second;
    if (timeZone) formatOptions.timeZone = timeZone;
    formatOptions.hour12 = hour12;

    return new Intl.DateTimeFormat(locale, formatOptions).format(date);
  }

  /**
   * Format as date only
   */
  static date(date: Date, locale: string = 'en-US'): string {
    return this.format(date, {
      locale,
      dateStyle: 'medium',
    });
  }

  /**
   * Format as time only
   */
  static time(date: Date, locale: string = 'en-US', hour12: boolean = true): string {
    return this.format(date, {
      locale,
      timeStyle: 'short',
      hour12,
    });
  }

  /**
   * Format as date and time
   */
  static dateTime(date: Date, locale: string = 'en-US'): string {
    return this.format(date, {
      locale,
      dateStyle: 'short',
      timeStyle: 'short',
    });
  }

  /**
   * Format as relative time (e.g., "2 hours ago")
   */
  static relative(date: Date, locale: string = 'en-US'): string {
    const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffSec = Math.floor(diffMs / 1000);
    const diffMin = Math.floor(diffSec / 60);
    const diffHour = Math.floor(diffMin / 60);
    const diffDay = Math.floor(diffHour / 24);

    if (Math.abs(diffDay) > 7) {
      return this.date(date, locale);
    } else if (Math.abs(diffDay) > 0) {
      return rtf.format(diffDay, 'day');
    } else if (Math.abs(diffHour) > 0) {
      return rtf.format(diffHour, 'hour');
    } else if (Math.abs(diffMin) > 0) {
      return rtf.format(diffMin, 'minute');
    } else {
      return rtf.format(diffSec, 'second');
    }
  }

  /**
   * Format as ISO string
   */
  static iso(date: Date): string {
    return date.toISOString();
  }

  /**
   * Format as Unix timestamp
   */
  static unix(date: Date): number {
    return Math.floor(date.getTime() / 1000);
  }
}
