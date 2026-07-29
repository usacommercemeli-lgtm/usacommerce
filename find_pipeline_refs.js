const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const lines = content.split('\n');

lines.forEach((line, idx) => {
  if (line.includes('pipelineData') || line.includes('vendorOrders')) {
    console.log((idx + 1) + ': ' + line.trim());
  }
});
