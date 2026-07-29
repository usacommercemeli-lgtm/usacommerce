const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

const stack = [];
for (let i = 2200; i < 2695; i++) {
  const line = lines[i];
  if (line.includes('{/* === VIEW: CARTEIRA & LEADS === */}')) break;
  const matches = line.matchAll(/<\/?div[^>]*>/g);
  for (let m of matches) {
    const full = m[0];
    if (full.endsWith('/>')) continue;
    if (full.startsWith('</div')) {
      stack.pop();
    } else {
      stack.push(i + 1);
    }
  }
}
console.log('Unclosed divs count in pipeline:', stack.length);
