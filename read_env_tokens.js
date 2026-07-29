const fs = require('fs');
const content = fs.readFileSync('.env', 'utf8');
content.split('\n').forEach(line => {
  if (line.includes('BLING_ACCESS_TOKEN') || line.includes('BLING_REFRESH_TOKEN')) {
    console.log(line.trim());
  }
});
