require('dotenv').config();
const bling = require('./backend/services/blingService');

async function doExchange() {
  console.log('--- TROCANDO CODE POR TOKEN DE PRODUCAO DO BLING ERP ---');
  try {
    const authCode = '2984fa9f5d167608be53120d29fca41cf24a2c8d';
    const tokenRes = await bling.exchangeCodeForToken(authCode);
    console.log('Resposta do Bling OAuth Token:', JSON.stringify(tokenRes, null, 2));

    if (tokenRes && tokenRes.access_token) {
      console.log('ACCESS TOKEN DE PRODUCAO OBTIDO COM SUCESSO! BUSCANDO PEDIDOS...');
      const ordersRes = await bling.fetchFromBling('pedidos/vendas?limite=20');
      console.log('Pedidos trazidos do Bling ERP:', JSON.stringify(ordersRes, null, 2));

      const syncRes = await bling.syncOrders();
      console.log('Sincronizacao concluida no Supabase:', JSON.stringify(syncRes, null, 2));
    }
  } catch (err) {
    console.error('Erro na troca de Token:', err.message);
  }
}

doExchange();
