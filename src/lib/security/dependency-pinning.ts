// Security Hardening - Dependency Pinning + SLSA Provenance
// v2.2.0-400K-CRUISE-CONTROL

import { execSync } from 'child_process';
import { readFileSync, writeFileSync } from 'fs';

/**
 * Dependency Pinner
 * Ensures all dependencies are pinned to exact versions
 */
export class DependencyPinner {
  /**
   * Pin all dependencies in package.json
   */
  pinDependencies(packageJsonPath: string): void {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));

    // Pin dependencies
    if (packageJson.dependencies) {
      packageJson.dependencies = this.pinVersions(packageJson.dependencies);
    }

    if (packageJson.devDependencies) {
      packageJson.devDependencies = this.pinVersions(packageJson.devDependencies);
    }

    // Generate lock file hash
    const lockHash = this.generateLockHash();

    // Add SLSA provenance metadata
    packageJson.slsa = {
      lockFileHash: lockHash,
      pinnedAt: new Date().toISOString(),
      buildTool: 'npm',
    };

    writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2));
  }

  /**
   * Pin versions to exact (remove ^, ~, etc.)
   */
  private pinVersions(deps: Record<string, string>): Record<string, string> {
    const pinned: Record<string, string> = {};

    for (const [name, version] of Object.entries(deps)) {
      // Remove version prefixes
      const exactVersion = version.replace(/^[\^~>=<]+\s*/, '');
      pinned[name] = exactVersion;
    }

    return pinned;
  }

  /**
   * Generate lock file hash for SLSA provenance
   */
  private generateLockHash(): string {
    try {
      const lockContent = readFileSync('package-lock.json', 'utf-8');
      // Use crypto to generate hash
      const crypto = require('crypto');
      return crypto.createHash('sha256').update(lockContent).digest('hex');
    } catch {
      return '';
    }
  }

  /**
   * Verify dependency integrity
   */
  verifyIntegrity(packageJsonPath: string): boolean {
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8'));

    // Check all dependencies are pinned (no ^, ~, etc.)
    const checkPinned = (deps: Record<string, string>): boolean => {
      return Object.values(deps).every(v => !/^[\^~>=<]/.test(v));
    };

    const depsPinned = !packageJson.dependencies || checkPinned(packageJson.dependencies);
    const devDepsPinned = !packageJson.devDependencies || checkPinned(packageJson.devDependencies);

    return depsPinned && devDepsPinned;
  }
}
