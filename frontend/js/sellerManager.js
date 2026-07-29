/**
 * Seller Manager - NavigatorUSA CRM
 * USA COMMERCE - Cadastro de Vendedores (Gerentes e Supervisores) com Busca de CEP
 */

class SellerManager {
  constructor() {
    this.sellers = [];
    this.init();
  }

  init() {
    this.initFormListeners();
    this.initCepLookup();
    this.loadSellers();
  }

  initCepLookup() {
    const inputCep = document.getElementById('sel-cep');
    const btnSearchCep = document.getElementById('btn-search-cep-sel');

    const handleCepSearch = async () => {
      if (!inputCep) return;
      let cep = inputCep.value.replace(/\D/g, '');

      if (cep.length !== 8) {
        if (window.showToast) window.showToast('CEP Inválido', 'Por favor, digite um CEP válido com 8 dígitos.', 'warning');
        return;
      }

      try {
        if (btnSearchCep) btnSearchCep.disabled = true;
        const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await res.json();

        if (data.erro) {
          if (window.showToast) window.showToast('CEP Não Encontrado', 'CEP não localizado na base dos Correios.', 'danger');
          return;
        }

        const elStreet = document.getElementById('sel-street');
        const elNeighborhood = document.getElementById('sel-neighborhood');
        const elCity = document.getElementById('sel-city');
        const elState = document.getElementById('sel-state');

        if (elStreet) elStreet.value = data.logradouro || '';
        if (elNeighborhood) elNeighborhood.value = data.bairro || '';
        if (elCity) elCity.value = data.localidade || '';
        if (elState) elState.value = data.uf || '';

        if (window.showToast) window.showToast('Endereço Localizado!', `${data.logradouro}, ${data.bairro} - ${data.localidade}/${data.uf}`);

      } catch (err) {
        console.error('[ViaCEP Error]', err);
        if (window.showToast) window.showToast('Erro de Conexão', 'Não foi possível buscar o CEP no momento.', 'danger');
      } finally {
        if (btnSearchCep) btnSearchCep.disabled = false;
      }
    };

    if (inputCep) inputCep.addEventListener('blur', handleCepSearch);
    if (btnSearchCep) btnSearchCep.addEventListener('click', handleCepSearch);
  }

  initFormListeners() {
    const form = document.getElementById('form-register-seller');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleRegisterSubmit();
      });
    }
  }

  async handleRegisterSubmit() {
    const name = document.getElementById('sel-name').value.trim();
    const cpf = document.getElementById('sel-cpf').value.trim();
    const email = document.getElementById('sel-email').value.trim();
    const password = document.getElementById('sel-password').value.trim();
    const phone = document.getElementById('sel-phone').value.trim();
    const cep = document.getElementById('sel-cep').value.trim();
    const street = document.getElementById('sel-street').value.trim();
    const number = document.getElementById('sel-number').value.trim();
    const neighborhood = document.getElementById('sel-neighborhood').value.trim();
    const city = document.getElementById('sel-city').value.trim();
    const state = document.getElementById('sel-state').value.trim();
    const teamName = document.getElementById('sel-team-select').value;

    if (!name || !email || !password || !teamName) {
      if (window.showToast) window.showToast('Campos Obrigatórios', 'Preencha Nome, E-mail, Senha e Selecione a Equipe.', 'warning');
      return;
    }

    const newSeller = {
      id: `usr-sel-${Date.now()}`,
      name,
      cpf,
      email,
      password_hash: password,
      role: 'VENDEDOR',
      phone,
      cep,
      address: `${street}, ${number} - ${neighborhood}, ${city}/${state}`,
      city,
      state,
      equipe_name: teamName,
      avatar: '👤',
      created_at: new Date().toISOString()
    };

    try {
      const res = await window.authService.apiFetch('/api/v1/sellers', {
        method: 'POST',
        body: JSON.stringify(newSeller)
      });

      if (res && res.success) {
        this.sellers.unshift(res.seller || newSeller);
        this.renderSellersTable();
        document.getElementById('form-register-seller').reset();
        if (window.showToast) window.showToast('Vendedor Cadastrado!', `Vendedor(a) ${name} cadastrado com sucesso.`);
      } else {
        if (window.showToast) window.showToast('Erro no Cadastro', (res && res.message) || 'Falha ao salvar vendedor.', 'danger');
      }
    } catch (err) {
      this.sellers.unshift(newSeller);
      this.renderSellersTable();
      document.getElementById('form-register-seller').reset();
      if (window.showToast) window.showToast('Vendedor Cadastrado (Local)', `${name} adicionado.`);
    }
  }

  async loadSellers() {
    try {
      const res = await window.authService.apiFetch('/api/v1/sellers');
      if (res && res.success && res.data) {
        this.sellers = res.data;
      }
    } catch (err) {
      console.error('[loadSellers]', err);
    }

    this.renderSellersTable();
  }


  renderSellersTable() {
    const tbody = document.getElementById('sellers-table-body');
    if (!tbody) return;

    if (this.sellers.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Nenhum vendedor cadastrado.</td></tr>`;
      return;
    }

    tbody.innerHTML = this.sellers.map(sel => `
      <tr>
        <td>
          <div class="user-table-cell">
            <div class="avatar-initials">${sel.avatar || '👤'}</div>
            <div>
              <strong style="color: var(--text-dark); font-weight: 800;">${sel.name}</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">CPF: ${sel.cpf || '-'}</span>
            </div>
          </div>
        </td>
        <td><span class="vristo-pill pill-indigo">${sel.equipe_name || 'Equipe Padrão'}</span></td>
        <td><strong style="color: var(--primary-blue);">${sel.email}</strong></td>
        <td>${sel.phone || '-'}</td>
        <td><span class="vristo-pill pill-primary">${sel.city || 'São Paulo'}/${sel.state || 'SP'}</span></td>
        <td style="text-align: center;">
          <span class="vristo-badge atendido">Ativo</span>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.sellerManager = new SellerManager();
