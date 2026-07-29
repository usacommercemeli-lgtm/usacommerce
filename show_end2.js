const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

for (let i = 2645; i < 2665; i++) {
  if (lines[i]) console.log((i + 1) + ': ' + lines[i]);
}
