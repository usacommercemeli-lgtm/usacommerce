const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

const stack = [];
for (let i = 2200; i < 2660; i++) {
  const line = lines[i];
  const matches = line.matchAll(/<\/?div[^>]*>/g);
  for (let m of matches) {
    const str = m[0];
    if (str.endsWith('/>')) continue;
    if (str.startsWith('</div')) {
      if (stack.length === 0) {
        console.log('UNMATCHED </div> on line ' + (i + 1) + ': ' + line.trim());
      } else {
        stack.pop();
      }
    } else {
      stack.push(i + 1);
    }
  }
}
console.log('Unclosed divs count in pipeline:', stack.length);
if (stack.length > 0) console.log('Unclosed div lines:', stack);
