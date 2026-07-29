/**
 * BI & Analytics Manager - NavigatorUSA CRM Enterprise
 * USA COMMERCE - Forecast Engine, LTV, Mapa Regional por UF e Drop-off Rate
 */

class BIManager {
  constructor() {
    this.init();
  }

  init() {
    this.renderForecast();
    this.renderRegionalHeatmap();
    this.renderFunnelDropoff();
  }

  renderForecast() {
    const elForecastVal = document.getElementById('bi-forecast-3m');
    const elLtvVal = document.getElementById('bi-ltv-val');

    if (elForecastVal) elForecastVal.textContent = 'R$ 145.000,00';
    if (elLtvVal) elLtvVal.textContent = 'R$ 8.450,00';
  }

  renderRegionalHeatmap() {
    const container = document.getElementById('bi-region-grid');
    if (!container) return;

    const regions = [
      { uf: 'BA', state: 'Bahia', total: 18450.00, count: 5, pct: '38%' },
      { uf: 'SP', state: 'São Paulo', total: 11450.00, count: 4, pct: '24%' },
      { uf: 'RJ', state: 'Rio de Janeiro', total: 5400.00, count: 2, pct: '12%' },
      { uf: 'GO', state: 'Goiás', total: 4200.00, count: 2, pct: '10%' },
      { uf: 'DF', state: 'Distrito Federal', total: 3800.00, count: 1, pct: '8%' },
      { uf: 'MT', state: 'Mato Grosso', total: 2500.00, count: 1, pct: '5%' },
      { uf: 'MS', state: 'Mato Grosso do Sul', total: 1500.00, count: 1, pct: '3%' }
    ];

    container.innerHTML = regions.map(r => `
      <div class="vristo-widget-card" style="border-left: 4px solid var(--primary-blue);">
        <div class="widget-head">
          <strong style="color: var(--primary-blue); font-size: 1.1rem; font-weight: 900;">${r.uf} - ${r.state}</strong>
          <span class="vristo-pill pill-indigo">${r.count} Pedidos</span>
        </div>
        <div class="widget-body">
          <h3 class="widget-amount">${r.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</h3>
          <span class="progress-text text-indigo">${r.pct} do Faturamento Nacional</span>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }

  renderFunnelDropoff() {
    const container = document.getElementById('bi-dropoff-list');
    if (!container) return;

    const dropoffs = [
      { stage: '1. Novo do Marketplace ➔ 2. Primeiro Contato', passPct: '92%', dropPct: '8%', reason: 'Contato realizado em menos de 15 minutos' },
      { stage: '2. Primeiro Contato ➔ 3. Visita Agendada', passPct: '78%', dropPct: '22%', reason: 'Principais perdas por frete regional' },
      { stage: '3. Visita Agendada ➔ 4. Treinamento Marcado', passPct: '85%', dropPct: '15%', reason: 'Incompatibilidade de voltagem do equipamento' },
      { stage: '4. Treinamento Marcado ➔ 5. Concluído / Ganho', passPct: '95%', dropPct: '5%', reason: 'Falta de limite de crédito no faturamento' }
    ];

    container.innerHTML = dropoffs.map(d => `
      <div class="agenda-item-card-vristo mb-3" style="border-left-color: #2563eb;">
        <div class="agenda-card-left">
          <div class="type-icon-circle chamadas">
            <i data-lucide="filter"></i>
          </div>
          <div class="agenda-card-info">
            <h4 style="color: var(--text-dark); font-weight: 800;">${d.stage}</h4>
            <p>${d.reason}</p>
            <div class="agenda-meta-tags">
              <span class="text-emerald">Conversão: ${d.passPct}</span>
              <span style="color: #e11d48;">Perda: ${d.dropPct}</span>
            </div>
          </div>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.biManager = new BIManager();
