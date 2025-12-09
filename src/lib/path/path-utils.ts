// Enterprise CRM - Path Utils
// v2.2.0-400K-CRUISE-CONTROL
// Path manipulation utilities

/**
 * Path Utils
 * Utility functions for path operations
 */
export class PathUtils {
  /**
   * Join path segments
   */
  static join(...segments: string[]): string {
    return segments
      .filter(segment => segment && segment.length > 0)
      .join('/')
      .replace(/\/+/g, '/')
      .replace(/\/$/, '') || '/';
  }

  /**
   * Get directory name from path
   */
  static dirname(path: string): string {
    const parts = path.split('/').filter(p => p);
    parts.pop();
    return parts.length > 0 ? '/' + parts.join('/') : '/';
  }

  /**
   * Get base name from path
   */
  static basename(path: string, ext?: string): string {
    const parts = path.split('/').filter(p => p);
    let name = parts[parts.length - 1] || '';
    if (ext && name.endsWith(ext)) {
      name = name.slice(0, -ext.length);
    }
    return name;
  }

  /**
   * Get extension from path
   */
  static extname(path: string): string {
    const basename = this.basename(path);
    const lastDot = basename.lastIndexOf('.');
    return lastDot > 0 ? basename.slice(lastDot) : '';
  }

  /**
   * Normalize path
   */
  static normalize(path: string): string {
    const parts = path.split('/').filter(p => p && p !== '.');
    const normalized: string[] = [];

    for (const part of parts) {
      if (part === '..') {
        if (normalized.length > 0) {
          normalized.pop();
        }
      } else {
        normalized.push(part);
      }
    }

    const isAbsolute = path.startsWith('/');
    return (isAbsolute ? '/' : '') + normalized.join('/') || '/';
  }

  /**
   * Check if path is absolute
   */
  static isAbsolute(path: string): boolean {
    return path.startsWith('/');
  }

  /**
   * Resolve relative path
   */
  static resolve(...paths: string[]): string {
    let resolved = '/';

    for (const path of paths) {
      if (this.isAbsolute(path)) {
        resolved = path;
      } else {
        resolved = this.normalize(this.join(resolved, path));
      }
    }

    return resolved;
  }
}
