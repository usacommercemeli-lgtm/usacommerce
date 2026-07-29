const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const code = scriptMatch[1];
const lines = code.split('\n');

let depth = 0;
for (let i = 0; i < lines.length; i++) {
  for (let c of lines[i]) {
    if (c === '{') depth++;
    if (c === '}') depth--;
  }
}
console.log('Profundidade final de chaves do script:', depth);
