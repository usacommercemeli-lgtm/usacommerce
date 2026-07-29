const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');

const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const code = scriptMatch[1];
const lines = code.split('\n');

const stack = [];
for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  const tags = line.match(/<\/?([a-zA-Z0-9.]+)[^>]*\/?>/g) || [];
  for (let tag of tags) {
    if (tag.endsWith('/>') || tag.startsWith('<!')) continue;
    if (tag.startsWith('</')) {
      const tagName = tag.match(/<\/([a-zA-Z0-9.]+)/)[1];
      if (stack.length === 0) {
        console.log('Fechamento de tag sem abertura na linha ' + (i + 1) + ': ' + tag);
      } else {
        const last = stack.pop();
        if (last.name !== tagName) {
          console.log('Tag desalinhada na linha ' + (i + 1) + ': esperava </' + last.name + '> mas recebeu ' + tag + ' (aberto na linha ' + last.line + ')');
        }
      }
    } else {
      const tagName = tag.match(/<([a-zA-Z0-9.]+)/)[1];
      stack.push({ name: tagName, line: i + 1 });
    }
  }
}
console.log('Pilha restante de tags não fechadas:', stack.length);
if (stack.length > 0) {
  console.log('Primeiras 5 tags não fechadas:', stack.slice(-5));
}
