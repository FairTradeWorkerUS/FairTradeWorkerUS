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

function countDir(dir, exts, exclude = []) {
  let lines = 0;
  let files = 0;
  
  try {
    const entries = fs.readdirSync(dir);
    for (const entry of entries) {
      if (exclude.includes(entry)) continue;
      const fullPath = path.join(dir, entry);
      const stat = fs.statSync(fullPath);
      
      if (stat.isDirectory()) {
        const result = countDir(fullPath, exts, exclude);
        lines += result.lines;
        files += result.files;
      } else if (stat.isFile()) {
        const ext = path.extname(entry);
        if (exts.includes(ext)) {
          lines += countLines(fullPath);
          files++;
        }
      }
    }
  } catch (e) {}
  
  return { lines, files };
}

const exclude = ['node_modules', '.git', 'dist', 'build', '.next'];

const src = countDir('./src', ['.ts', '.tsx', '.css'], exclude);
const mobile = countDir('./mobile', ['.ts', '.tsx', '.css'], exclude);
const api = countDir('./api', ['.ts'], exclude);
const supabase = countDir('./supabase', ['.ts', '.sql'], exclude);
const scripts = countDir('./scripts', ['.ts', '.js', '.py', '.sh', '.ps1'], exclude);
const tests = countDir('./tests', ['.ts'], exclude);
const json = countDir('.', ['.json'], exclude);
const md = countDir('.', ['.md'], exclude);

const production = src.lines + mobile.lines + api.lines + supabase.lines + scripts.lines + tests.lines;
const total = production + json.lines + md.lines;

const output = `src: ${src.lines}
mobile: ${mobile.lines}
api: ${api.lines}
supabase: ${supabase.lines}
scripts: ${scripts.lines}
tests: ${tests.lines}
json: ${json.lines}
docs: ${md.lines}
Production: ${production}
TOTAL: ${total}`;

console.log(output);
fs.writeFileSync('EXACT_LOC_COUNT.txt', output);
