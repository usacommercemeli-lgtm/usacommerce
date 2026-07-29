const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

const stack = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const matches = line.matchAll(/<\/?([a-zA-Z0-9.]+)[^>]*>/g);
  for (let m of matches) {
    const full = m[0];
    const tagName = m[1].toLowerCase();
    if (full.endsWith('/>') || full.startsWith('<!') || tagName === 'input' || tagName === 'img' || tagName === 'hr' || tagName === 'br') continue;

    if (full.startsWith('</')) {
      if (stack.length === 0) {
        console.log('UNMATCHED CLOSING TAG on line ' + (i + 1) + ': ' + full);
      } else {
        const top = stack.pop();
        if (top.name !== tagName) {
          console.log('MISMATCH on line ' + (i + 1) + ': expected </' + top.name + '> (opened line ' + top.line + ') but found ' + full);
          // Coloca de volta se for apenas desalinhado para continuar depurando
        }
      }
    } else {
      stack.push({ name: tagName, line: i + 1 });
    }
  }
}

console.log('Unclosed tags at end of file count:', stack.length);
if (stack.length > 0) {
  console.log('Unclosed tags stack:', stack.filter(s => s.line > 2000));
}
