require('dotenv').config();
const bling = require('./backend/services/blingService');

async function testFetch() {
  console.log('--- TESTANDO BUSCA NA API DO BLING V3 COM OS NOVOS TOKENS DE PRODUCAO ---');
  try {
    const res = await bling.fetchFromBling('pedidos/vendas?limite=10');
    console.log('Resposta da API Bling V3:', JSON.stringify(res, null, 2));

    if (res && res.data) {
      console.log('PEDIDOS REALMENTE OBTIDOS DA API DO BLING V3!');
      const syncRes = await bling.syncOrders();
      console.log('Resultado da Sincronizacao no Supabase:', JSON.stringify(syncRes, null, 2));
    }
  } catch (err) {
    console.error('Erro ao buscar pedidos:', err.message);
  }
}

testFetch();
