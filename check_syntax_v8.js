const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');

const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const code = scriptMatch[1];
const lines = code.split('\n');

let stack = [];
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  for (let j = 0; j < l.length; j++) {
    const ch = l[j];
    if (ch === '{') stack.push({ line: i + 1, col: j + 1 });
    if (ch === '}') {
      if (stack.length === 0) {
        console.log('UNMATCHED } on line ' + (i + 1) + ' col ' + (j + 1) + ': ' + l);
      } else {
        stack.pop();
      }
    }
  }
}

if (stack.length > 0) {
  console.log('Unclosed { count:', stack.length);
  console.log('First 5 unclosed {:', stack.slice(0, 5));
} else {
  console.log('TODAS AS CHAVES {} FECHAM PERFEITAMENTE!');
}
