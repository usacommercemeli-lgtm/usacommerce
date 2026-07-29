const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

for (let i = 2335; i < 2650; i++) {
  const line = lines[i];
  if (line.includes('pipelineData') || line.includes('Object.entries') || line.includes('activeSubTab === \'list\'') || line.includes('activeSubTab === \'kanban\'')) {
    console.log((i + 1) + ': ' + line.trim());
  }
}
