require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY);

async function cleanMockVendors() {
  console.log('Limpando vendedores ficticios/mockados da tabela orders...');
  const { data, error } = await supabase
    .from('orders')
    .update({ vendor: null, vendor_user_id: null })
    .not('id', 'is', null);

  if (error) {
    console.error('Erro ao atualizar pedidos:', error);
  } else {
    console.log('Sucesso! Todos os vendedores mockados foram removidos da tabela orders.');
  }
}

cleanMockVendors();
