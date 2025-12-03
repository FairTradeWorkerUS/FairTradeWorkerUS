#!/usr/bin/env node

import { readdir, stat, readFile } from 'fs/promises';
import { join, extname } from 'path';

const EXTENSIONS = ['.ts', '.tsx', '.js', '.jsx'];
const EXCLUDE_DIRS = ['node_modules', 'dist', '.git', 'build', '.next'];
const EXCLUDE_FILES = ['.d.ts'];

async function countLinesInFile(filePath) {
  try {
    const content = await readFile(filePath, 'utf-8');
    return content.split('\n').length;
  } catch (error) {
    return 0;
  }
}

async function shouldExclude(path, name) {
  if (EXCLUDE_DIRS.includes(name)) return true;
  if (name.startsWith('.')) return true;
  return false;
}

async function countLinesInDirectory(dirPath, basePath = '') {
  let totalLines = 0;
  const files = [];
  
  try {
    const entries = await readdir(dirPath);
    
    for (const entry of entries) {
      const fullPath = join(dirPath, entry);
      const relativePath = join(basePath, entry);
      const stats = await stat(fullPath);
      
      if (stats.isDirectory()) {
        if (!(await shouldExclude(fullPath, entry))) {
          const result = await countLinesInDirectory(fullPath, relativePath);
          totalLines += result.lines;
          files.push(...result.files);
        }
      } else if (stats.isFile()) {
        const ext = extname(entry);
        if (EXTENSIONS.includes(ext) && !EXCLUDE_FILES.some(ex => entry.endsWith(ex))) {
          const lines = await countLinesInFile(fullPath);
          totalLines += lines;
          files.push({ path: relativePath, lines });
        }
      }
    }
  } catch (error) {
    // Ignore errors (permissions, etc.)
  }
  
  return { lines: totalLines, files };
}

async function main() {
  const args = process.argv.slice(2);
  const targetDir = args[0] || process.cwd();
  
  console.log(`Counting lines of code in: ${targetDir}\n`);
  
  const webResult = await countLinesInDirectory(join(targetDir, 'src'));
  const mobileResult = await countLinesInDirectory(join(targetDir, 'mobile', 'src'));
  const apiResult = await countLinesInDirectory(join(targetDir, 'api'));
  
  const total = webResult.lines + mobileResult.lines + apiResult.lines;
  
  console.log('Results:');
  console.log('─'.repeat(50));
  console.log(`Web Application (src/):     ${webResult.lines.toLocaleString().padStart(10)} lines`);
  console.log(`Mobile Application (mobile/src/): ${mobileResult.lines.toLocaleString().padStart(10)} lines`);
  console.log(`API Endpoints (api/):       ${apiResult.lines.toLocaleString().padStart(10)} lines`);
  console.log('─'.repeat(50));
  console.log(`Total:                      ${total.toLocaleString().padStart(10)} lines`);
  console.log(`Total Files:                ${(webResult.files.length + mobileResult.files.length + apiResult.files.length).toLocaleString().padStart(10)} files`);
  
  return {
    web: webResult.lines,
    mobile: mobileResult.lines,
    api: apiResult.lines,
    total
  };
}

main().catch(console.error);

