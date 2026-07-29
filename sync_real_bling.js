require('dotenv').config();
const bling = require('./backend/services/blingService');

async function syncReal() {
  console.log('--- BUSCANDO PEDIDOS REAIS DO BLING ERP ---');
  try {
    const res = await bling.fetchFromBling('pedidos/vendas?limite=30');
    console.log('Resposta da API Bling v3:', JSON.stringify(res, null, 2));

    if (res && res.data) {
      console.log('Sucesso! Encontrados ' + res.data.length + ' pedidos no Bling ERP.');
      const syncResult = await bling.syncOrders();
      console.log('Resultado da sincronizacao no Supabase:', JSON.stringify(syncResult, null, 2));
    }
  } catch (err) {
    console.error('Erro na busca de pedidos:', err.message);
  }
}

syncReal();
