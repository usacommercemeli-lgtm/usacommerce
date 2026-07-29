const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');

const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const code = scriptMatch[1];
const lines = code.split('\n');

for (let i = 2595; i < 2620; i++) {
  if (lines[i] !== undefined) {
    console.log((i + 1) + ': ' + lines[i]);
  }
}
