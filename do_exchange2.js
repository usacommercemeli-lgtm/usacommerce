require('dotenv').config();
const bling = require('./backend/services/blingService');

async function exchange() {
  console.log('--- TROCANDO CODE FRESQUINHO POR TOKEN DE PRODUCAO DO BLING ERP ---');
  try {
    const authCode = 'a0049a40f5372345eb93a612be845c825bdb8e7e';
    const tokenRes = await bling.exchangeCodeForToken(authCode);
    console.log('Resposta do Bling OAuth Token:', JSON.stringify(tokenRes, null, 2));

    if (tokenRes && tokenRes.access_token) {
      console.log('Access Token de Producao obtido com SUCESSO! Sincronizando pedidos reais do Bling...');
      const syncRes = await bling.syncOrders();
      console.log('Resultado da Sincronizacao:', JSON.stringify(syncRes, null, 2));
    }
  } catch (err) {
    console.error('Erro no Exchange Token:', err.message);
  }
}

exchange();
