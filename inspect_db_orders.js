require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY);

async function checkOrders() {
  const { data, error } = await supabase.from('orders').select('id, order_number, vendor, vendor_user_id, marketplace');
  if (error) {
    console.error('Erro:', error);
    return;
  }
  console.log('Total de pedidos na tabela orders:', data.length);
  console.log('Amostra de pedidos e seus vendedores:');
  data.forEach(o => {
    console.log('Pedido #' + o.order_number + ' | Vendor: "' + o.vendor + '" | VendorUserID: "' + o.vendor_user_id + '" | Marketplace: "' + o.marketplace + '"');
  });
}

checkOrders();
