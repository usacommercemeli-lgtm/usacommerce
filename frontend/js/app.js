/**
 * Main Application Controller - NavigatorUSA CRM Enterprise
 * USA COMMERCE - CRM Definitivo de Conversão de Leads de Marketplace
 */

class App {
  constructor() {
    this.currentUser = null;
    this.clients = [];
    this.orders = [];
    this.commitments = [];
    this.clientNotes = {};
    this.selectedOrder = null;

    this.init();
  }

  async init() {
    console.log('🚀 Inicializando NavigatorUSA CRM Enterprise (Conversão Definitiva de Marketplace)...');
    
    // 1. Validar se o usuário está logado
    if (window.authService) {
      this.currentUser = window.authService.getCurrentUser();
      if (!this.currentUser) {
        window.location.href = 'login.html';
        return;
      }
    }

    this.renderUserInfo();
    this.applyRolePermissionsUI();
    this.bindLogoutButtons();

    this.initSidebarNavigation();
    this.initInnerMenuNavigation();
    this.initGlobalSearchAndFilters();
    this.initDrawerAndModals();
    this.initSalesMachineHandlers();
    this.initKitchenProjectHandlers();
    this.initMarketplaceLeadsHandlers();

    await this.loadData();

    // Inicializar sub-gerenciadores Enterprise
    if (window.routineManager) window.routineManager.init();
    if (window.trainingManager) window.trainingManager.init();
    if (window.reportsManager) window.reportsManager.init();
    if (window.supervisorManager) window.supervisorManager.init();
    if (window.sellerManager) window.sellerManager.init();
    if (window.teamManager) window.teamManager.init();
    if (window.kitchenProjectsManager) window.kitchenProjectsManager.init();
    if (window.marketplaceLeadsManager) window.marketplaceLeadsManager.init();
    if (window.biManager) window.biManager.init();
    if (window.automationsManager) window.automationsManager.init();
    if (window.contractsManager) window.contractsManager.init();
    if (window.gamificationManager) window.gamificationManager.init();
    
    if (window.lucide) lucide.createIcons();
  }

  renderUserInfo() {
    if (!this.currentUser) return;

    const userAvatarEl = document.getElementById('user-avatar-icon');
    const userNameEl = document.getElementById('user-name-display');
    const userRoleEl = document.getElementById('user-role-display');

    if (userAvatarEl) userAvatarEl.textContent = this.currentUser.avatar || '👤';
    if (userNameEl) userNameEl.textContent = this.currentUser.name;
    
    const roleBadgeText = this.getRoleBadgeText(this.currentUser.role);
    if (userRoleEl) userRoleEl.textContent = `${roleBadgeText} • ${this.currentUser.equipe_name || 'USA COMMERCE'}`;

    const topbarRight = document.querySelector('.topbar-right');
    if (topbarRight && !document.getElementById('role-topbar-badge')) {
      const badgeDiv = document.createElement('div');
      badgeDiv.id = 'role-topbar-badge';
      badgeDiv.className = `vristo-pill ${this.getRolePillClass(this.currentUser.role)}`;
      badgeDiv.style.padding = '6px 14px';
      badgeDiv.style.fontSize = '0.82rem';
      badgeDiv.style.display = 'flex';
      badgeDiv.style.alignItems = 'center';
      badgeDiv.style.gap = '6px';
      badgeDiv.innerHTML = `${this.currentUser.avatar || '👤'} <strong>PERFIL: ${this.currentUser.role}</strong>`;
      topbarRight.insertBefore(badgeDiv, topbarRight.firstChild);
    }
  }

  bindLogoutButtons() {
    const btnSidebarLogout = document.getElementById('btn-logout-sidebar');
    const btnTopbarLogout = document.getElementById('btn-topbar-logout');

    const handleLogout = () => {
      if (window.authService) {
        window.authService.logout();
      } else {
        localStorage.removeItem('navusa_auth_token');
        localStorage.removeItem('navusa_auth_user');
        window.location.href = 'login.html';
      }
    };

    if (btnSidebarLogout) btnSidebarLogout.addEventListener('click', handleLogout);
    if (btnTopbarLogout) btnTopbarLogout.addEventListener('click', handleLogout);
  }

  getRoleBadgeText(role) {
    switch (role) {
      case 'GERENTE': return '👑 GERENTE (Empresa Total)';
      case 'SUPERVISOR': return '👔 SUPERVISOR (Equipe Nordeste)';
      case 'VENDEDOR': return '👤 VENDEDOR (Carteira Própria)';
      default: return role;
    }
  }

  getRolePillClass(role) {
    switch (role) {
      case 'GERENTE': return 'pill-warning';
      case 'SUPERVISOR': return 'pill-indigo';
      case 'VENDEDOR': return 'pill-success';
      default: return 'pill-primary';
    }
  }

  applyRolePermissionsUI() {
    if (!this.currentUser) return;
    const role = this.currentUser.role;

    // VENDEDOR: não acessa gestão de equipe, automações, nem relatórios gerenciais
    if (role === 'VENDEDOR') {
      document.querySelectorAll('[data-tab="settings"]').forEach(el => el.style.display = 'none');
      document.querySelectorAll('[data-subtab="users-roles"]').forEach(el => el.style.display = 'none');
      document.querySelectorAll('[data-subtab="manager"]').forEach(el => el.style.display = 'none');
      document.querySelectorAll('[data-subtab="distribute"]').forEach(el => el.style.display = 'none');
      document.querySelectorAll('[data-subtab="set-team"]').forEach(el => el.style.display = 'none');
      
      const btnNewUser = document.getElementById('btn-add-user-team');
      if (btnNewUser) btnNewUser.style.display = 'none';
    }

    // SUPERVISOR: acessa equipe em modo visualização (não pode criar nem excluir equipes)
    if (role === 'SUPERVISOR') {
      const btnNewUser = document.getElementById('btn-add-user-team');
      if (btnNewUser) btnNewUser.style.display = 'none';

      const formCreateTeam = document.getElementById('form-create-team');
      if (formCreateTeam) formCreateTeam.style.display = 'none';
    }
  }


  initSidebarNavigation() {
    const navItemGroups = document.querySelectorAll('.nav-item-group');
    const mainNavLinks = document.querySelectorAll('.vristo-nav-link');
    const subNavLinks = document.querySelectorAll('.sub-nav-link');
    const pageTitle = document.getElementById('page-title');
    const pageSubtitle = document.getElementById('page-subtitle');

    const titlesMap = {
      dashboard: { title: 'Visão Geral (Dashboard)', sub: 'Minha Rotina, Tarefas do Dia & Metas' },
      pipeline: { title: 'Funil de Vendas (Pipeline)', sub: 'Quadro Kanban 5 Estágios, Lista & Histórico' },
      clients: { title: 'Carteira & Leads (Contatos)', sub: 'Leads Recentes & Cadastro de Clientes' },
      agenda: { title: 'Agenda & Atividades', sub: 'Minha Agenda, Visitas Comerciais & Treinamentos' },
      'kitchen-projects': { title: 'Projetos de Cozinha Comercial (3D)', sub: 'Solicitação de Plantas Baixas para a Arquiteta & Renders 3D' },
      'pre-sale': { title: 'Pré-Venda & Atendimento do Marketplace', sub: 'Perguntas Pré-Compra Mercado Livre/Amazon & Sugestões Comerciais Prontas' },
      bi: { title: 'BI & Analytics Executivo', sub: 'Forecast Engine, LTV & Heatmap Regional por UF' },
      automations: { title: 'Automações & Workflows', sub: 'Gatilhos Inteligentes & Regras Sem Código' },
      contracts: { title: 'Contratos & Documentos B2B', sub: 'Gestão de Contratos de Venda e Termos de Garantia' },
      gamification: { title: 'Metas & Ranking Comercial', sub: 'Leaderboard Executivo & Calculadora de Comissões' },
      bling: { title: 'Integração Bling ERP', sub: 'Status de Sincronização & Mapeamento de Produtos' },
      reports: { title: 'Relatórios Operacionais', sub: 'Desempenho da Equipe, Análise por Marketplace & Desistências' },
      settings: { title: 'Configurações do Sistema', sub: 'Gestão de Equipes, Supervisores & Vendedores' }
    };

    mainNavLinks.forEach(link => {
      link.addEventListener('click', () => {
        const parentGroup = link.closest('.nav-item-group');
        const tabKey = link.getAttribute('data-tab');

        navItemGroups.forEach(g => {
          if (g !== parentGroup) g.classList.remove('open');
        });
        if (parentGroup) parentGroup.classList.toggle('open');

        mainNavLinks.forEach(l => l.classList.remove('active'));
        link.classList.add('active');

        document.querySelectorAll('.tab-view').forEach(view => view.classList.remove('active'));
        const targetView = document.getElementById(`view-${tabKey}`);
        if (targetView) targetView.classList.add('active');

        if (titlesMap[tabKey]) {
          if (pageTitle) pageTitle.textContent = titlesMap[tabKey].title;
          if (pageSubtitle) pageSubtitle.textContent = titlesMap[tabKey].sub;
        }

        if (window.lucide) lucide.createIcons();
      });
    });

    subNavLinks.forEach(subLink => {
      subLink.addEventListener('click', (e) => {
        e.stopPropagation();
        const parentGroup = subLink.closest('.nav-item-group');
        const subtabKey = subLink.getAttribute('data-subtab');

        if (parentGroup) {
          parentGroup.querySelectorAll('.sub-nav-link').forEach(sl => sl.classList.remove('active'));
          subLink.classList.add('active');

          const mainLink = parentGroup.querySelector('.vristo-nav-link');
          if (mainLink) {
            const tabKey = mainLink.getAttribute('data-tab');
            const targetView = document.getElementById(`view-${tabKey}`);
            if (targetView) {
              targetView.querySelectorAll('.subtab-content').forEach(sc => sc.classList.remove('active'));
              const targetSubContent = document.getElementById(`subtab-${subtabKey}`);
              if (targetSubContent) targetSubContent.classList.add('active');
            }
          }
        }
      });
    });

    document.querySelectorAll('.btn-time-filter').forEach(btn => {
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        window.agendaManager.setFilter(filter);
      });
    });
  }

  initInnerMenuNavigation() {
    const innerMenuBtns = document.querySelectorAll('.btn-inner-menu');
    innerMenuBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const innerTabKey = btn.getAttribute('data-innertab');

        innerMenuBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        document.querySelectorAll('.inner-tab-panel').forEach(panel => panel.classList.remove('active'));
        const targetPanel = document.getElementById(`innertab-${innerTabKey}`);
        if (targetPanel) targetPanel.classList.add('active');

        if (window.lucide) lucide.createIcons();
      });
    });
  }

  initGlobalSearchAndFilters() {
    const inputSearch = document.getElementById('global-search');
    const selectMp = document.getElementById('marketplace-filter');

    const handleFilterChange = () => {
      const search = inputSearch ? inputSearch.value : '';
      const mp = selectMp ? selectMp.value : 'all';
      window.kanbanManager.filter(mp, search);
      this.renderDashboardTable(mp, search);
      this.renderClientsTable(mp, search);
    };

    if (inputSearch) inputSearch.addEventListener('input', handleFilterChange);
    if (selectMp) selectMp.addEventListener('change', handleFilterChange);
  }

  initDrawerAndModals() {
    const drawer = document.getElementById('customer-drawer');
    const btnCloseDrawer = document.getElementById('btn-close-drawer');
    if (btnCloseDrawer && drawer) {
      btnCloseDrawer.addEventListener('click', () => drawer.classList.remove('open'));
    }

    const modal = document.getElementById('modal-commitment');
    const btnNewCommitment = document.getElementById('btn-new-commitment');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const formCommitment = document.getElementById('form-commitment');

    const openModal = () => {
      this.populateClientSelects();
      modal.classList.add('open');
    };
    const closeModal = () => modal.classList.remove('open');

    if (btnNewCommitment) btnNewCommitment.addEventListener('click', openModal);
    if (btnCloseModal) btnCloseModal.addEventListener('click', closeModal);
    if (btnCancelModal) btnCancelModal.addEventListener('click', closeModal);

    const btnDrawerSchedule = document.getElementById('btn-drawer-schedule');
    if (btnDrawerSchedule) {
      btnDrawerSchedule.addEventListener('click', () => {
        if (drawer) drawer.classList.remove('open');
        openModal();
        if (this.selectedOrder && this.selectedOrder.client) {
          const select = document.getElementById('com-client-select');
          if (select) select.value = this.selectedOrder.client.id;
        }
      });
    }

    if (formCommitment) {
      formCommitment.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleCreateCommitment();
        closeModal();
      });
    }
  }

  initMarketplaceLeadsHandlers() {
    const modalComp = document.getElementById('modal-tech-comparator');
    const btnOpenComp = document.getElementById('btn-open-tech-comparator');
    const btnCloseComp = document.getElementById('btn-close-tech-comparator');

    if (btnOpenComp && modalComp) {
      btnOpenComp.addEventListener('click', () => modalComp.classList.add('open'));
    }
    if (btnCloseComp && modalComp) {
      btnCloseComp.addEventListener('click', () => modalComp.classList.remove('open'));
    }
  }

  initKitchenProjectHandlers() {
    const modal = document.getElementById('modal-request-kitchen-project');
    const btnOpen = document.getElementById('btn-open-request-kitchen-project');
    const btnClose = document.getElementById('btn-close-request-kitchen');
    const btnCancel = document.getElementById('btn-cancel-request-kitchen');

    const openModal = () => {
      this.populateClientSelects();
      const prjClientSelect = document.getElementById('prj-client-select');
      if (prjClientSelect) {
        prjClientSelect.innerHTML = this.clients.map(c => `<option value="${c.id}">${c.name} (${c.city}/${c.state})</option>`).join('');
      }
      modal.classList.add('open');
    };
    const closeModal = () => modal.classList.remove('open');

    if (btnOpen) btnOpen.addEventListener('click', openModal);
    if (btnClose) btnClose.addEventListener('click', closeModal);
    if (btnCancel) btnCancel.addEventListener('click', closeModal);
  }

  initSalesMachineHandlers() {
    // 1. Modal Nova Negociação
    const modalNewDeal = document.getElementById('modal-new-deal');
    const btnOpenNewDeal = document.getElementById('btn-open-new-deal');
    const btnCloseNewDeal = document.getElementById('btn-close-new-deal');
    const btnCancelNewDeal = document.getElementById('btn-cancel-new-deal');
    const formNewDeal = document.getElementById('form-new-deal');

    const openNewDealModal = () => {
      this.populateClientSelects();
      modalNewDeal.classList.add('open');
    };
    const closeNewDealModal = () => modalNewDeal.classList.remove('open');

    if (btnOpenNewDeal) btnOpenNewDeal.addEventListener('click', openNewDealModal);
    if (btnCloseNewDeal) btnCloseNewDeal.addEventListener('click', closeNewDealModal);
    if (btnCancelNewDeal) btnCancelNewDeal.addEventListener('click', closeNewDealModal);

    if (formNewDeal) {
      formNewDeal.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleCreateNewDeal();
        closeNewDealModal();
      });
    }

    // 2. Modal Criar Orçamento Comercial
    const modalCreateQuote = document.getElementById('modal-create-quote');
    const btnOpenCreateQuote = document.getElementById('btn-open-create-quote');
    const btnDrawerCreateQuote = document.getElementById('btn-drawer-create-quote');
    const btnCloseCreateQuote = document.getElementById('btn-close-create-quote');
    const btnCancelCreateQuote = document.getElementById('btn-cancel-create-quote');
    const formCreateQuote = document.getElementById('form-create-quote');

    const openQuoteModal = () => {
      this.populateClientSelects();
      const drawer = document.getElementById('customer-drawer');
      if (drawer) drawer.classList.remove('open');
      modalCreateQuote.classList.add('open');

      if (this.selectedOrder && this.selectedOrder.client) {
        const select = document.getElementById('quote-client-select');
        if (select) select.value = this.selectedOrder.client.id;
      }
    };
    const closeQuoteModal = () => modalCreateQuote.classList.remove('open');

    if (btnOpenCreateQuote) btnOpenCreateQuote.addEventListener('click', openQuoteModal);
    if (btnDrawerCreateQuote) btnDrawerCreateQuote.addEventListener('click', openQuoteModal);
    if (btnCloseCreateQuote) btnCloseCreateQuote.addEventListener('click', closeQuoteModal);
    if (btnCancelCreateQuote) btnCancelCreateQuote.addEventListener('click', closeQuoteModal);

    if (formCreateQuote) {
      formCreateQuote.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleCreateQuote();
        closeQuoteModal();
      });
    }

    // 3. Modal Visualizar Proposta
    const modalQuotePreview = document.getElementById('modal-quote-preview');
    const btnCloseQuotePreview = document.getElementById('btn-close-quote-preview');
    if (btnCloseQuotePreview) btnCloseQuotePreview.addEventListener('click', () => modalQuotePreview.classList.remove('open'));

    // 4. Anotações no Drawer
    const btnAddNote = document.getElementById('btn-add-client-note');
    if (btnAddNote) {
      btnAddNote.addEventListener('click', () => this.handleAddClientNote());
    }
  }

  populateClientSelects() {
    const selects = ['com-client-select', 'deal-client-select', 'quote-client-select'];
    selects.forEach(id => {
      const el = document.getElementById(id);
      if (!el) return;

      el.innerHTML = this.clients.map(c => `<option value="${c.id}">${c.name} (${c.city}/${c.state})</option>`).join('');
    });
  }

  handleCreateNewDeal() {
    const clientId = document.getElementById('deal-client-select').value;
    const title = document.getElementById('deal-title').value.trim();
    const amount = parseFloat(document.getElementById('deal-amount').value || 0);
    const mp = document.getElementById('deal-marketplace').value;
    const stage = document.getElementById('deal-stage').value;

    const client = this.clients.find(c => c.id === clientId) || { name: 'Cliente Marketplace', city: 'São Paulo', state: 'SP' };

    const newDeal = {
      id: `ord-${Date.now()}`,
      order_number: `${Math.floor(10000 + Math.random() * 90000)}`,
      channel_order_number: `B2B-${Date.now()}`,
      client_id: clientId,
      vendor_user_id: this.currentUser ? this.currentUser.id : 'usr-vendedor-carlos',
      total_amount: amount,
      shipping_fee: 0,
      status_bling: 'Em Aberto',
      stage_kanban: stage,
      marketplace: mp,
      vendor: this.currentUser ? this.currentUser.name : 'Atendimento USA COMMERCE',
      items_json: JSON.stringify([{ sku: 'SKU-NEGO', name: title, qty: 1, unit_price: amount }]),
      order_date: new Date().toISOString(),
      client
    };

    this.orders.unshift(newDeal);
    window.kanbanManager.setOrders(this.orders);
    this.updateDashboardMetrics();
    this.renderDashboardTable('all', '');

    if (window.showToast) {
      window.showToast('Nova Negociação Criada!', `Oportunidade "${title}" inserida no Funil.`);
    }
  }

  handleCreateQuote() {
    const clientId = document.getElementById('quote-client-select').value;
    const productVal = document.getElementById('quote-product-select').value;
    const qty = parseInt(document.getElementById('quote-qty').value || 1);
    const discountPct = parseFloat(document.getElementById('quote-discount').value || 0);
    const paymentTerm = document.getElementById('quote-payment').value;

    const [sku, productName, unitPriceStr] = productVal.split('|');
    const unitPrice = parseFloat(unitPriceStr);
    const subtotal = unitPrice * qty;
    const discountVal = subtotal * (discountPct / 100);
    const totalVal = subtotal - discountVal;

    const client = this.clients.find(c => c.id === clientId) || { name: 'Cliente Orçamento', document: '000.000.000-00', city: 'São Paulo', state: 'SP' };
    const numWhatsApp = (client.mobile || client.phone || '').replace(/\D/g, '');

    const quoteHtml = `
      <div class="quote-document-box">
        <div class="quote-doc-header">
          <div>
            <h2>NavigatorUSA COMMERCE</h2>
            <span style="font-size: 0.85rem; color: var(--text-muted); font-weight: 700;">PROPOSTA COMERCIAL EXECUTIVA #ORC-${Date.now().toString().slice(-6)}</span>
          </div>
          <div style="text-align: right;">
            <strong style="color: var(--primary-blue); font-weight: 800;">Data: ${new Date().toLocaleDateString('pt-BR')}</strong>
            <span style="display: block; font-size: 0.8rem; color: var(--text-muted);">Validade: 7 dias úteis</span>
          </div>
        </div>

        <div style="background: var(--bg-card-subtle); padding: 12px 16px; border-radius: 8px; font-size: 0.9rem;">
          <strong style="color: var(--text-dark); font-weight: 800;">Cliente Destinatário: ${client.name}</strong>
          <span style="display: block; color: var(--text-muted);">CPF/CNPJ: ${client.document || '-'} • ${client.city}/${client.state}</span>
        </div>

        <table class="quote-items-table">
          <thead>
            <tr>
              <th>CÓDIGO SKU</th>
              <th>DESCRIÇÃO DO EQUIPAMENTO</th>
              <th>QTD</th>
              <th>VALOR UNIT.</th>
              <th>TOTAL</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong style="color: var(--primary-blue);">${sku}</strong></td>
              <td>${productName}</td>
              <td>${qty}</td>
              <td>${unitPrice.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</td>
              <td><strong>${subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong></td>
            </tr>
          </tbody>
        </table>

        <div style="border-top: 1px dashed var(--border-light); padding-top: 10px; font-size: 0.9rem;">
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px;">
            <span>Subtotal:</span>
            <strong>${subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 4px; color: #e11d48;">
            <span>Desconto Especial (${discountPct}%):</span>
            <strong>-${discountVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 0.92rem; color: var(--primary-blue); font-weight: 800;">
            <span>Condição de Pagamento:</span>
            <span>${paymentTerm}</span>
          </div>
        </div>

        <div class="quote-summary-total">
          <span>VALOR FINAL DA PROPOSTA:</span>
          <span>${totalVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
        </div>

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 16px;">
          ${numWhatsApp ? `
            <a href="https://wa.me/${numWhatsApp}?text=${encodeURIComponent(`Olá ${client.name}! Segue a sua Proposta Comercial Executiva para ${productName} no valor de ${totalVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} (${paymentTerm}).`)}" target="_blank" class="vristo-btn vristo-btn-success touch-target" style="background: var(--emerald-gradient); color: #ffffff;">
              <i data-lucide="message-circle"></i> Enviar Proposta por WhatsApp
            </a>
          ` : ''}
          <button onclick="window.print()" class="vristo-btn vristo-btn-primary touch-target">
            <i data-lucide="printer"></i> Imprimir / Baixar PDF
          </button>
        </div>
      </div>
    `;

    const container = document.getElementById('quote-preview-container');
    if (container) container.innerHTML = quoteHtml;

    if (window.lucide) lucide.createIcons();

    document.getElementById('modal-quote-preview').classList.add('open');

    if (window.showToast) {
      window.showToast('Orçamento Comercial Gerado!', `Proposta no valor de ${totalVal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} criada.`);
    }
  }

  handleAddClientNote() {
    const input = document.getElementById('input-new-note');
    if (!input || !input.value.trim() || !this.selectedOrder) return;

    const clientId = this.selectedOrder.client_id || (this.selectedOrder.client ? this.selectedOrder.client.id : 'cli-gen');
    const text = input.value.trim();

    if (!this.clientNotes[clientId]) this.clientNotes[clientId] = [];

    const newNote = {
      id: `nt-${Date.now()}`,
      author: this.currentUser ? this.currentUser.name : 'Vendedor Operador',
      date: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      text
    };

    this.clientNotes[clientId].unshift(newNote);
    input.value = '';

    this.renderClientNotesTimeline(clientId);
  }

  renderClientNotesTimeline(clientId) {
    const container = document.getElementById('drawer-notes-timeline');
    if (!container) return;

    const notes = this.clientNotes[clientId] || [
      { id: 'nt-1', author: 'Vendedor Responsável', date: 'Hoje às 10:15', text: 'Comprador confirmou recebimento do equipamento e solicitou agendamento de treinamento pós-venda.' }
    ];

    container.innerHTML = notes.map(n => `
      <div class="timeline-note-item">
        <div class="timeline-note-header">
          <span>👤 ${n.author}</span>
          <span>${n.date}</span>
        </div>
        <div class="timeline-note-text">${n.text}</div>
      </div>
    `).join('');
  }

  async loadData() {
    const token = localStorage.getItem('navusa_auth_token');
    const headers = { 'Content-Type': 'application/json' };
    if (token) headers['Authorization'] = `Bearer ${token}`;

    try {
      const [resClients, resOrders, resCommitments] = await Promise.all([
        fetch('/api/v1/clients', { headers }).then(r => r.json()),
        fetch('/api/v1/orders', { headers }).then(r => r.json()),
        fetch('/api/v1/commitments', { headers }).then(r => r.json())
      ]);

      if (resClients.success && resClients.data && resClients.data.length > 0) {
        this.clients = resClients.data;
      }
      if (resOrders.success && resOrders.data && resOrders.data.length > 0) {
        this.orders = resOrders.data;
      }
      if (resCommitments.success && resCommitments.data && resCommitments.data.length > 0) {
        this.commitments = resCommitments.data;
      }

    } catch (e) {
      console.warn('Carregando dados locais para o perfil:', this.currentUser ? this.currentUser.role : 'GERENTE');
    }

    if (!this.clients || this.clients.length === 0 || !this.orders || this.orders.length === 0) {
      this.loadInitialSeedData();
    }

    this.applyLocalRoleFilter();

    this.updateDashboardMetrics();
    this.renderDashboardTable('all', '');
    window.kanbanManager.setOrders(this.orders);
    window.agendaManager.setData(this.commitments, this.clients);
    this.renderClientsTable('all', '');

    window.offlineStorage.saveCache('clients', this.clients);
    window.offlineStorage.saveCache('orders', this.orders);
  }

  applyLocalRoleFilter() {
    if (!this.currentUser) return;
    const role = this.currentUser.role;

    if (role === 'VENDEDOR') {
      this.orders = this.orders.filter(o => 
        o.vendor_user_id === this.currentUser.id || 
        (o.vendor && o.vendor.includes('Antonio Carlos'))
      );
      this.clients = this.clients.filter(c => 
        c.owner_user_id === this.currentUser.id || 
        this.orders.some(o => o.client_id === c.id)
      );

    } else if (role === 'SUPERVISOR') {
      this.orders = this.orders.filter(o => 
        o.vendor_user_id === 'usr-vendedor-carlos' ||
        (o.vendor && (o.vendor.includes('Antonio Carlos') || o.vendor.includes('Nordeste') || o.vendor.includes('Carlos Andrade')))
      );
      this.clients = this.clients.filter(c => 
        this.orders.some(o => o.client_id === c.id)
      );
    }
  }

  loadInitialSeedData() {
    this.clients = [
      { id: "cli-26420600031", name: "Ana Beatriz Santos Sena", email: null, phone: null, mobile: null, whatsapp: "", document: "054.132.351-27", cep: "78740-385", city: "Rondonópolis", state: "MT", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-juliana" },
      { id: "cli-26420243649", name: "Queila Da Silva Costa", email: null, phone: null, mobile: null, whatsapp: "", document: "116.700.147-89", cep: "24726-300", city: "São Gonçalo", state: "RJ", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-juliana" },
      { id: "cli-26420196117", name: "Lf Alves Restaurante Ltda", email: null, phone: null, mobile: null, whatsapp: "", document: "40.403.085/0001-73", cep: "02239-000", city: "São Paulo", state: "SP", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-juliana" },
      { id: "cli-26419684407", name: "Fabianny Ribeiro Monaco Sanches", email: null, phone: null, mobile: null, whatsapp: "", document: "046.416.591-17", cep: "79010-010", city: "Campo Grande", state: "MS", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-juliana" },
      { id: "cli-26419096951", name: "Mariana Pinheiro Harnam", email: null, phone: "(21) 98503-2293", mobile: "(21) 98503-2293", whatsapp: "5521985032293", document: "106.901.517-21", cep: "22041-001", city: "Rio De Janeiro", state: "RJ", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-juliana" },
      { id: "cli-18283391342", name: "Samura Nathane Santiago Mendonca", email: null, phone: null, mobile: null, whatsapp: "", document: "051.149.961-26", cep: "76480-000", city: "Santa Tereza De Goiás", state: "GO", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-carlos" },
      { id: "cli-18283339144", name: "Antonio Carlos Moreira Figueiredo Filho", email: null, phone: null, mobile: null, whatsapp: "", document: "797.093.895-72", cep: "42700-000", city: "Lauro De Freitas", state: "BA", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-carlos" },
      { id: "cli-18283249538", name: "Ayumi Foods Ltda", email: null, phone: null, mobile: null, whatsapp: "", document: "61.121.739/0001-46", cep: "70000-000", city: "Brasília", state: "DF", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-carlos" },
      { id: "cli-18283227513", name: "Emersom Silva Andrade", email: null, phone: null, mobile: null, whatsapp: "", document: "635.515.865-00", cep: "45200-000", city: "Jequié", state: "BA", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-carlos" },
      { id: "cli-18283197890", name: "Hotel Porto Brasil Lem Ltda", email: null, phone: "(77) 3628-1000", mobile: null, whatsapp: "557736281000", document: "07.579.140/0001-05", cep: "47850-000", city: "Luís Eduardo Magalhães", state: "BA", marketplace_origin: "Mercado Livre", owner_user_id: "usr-vendedor-carlos" }
    ];

    this.orders = [
      { id: "ord-26420600031", order_number: "11412", channel_order_number: "2000014183576969", client_id: "cli-26420600031", vendor_user_id: "usr-vendedor-juliana", total_amount: 5477.00, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "11734", name: "Multiprocessador De Alimentos 7 Discos Pa7pro Skymsen Voltagem:127/220V", qty: 1, unit_price: 5477.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[0] },
      { id: "ord-26420243649", order_number: "11411", channel_order_number: "2000014182922045", client_id: "cli-26420243649", vendor_user_id: "usr-vendedor-juliana", total_amount: 2569.00, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "675-1", name: "Refresqueira Venâncio Inox 2 Reservatórios 16 Lts Rv216 Cor Cinza 220v Branco", qty: 1, unit_price: 2569.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[1] },
      { id: "ord-26420196117", order_number: "11410", channel_order_number: "2000017577911596", client_id: "cli-26420196117", vendor_user_id: "usr-vendedor-juliana", total_amount: 2386.80, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "primeiro_contato", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "17180", name: "Mixer Profissional Industrial Haste Inox 220mm 250w Vermelho-escuro 220v", qty: 1, unit_price: 2386.80 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[2] },
      { id: "ord-26419684407", order_number: "11409", channel_order_number: "2000014182021825", client_id: "cli-26419684407", vendor_user_id: "usr-vendedor-juliana", total_amount: 722.00, shipping_fee: 0.00, status_bling: "Em Andamento", stage_kanban: "primeiro_contato", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "2041", name: "Batedor De Milk Shake Copo Inox 1 Haste Skymsen Sorveteira BMS-N 800ml 220v", qty: 1, unit_price: 722.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[3] },
      { id: "ord-26419096951", order_number: "11408", channel_order_number: "2000014181958210", client_id: "cli-26419096951", vendor_user_id: "usr-vendedor-juliana", total_amount: 299.00, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Juliana Paes (Vendedora SP/RJ)", items_json: JSON.stringify([{ sku: "PORTO-4BIO", name: "Jogo C/ 4 Travessas Oval Rasa Média Bio Preto Matte 30x20cm Porto Brasil", qty: 1, unit_price: 299.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[4] },
      { id: "ord-26418683941", order_number: "11407", channel_order_number: "2000017576082914", client_id: "cli-18283391342", vendor_user_id: "usr-vendedor-carlos", total_amount: 722.00, shipping_fee: 0.00, status_bling: "Atendido", stage_kanban: "primeiro_contato", marketplace: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", items_json: JSON.stringify([{ sku: "2041", name: "Batedor De Milk Shake Copo Inox 1 Haste Skymsen BMS-N 800ml 220v", qty: 1, unit_price: 722.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[5] },
      { id: "ord-26418417809", order_number: "11406", channel_order_number: "2000017575791244", client_id: "cli-18283339144", vendor_user_id: "usr-vendedor-carlos", total_amount: 227.24, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "novo_pedido", marketplace: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", items_json: JSON.stringify([{ sku: "PORTO-4LATTE", name: "Jogo C/ 4 Travessas Oval Rasa Média Bio Latte 30x20cm Porto Brasil Off-white", qty: 1, unit_price: 227.24 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[6] },
      { id: "ord-26417964871", order_number: "11405", channel_order_number: "2000014179983102", client_id: "cli-18283249538", vendor_user_id: "usr-vendedor-carlos", total_amount: 1356.34, shipping_fee: 0.00, status_bling: "Atendido", stage_kanban: "visita_agendada", marketplace: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", items_json: JSON.stringify([{ sku: "MARCPRO-2L", name: "Liquidificador Industrial Liquid Blend 2L Smart Marcpro 220V", qty: 1, unit_price: 1356.34 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[7] },
      { id: "ord-26417864288", order_number: "11404", channel_order_number: "2000014179782190", client_id: "cli-18283227513", vendor_user_id: "usr-vendedor-carlos", total_amount: 5477.00, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "treinamento_marcado", marketplace: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", items_json: JSON.stringify([{ sku: "11734", name: "Multiprocessador De Alimentos 7 Discos Pa7pro Skymsen Voltagem:127/220V", qty: 1, unit_price: 5477.00 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[8] },
      { id: "ord-26417726652", order_number: "11403", channel_order_number: "2000017573981240", client_id: "cli-18283197890", vendor_user_id: "usr-vendedor-carlos", total_amount: 5373.79, shipping_fee: 0.00, status_bling: "Em Aberto", stage_kanban: "concluido_ganho", marketplace: "Mercado Livre", vendor: "Antonio Carlos (Vendedor Direct)", items_json: JSON.stringify([{ sku: "AGILE-300S", name: "Cortador De Frios Semi-automático Agile 300s Prix Toledo 220v", qty: 1, unit_price: 5373.79 }]), order_date: "2026-07-24T12:00:00.000Z", client: this.clients[9] }
    ];

    this.commitments = [
      { id: "com-1", client_id: "cli-18283339144", order_id: "ord-26418417809", title: "Primeiro Contato - Pedido #11406", description: "Contato via WhatsApp com Antonio Carlos referente ao pedido #11406 (Jogo Travessas Bio Latte Porto Brasil).", commitment_type: "mensagens", scheduled_at: new Date(Date.now() + 3600000 * 2).toISOString(), status: "pendente", priority: "alta", client: this.clients[6] },
      { id: "com-2", client_id: "cli-18283227513", order_id: "ord-26417864288", title: "Acompanhamento Entrega - Pedido #11404", description: "Confirmar envio do Multiprocessador Pa7pro Skymsen para Emersom Silva em Jequié/BA.", commitment_type: "pos_venda", scheduled_at: new Date(Date.now() + 3600000 * 24).toISOString(), status: "pendente", priority: "media", client: this.clients[8] }
    ];
  }

  updateDashboardMetrics() {
    let totalValue = 0;
    let completedCount = 0;
    let pendingCount = 0;

    this.orders.forEach(o => {
      totalValue += parseFloat(o.total_amount || 0);
      if (o.status_bling === 'Atendido' || o.stage_kanban === 'concluido_ganho') {
        completedCount++;
      } else {
        pendingCount++;
      }
    });

    const lblTotalSales = document.getElementById('dash-total-sales');
    const lblCompleted = document.getElementById('dash-completed-orders');
    const lblPending = document.getElementById('dash-pending-orders');
    const lblActiveClients = document.getElementById('dash-active-clients');

    if (lblTotalSales) lblTotalSales.textContent = totalValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    if (lblCompleted) lblCompleted.textContent = completedCount;
    if (lblPending) lblPending.textContent = `${pendingCount} em acompanhamento`;
    if (lblActiveClients) lblActiveClients.textContent = this.clients.length;
  }

  getInitials(name) {
    if (!name) return 'US';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return parts[0].substring(0, 2).toUpperCase();
  }

  renderDashboardTable(marketplaceFilter = 'all', searchQuery = '') {
    const tbody = document.getElementById('dash-orders-table-body');
    if (!tbody) return;

    let filtered = [...this.orders];
    if (marketplaceFilter !== 'all') {
      filtered = filtered.filter(o => o.marketplace === marketplaceFilter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(o => {
        const clientName = o.client ? o.client.name.toLowerCase() : '';
        const orderNum = o.order_number.toLowerCase();
        const chNum = (o.channel_order_number || '').toLowerCase();
        return clientName.includes(q) || orderNum.includes(q) || chNum.includes(q);
      });
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="7" style="text-align: center; color: var(--text-muted); padding: 24px;">Nenhum pedido visível para este perfil.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(order => {
      const client = order.client || { name: 'Cliente Mercado Livre', email: null, phone: null, city: 'São Paulo', state: 'SP' };
      const initials = this.getInitials(client.name);
      const formattedDate = new Date(order.order_date).toLocaleDateString('pt-BR');
      const amountFormatted = parseFloat(order.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
      const statusClass = (order.status_bling || 'Atendido').toLowerCase().replace(/\s+/g, '_');
      const whatsappNum = (client.whatsapp || client.mobile || client.phone || '').replace(/\D/g, '');

      return `
        <tr>
          <td><strong style="color: var(--primary-blue); font-weight: 800;">#${order.order_number}</strong></td>
          <td>
            <div class="user-table-cell">
              <div class="avatar-initials">${initials}</div>
              <div>
                <strong style="color: var(--text-dark); font-weight: 800;">${client.name}</strong>
                <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">${client.city}/${client.state}</span>
              </div>
            </div>
          </td>
          <td><span class="vristo-mp-badge ml">${order.marketplace}</span></td>
          <td>${formattedDate}</td>
          <td><span class="vristo-badge ${statusClass}">${order.status_bling || 'Atendido'}</span></td>
          <td><strong style="font-size: 0.95rem; color: #059669; font-weight: 900;">${amountFormatted}</strong></td>
          <td style="text-align: center;">
            <div class="action-buttons-group">
              ${whatsappNum ? `
                <a href="https://wa.me/${whatsappNum}" target="_blank" class="btn-action-square wsp touch-target" title="WhatsApp Direct">
                  <i data-lucide="message-circle"></i>
                </a>
              ` : ''}
              <button class="btn-action-square view touch-target btn-view-order" data-id="${order.id}" title="Detalhes do Pedido">
                <i data-lucide="eye"></i>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();

    document.querySelectorAll('.btn-view-order').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const targetOrder = this.orders.find(o => o.id === id);
        if (targetOrder) this.openCustomerDrawer(targetOrder);
      });
    });
  }

  renderClientsTable(marketplaceFilter = 'all', searchQuery = '') {
    const tbody = document.getElementById('clients-table-body');
    if (!tbody) return;

    let filtered = [...this.clients];
    if (marketplaceFilter !== 'all') {
      filtered = filtered.filter(c => c.marketplace_origin === marketplaceFilter);
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter(c => c.name.toLowerCase().includes(q) || (c.email && c.email.toLowerCase().includes(q)));
    }

    if (filtered.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Nenhum cliente visível para este perfil.</td></tr>`;
      return;
    }

    tbody.innerHTML = filtered.map(client => {
      const initials = this.getInitials(client.name);
      const phoneDisplay = client.phone || client.mobile || 'NULL';
      return `
        <tr>
          <td>
            <div class="user-table-cell">
              <div class="avatar-initials">${initials}</div>
              <div>
                <strong style="color: var(--text-dark); font-weight: 800;">${client.name}</strong>
                <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">Doc: ${client.document || '-'}</span>
              </div>
            </div>
          </td>
          <td><span class="vristo-mp-badge ml">${client.marketplace_origin}</span></td>
          <td><strong style="color: ${phoneDisplay === 'NULL' ? 'var(--text-muted)' : '#059669'}; font-weight: 800;">${phoneDisplay}</strong></td>
          <td>${client.email || 'NULL'}</td>
          <td><span class="vristo-pill pill-indigo">${client.city}/${client.state} (${client.cep || '-'})</span></td>
          <td style="text-align: center;">
            <div class="action-buttons-group">
              ${phoneDisplay !== 'NULL' ? `
                <a href="https://wa.me/${phoneDisplay.replace(/\D/g, '')}" target="_blank" class="btn-action-square wsp touch-target" title="Conversar no WhatsApp">
                  <i data-lucide="message-circle"></i>
                </a>
              ` : '<span style="color: var(--text-muted); font-size: 0.8rem;">-</span>'}
            </div>
          </td>
        </tr>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }

  openCustomerDrawer(order) {
    this.selectedOrder = order;
    const drawer = document.getElementById('customer-drawer');
    if (!drawer) return;

    const client = order.client || { name: 'Cliente Marketplace', document: '', cep: '', email: null, phone: null, mobile: null, city: 'São Paulo', state: 'SP' };
    const clientId = client.id || order.client_id || 'cli-gen';

    document.getElementById('drawer-erp-number').textContent = order.order_number || '-';
    document.getElementById('drawer-channel-number').textContent = order.channel_order_number || `ML-${order.order_number}`;
    
    const statusElem = document.getElementById('drawer-bling-status');
    if (statusElem) {
      statusElem.textContent = order.status_bling || 'Atendido';
      statusElem.className = `vristo-badge ${(order.status_bling || 'atendido').toLowerCase().replace(/\s+/g, '_')}`;
    }

    const shippingFee = parseFloat(order.shipping_fee || 0);
    document.getElementById('drawer-shipping-fee').textContent = shippingFee.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const itemsContainer = document.getElementById('drawer-order-items-list');
    let itemsList = [];
    try {
      itemsList = typeof order.items_json === 'string' ? JSON.parse(order.items_json) : order.items_json;
    } catch(e) {}

    if (itemsContainer) {
      if (Array.isArray(itemsList) && itemsList.length > 0) {
        itemsContainer.innerHTML = itemsList.map(item => `
          <div class="order-item-row">
            <span class="order-item-sku-tag">SKU: ${item.sku || 'N/A'}</span>
            <div class="order-item-title">${item.qty || 1}x ${item.name || 'Produto Marketplace'}</div>
            <div class="order-item-price">${parseFloat(item.unit_price || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          </div>
        `).join('');
      } else {
        itemsContainer.innerHTML = `
          <div class="order-item-row">
            <span class="order-item-sku-tag">SKU: N/A</span>
            <div class="order-item-title">1x Produto Marketplace USA COMMERCE</div>
            <div class="order-item-price">${parseFloat(order.total_amount || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</div>
          </div>
        `;
      }
    }

    document.getElementById('drawer-client-name-val').textContent = client.name || 'Cliente Marketplace';
    document.getElementById('drawer-client-doc').textContent = client.document || 'Não informado';
    document.getElementById('drawer-client-city').textContent = `${client.city || 'São Paulo'}/${client.state || 'SP'}`;
    document.getElementById('drawer-client-cep').textContent = client.cep || 'Não informado';

    document.getElementById('drawer-client-email').textContent = client.email ? client.email : 'NULL';
    document.getElementById('drawer-client-phone').textContent = client.phone ? client.phone : 'NULL';
    document.getElementById('drawer-client-mobile').textContent = client.mobile ? client.mobile : (client.whatsapp ? client.whatsapp : 'NULL');

    document.getElementById('drawer-vendor').textContent = order.vendor || 'Atendimento USA COMMERCE';

    const linkWsp = document.getElementById('link-whatsapp-action');
    if (linkWsp) {
      const num = (client.mobile || client.whatsapp || client.phone || '').replace(/\D/g, '');
      if (num && num.length >= 8) {
        const firstItemName = Array.isArray(itemsList) && itemsList.length > 0 ? itemsList[0].name : 'Produto';
        const msg = encodeURIComponent(`Olá ${client.name}, tudo bem? Sou da USA COMMERCE em relação ao seu pedido ERP #${order.order_number} (${firstItemName}).`);
        linkWsp.href = `https://wa.me/${num}?text=${msg}`;
        linkWsp.style.display = 'inline-flex';
      } else {
        linkWsp.style.display = 'none';
      }
    }

    this.renderDrawerStageSelector(order);
    this.renderClientNotesTimeline(clientId);

    if (window.marketplaceLeadsManager) {
      window.marketplaceLeadsManager.renderCrossSellSuggestions(order);
    }

    drawer.classList.add('open');
    if (window.lucide) lucide.createIcons();
  }

  renderDrawerStageSelector(order) {
    const container = document.getElementById('drawer-stage-selector');
    if (!container) return;

    const stagesList = [
      { key: 'novo_pedido', label: 'Novo do Marketplace' },
      { key: 'primeiro_contato', label: 'Primeiro Contato' },
      { key: 'visita_agendada', label: 'Visita Agendada' },
      { key: 'treinamento_marcado', label: 'Treinamento Marcado' },
      { key: 'concluido_ganho', label: 'Concluído / Ganho' }
    ];

    container.innerHTML = stagesList.map(stg => {
      const isCurrent = order.stage_kanban === stg.key || (stg.key === 'novo_pedido' && !order.stage_kanban);
      return `
        <button class="btn-stage ${isCurrent ? 'current' : ''} touch-target" data-stage="${stg.key}">
          <span>${stg.label}</span>
          <i data-lucide="${isCurrent ? 'check-circle' : 'circle'}"></i>
        </button>
      `;
    }).join('');

    container.querySelectorAll('.btn-stage').forEach(btn => {
      btn.addEventListener('click', () => {
        const newStage = btn.getAttribute('data-stage');
        this.updateOrderStage(order.id, newStage);
      });
    });
  }

  async updateOrderStage(orderId, newStage) {
    const order = this.orders.find(o => o.id === orderId);
    if (!order) return;

    order.stage_kanban = newStage;
    window.kanbanManager.setOrders(this.orders);
    this.updateDashboardMetrics();
    this.renderDashboardTable('all', '');

    const drawer = document.getElementById('customer-drawer');
    if (drawer) drawer.classList.remove('open');

    window.showToast('Estágio Atualizado!', `Pedido ERP #${order.order_number} movido para ${newStage.replace('_', ' ').toUpperCase()}`);

    try {
      await fetch(`/api/v1/pipeline/orders/${orderId}/stage`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'x-user-id': this.currentUser ? this.currentUser.id : ''
        },
        body: JSON.stringify({ stage_kanban: newStage })
      });
    } catch (e) {
      window.offlineStorage.enqueueOfflineAction('UPDATE_STAGE', { orderId, newStage });
    }
  }

  async handleCreateCommitment() {
    const clientId = document.getElementById('com-client-select').value;
    const title = document.getElementById('com-title').value;
    const type = document.getElementById('com-type').value;
    const date = document.getElementById('com-date').value;

    if (!clientId || !title || !date) return;

    const newCom = {
      id: `com-${Date.now()}`,
      client_id: clientId,
      order_id: this.selectedOrder ? this.selectedOrder.id : null,
      title,
      commitment_type: type,
      scheduled_at: new Date(date).toISOString(),
      status: 'pendente',
      priority: 'alta',
      client: this.clients.find(c => c.id === clientId)
    };

    this.commitments.unshift(newCom);
    window.agendaManager.setData(this.commitments, this.clients);

    window.showToast('Novo Agendamento Criado!', `${title} adicionado à agenda.`);

    try {
      await fetch('/api/v1/commitments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCom)
      });
    } catch (e) {
      window.offlineStorage.enqueueOfflineAction('CREATE_COMMITMENT', newCom);
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  window.app = new App();
});
