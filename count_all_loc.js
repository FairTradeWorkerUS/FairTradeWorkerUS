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

function countDirectory(dir, extensions, excludeDirs = []) {
  let total = 0;
  let files = 0;
  
  try {
    const entries = fs.readdirSync(dir);
    
    for (const entry of entries) {
      const fullPath = path.join(dir, entry);
      
      if (excludeDirs.includes(entry)) continue;
      
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        const result = countDirectory(fullPath, extensions, excludeDirs);
        total += result.lines;
        files += result.files;
      } else if (stat.isFile()) {
        const ext = path.extname(entry);
        if (extensions.includes(ext)) {
          const lines = countLines(fullPath);
          total += lines;
          files++;
        }
      }
    }
  } catch (e) {
    // Ignore
  }
  
  return { lines: total, files };
}

const exclude = ['node_modules', '.git', 'dist', 'build', '.next'];

const src = countDirectory('./src', ['.ts', '.tsx', '.css'], exclude);
const mobile = countDirectory('./mobile', ['.ts', '.tsx', '.css'], exclude);
const api = countDirectory('./api', ['.ts'], exclude);
const supabase = countDirectory('./supabase', ['.ts', '.sql'], exclude);
const scripts = countDirectory('./scripts', ['.ts', '.js', '.py', '.sh', '.ps1'], exclude);
const tests = countDirectory('./tests', ['.ts'], exclude);
const json = countDirectory('.', ['.json'], exclude);
const md = countDirectory('.', ['.md'], exclude);

const production = src.lines + mobile.lines + api.lines + supabase.lines + scripts.lines + tests.lines;
const total = production + json.lines + md.lines;

console.log('=== LINE COUNT RESULTS ===');
console.log(`src:        ${src.lines.toLocaleString().padStart(10)} lines (${src.files} files)`);
console.log(`mobile:     ${mobile.lines.toLocaleString().padStart(10)} lines (${mobile.files} files)`);
console.log(`api:        ${api.lines.toLocaleString().padStart(10)} lines (${api.files} files)`);
console.log(`supabase:   ${supabase.lines.toLocaleString().padStart(10)} lines (${supabase.files} files)`);
console.log(`scripts:    ${scripts.lines.toLocaleString().padStart(10)} lines (${scripts.files} files)`);
console.log(`tests:      ${tests.lines.toLocaleString().padStart(10)} lines (${tests.files} files)`);
console.log(`json:       ${json.lines.toLocaleString().padStart(10)} lines (${json.files} files)`);
console.log(`docs:       ${md.lines.toLocaleString().padStart(10)} lines (${md.files} files)`);
console.log('─'.repeat(50));
console.log(`Production: ${production.toLocaleString().padStart(10)} lines`);
console.log(`TOTAL:      ${total.toLocaleString().padStart(10)} lines`);
