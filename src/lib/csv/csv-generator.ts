// Enterprise CRM - CSV Generator
// v2.2.0-400K-CRUISE-CONTROL
// Generate CSV from data

export interface CSVOptions {
  delimiter?: string;
  headers?: string[];
  escape?: boolean;
}

/**
 * CSV Generator
 * Generate CSV strings from data
 */
export class CSVGenerator {
  /**
   * Escape CSV value
   */
  private static escape(value: any, delimiter: string): string {
    const str = String(value);
    if (str.includes(delimiter) || str.includes('"') || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  }

  /**
   * Generate CSV from array of objects
   */
  static generate<T extends Record<string, any>>(
    data: T[],
    options: CSVOptions = {}
  ): string {
    const {
      delimiter = ',',
      headers,
      escape = true,
    } = options;

    if (data.length === 0) {
      return headers ? headers.join(delimiter) : '';
    }

    // Determine headers
    const csvHeaders =
      headers || Object.keys(data[0]);

    // Generate CSV rows
    const rows: string[] = [];

    // Header row
    rows.push(
      csvHeaders
        .map(header => (escape ? this.escape(header, delimiter) : String(header)))
        .join(delimiter)
    );

    // Data rows
    for (const item of data) {
      const row = csvHeaders
        .map(header => {
          const value = item[header] ?? '';
          return escape ? this.escape(value, delimiter) : String(value);
        })
        .join(delimiter);
      rows.push(row);
    }

    return rows.join('\n');
  }

  /**
   * Generate CSV from array of arrays
   */
  static generateFromArrays(
    data: any[][],
    options: CSVOptions = {}
  ): string {
    const { delimiter = ',', escape = true } = options;

    return data
      .map(row =>
        row
          .map(value => (escape ? this.escape(value, delimiter) : String(value)))
          .join(delimiter)
      )
      .join('\n');
  }

  /**
   * Download CSV as file
   */
  static download(
    csvContent: string,
    filename: string = 'data.csv'
  ): void {
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);

    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
}
