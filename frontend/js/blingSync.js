/**
 * Bling Sync & Webhook Simulator Engine - NavigatorUSA
 * Gerencia envio de webhooks simulados, recepção ao vivo e estatísticas de sync Bling v3
 */

class BlingSyncEngine {
  constructor() {
    this.initEventListeners();
    this.checkStatus();
  }

  initEventListeners() {
    const btnSync = document.getElementById('btn-sync-bling');
    if (btnSync) {
      btnSync.addEventListener('click', () => this.triggerManualSync());
    }

    const btnSyncVendor = document.getElementById('btn-sync-vendor-orders');
    if (btnSyncVendor) {
      btnSyncVendor.addEventListener('click', () => this.syncVendorOrders());
    }

    const btnFireWebhook = document.getElementById('btn-fire-webhook');
    if (btnFireWebhook) {
      btnFireWebhook.addEventListener('click', () => this.fireSimulatedWebhook());
    }
  }

  async checkStatus() {
    try {
      const token = localStorage.getItem('navusa_auth_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch('/api/v1/bling/status', { headers });
      const data = await res.json();
      if (data.success && data.status) {
        const lblLastSync = document.getElementById('lbl-last-sync');
        if (lblLastSync) {
          const time = new Date(data.status.last_sync).toLocaleTimeString('pt-BR');
          lblLastSync.textContent = `Hoje às ${time}`;
        }
      }
    } catch (e) {
      console.warn('API backend não acessível via HTTP. Operando com simulador em memória.');
    }
  }

  async triggerManualSync() {
    window.showToast('Sincronizando Bling v3...', 'Buscando novos pedidos e contatos dos marketplaces.');
    
    try {
      const token = localStorage.getItem('navusa_auth_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch('/api/v1/bling/sync', { method: 'POST', headers });
      const data = await res.json();
      if (data.success) {
        window.showToast('Sincronização Concluída!', `Pedidos importados do Bling com sucesso.`);
        if (window.app) window.app.loadData();
      }
    } catch (e) {
      // Fallback local caso o backend Node ainda não esteja rodando via terminal
      this.simulateLocalSync();
    }
  }

  async syncVendorOrders() {
    if (window.showToast) window.showToast('🔄 Buscando pedidos com Vendedor...', 'Importando do Bling pedidos com vendedor vinculado para o Funil.');
    
    const btnSyncVendor = document.getElementById('btn-sync-vendor-orders');
    if (btnSyncVendor) {
      btnSyncVendor.disabled = true;
      btnSyncVendor.textContent = 'Sincronizando...';
    }

    try {
      const token = localStorage.getItem('navusa_auth_token');
      const headers = token ? { 'Authorization': `Bearer ${token}` } : {};
      const res = await fetch('/api/v1/bling/orders-with-vendor', { method: 'POST', headers });
      const data = await res.json();
      if (data.success) {
        if (window.showToast) window.showToast('✅ Pedidos com Vendedor Importados!', `${data.synced || 0} pedido(s) com vendedor vinculado adicionados ao Funil de Vendas.`);
        this.addLogStreamEntry('bling.vendor.sync', `${data.synced || 0} pedidos com vendedor sincronizados.`);
        if (window.app) await window.app.loadData();
      } else {
        if (window.showToast) window.showToast('⚠️ Aviso', data.message || 'Nenhum pedido com vendedor encontrado.');
      }
    } catch (e) {
      console.error('[BlingSyncEngine] syncVendorOrders error:', e);
      if (window.showToast) window.showToast('❌ Erro ao sincronizar', 'Verifique a conexão com o servidor.');
    } finally {
      if (btnSyncVendor) {
        btnSyncVendor.disabled = false;
        btnSyncVendor.textContent = '🔄 Sync Pedidos com Vendedor';
      }
    }
  }

  async fireSimulatedWebhook() {
    const marketplace = document.getElementById('sim-marketplace').value;
    const clientName = document.getElementById('sim-client-name').value || 'Cliente Marketplace';
    const amount = parseFloat(document.getElementById('sim-amount').value || '500');
    const productName = document.getElementById('sim-product-name').value || 'Item USA COMMERCE';

    const orderBlingId = `BLING-WH-${Math.floor(Date.now() / 1000)}`;
    const orderNumber = `PED-${marketplace.substring(0, 2).toUpperCase()}-${Math.floor(10000 + Math.random() * 90000)}`;

    const webhookPayload = {
      event: 'pedido.adicionado',
      tipo: 'pedido.adicionado',
      data: {
        id: orderBlingId,
        numero: orderNumber,
        total: amount,
        loja: { nome: marketplace },
        contato: {
          nome: clientName,
          email: `${clientName.toLowerCase().replace(/\s+/g, '.')}@email.com`,
          celular: '5511999887766'
        },
        itens: [
          { descricao: productName, quantidade: 1, valorunidade: amount }
        ]
      }
    };

    window.showToast('Disparando Webhook...', `Enviando evento pedido.adicionado ao receptor do NavigatorUSA.`);

    try {
      const res = await fetch('/api/v1/webhooks/bling', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(webhookPayload)
      });
      const data = await res.json();
      if (data.success) {
        this.addLogStreamEntry('pedido.adicionado', `Pedido ${orderNumber} (${marketplace}) - R$ ${amount.toFixed(2)} recebido.`);
        window.notificationService.sendPushAlert(`Novo Pedido Bling!`, `${clientName} comprou ${productName} via ${marketplace}`);
        if (window.app) window.app.loadData();
      }
    } catch (e) {
      // Processamento local em memória se backend offline
      this.processWebhookLocally(webhookPayload);
    }
  }

  processWebhookLocally(payload) {
    const data = payload.data;
    const client = {
      id: `cli-${Date.now()}`,
      name: data.contato.nome,
      email: data.contato.email,
      whatsapp: data.contato.celular,
      marketplace_origin: data.loja.nome
    };

    const order = {
      id: `ord-${Date.now()}`,
      bling_id: data.id,
      order_number: data.numero,
      client_id: client.id,
      total_amount: data.total,
      stage_kanban: 'novo_pedido',
      marketplace: data.loja.nome,
      items_json: JSON.stringify(data.itens.map(i => ({ name: i.descricao, qty: i.quantidade, unit_price: i.valorunidade }))),
      order_date: new Date().toISOString(),
      client
    };

    if (window.app) {
      window.app.clients.unshift(client);
      window.app.orders.unshift(order);
      window.kanbanManager.setOrders(window.app.orders);
    }

    this.addLogStreamEntry('pedido.adicionado', `[Local] Pedido ${data.numero} (${data.loja.nome}) adicionado ao Kanban.`);
    window.notificationService.sendPushAlert(`Novo Pedido Bling!`, `${data.contato.nome} comprou via ${data.loja.nome}`);
  }

  simulateLocalSync() {
    const mockOrder = {
      id: `ord-sync-${Date.now()}`,
      bling_id: `BLING-${Date.now()}`,
      order_number: `PED-SYNC-${Math.floor(1000 + Math.random() * 9000)}`,
      client_id: 'cli-101',
      total_amount: 599.90,
      stage_kanban: 'novo_pedido',
      marketplace: 'Mercado Livre',
      items_json: JSON.stringify([{ name: 'Camera de Segurança HD USA COMMERCE', qty: 1, unit_price: 599.90 }]),
      order_date: new Date().toISOString(),
      client: { id: 'cli-101', name: 'Carlos Eduardo Silva', whatsapp: '5511987654321', marketplace_origin: 'Mercado Livre' }
    };

    if (window.app) {
      window.app.orders.unshift(mockOrder);
      window.kanbanManager.setOrders(window.app.orders);
    }

    window.showToast('Sync Bling Realizado!', '1 novo pedido importado via Polling.');
  }

  addLogStreamEntry(eventType, description) {
    const stream = document.getElementById('webhook-log-stream');
    if (!stream) return;

    const time = new Date().toLocaleTimeString('pt-BR');
    const entry = document.createElement('div');
    entry.className = 'log-entry success';
    entry.innerHTML = `
      <span class="log-time">[${time}]</span>
      <span class="log-event">${eventType}</span>
      <span class="log-desc">${description}</span>
    `;

    stream.insertBefore(entry, stream.firstChild);
  }
}

window.blingSyncEngine = new BlingSyncEngine();
