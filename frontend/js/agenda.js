/**
 * Agenda & Commitments Manager - NavigatorUSA
 * USA COMMERCE - Redesign VRISTO Full Dark Mode (Timeline & Activity Schedule)
 */

class AgendaManager {
  constructor() {
    this.commitments = [];
    this.clients = [];
    this.currentFilter = 'today';
  }

  setData(commitments, clients) {
    this.commitments = commitments;
    this.clients = clients;
    this.render();
    this.populateClientSelect();
  }

  setFilter(filterType) {
    this.currentFilter = filterType;
    document.querySelectorAll('.btn-time-filter').forEach(btn => {
      btn.classList.toggle('active', btn.getAttribute('data-filter') === filterType);
    });
    this.render();
  }

  getFilteredCommitments() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const todayEnd = todayStart + 86400000;
    const weekEnd = todayStart + 86400000 * 7;

    return this.commitments.filter(c => {
      const scheduledTime = new Date(c.scheduled_at).getTime();
      if (this.currentFilter === 'today') {
        return scheduledTime >= todayStart && scheduledTime <= todayEnd;
      } else if (this.currentFilter === 'week') {
        return scheduledTime >= todayStart && scheduledTime <= weekEnd;
      }
      return true;
    });
  }

  render() {
    const container = document.getElementById('agenda-items-list');
    if (!container) return;

    const filtered = this.getFilteredCommitments();

    const pendingCount = this.commitments.filter(c => c.status === 'pendente').length;
    const completedCount = this.commitments.filter(c => c.status === 'concluido').length;

    const summaryPending = document.getElementById('summary-pending');
    const summaryCompleted = document.getElementById('summary-completed');
    const agendaBadgeCount = document.getElementById('agenda-badge');

    if (summaryPending) summaryPending.textContent = pendingCount;
    if (summaryCompleted) summaryCompleted.textContent = completedCount;
    if (agendaBadgeCount) agendaBadgeCount.textContent = pendingCount;

    if (filtered.length === 0) {
      container.innerHTML = `
        <div style="text-align: center; padding: 48px; color: var(--text-muted);">
          <i data-lucide="calendar-x" style="width: 48px; height: 48px; margin-bottom: 12px; opacity: 0.4;"></i>
          <p style="font-weight: 700; font-size: 0.95rem;">Nenhum compromisso agendado para este período.</p>
        </div>
      `;
      if (window.lucide) lucide.createIcons();
      return;
    }

    container.innerHTML = filtered.map(com => this.createCommitmentCardHTML(com)).join('');
    if (window.lucide) lucide.createIcons();

    // Eventos dos botões de ação
    document.querySelectorAll('.btn-toggle-com').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const comId = btn.getAttribute('data-id');
        this.toggleStatus(comId);
      });
    });
  }

  createCommitmentCardHTML(com) {
    const isCompleted = com.status === 'concluido';
    const client = com.client || { name: 'Cliente Mercado Livre', whatsapp: '' };
    const timeFormatted = new Date(com.scheduled_at).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const dateFormatted = new Date(com.scheduled_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' });
    const whatsappNum = (client.whatsapp || client.phone || '').replace(/\D/g, '');

    const typeClass = com.commitment_type || 'mensagens';
    const iconType = this.getTypeIcon(typeClass);

    return `
      <div class="agenda-item-card-vristo ${isCompleted ? 'completed' : ''}">
        <div class="agenda-card-left">
          <div class="type-icon-circle ${typeClass}">
            <i data-lucide="${iconType}"></i>
          </div>
          <div class="agenda-card-info">
            <h4>${com.title}</h4>
            <p>${com.description || 'Sem detalhes informados.'}</p>
            <div class="agenda-meta-tags">
              <span><i data-lucide="user" class="icon-sm"></i> ${client.name}</span>
              <span><i data-lucide="clock" class="icon-sm"></i> ${dateFormatted} às ${timeFormatted}</span>
            </div>
          </div>
        </div>

        <div class="agenda-card-actions">
          ${whatsappNum ? `
            <a href="https://wa.me/${whatsappNum}" target="_blank" class="btn-action-square wsp touch-target" title="Falar no WhatsApp">
              <i data-lucide="message-circle"></i>
            </a>
          ` : ''}
          <button class="btn-toggle-com ${isCompleted ? 'done' : 'pending'} touch-target" data-id="${com.id}">
            <i data-lucide="${isCompleted ? 'check-circle' : 'circle'}"></i>
            <span>${isCompleted ? 'Concluído' : 'Concluir'}</span>
          </button>
        </div>
      </div>
    `;
  }

  getTypeIcon(type) {
    switch (type) {
      case 'pos_venda': return 'heart-handshake';
      case 'mensagens': return 'message-circle';
      case 'chamadas': return 'phone-call';
      case 'reuniao': return 'users';
      default: return 'bell';
    }
  }

  async toggleStatus(id) {
    const item = this.commitments.find(c => c.id === id);
    if (!item) return;

    item.status = item.status === 'concluido' ? 'pendente' : 'concluido';
    this.render();

    try {
      await fetch(`/api/v1/commitments/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: item.status })
      });
    } catch (e) {
      window.offlineStorage.enqueueOfflineAction('UPDATE_COMMITMENT_STATUS', { id, status: item.status });
    }

    window.showToast('Agenda Atualizada', `Compromisso marcado como ${item.status}.`);
  }

  populateClientSelect() {
    const select = document.getElementById('com-client-select');
    if (!select) return;

    select.innerHTML = '<option value="">Selecione um cliente...</option>' + 
      this.clients.map(c => `<option value="${c.id}">${c.name} (${c.marketplace_origin})</option>`).join('');
  }
}

window.agendaManager = new AgendaManager();
