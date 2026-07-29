require('dotenv').config();
const bling = require('./backend/services/blingService');

async function doExchangeFresh() {
  console.log('--- TROCANDO CODE DE PRODUÇÃO RECEBIDO DIRETO DO USUÁRIO ---');
  try {
    const authCode = '742193c99d67ecb482944350536470f7c5b5b6d6';
    const tokenRes = await bling.exchangeCodeForToken(authCode);
    console.log('Resposta do Bling OAuth Token:', JSON.stringify(tokenRes, null, 2));

    if (tokenRes && tokenRes.access_token) {
      console.log('ACCESS TOKEN DE PRODUCAO OBTIDO E SALVO NO .ENV COM SUCESSO!');
      console.log('Buscando pedidos reais da conta do Bling...');
      const syncRes = await bling.syncOrders();
      console.log('Sincronizacao concluida no Supabase:', JSON.stringify(syncRes, null, 2));
    }
  } catch (err) {
    console.error('Erro na troca de Token:', err.message);
  }
}

doExchangeFresh();
