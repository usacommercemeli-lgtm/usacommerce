/**
 * Reports Manager - NavigatorUSA CRM
 * USA COMMERCE - Módulo 6: Relatórios (Desempenho Equipe, Marketplace, Perdas)
 */

class ReportsManager {
  constructor() {
    this.teamStats = [
      { name: 'Antonio Carlos (Vendedor Direct)', visits: 5, trainings: 3, conversion: '80%', total: 13155.37, avatar: '👤' },
      { name: 'Juliana Paes (Vendedora SP/RJ)', visits: 8, trainings: 4, conversion: '75%', total: 11453.80, avatar: '👩‍💼' }
    ];

    this.marketplaceStats = [
      { name: 'Mercado Livre', orders: 10, total: 26549.36, pct: '100%' },
      { name: 'Amazon', orders: 0, total: 0.00, pct: '0%' },
      { name: 'Shopee', orders: 0, total: 0.00, pct: '0%' }
    ];

    this.lossReasons = [
      { reason: 'Cliente desistiu do prazo de entrega estipulado', count: 2, pct: '50%' },
      { reason: 'Frete para a região do comprador muito elevado', count: 1, pct: '25%' },
      { reason: 'Comprador optou por voltagem incompatível', count: 1, pct: '25%' }
    ];
  }

  init() {
    this.renderTeamReports();
    this.renderMarketplaceReports();
    this.renderLossReports();
  }

  renderTeamReports() {
    const tbody = document.getElementById('reports-team-table-body');
    if (!tbody) return;

    tbody.innerHTML = this.teamStats.map(stat => `
      <tr>
        <td>
          <div class="user-table-cell">
            <div class="avatar-initials">${stat.avatar}</div>
            <div>
              <strong style="color: var(--text-dark); font-weight: 800;">${stat.name}</strong>
            </div>
          </div>
        </td>
        <td><strong style="color: var(--primary-blue); font-weight: 800;">${stat.visits} Visitas</strong></td>
        <td><span class="vristo-pill pill-indigo">${stat.trainings} Treinamentos</span></td>
        <td><span class="vristo-badge atendido">${stat.conversion}</span></td>
        <td><strong style="color: #059669; font-weight: 900;">${stat.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }

  renderMarketplaceReports() {
    const container = document.getElementById('reports-mp-cards');
    if (!container) return;

    container.innerHTML = this.marketplaceStats.map(mp => `
      <div class="vristo-widget-card">
        <div class="widget-head">
          <span class="widget-title">${mp.name}</span>
          <div class="widget-icon bg-indigo"><i data-lucide="shopping-cart"></i></div>
        </div>
        <div class="widget-body">
          <h2 class="widget-amount">${mp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</h2>
          <span class="progress-text text-indigo">${mp.orders} Pedidos • ${mp.pct} do Faturamento</span>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }

  renderLossReports() {
    const container = document.getElementById('reports-loss-list');
    if (!container) return;

    container.innerHTML = this.lossReasons.map(loss => `
      <div class="agenda-item-card-vristo mb-3" style="border-left-color: #f43f5e;">
        <div class="agenda-card-left">
          <div class="type-icon-circle" style="background: var(--rose-gradient);">
            <i data-lucide="alert-triangle"></i>
          </div>
          <div class="agenda-card-info">
            <h4 style="color: var(--text-dark); font-weight: 800;">${loss.reason}</h4>
            <span style="font-size: 0.82rem; color: #e11d48; font-weight: 800;">Ocorrências: ${loss.count} (${loss.pct})</span>
          </div>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.reportsManager = new ReportsManager();
