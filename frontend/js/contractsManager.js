/**
 * Contracts & Documents Manager - NavigatorUSA CRM Enterprise
 * USA COMMERCE - Gestão de Contratos B2B e Termos de Garantia
 */

class ContractsManager {
  constructor() {
    this.contracts = [
      {
        id: 'ctr-1001',
        number: 'CTR-2026/089',
        client: 'Hotel Porto Brasil Lem Ltda',
        documentType: 'Contrato Compra & Venda Equipamentos B2B',
        value: 5373.79,
        status: 'Assinado Eletronicamente',
        date: '24/07/2026'
      },
      {
        id: 'ctr-1002',
        number: 'CTR-2026/090',
        client: 'Lf Alves Restaurante Ltda',
        documentType: 'Termo de Garantia & Treinamento Skymsen',
        value: 2386.80,
        status: 'Enviado para Assinatura',
        date: '24/07/2026'
      }
    ];

    this.init();
  }

  init() {
    this.renderContractsTable();
  }

  renderContractsTable() {
    const tbody = document.getElementById('contracts-table-body');
    if (!tbody) return;

    tbody.innerHTML = this.contracts.map(c => `
      <tr>
        <td><strong style="color: var(--primary-blue); font-weight: 800;">${c.number}</strong></td>
        <td><strong style="color: var(--text-dark); font-weight: 800;">${c.client}</strong></td>
        <td>${c.documentType}</td>
        <td><strong style="color: #059669; font-weight: 800;">${c.value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></td>
        <td><span class="vristo-pill ${c.status.includes('Assinado') ? 'pill-success' : 'pill-warning'}">${c.status}</span></td>
        <td>${c.date}</td>
        <td style="text-align: center;">
          <button class="btn-action-square view touch-target" title="Visualizar Documento">
            <i data-lucide="file-text"></i>
          </button>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.contractsManager = new ContractsManager();
