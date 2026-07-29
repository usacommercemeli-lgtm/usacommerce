const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

const stack = [];
for (let i = 130; i < 4560; i++) {
  const line = lines[i];
  const matches = line.matchAll(/<\/?div[^>]*>/g);
  for (let m of matches) {
    const full = m[0];
    if (full.endsWith('/>')) continue;
    if (full.startsWith('</div')) {
      if (stack.length === 0) {
        console.log('Extra </div> on line ' + (i + 1));
      } else {
        stack.pop();
      }
    } else {
      stack.push(i + 1);
    }
  }
}

console.log('Pilha de divs abertas no App:', stack.length);
console.log('Linhas das divs sem fechamento:', stack);
