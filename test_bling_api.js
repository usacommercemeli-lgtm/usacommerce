require('dotenv').config();
const bling = require('./backend/services/blingService');

async function testBlingSync() {
  console.log('--- TESTANDO CONEXÃO E CONSULTA DA API DO BLING V3 ---');
  try {
    const status = await bling.getStatus();
    console.log('Status da Conexão Bling:', status);

    const res = await bling.fetchFromBling('pedidos/vendas?limite=10');
    console.log('Resposta da API /pedidos/vendas:', JSON.stringify(res, null, 2));

    if (res && res.data && res.data.length > 0) {
      console.log('Encontrados ' + res.data.length + ' pedidos no Bling. Detalhando o 1º pedido...');
      const firstId = res.data[0].id;
      const detail = await bling.fetchFromBling('pedidos/vendas/' + firstId);
      console.log('Detalhe do Pedido #1:', JSON.stringify(detail, null, 2));
    }
  } catch (err) {
    console.error('ERRO AO CONSULTAR BLING:', err.message);
  }
}

testBlingSync();
