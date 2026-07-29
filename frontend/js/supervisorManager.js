/**
 * Supervisor Manager - NavigatorUSA CRM
 * USA COMMERCE - Módulo do Gerente: Cadastro de Supervisores com Integração ViaCEP
 */

class SupervisorManager {
  constructor() {
    this.supervisors = [];
    this.init();
  }

  init() {
    this.initFormListeners();
    this.initCepLookup();
    this.loadSupervisors();
  }

  initCepLookup() {
    const inputCep = document.getElementById('sup-cep');
    const btnSearchCep = document.getElementById('btn-search-cep');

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
          if (window.showToast) window.showToast('CEP Não Encontrado', 'O CEP digitado não foi localizado na base dos Correios.', 'danger');
          return;
        }

        const elStreet = document.getElementById('sup-street');
        const elNeighborhood = document.getElementById('sup-neighborhood');
        const elCity = document.getElementById('sup-city');
        const elState = document.getElementById('sup-state');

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
    const form = document.getElementById('form-register-supervisor');
    if (form) {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleRegisterSubmit();
      });
    }
  }

  async handleRegisterSubmit() {
    const name = document.getElementById('sup-name').value.trim();
    const cpf = document.getElementById('sup-cpf').value.trim();
    const email = document.getElementById('sup-email').value.trim();
    const password = document.getElementById('sup-password').value.trim();
    const phone = document.getElementById('sup-phone').value.trim();
    const cep = document.getElementById('sup-cep').value.trim();
    const street = document.getElementById('sup-street').value.trim();
    const number = document.getElementById('sup-number').value.trim();
    const neighborhood = document.getElementById('sup-neighborhood').value.trim();
    const city = document.getElementById('sup-city').value.trim();
    const state = document.getElementById('sup-state').value.trim();
    const teamName = document.getElementById('sup-team-name').value.trim();

    if (!name || !email || !password || !teamName) {
      if (window.showToast) window.showToast('Campos Obrigatórios', 'Preencha todos os campos do cadastro do supervisor.', 'warning');
      return;
    }

    const newSupervisor = {
      id: `usr-sup-${Date.now()}`,
      name,
      cpf,
      email,
      password_hash: password,
      role: 'SUPERVISOR',
      phone,
      cep,
      address: `${street}, ${number} - ${neighborhood}, ${city}/${state}`,
      city,
      state,
      equipe_name: teamName,
      avatar: '👔',
      created_at: new Date().toISOString()
    };

    try {
      const res = await window.authService.apiFetch('/api/v1/supervisors', {
        method: 'POST',
        body: JSON.stringify(newSupervisor)
      });

      if (res && res.success) {
        this.supervisors.unshift(res.supervisor || newSupervisor);
        this.renderSupervisorsTable();
        document.getElementById('form-register-supervisor').reset();
        if (window.showToast) window.showToast('Supervisor Cadastrado!', `Supervisor ${name} cadastrado com sucesso.`);
      } else {
        if (window.showToast) window.showToast('Erro no Cadastro', (res && res.message) || 'Falha ao salvar supervisor.', 'danger');
      }
    } catch (err) {
      this.supervisors.unshift(newSupervisor);
      this.renderSupervisorsTable();
      document.getElementById('form-register-supervisor').reset();
      if (window.showToast) window.showToast('Supervisor Cadastrado (Local)', `${name} adicionado.`);
    }
  }

  async loadSupervisors() {
    try {
      const res = await window.authService.apiFetch('/api/v1/supervisors');
      if (res && res.success && res.data) {
        this.supervisors = res.data;
      }
    } catch (err) {
      console.error('[loadSupervisors]', err);
    }

    this.renderSupervisorsTable();
  }


  renderSupervisorsTable() {
    const tbody = document.getElementById('supervisors-table-body');
    if (!tbody) return;

    if (this.supervisors.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Nenhum supervisor cadastrado.</td></tr>`;
      return;
    }

    tbody.innerHTML = this.supervisors.map(sup => `
      <tr>
        <td>
          <div class="user-table-cell">
            <div class="avatar-initials">${sup.avatar || '👔'}</div>
            <div>
              <strong style="color: var(--text-dark); font-weight: 800;">${sup.name}</strong>
              <span style="font-size: 0.75rem; color: var(--text-muted); display: block;">CPF: ${sup.cpf || '-'}</span>
            </div>
          </div>
        </td>
        <td><span class="vristo-pill pill-indigo">${sup.equipe_name || 'Equipe Padrão'}</span></td>
        <td><strong style="color: var(--primary-blue);">${sup.email}</strong></td>
        <td>${sup.phone || '-'}</td>
        <td><span class="vristo-pill pill-primary">${sup.city}/${sup.state} (${sup.cep || '-'})</span></td>
        <td style="text-align: center;">
          <span class="vristo-badge atendido">Ativo</span>
        </td>
      </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.supervisorManager = new SupervisorManager();
