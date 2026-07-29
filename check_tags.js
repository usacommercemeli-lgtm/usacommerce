const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

let pipelineStart = -1;
let pipelineEnd = -1;

for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes("{activeTab === 'pipeline' &&")) pipelineStart = i + 1;
  if (pipelineStart > 0 && pipelineEnd === -1 && lines[i].includes("{activeTab === 'clients' &&")) pipelineEnd = i + 1;
}

console.log('Pipeline Start:', pipelineStart, 'End:', pipelineEnd);
for (let i = pipelineStart - 1; i < pipelineEnd - 1; i++) {
  const line = lines[i];
  if (line.includes('activeSubTab') || line.includes('subtab-pipeline') || line.trim().startsWith('}') || line.trim().startsWith(')')) {
    console.log((i + 1) + ': ' + line.trim());
  }
}
