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

function countDirectory(dir, extensions, excludeDirs = [], includeAll = false) {
  let total = 0;
  let files = 0;
  let fileList = [];
  
  try {
    const entries = fs.readdirSync(dir);
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      
      if (excludeDirs.includes(entry)) continue;
      
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        const result = countDirectory(fullPath, extensions, excludeDirs, includeAll);
        total += result.lines;
        files += result.files;
        fileList = fileList.concat(result.fileList);
      } else if (stat.isFile()) {
        const ext = path.extname(entry).toLowerCase();
        if (includeAll || extensions.includes(ext) || extensions.length === 0) {
          const lines = countLines(fullPath);
          total += lines;
          files++;
          fileList.push({ path: fullPath, lines, ext });
        }
      }
    }
  } catch (e) {
    // Ignore
  }
  
  return { lines: total, files, fileList };
}

const exclude = ['node_modules', '.git', 'dist', 'build', '.next', 'coverage', '.spark'];

console.log('=== COMPREHENSIVE LINE COUNT ANALYSIS ===\n');

// Production code
const src = countDirectory('./src', ['.ts', '.tsx', '.css', '.json'], exclude);
const mobile = countDirectory('./mobile', ['.ts', '.tsx', '.css', '.json', '.js'], exclude);
const api = countDirectory('./api', ['.ts', '.js', '.json'], exclude);
const supabase = countDirectory('./supabase', ['.ts', '.sql', '.json'], exclude);
const scripts = countDirectory('./scripts', ['.ts', '.js', '.py', '.sh', '.ps1', '.sql', '.md'], exclude);
const tests = countDirectory('./tests', ['.ts', '.js'], exclude);

// Configuration - ALL JSON files everywhere
const jsonAll = countDirectory('.', ['.json'], exclude);

// Documentation - ALL markdown files
const mdAll = countDirectory('.', ['.md'], exclude);

// Other code files
const otherTs = countDirectory('.', ['.ts', '.tsx'], exclude);
const otherJs = countDirectory('.', ['.js'], exclude);
const otherCss = countDirectory('.', ['.css'], exclude);
const otherHtml = countDirectory('.', ['.html'], exclude);
const otherConfig = countDirectory('.', ['.toml', '.config', '.yaml', '.yml'], exclude);

// Public assets that might have code
const publicFiles = countDirectory('./public', ['.js', '.json', '.xml', '.txt'], exclude);

const production = src.lines + mobile.lines + api.lines + supabase.lines + scripts.lines + tests.lines;
const config = jsonAll.lines;
const docs = mdAll.lines;
const other = (otherTs.lines - src.lines - mobile.lines - api.lines - supabase.lines - scripts.lines - tests.lines) + 
              (otherJs.lines - scripts.lines) + 
              otherCss.lines + 
              otherHtml.lines + 
              otherConfig.lines +
              publicFiles.lines;

const grandTotal = production + config + docs + other;

console.log('PRODUCTION CODE:');
console.log(`src:        ${src.lines.toLocaleString().padStart(12)} lines (${src.files} files)`);
console.log(`mobile:     ${mobile.lines.toLocaleString().padStart(12)} lines (${mobile.files} files)`);
console.log(`api:        ${api.lines.toLocaleString().padStart(12)} lines (${api.files} files)`);
console.log(`supabase:   ${supabase.lines.toLocaleString().padStart(12)} lines (${supabase.files} files)`);
console.log(`scripts:    ${scripts.lines.toLocaleString().padStart(12)} lines (${scripts.files} files)`);
console.log(`tests:      ${tests.lines.toLocaleString().padStart(12)} lines (${tests.files} files)`);
console.log('─'.repeat(70));
console.log(`Production: ${production.toLocaleString().padStart(12)} lines`);

console.log('\nCONFIGURATION & DATA:');
console.log(`json:       ${config.toLocaleString().padStart(12)} lines (${jsonAll.files} files)`);

console.log('\nDOCUMENTATION:');
console.log(`docs:       ${docs.toLocaleString().padStart(12)} lines (${mdAll.files} files)`);

console.log('\nOTHER FILES:');
console.log(`other ts/js: ${other.toLocaleString().padStart(10)} lines`);
console.log(`public:      ${publicFiles.lines.toLocaleString().padStart(12)} lines (${publicFiles.files} files)`);

console.log('\n' + '═'.repeat(70));
console.log(`GRAND TOTAL: ${grandTotal.toLocaleString().padStart(12)} lines`);
console.log(`            ${(src.files + mobile.files + api.files + supabase.files + scripts.files + tests.files + jsonAll.files + mdAll.files).toLocaleString().padStart(12)} files`);

// Detailed breakdown
console.log('\n=== DETAILED BREAKDOWN ===\n');

// Count by file type across entire codebase
const allFiles = [
  ...src.fileList,
  ...mobile.fileList,
  ...api.fileList,
  ...supabase.fileList,
  ...scripts.fileList,
  ...tests.fileList
];

const byExtension = {};
allFiles.forEach(f => {
  const ext = f.ext || 'no-ext';
  if (!byExtension[ext]) {
    byExtension[ext] = { lines: 0, files: 0 };
  }
  byExtension[ext].lines += f.lines;
  byExtension[ext].files += 1;
});

console.log('By File Extension:');
Object.entries(byExtension)
  .sort((a, b) => b[1].lines - a[1].lines)
  .forEach(([ext, stats]) => {
    console.log(`  ${ext.padEnd(10)} ${stats.lines.toLocaleString().padStart(10)} lines (${stats.files} files)`);
  });

// Save detailed report
const report = {
  timestamp: new Date().toISOString(),
  summary: {
    production: production,
    configuration: config,
    documentation: docs,
    other: other,
    grandTotal: grandTotal
  },
  breakdown: {
    src: { lines: src.lines, files: src.files },
    mobile: { lines: mobile.lines, files: mobile.files },
    api: { lines: api.lines, files: api.files },
    supabase: { lines: supabase.lines, files: supabase.files },
    scripts: { lines: scripts.lines, files: scripts.files },
    tests: { lines: tests.lines, files: tests.files },
    json: { lines: config, files: jsonAll.files },
    docs: { lines: docs, files: mdAll.files },
    other: { lines: other, files: 0 }
  },
  byExtension: byExtension
};

fs.writeFileSync('LOC_COMPREHENSIVE.json', JSON.stringify(report, null, 2));
console.log('\nComprehensive report saved to LOC_COMPREHENSIVE.json');
