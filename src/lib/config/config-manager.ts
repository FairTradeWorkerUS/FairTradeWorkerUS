// Enterprise CRM - Config Manager
// v2.2.0-400K-CRUISE-CONTROL
// Centralized configuration management

export interface Config {
  [key: string]: any;
}

/**
 * Config Manager
 * Manages application configuration with defaults and overrides
 */
export class ConfigManager {
  private config: Config = {};
  private defaults: Config = {};
  private overrides: Config = {};

  /**
   * Set default configuration
   */
  setDefaults(defaults: Config): void {
    this.defaults = { ...this.defaults, ...defaults };
    this.reload();
  }

  /**
   * Set override configuration
   */
  setOverrides(overrides: Config): void {
    this.overrides = { ...this.overrides, ...overrides };
    this.reload();
  }

  /**
   * Set configuration value
   */
  set(key: string, value: any): void {
    this.config[key] = value;
  }

  /**
   * Get configuration value
   */
  get<T = any>(key: string, defaultValue?: T): T {
    if (key in this.config) {
      return this.config[key] as T;
    }
    return defaultValue as T;
  }

  /**
   * Get nested configuration value
   */
  getNested<T = any>(path: string, defaultValue?: T): T {
    const keys = path.split('.');
    let value: any = this.config;

    for (const key of keys) {
      if (value === null || value === undefined || typeof value !== 'object') {
        return defaultValue as T;
      }
      value = value[key];
    }

    return (value !== undefined ? value : defaultValue) as T;
  }

  /**
   * Check if configuration exists
   */
  has(key: string): boolean {
    return key in this.config;
  }

  /**
   * Get all configuration
   */
  getAll(): Config {
    return { ...this.config };
  }

  /**
   * Reload configuration from defaults and overrides
   */
  private reload(): void {
    this.config = { ...this.defaults, ...this.overrides };
  }

  /**
   * Clear all configuration
   */
  clear(): void {
    this.config = {};
    this.defaults = {};
    this.overrides = {};
  }
}
