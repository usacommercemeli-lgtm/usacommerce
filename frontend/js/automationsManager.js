/**
 * Automations & Workflows Manager - NavigatorUSA CRM Enterprise
 * USA COMMERCE - Motor de Regras Automáticas e Disparos de Vendas
 */

class AutomationsManager {
  constructor() {
    this.workflows = [
      {
        id: 'wf-1',
        title: '🔥 Atribuição de Tag VIP para Grandes Pedidos',
        trigger: 'Novo Pedido Mercado Livre com Valor > R$ 5.000,00',
        action: 'Atribuir Tag "Cliente VIP" + Notificar Supervisor da Região',
        status: true
      },
      {
        id: 'wf-2',
        title: '⚡ Reativação Automática de Leads Estagnados (+48h)',
        trigger: 'Negócio parado na etapa "Primeiro Contato" por mais de 48 horas',
        action: 'Agendar Tarefa Urgente de Follow-up + Alerta no Painel',
        status: true
      },
      {
        id: 'wf-3',
        title: '📄 Disparo de Lembrete de Orçamento Comercial',
        trigger: 'Orçamento criado e não respondido em 24h',
        action: 'Enviar Lembrete Automático por WhatsApp ao Comprador',
        status: true
      }
    ];

    this.init();
  }

  init() {
    this.renderWorkflows();
  }

  renderWorkflows() {
    const container = document.getElementById('automations-cards-list');
    if (!container) return;

    container.innerHTML = this.workflows.map(wf => `
      <div class="agenda-item-card-vristo mb-3" style="border-left-color: #8b5cf6;">
        <div class="agenda-card-left">
          <div class="type-icon-circle pos_venda">
            <i data-lucide="zap"></i>
          </div>
          <div class="agenda-card-info">
            <h4 style="color: var(--text-dark); font-weight: 800;">${wf.title}</h4>
            <p><strong>Gatilho:</strong> ${wf.trigger}</p>
            <p style="color: var(--primary-blue); font-weight: 700;"><strong>Ação Automática:</strong> ${wf.action}</p>
          </div>
        </div>
        <div class="agenda-card-actions">
          <span class="vristo-pill ${wf.status ? 'pill-success' : 'pill-danger'}">${wf.status ? 'Ativo' : 'Pausado'}</span>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.automationsManager = new AutomationsManager();
