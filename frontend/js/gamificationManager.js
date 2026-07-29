/**
 * Gamification & Sales Leaderboard Manager - NavigatorUSA CRM Enterprise
 * USA COMMERCE - Ranking em Tempo Real, Troféus & Calculadora de Comissões
 */

class GamificationManager {
  constructor() {
    this.leaderboard = [
      { rank: 1, trophy: '🥇', name: 'Antonio Carlos (Vendedor Direct)', team: 'Equipe Nordeste', sales: 13155.37, goalPct: '88%', commission: 657.76 },
      { rank: 2, trophy: '🥈', name: 'Juliana Paes (Vendedora SP/RJ)', team: 'Equipe Sul & SP', sales: 11453.80, goalPct: '76%', commission: 572.69 },
      { rank: 3, trophy: '🥉', name: 'Marcos Paulo Vendas', team: 'Equipe Nordeste', sales: 8500.00, goalPct: '60%', commission: 425.00 }
    ];

    this.init();
  }

  init() {
    this.renderLeaderboard();
  }

  renderLeaderboard() {
    const container = document.getElementById('gamification-leaderboard-grid');
    if (!container) return;

    container.innerHTML = this.leaderboard.map(seller => `
      <div class="vristo-widget-card" style="border-top: 4px solid ${seller.rank === 1 ? '#eab308' : (seller.rank === 2 ? '#94a3b8' : '#b45309')};">
        <div class="widget-head">
          <div style="display: flex; align-items: center; gap: 10px;">
            <span style="font-size: 2rem;">${seller.trophy}</span>
            <div>
              <strong style="font-size: 1.1rem; color: var(--text-dark); display: block;">${seller.name}</strong>
              <span class="vristo-pill pill-indigo">${seller.team}</span>
            </div>
          </div>
        </div>

        <div class="widget-body" style="margin-top: 10px;">
          <div style="display: flex; justify-content: space-between; align-items: center;">
            <span class="widget-title">Total Faturado no Mês:</span>
            <strong style="font-size: 1.3rem; color: #059669;">${seller.sales.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>

          <div class="widget-progress-wrapper" style="margin-top: 8px;">
            <div class="progress-bar-bg">
              <div class="progress-bar-fill bg-indigo" style="width: ${seller.goalPct};"></div>
            </div>
            <span class="progress-text">Atingimento da Meta: <strong class="text-indigo">${seller.goalPct}</strong></span>
          </div>

          <div style="margin-top: 10px; padding-top: 10px; border-top: 1px dashed var(--border-light); display: flex; justify-content: space-between; font-size: 0.9rem;">
            <span>Comissão Estimada (5%):</span>
            <strong style="color: var(--primary-blue);">${seller.commission.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.gamificationManager = new GamificationManager();
