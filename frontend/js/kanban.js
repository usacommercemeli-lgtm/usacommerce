/**
 * Kanban Pipeline Manager - NavigatorUSA CRM Enterprise
 * USA COMMERCE - Redesenho Tailwind CSS Executivo
 */

class KanbanManager {
  constructor() {
    this.orders = [];
    this.currentMarketplaceFilter = 'all';
    this.currentSearchQuery = '';

    this.initLossModal();
  }

  initLossModal() {
    const modal = document.getElementById('modal-loss-reason');
    const btnClose = document.getElementById('btn-close-loss-modal');
    const btnCancel = document.getElementById('btn-cancel-loss-modal');
    const formLoss = document.getElementById('form-loss-reason');

    const closeModal = () => {
      if (modal) modal.classList.remove('open');
    };

    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);

    if (formLoss) {
      formLoss.addEventListener('submit', (e) => {
        e.preventDefault();
        const orderId = document.getElementById('loss-order-id').value;
        const reason = document.getElementById('loss-reason-select').value;
        const notes = document.getElementById('loss-notes').value;

        this.confirmLoss(orderId, reason, notes);
        closeModal();
      });
    }
  }

  openLossModal(orderId) {
    const modal = document.getElementById('modal-loss-reason');
    const inputId = document.getElementById('loss-order-id');
    if (inputId) inputId.value = orderId;
    if (modal) modal.classList.add('open');
  }

  confirmLoss(orderId, reason, notes) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;

    order.stage_kanban = 'perdido';
    order.loss_reason = reason;
    order.loss_notes = notes;

    if (window.reportsManager && window.reportsManager.lossReasons) {
      const existing = window.reportsManager.lossReasons.find(r => r.reason === reason);
      if (existing) {
        existing.count++;
      } else {
        window.reportsManager.lossReasons.push({ reason, count: 1, pct: '20%' });
      }
      window.reportsManager.renderLossReports();
    }

    if (window.showToast) {
      window.showToast('Negócio Perdido Registrado', `Pedido #${order.order_number} marcado como perdido: ${reason}`, 'warning');
    }

    this.render();
    this.renderListView();
    if (window.app) window.app.updateDashboardMetrics();
  }

  confirmWin(orderId) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;

    order.stage_kanban = 'concluido_ganho';
    order.status_bling = 'Atendido';

    if (window.showToast) {
      window.showToast('🎉 Venda Concluída com Sucesso!', `Pedido ERP #${order.order_number} ganho!`, 'success');
    }

    this.render();
    this.renderListView();
    this.renderHistoryView();
    if (window.app) window.app.updateDashboardMetrics();
  }

  setOrders(orders) {
    this.orders = orders;
    this.render();
    this.renderListView();
    this.renderHistoryView();
  }

  filter(marketplace, search) {
    this.currentMarketplaceFilter = marketplace;
    this.currentSearchQuery = search ? search.toLowerCase() : '';
    this.render();
    this.renderListView();
    this.renderHistoryView();
  }

  getFilteredOrders() {
    return this.orders.filter(order => {
      const matchMp = this.currentMarketplaceFilter === 'all' || order.marketplace === this.currentMarketplaceFilter;
      const clientName = order.client ? order.client.name.toLowerCase() : '';
      const orderNum = order.order_number.toLowerCase();
      const chNum = (order.channel_order_number || '').toLowerCase();
      const matchSearch = !this.currentSearchQuery || clientName.includes(this.currentSearchQuery) || orderNum.includes(this.currentSearchQuery) || chNum.includes(this.currentSearchQuery);
      return matchMp && matchSearch;
    });
  }

  render() {
    const filtered = this.getFilteredOrders();

    this.updatePipelineSummaryBar(filtered);

    const stages = {
      novo_pedido: [],
      primeiro_contato: [],
      visita_agendada: [],
      treinamento_marcado: [],
      concluido_ganho: []
    };

    filtered.forEach(order => {
      let stg = order.stage_kanban || 'novo_pedido';
      if (stg === 'em_acompanhamento') stg = 'primeiro_contato';
      if (stg === 'agendado') stg = 'visita_agendada';
      if (stg === 'pos_venda') stg = 'treinamento_marcado';
      if (stg === 'concluido') stg = 'concluido_ganho';

      if (stages[stg]) {
        stages[stg].push(order);
      } else {
        stages.novo_pedido.push(order);
      }
    });

    Object.keys(stages).forEach(stageKey => {
      const container = document.getElementById(`cards-${stageKey}`);
      const counter = document.getElementById(`count-${stageKey}`);
      if (!container) return;

      if (counter) counter.textContent = stages[stageKey].length;
      container.innerHTML = stages[stageKey].map(order => this.createCardHTML(order)).join('');
    });

    if (window.lucide) lucide.createIcons();

    this.bindCardEventListeners();
  }

  bindCardEventListeners() {
    document.querySelectorAll('.kanban-card').forEach(cardEl => {
      cardEl.addEventListener('click', (e) => {
        if (e.target.closest('.card-quick-actions')) return;

        const orderId = cardEl.getAttribute('data-id');
        const targetOrder = this.orders.find(o => o.id === orderId);
        if (targetOrder && window.app) {
          window.app.openCustomerDrawer(targetOrder);
        }
      });
    });

    document.querySelectorAll('.btn-card-win').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        this.confirmWin(id);
      });
    });

    document.querySelectorAll('.btn-card-loss').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.getAttribute('data-id');
        this.openLossModal(id);
      });
    });
  }

  updatePipelineSummaryBar(filteredOrders) {
    let totalVal = 0;
    let count = 0;

    filteredOrders.forEach(o => {
      if (o.stage_kanban !== 'perdido') {
        totalVal += parseFloat(o.total_amount || 0);
        count++;
      }
    });

    const avgVal = count > 0 ? totalVal / count : 0;
    const forecastVal = totalVal * 0.75;

    const elTotal = document.getElementById('pipe-summary-total');
    const elAvg = document.getElementById('pipe-summary-avg');
    const elCount = document.getElementById('pipe-summary-count');
    const elForecast = document.getElementById('pipe-summary-forecast');

    if (elTotal) elTotal.textContent = totalVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    if (elAvg) elAvg.textContent = avgVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    if (elCount) elCount.textContent = `${count} Negócios`;
    if (elForecast) elForecast.textContent = forecastVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  renderListView() {
    const tbody = document.getElementById('pipeline-list-table-body');
    if (!tbody) return;

    const filtered = this.getFilteredOrders();
    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" class="text-center text-slate-400 p-6 font-medium">Nenhuma oportunidade encontrada.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(order => {
      const client = order.client || { name: 'Cliente Marketplace', city: 'São Paulo', state: 'SP' };
      const amountFormatted = parseFloat(order.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      const stageName = this.getStageLabel(order.stage_kanban);

      return `
        <tr class="hover:bg-slate-50 transition-all">
          <td class="p-3 font-extrabold text-blue-600">#${order.order_number}</td>
          <td class="p-3 font-bold text-slate-900">${client.name}</td>
          <td class="p-3"><span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[0.7rem] font-bold">${order.marketplace}</span></td>
          <td class="p-3"><span class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded text-[0.7rem] font-bold">${stageName}</span></td>
          <td class="p-3"><span class="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded text-[0.7rem] font-bold">${order.status_bling || 'Atendido'}</span></td>
          <td class="p-3 font-black text-emerald-600">${amountFormatted}</td>
          <td class="p-3 text-center">
            <button class="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition-all btn-view-order" data-id="${order.id}" title="Ver Detalhes">
              <i data-lucide="eye" class="w-3.5 h-3.5"></i>
            </button>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }

  renderHistoryView() {
    const tbody = document.getElementById('pipeline-history-table-body');
    if (!tbody) return;

    const historyOrders = this.orders.filter(o => o.stage_kanban === 'concluido_ganho' || o.stage_kanban === 'concluido' || o.status_bling === 'Atendido');

    tbody.innerHTML = historyOrders.map(order => {
      const client = order.client || { name: 'Cliente Marketplace' };
      const amountFormatted = parseFloat(order.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

      return `
        <tr class="hover:bg-slate-50 transition-all">
          <td class="p-3 font-extrabold text-emerald-600">#${order.order_number}</td>
          <td class="p-3 font-bold text-slate-900">${client.name}</td>
          <td class="p-3"><span class="px-2 py-0.5 bg-amber-50 text-amber-800 rounded text-[0.7rem] font-bold">${order.marketplace}</span></td>
          <td class="p-3"><span class="px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded text-[0.7rem] font-bold">Ganho / Concluído</span></td>
          <td class="p-3 text-slate-500">Treinamento pós-venda concluído com sucesso.</td>
          <td class="p-3 font-bold text-slate-900">${amountFormatted}</td>
        </tr>
      `;
    }).join('');
  }

  getStageLabel(stg) {
    switch (stg) {
      case 'novo_pedido': return 'Novo do Marketplace';
      case 'primeiro_contato': case 'em_acompanhamento': return 'Primeiro Contato';
      case 'visita_agendada': case 'agendado': return 'Visita Agendada';
      case 'treinamento_marcado': case 'pos_venda': return 'Treinamento Marcado';
      case 'concluido_ganho': case 'concluido': return 'Concluído / Ganho';
      default: return 'Novo do Marketplace';
    }
  }

  getInitials(name) {
    if (!name) return 'ML';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }

  calculateSLA(dateStr) {
    const orderDate = new Date(dateStr);
    const diffHours = Math.floor((new Date() - orderDate) / (1000 * 60 * 60));

    if (diffHours < 24) {
      return { text: `⏱️ Há ${diffHours || 1}h na etapa`, urgent: false };
    }
    const days = Math.floor(diffHours / 24);
    return { text: `⚠️ Parado há ${days}d`, urgent: days >= 2 };
  }

  createCardHTML(order) {
    const clientName = order.client ? order.client.name : 'Cliente Mercado Livre';
    const initials = this.getInitials(clientName);
    const amountFormatted = parseFloat(order.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    const sla = this.calculateSLA(order.order_date);

    let itemsPreview = 'Produto Marketplace';
    let firstSku = 'SKU-N/A';
    try {
      const parsedItems = typeof order.items_json === 'string' ? JSON.parse(order.items_json) : order.items_json;
      if (Array.isArray(parsedItems) && parsedItems.length > 0) {
        itemsPreview = `${parsedItems[0].qty}x ${parsedItems[0].name}`;
        firstSku = parsedItems[0].sku || 'SKU-N/A';
      }
    } catch (e) {}

    const whatsappNum = (order.client && (order.client.whatsapp || order.client.mobile || order.client.phone) || '').replace(/\D/g, '');

    return `
      <div class="kanban-card bg-white border border-slate-200 hover:border-blue-400 p-4 rounded-2xl space-y-3 transition-all cursor-pointer shadow-none" data-id="${order.id}">
        <div class="flex items-center justify-between">
          <span class="px-2 py-0.5 bg-amber-50 text-amber-800 border border-amber-200 rounded text-[0.68rem] font-bold">${order.marketplace}</span>
          <strong class="text-blue-600 text-xs font-black">#${order.order_number}</strong>
        </div>

        <div class="flex items-center gap-2.5">
          <div class="w-7 h-7 rounded-lg bg-blue-100 text-blue-700 font-black text-xs flex items-center justify-center">${initials}</div>
          <strong class="text-xs font-extrabold text-slate-900 truncate">${clientName}</strong>
        </div>

        <div class="text-base font-black text-emerald-600">${amountFormatted}</div>

        <div class="bg-slate-50 border border-slate-100 p-2 rounded-lg text-[0.72rem] text-slate-600 truncate">
          <span class="font-bold text-blue-600">[${firstSku}]</span> ${itemsPreview}
        </div>

        <div class="flex items-center justify-between text-[0.7rem] font-bold">
          <span class="${sla.urgent ? 'text-rose-600 bg-rose-50 px-1.5 py-0.5 rounded' : 'text-slate-500'}">${sla.text}</span>
          <span class="text-blue-600">🔥 Score 90</span>
        </div>

        <div class="card-quick-actions pt-2 border-t border-slate-100 flex items-center justify-between gap-1.5">
          ${whatsappNum ? `
            <a href="https://wa.me/${whatsappNum}" target="_blank" class="px-2 py-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 rounded-lg text-[0.7rem] font-bold flex items-center gap-1 transition-all" title="WhatsApp Direto">
              <i data-lucide="message-circle" class="w-3 h-3"></i> Wsp
            </a>
          ` : ''}
          <button class="px-2 py-1 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[0.7rem] font-bold flex items-center gap-1 transition-all btn-card-win" data-id="${order.id}" title="Marcar Venda Ganha">
            <i data-lucide="check" class="w-3 h-3"></i> Ganhar
          </button>
          <button class="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[0.7rem] font-bold flex items-center gap-1 transition-all btn-card-loss" data-id="${order.id}" title="Registrar Perda">
            <i data-lucide="x" class="w-3 h-3"></i> Perder
          </button>
        </div>
      </div>
    `;
  }
}

window.kanbanManager = new KanbanManager();
