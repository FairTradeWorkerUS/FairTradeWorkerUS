const fs = require('fs');
const path = require('path');

function countLines(filePath) {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    const lines = content.split('\n');
    const nonEmpty = lines.filter(l => l.trim().length > 0);
    return {
      total: lines.length,
      nonEmpty: nonEmpty.length,
      code: nonEmpty.filter(l => !l.trim().startsWith('//') && !l.trim().startsWith('/*') && !l.trim().startsWith('*')).length
    };
  } catch (e) {
    return { total: 0, nonEmpty: 0, code: 0 };
  }
}

function countDirectory(dir, extensions, excludeDirs = [], baseDir = '') {
  let stats = {
    total: 0,
    nonEmpty: 0,
    code: 0,
    files: 0,
    breakdown: {}
  };
  
  try {
    const entries = fs.readdirSync(dir);
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      
      if (excludeDirs.includes(entry)) continue;
      
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        const result = countDirectory(fullPath, extensions, excludeDirs, path.join(baseDir, entry));
        stats.total += result.total;
        stats.nonEmpty += result.nonEmpty;
        stats.code += result.code;
        stats.files += result.files;
        Object.assign(stats.breakdown, result.breakdown);
      } else if (stat.isFile()) {
        const ext = path.extname(entry);
        if (extensions.includes(ext)) {
          const counts = countLines(fullPath);
          stats.total += counts.total;
          stats.nonEmpty += counts.nonEmpty;
          stats.code += counts.code;
          stats.files++;
          
          const key = baseDir || 'root';
          if (!stats.breakdown[key]) {
            stats.breakdown[key] = { total: 0, nonEmpty: 0, code: 0, files: 0 };
          }
          stats.breakdown[key].total += counts.total;
          stats.breakdown[key].nonEmpty += counts.nonEmpty;
          stats.breakdown[key].code += counts.code;
          stats.breakdown[key].files++;
        }
      }
    }
  } catch (e) {
    // Ignore
  }
  
  return stats;
}

const exclude = ['node_modules', '.git', 'dist', 'build', '.next', 'coverage'];

console.log('=== DETAILED LINE COUNT ANALYSIS ===\n');

const src = countDirectory('./src', ['.ts', '.tsx', '.css'], exclude);
const mobile = countDirectory('./mobile', ['.ts', '.tsx', '.css'], exclude);
const api = countDirectory('./api', ['.ts'], exclude);
const supabase = countDirectory('./supabase', ['.ts', '.sql'], exclude);
const scripts = countDirectory('./scripts', ['.ts', '.js', '.py', '.sh', '.ps1'], exclude);
const tests = countDirectory('./tests', ['.ts'], exclude);
const json = countDirectory('.', ['.json'], exclude);
const md = countDirectory('.', ['.md'], exclude);

const production = src.total + mobile.total + api.total + supabase.total + scripts.total + tests.total;
const total = production + json.total + md.total;

console.log('PRODUCTION CODE:');
console.log(`src:        ${src.total.toLocaleString().padStart(10)} total lines (${src.files} files)`);
console.log(`            ${src.nonEmpty.toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${src.code.toLocaleString().padStart(10)} code lines`);
console.log(`mobile:     ${mobile.total.toLocaleString().padStart(10)} total lines (${mobile.files} files)`);
console.log(`            ${mobile.nonEmpty.toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${mobile.code.toLocaleString().padStart(10)} code lines`);
console.log(`api:        ${api.total.toLocaleString().padStart(10)} total lines (${api.files} files)`);
console.log(`            ${api.nonEmpty.toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${api.code.toLocaleString().padStart(10)} code lines`);
console.log(`supabase:   ${supabase.total.toLocaleString().padStart(10)} total lines (${supabase.files} files)`);
console.log(`            ${supabase.nonEmpty.toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${supabase.code.toLocaleString().padStart(10)} code lines`);
console.log(`scripts:    ${scripts.total.toLocaleString().padStart(10)} total lines (${scripts.files} files)`);
console.log(`            ${scripts.nonEmpty.toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${scripts.code.toLocaleString().padStart(10)} code lines`);
console.log(`tests:      ${tests.total.toLocaleString().padStart(10)} total lines (${tests.files} files)`);
console.log(`            ${tests.nonEmpty.toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${tests.code.toLocaleString().padStart(10)} code lines`);
console.log('─'.repeat(60));
console.log(`Production: ${production.toLocaleString().padStart(10)} total lines`);
console.log(`            ${(src.nonEmpty + mobile.nonEmpty + api.nonEmpty + supabase.nonEmpty + scripts.nonEmpty + tests.nonEmpty).toLocaleString().padStart(10)} non-empty lines`);
console.log(`            ${(src.code + mobile.code + api.code + supabase.code + scripts.code + tests.code).toLocaleString().padStart(10)} code lines`);

console.log('\nCONFIGURATION & DATA:');
console.log(`json:       ${json.total.toLocaleString().padStart(10)} total lines (${json.files} files)`);
console.log(`docs:       ${md.total.toLocaleString().padStart(10)} total lines (${md.files} files)`);

console.log('\n' + '─'.repeat(60));
console.log(`TOTAL:      ${total.toLocaleString().padStart(10)} total lines`);
console.log(`            ${(production + json.total + md.total).toLocaleString().padStart(10)} all lines`);

// Write to file
const output = {
  timestamp: new Date().toISOString(),
  production: {
    src: { total: src.total, nonEmpty: src.nonEmpty, code: src.code, files: src.files },
    mobile: { total: mobile.total, nonEmpty: mobile.nonEmpty, code: mobile.code, files: mobile.files },
    api: { total: api.total, nonEmpty: api.nonEmpty, code: api.code, files: api.files },
    supabase: { total: supabase.total, nonEmpty: supabase.nonEmpty, code: supabase.code, files: supabase.files },
    scripts: { total: scripts.total, nonEmpty: scripts.nonEmpty, code: scripts.code, files: scripts.files },
    tests: { total: tests.total, nonEmpty: tests.nonEmpty, code: tests.code, files: tests.files },
    total: production,
    totalNonEmpty: src.nonEmpty + mobile.nonEmpty + api.nonEmpty + supabase.nonEmpty + scripts.nonEmpty + tests.nonEmpty,
    totalCode: src.code + mobile.code + api.code + supabase.code + scripts.code + tests.code
  },
  configuration: {
    json: { total: json.total, files: json.files },
    docs: { total: md.total, files: md.files }
  },
  grandTotal: total
};

fs.writeFileSync('LOC_DETAILED.json', JSON.stringify(output, null, 2));
console.log('\nDetailed breakdown saved to LOC_DETAILED.json');
