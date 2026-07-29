const fs = require('fs');
const content = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const scriptMatch = content.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);
const code = scriptMatch[1];

// Usa npx babel para validar a sintaxe exata do script!
fs.writeFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/temp_script.jsx', code, 'utf8');
console.log('Arquivo temp_script.jsx salvo com sucesso. Validando com npx babel...');
