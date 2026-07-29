const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

for (let i = 2198; i < 2225; i++) {
  console.log((i + 1) + ': ' + lines[i]);
}

console.log('--- FINAL DO PIPELINE ---');
for (let i = 2595; i < 2615; i++) {
  if (lines[i]) console.log((i + 1) + ': ' + lines[i]);
}
