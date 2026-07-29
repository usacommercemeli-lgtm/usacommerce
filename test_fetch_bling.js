require('dotenv').config();
const bling = require('./backend/services/blingService');

async function testFetch() {
  console.log('--- TESTANDO BUSCA DE PEDIDOS COM OS TOKENS DO BLING ---');
  try {
    const res = await bling.fetchFromBling('pedidos/vendas?limite=10');
    console.log('Resposta da API Bling V3:', JSON.stringify(res, null, 2));

    if (res && res.data && res.data.length > 0) {
      console.log('ENCONTRADOS PEDIDOS NO BLING! Sincronizando com Supabase...');
      const syncRes = await bling.syncOrders();
      console.log('Sincronizacao concluida:', JSON.stringify(syncRes, null, 2));
    }
  } catch (err) {
    console.error('Erro ao buscar pedidos:', err.message);
  }
}

testFetch();
