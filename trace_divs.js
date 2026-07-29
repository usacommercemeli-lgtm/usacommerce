const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

let depth = 0;
for (let i = 2199; i < 2660; i++) {
  const line = lines[i];
  const matches = line.matchAll(/<\/?div[^>]*>/g);
  for (let m of matches) {
    const full = m[0];
    if (full.endsWith('/>')) continue;
    if (full.startsWith('</div')) {
      depth--;
      console.log('Line ' + (i + 1) + ' (Depth ' + depth + '): ' + full);
    } else {
      console.log('Line ' + (i + 1) + ' (Depth ' + depth + '): ' + full);
      depth++;
    }
  }
}
console.log('Depth final do pipeline:', depth);
