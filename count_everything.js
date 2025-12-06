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

function countEverything(dir, excludeDirs = [], basePath = '') {
  let stats = {
    total: 0,
    files: 0,
    byType: {},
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
        const result = countEverything(fullPath, excludeDirs, relativePath);
        stats.total += result.total;
        stats.files += result.files;
        Object.keys(result.byType).forEach(ext => {
          stats.byType[ext] = (stats.byType[ext] || 0) + result.byType[ext];
        });
        stats.largeFiles = stats.largeFiles.concat(result.largeFiles);
      } else if (stat.isFile()) {
        const ext = path.extname(entry).toLowerCase() || 'no-ext';
        const lines = countLines(fullPath);
        
        stats.total += lines;
        stats.files++;
        stats.byType[ext] = (stats.byType[ext] || 0) + lines;
        
        if (lines > 1000) {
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

console.log('=== COUNTING EVERYTHING IN CODEBASE ===\n');
console.log('This includes ALL file types: code, config, data, docs, etc.\n');

const everything = countEverything('.', exclude, '');

console.log('TOTAL LINES (ALL FILES):');
console.log(`  ${everything.total.toLocaleString()} lines`);
console.log(`  ${everything.files.toLocaleString()} files\n`);

console.log('BREAKDOWN BY FILE TYPE:');
const sortedTypes = Object.entries(everything.byType)
  .sort((a, b) => b[1] - a[1])
  .slice(0, 20);

sortedTypes.forEach(([ext, lines]) => {
  const pct = ((lines / everything.total) * 100).toFixed(1);
  console.log(`  ${ext.padEnd(15)} ${lines.toLocaleString().padStart(12)} lines (${pct}%)`);
});

console.log('\nLARGEST FILES (>1000 lines):');
everything.largeFiles
  .sort((a, b) => b.lines - a.lines)
  .slice(0, 30)
  .forEach(file => {
    console.log(`  ${file.lines.toLocaleString().padStart(8)} lines - ${file.path}`);
  });

// Save report
const report = {
  timestamp: new Date().toISOString(),
  totalLines: everything.total,
  totalFiles: everything.files,
  byType: everything.byType,
  largeFiles: everything.largeFiles.sort((a, b) => b.lines - a.lines).slice(0, 50)
};

fs.writeFileSync('LOC_EVERYTHING.json', JSON.stringify(report, null, 2));
console.log('\n\nComplete report saved to LOC_EVERYTHING.json');
console.log(`\nTOTAL: ${everything.total.toLocaleString()} lines across ${everything.files.toLocaleString()} files`);
