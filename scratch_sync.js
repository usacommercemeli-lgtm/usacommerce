const blingService = require('./backend/services/blingService');
async function run() {
  try {
    console.log('Iniciando sincronização real do Bling com o Supabase...');
    const result = await blingService.triggerManualSync();
    console.log('Sincronização concluída com sucesso:', JSON.stringify(result, null, 2));
  } catch (err) {
    console.error('Erro na sincronização:', err);
  }
}
run();
