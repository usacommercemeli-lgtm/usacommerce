const fs = require('fs');
const babel = require('@babel/core');

const html = fs.readFileSync('c:/Users/Andre Molina/Downloads/NavigatorUSA/frontend/index.html', 'utf8');
const scriptMatch = html.match(/<script type="text\/babel">([\s\S]*?)<\/script>/);

if (scriptMatch) {
  console.log('Script Babel encontrado. Testando compilação...');
  const code = scriptMatch[1];
  try {
    // Tenta ler com parse ou via regex de linhas para achar onde está o erro
    const lines = code.split('\n');
    console.log('Total de linhas no script Babel:', lines.length);
  } catch (e) {
    console.error('Erro:', e.message);
  }
}
