// Enterprise CRM - CSV Parser
// v2.2.0-400K-CRUISE-CONTROL
// Robust CSV parsing with quote handling

export interface CSVParserOptions {
  delimiter?: string;
  quote?: string;
  escape?: string;
  skipEmptyLines?: boolean;
  headers?: boolean;
}

/**
 * CSV Parser
 * Parses CSV strings into objects
 */
export class CSVParser {
  /**
   * Parse CSV string
   */
  parse(csv: string, options: CSVParserOptions = {}): Record<string, any>[] {
    const {
      delimiter = ',',
      quote = '"',
      escape = '"',
      skipEmptyLines = true,
      headers = true,
    } = options;

    const lines = this.splitLines(csv);
    if (lines.length === 0) {
      return [];
    }

    let headerRow: string[] = [];
    let startIndex = 0;

    if (headers) {
      headerRow = this.parseLine(lines[0], delimiter, quote, escape);
      startIndex = 1;
    }

    const rows: Record<string, any>[] = [];

    for (let i = startIndex; i < lines.length; i++) {
      const line = lines[i].trim();
      if (skipEmptyLines && line.length === 0) {
        continue;
      }

      const values = this.parseLine(line, delimiter, quote, escape);

      if (headers) {
        const row: Record<string, any> = {};
        for (let j = 0; j < headerRow.length; j++) {
          row[headerRow[j]] = values[j] || '';
        }
        rows.push(row);
      } else {
        const row: Record<string, any> = {};
        for (let j = 0; j < values.length; j++) {
          row[`column${j + 1}`] = values[j] || '';
        }
        rows.push(row);
      }
    }

    return rows;
  }

  /**
   * Parse single line
   */
  private parseLine(line: string, delimiter: string, quote: string, escape: string): string[] {
    const fields: string[] = [];
    let currentField = '';
    let inQuotes = false;
    let i = 0;

    while (i < line.length) {
      const char = line[i];
      const nextChar = i < line.length - 1 ? line[i + 1] : '';

      if (char === quote) {
        if (inQuotes && nextChar === quote) {
          // Escaped quote
          currentField += quote;
          i += 2;
        } else if (inQuotes && nextChar === delimiter) {
          // End of quoted field
          inQuotes = false;
          i++;
        } else {
          // Start/end quotes
          inQuotes = !inQuotes;
          i++;
        }
      } else if (char === delimiter && !inQuotes) {
        // Field separator
        fields.push(currentField);
        currentField = '';
        i++;
      } else {
        currentField += char;
        i++;
      }
    }

    // Add last field
    fields.push(currentField);

    return fields;
  }

  /**
   * Split lines handling various line endings
   */
  private splitLines(text: string): string[] {
    return text.split(/\r\n|\n|\r/);
  }
}
