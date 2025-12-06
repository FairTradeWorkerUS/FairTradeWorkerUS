const fs = require('fs');
const path = require('path');

function countLines(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return content.split('\n').length;
  } catch (e) {
    return 0;
  }
}

function countAllFiles(dir, excludeDirs = [], basePath = '') {
  let stats = {
    total: 0,
    files: 0,
    byExtension: {},
    byDirectory: {},
    largeFiles: []
  };
  
  try {
    const entries = fs.readdirSync(dir);
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      const relativePath = path.join(basePath, entry);
      
      if (excludeDirs.includes(entry)) continue;
      
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        const result = countAllFiles(fullPath, excludeDirs, relativePath);
        stats.total += result.total;
        stats.files += result.files;
        Object.keys(result.byExtension).forEach(ext => {
          stats.byExtension[ext] = (stats.byExtension[ext] || 0) + result.byExtension[ext];
        });
        Object.keys(result.byDirectory).forEach(dir => {
          stats.byDirectory[dir] = (stats.byDirectory[dir] || 0) + result.byDirectory[dir];
        });
        stats.largeFiles = stats.largeFiles.concat(result.largeFiles);
      } else if (stat.isFile()) {
        // Count ALL text-based files
        const ext = path.extname(entry).toLowerCase() || 'no-ext';
        const lines = countLines(fullPath);
        
        stats.total += lines;
        stats.files++;
        stats.byExtension[ext] = (stats.byExtension[ext] || 0) + lines;
        
        const dirKey = basePath || 'root';
        stats.byDirectory[dirKey] = (stats.byDirectory[dirKey] || 0) + lines;
        
        if (lines > 500) {
          stats.largeFiles.push({
            path: relativePath,
            lines: lines,
            ext: ext,
            size: stat.size
          });
        }
      }
    }
  } catch (e) {
    // Ignore
  }
  
  return stats;
}

const exclude = ['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.spark'];

console.log('═'.repeat(80));
console.log('  COMPREHENSIVE CODEBASE LINE COUNT - INCLUDING EVERYTHING');
console.log('═'.repeat(80));
console.log('');

const all = countAllFiles('.', exclude, '');

console.log('📊 TOTAL SUMMARY:');
console.log(`   Total Lines: ${all.total.toLocaleString()}`);
console.log(`   Total Files: ${all.files.toLocaleString()}`);
console.log('');

console.log('📁 BREAKDOWN BY FILE TYPE (Top 25):');
const sortedTypes = Object.entries(all.byExtension)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 25);

sortedTypes.forEach(([ext, lines], idx) => {
  const pct = ((lines / all.total) * 100).toFixed(1);
  const bar = '█'.repeat(Math.floor((lines / all.total) * 50));
  console.log(`   ${(idx + 1).toString().padStart(2)}. ${ext.padEnd(12)} ${lines.toLocaleString().padStart(12)} lines (${pct.padStart(5)}%) ${bar}`);
});

console.log('');
console.log('📂 BREAKDOWN BY DIRECTORY (Top 20):');
const sortedDirs = Object.entries(all.byDirectory)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20);

sortedDirs.forEach(([dir, lines], idx) => {
  const pct = ((lines / all.total) * 100).toFixed(1);
  console.log(`   ${(idx + 1).toString().padStart(2)}. ${dir.padEnd(40)} ${lines.toLocaleString().padStart(12)} lines (${pct.padStart(5)}%)`);
});

console.log('');
console.log('📄 LARGEST FILES (>500 lines, Top 30):');
all.largeFiles
  .sort((a, b) => b.lines - a.lines)
  .slice(0, 30)
  .forEach((file, idx) => {
    const sizeMB = (file.size / 1024 / 1024).toFixed(2);
    console.log(`   ${(idx + 1).toString().padStart(2)}. ${file.lines.toLocaleString().padStart(8)} lines (${sizeMB} MB) - ${file.path}`);
  });

// Categorize
const production = (all.byExtension['.ts'] || 0) + 
                   (all.byExtension['.tsx'] || 0) + 
                   (all.byExtension['.js'] || 0) + 
                   (all.byExtension['.jsx'] || 0) + 
                   (all.byExtension['.css'] || 0) + 
                   (all.byExtension['.sql'] || 0) + 
                   (all.byExtension['.py'] || 0) + 
                   (all.byExtension['.sh'] || 0) + 
                   (all.byExtension['.ps1'] || 0);

const config = (all.byExtension['.json'] || 0) + 
               (all.byExtension['.toml'] || 0) + 
               (all.byExtension['.yaml'] || 0) + 
               (all.byExtension['.yml'] || 0) + 
               (all.byExtension['.config'] || 0);

const docs = (all.byExtension['.md'] || 0);

const other = all.total - production - config - docs;

console.log('');
console.log('═'.repeat(80));
console.log('  CATEGORIZED BREAKDOWN:');
console.log('═'.repeat(80));
console.log(`   Production Code:  ${production.toLocaleString().padStart(12)} lines`);
console.log(`   Configuration:    ${config.toLocaleString().padStart(12)} lines`);
console.log(`   Documentation:    ${docs.toLocaleString().padStart(12)} lines`);
console.log(`   Other Files:      ${other.toLocaleString().padStart(12)} lines`);
console.log(`   ─────────────────────────────────────────────────────────────`);
console.log(`   GRAND TOTAL:      ${all.total.toLocaleString().padStart(12)} lines`);
console.log('═'.repeat(80));

// Save comprehensive report
const report = {
  timestamp: new Date().toISOString(),
  summary: {
    totalLines: all.total,
    totalFiles: all.files,
    production: production,
    configuration: config,
    documentation: docs,
    other: other
  },
  byExtension: all.byExtension,
  byDirectory: all.byDirectory,
  largeFiles: all.largeFiles.sort((a, b) => b.lines - a.lines).slice(0, 100)
};

fs.writeFileSync('LOC_COMPREHENSIVE_FINAL.json', JSON.stringify(report, null, 2));
console.log('');
console.log('✅ Comprehensive report saved to LOC_COMPREHENSIVE_FINAL.json');
console.log('');
