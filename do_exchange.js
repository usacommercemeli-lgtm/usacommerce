require('dotenv').config();
const bling = require('./backend/services/blingService');

async function exchange() {
  console.log('--- TROCANDO CODE POR TOKEN DE PRODUCAO DO BLING ERP ---');
  try {
    const authCode = '9a2178f393cf348bed0fcf8eee3e83b4aa2f5968';
    const tokenRes = await bling.exchangeCodeForToken(authCode);
    console.log('Resposta do Bling OAuth Token:', JSON.stringify(tokenRes, null, 2));

    if (tokenRes && tokenRes.access_token) {
      console.log('Access Token obtido com sucesso! Sincronizando pedidos...');
      const syncRes = await bling.syncOrders();
      console.log('Resultado da Sincronizacao:', JSON.stringify(syncRes, null, 2));
    }
  } catch (err) {
    console.error('Erro no Exchange Token:', err.message);
  }
}

exchange();
