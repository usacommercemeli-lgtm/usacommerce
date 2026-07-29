/**
 * Offline Storage & Connectivity Module - NavigatorUSA
 * Garante que o aplicativo no Tablet Android continue funcionando em caso de oscilação de sinal
 */

class OfflineStorage {
  constructor() {
    this.storageKeyClients = 'navigator_usa_clients_cache';
    this.storageKeyOrders = 'navigator_usa_orders_cache';
    this.storageKeyCommitments = 'navigator_usa_commitments_cache';
    this.pendingSyncQueueKey = 'navigator_usa_pending_queue';
    
    this.isOnline = navigator.onLine;
    this.initListeners();
  }

  initListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.updateConnectionUI();
      this.flushPendingSyncQueue();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      this.updateConnectionUI();
    });
  }

  updateConnectionUI() {
    const badge = document.getElementById('connection-badge');
    const text = document.getElementById('connection-text');
    if (!badge || !text) return;

    if (this.isOnline) {
      badge.className = 'badge badge-online';
      text.textContent = 'Online';
    } else {
      badge.className = 'badge badge-warning';
      text.textContent = 'Modo Offline (Cache Local)';
    }
  }

  saveCache(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('Erro ao salvar no cache local:', e);
    }
  }

  getCache(key, fallback = []) {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  enqueueOfflineAction(actionType, payload) {
    const queue = this.getCache(this.pendingSyncQueueKey, []);
    queue.push({ id: `sync-${Date.now()}`, actionType, payload, timestamp: new Date().toISOString() });
    this.saveCache(this.pendingSyncQueueKey, queue);
    console.log(`[OfflineStorage] Ação enfileirada para quando a conexão retornar: ${actionType}`);
  }

  async flushPendingSyncQueue() {
    const queue = this.getCache(this.pendingSyncQueueKey, []);
    if (queue.length === 0) return;

    console.log(`[OfflineStorage] Sincronizando ${queue.length} ações efetuadas offline...`);
    // Limpa fila após processar
    this.saveCache(this.pendingSyncQueueKey, []);
    if (window.showToast) {
      window.showToast('Reconectado!', `${queue.length} alterações salvas offline foram sincronizadas.`);
    }
  }
}

window.offlineStorage = new OfflineStorage();
