/**
 * Team Manager - NavigatorUSA CRM
 * USA COMMERCE — Gestão de Equipes & Permissões (MASTER -> GERENTE -> SUPERVISOR -> VENDEDOR)
 */

class TeamManager {
  constructor() {
    this.teams = [];
    this.users = [];
    this.supervisors = [];
    this.sellers = [];
  }

  async init() {
    await this.loadAll();
    this.initFormListeners();
  }

  async loadAll() {
    try {
      // 1. Busca equipes com membros
      const resTeams = await window.authService.apiFetch('/api/v1/teams');
      if (resTeams && resTeams.success) {
        this.teams = resTeams.data || [];
      }

      // 2. Busca todos os usuários
      const resUsers = await window.authService.apiFetch('/api/v1/users');
      if (resUsers && resUsers.success) {
        this.users = resUsers.data || [];
      } else {
        // Fallback para supervisores + vendedores
        const resSup = await window.authService.apiFetch('/api/v1/supervisors');
        const resSel = await window.authService.apiFetch('/api/v1/sellers');
        this.supervisors = (resSup && resSup.data) || [];
        this.sellers = (resSel && resSel.data) || [];
        this.users = [...this.supervisors, ...this.sellers];
      }

      this.renderTeamsGrid();
      this.renderUsersTable();
      this.populateSupervisorsDropdown();
      this.populateSellersChecklist();

      if (window.refreshTeamManagerUI) {
        window.refreshTeamManagerUI();
      }

      // Retry após 300ms caso a DOM estivesse montando
      setTimeout(() => {
        this.renderTeamsGrid();
        this.renderUsersTable();
        this.populateSupervisorsDropdown();
        this.populateSellersChecklist();
      }, 300);
    } catch (err) {
      console.error('[TeamManager Error]', err);

    }
  }

  initFormListeners() {
    const formTeam = document.getElementById('form-create-team');
    if (formTeam) {
      formTeam.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleCreateTeamSubmit('team-name-input', 'team-supervisor-select', '.chk-seller-select', 'form-create-team');
      });
    }

    const formTeamModal = document.getElementById('form-create-team-modal-view');
    if (formTeamModal) {
      formTeamModal.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleCreateTeamSubmit('team-modal-name-input', 'team-modal-supervisor-select', '.chk-modal-seller-select', 'form-create-team-modal-view', 'modal-create-team-view');
      });
    }

    const formEditTeam = document.getElementById('form-edit-team-modal-view');
    if (formEditTeam) {
      formEditTeam.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleEditTeamSubmit();
      });
    }

    const formUser = document.getElementById('form-create-user-modal');
    if (formUser) {
      formUser.addEventListener('submit', async (e) => {
        e.preventDefault();
        await this.handleCreateUserSubmit();
      });
    }
  }

  async openEditTeamModal(team) {
    const modal = document.getElementById('modal-edit-team-view');
    const inputId = document.getElementById('edit-team-id');
    const inputName = document.getElementById('edit-team-name-input');
    const selectSup = document.getElementById('edit-team-supervisor-select');
    const inputMax = document.getElementById('edit-team-max-sellers');

    if (!modal || !inputId || !inputName || !selectSup || !inputMax) return;

    inputId.value = team.id;
    inputName.value = team.name;
    inputMax.value = team.max_sellers || 10;

    if (!this.users || this.users.length === 0) {
      try {
        const uRes = await window.authService.apiFetch('/api/v1/users');
        if (uRes && uRes.data) this.users = uRes.data;
      } catch (e) {}
    }

    const sups = (this.users || []).filter(u => u.role === 'SUPERVISOR');
    selectSup.innerHTML = `<option value="">-- Selecione o Supervisor Responsável --</option>` +
      sups.map(s => `<option value="${s.id}" ${s.id === team.supervisor_id ? 'selected' : ''}>${s.name}</option>`).join('');

    modal.classList.add('open');
  }

  async handleEditTeamSubmit() {
    const teamId = document.getElementById('edit-team-id')?.value;
    const name = document.getElementById('edit-team-name-input')?.value.trim();
    const supervisor_id = document.getElementById('edit-team-supervisor-select')?.value;
    const max_sellers = parseInt(document.getElementById('edit-team-max-sellers')?.value || 10);

    if (!teamId || !name) {
      if (window.showToast) window.showToast('Campos Obrigatórios', 'Preencha o nome da equipe.', 'warning');
      return;
    }

    const supObj = (this.users || []).find(u => u.id === supervisor_id);

    try {
      const res = await window.authService.apiFetch(`/api/v1/teams/${teamId}`, {
        method: 'PATCH',
        body: JSON.stringify({
          name,
          supervisor_id: supervisor_id || null,
          supervisor: supObj ? supObj.name : null,
          max_sellers
        })
      });

      if (res && res.success) {
        if (window.showToast) window.showToast('Equipe Atualizada!', `Equipe "${name}" alterada com sucesso.`);
        const modal = document.getElementById('modal-edit-team-view');
        if (modal) modal.classList.remove('open');
        await this.loadAll();
        if (window.refreshTeamManagerUI) window.refreshTeamManagerUI();
      } else {
        if (window.showToast) window.showToast('Erro ao Salvar', res.message || 'Falha ao editar equipe.', 'danger');
      }
    } catch (err) {
      if (window.showToast) window.showToast('Erro', 'Não foi possível editar a equipe.', 'danger');
    }
  }


  populateSupervisorsDropdown() {
    const select1 = document.getElementById('team-supervisor-select');
    const select2 = document.getElementById('team-modal-supervisor-select');
    const sups = this.users.filter(u => u.role === 'SUPERVISOR');
    const optionsHtml = `<option value="">-- Selecione obrigatoriamente 1 Supervisor --</option>` +
      sups.map(s => `<option value="${s.id}">${s.name} (${s.equipe_name || 'Sem Equipe'})</option>`).join('');

    if (select1) select1.innerHTML = optionsHtml;
    if (select2) select2.innerHTML = optionsHtml;
  }

  populateSellersChecklist() {
    const container1 = document.getElementById('sellers-checklist-container');
    const container2 = document.getElementById('team-modal-sellers-checklist');
    const sellers = this.users.filter(u => u.role === 'VENDEDOR');

    const renderFn = (clsName) => {
      if (sellers.length === 0) return `<p style="font-size: 0.8rem; color: var(--text-muted);">Nenhum vendedor cadastrado.</p>`;
      return sellers.map(s => `
        <label style="display: flex; align-items: center; gap: 8px; font-size: 0.82rem; padding: 4px 0; cursor: pointer;">
          <input type="checkbox" class="${clsName}" value="${s.id}" data-name="${s.name}">
          <span>👤 ${s.name} <small style="color: var(--text-muted);">(${s.equipe_name || 'Sem Equipe'})</small></span>
        </label>
      `).join('');
    };

    if (container1) container1.innerHTML = renderFn('chk-seller-select');
    if (container2) container2.innerHTML = renderFn('chk-modal-seller-select');
  }

  async handleCreateTeamSubmit(nameInputId = 'team-name-input', supSelectId = 'team-supervisor-select', chkClass = '.chk-seller-select', formId = 'form-create-team', modalId = null) {
    const teamNameInput = document.getElementById(nameInputId);
    const supervisorSelect = document.getElementById(supSelectId);
    if (!teamNameInput || !supervisorSelect) return;

    const name = teamNameInput.value.trim();
    const supervisor_id = supervisorSelect.value;
    const supervisorName = supervisorSelect.options[supervisorSelect.selectedIndex]?.text || '';

    if (!name) {
      if (window.showToast) window.showToast('Campo Obrigatório', 'Informe o nome da equipe.', 'warning');
      return;
    }

    if (!supervisor_id) {
      if (window.showToast) window.showToast('Supervisor Obrigatório!', 'Você deve selecionar obrigatoriamente 1 Supervisor para criar a equipe.', 'warning');
      supervisorSelect.focus();
      return;
    }

    const selectedSellerIds = [];
    document.querySelectorAll(`${chkClass}:checked`).forEach(chk => {
      selectedSellerIds.push(chk.value);
    });

    try {
      // 1. Cria a equipe
      const res = await window.authService.apiFetch('/api/v1/teams', {
        method: 'POST',
        body: JSON.stringify({ name, supervisor_id, supervisor: supervisorName })
      });

      if (res && res.success) {
        const team = res.team;

        // 2. Vincula obrigatoriamente o supervisor à equipe criada
        await window.authService.apiFetch(`/api/v1/users/${supervisor_id}/team`, {
          method: 'PATCH',
          body: JSON.stringify({ team_id: team.id, team_name: name })
        });

        // 3. Vincula vendedores selecionados
        for (const selId of selectedSellerIds) {
          await window.authService.apiFetch(`/api/v1/users/${selId}/team`, {
            method: 'PATCH',
            body: JSON.stringify({ team_id: team.id, team_name: name })
          });
        }

        if (window.showToast) window.showToast('Equipe Criada com Sucesso!', `Equipe "${name}" criada com Supervisor atrelado.`);
        const formEl = document.getElementById(formId);
        if (formEl) formEl.reset();

        if (modalId) {
          const m = document.getElementById(modalId);
          if (m) m.classList.remove('open');
        }

        await this.loadAll();
      } else {
        if (window.showToast) window.showToast('Erro ao Criar', res.message || 'Falha ao salvar equipe.', 'danger');
      }
    } catch (err) {
      console.error('[CreateTeam Error]', err);
      if (window.showToast) window.showToast('Erro', 'Não foi possível criar a equipe.', 'danger');
    }
  }


  async handleCreateUserSubmit() {
    const name     = document.getElementById('new-user-name')?.value.trim();
    const email    = document.getElementById('new-user-email')?.value.trim();
    const password = document.getElementById('new-user-pass')?.value;
    const role     = document.getElementById('new-user-role')?.value;
    const teamId   = document.getElementById('new-user-team')?.value;

    if (!name || !email || !password || !role) {
      if (window.showToast) window.showToast('Campos Obrigatórios', 'Preencha Nome, E-mail, Senha e Perfil.', 'warning');
      return;
    }

    const team = this.teams.find(t => t.id === teamId);

    try {
      const res = await window.authService.apiFetch('/api/v1/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          name,
          email,
          password,
          role,
          equipe_id: team ? team.id : null,
          equipe_name: team ? team.name : null
        })
      });

      if (res && res.success) {
        if (window.showToast) window.showToast('Usuário Criado!', `${name} (${role}) adicionado(a) com sucesso.`);
        const modal = document.getElementById('modal-create-user');
        if (modal) modal.classList.remove('open');
        await this.loadAll();
      } else {
        if (window.showToast) window.showToast('Erro', res.message || 'Falha ao criar usuário.', 'danger');
      }
    } catch (err) {
      if (window.showToast) window.showToast('Erro', 'Falha de conexão com o servidor.', 'danger');
    }
  }

  async deleteTeam(teamId, teamName) {
    if (!confirm(`Tem certeza que deseja excluir a equipe "${teamName}"? Os membros serão desvinculados.`)) return;

    try {
      const res = await window.authService.apiFetch(`/api/v1/teams/${teamId}`, { method: 'DELETE' });
      if (res && res.success) {
        if (window.showToast) window.showToast('Equipe Removida', `Equipe ${teamName} excluída.`, 'info');
        await this.loadAll();
      }
    } catch (err) {
      if (window.showToast) window.showToast('Erro', 'Falha ao excluir equipe.', 'danger');
    }
  }

  async changeUserRole(userId, userName, currentRole) {
    const roles = ['MASTER', 'GERENTE', 'SUPERVISOR', 'VENDEDOR'];
    const newRole = prompt(`Alterar cargo de "${userName}":\nCargos disponíveis: MASTER, GERENTE, SUPERVISOR, VENDEDOR`, currentRole);
    if (!newRole || !roles.includes(newRole.toUpperCase())) return;

    try {
      const res = await window.authService.apiFetch(`/api/v1/users/${userId}/role`, {
        method: 'PATCH',
        body: JSON.stringify({ role: newRole.toUpperCase() })
      });
      if (res && res.success) {
        if (window.showToast) window.showToast('Cargo Atualizado!', `${userName} agora é ${newRole.toUpperCase()}.`);
        await this.loadAll();
      }
    } catch (err) {
      if (window.showToast) window.showToast('Erro', 'Falha ao atualizar cargo.', 'danger');
    }
  }

  async assignUserTeam(userId, userName) {
    const teamsText = this.teams.map((t, idx) => `${idx + 1}. ${t.name}`).join('\n');
    const input = prompt(`Mover "${userName}" para qual equipe?\n\n0. Sem Equipe\n${teamsText}`);
    if (input === null) return;

    const idx = parseInt(input) - 1;
    let team_id = null;
    let team_name = null;

    if (idx >= 0 && this.teams[idx]) {
      team_id = this.teams[idx].id;
      team_name = this.teams[idx].name;
    }

    try {
      const res = await window.authService.apiFetch(`/api/v1/users/${userId}/team`, {
        method: 'PATCH',
        body: JSON.stringify({ team_id, team_name })
      });
      if (res && res.success) {
        if (window.showToast) window.showToast('Equipe Atualizada!', `${userName} movido(a) para ${team_name || 'Sem Equipe'}.`);
        await this.loadAll();
      }
    } catch (err) {
      if (window.showToast) window.showToast('Erro', 'Falha ao vincular equipe.', 'danger');
    }
  }

  renderTeamsGrid() {
    const container = document.getElementById('teams-cards-grid');
    if (!container) return;

    const currentUser = window.authService ? window.authService.getCurrentUser() : null;
    const isManager = currentUser && ['MASTER', 'GERENTE'].includes(currentUser.role);

    if (this.teams.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 20px;">Nenhuma equipe cadastrada.</p>`;
      return;
    }

    container.innerHTML = this.teams.map(t => {
      const sellersList = (t.sellers && t.sellers.length > 0)
        ? t.sellers.map(s => `<span class="vristo-pill pill-primary" style="font-size: 0.75rem;">👤 ${s}</span>`).join('')
        : `<span style="font-size: 0.75rem; color: var(--text-muted);">Nenhum vendedor vinculado</span>`;

      return `
        <div class="vristo-panel p-4" style="background: #ffffff; border: 1px solid var(--border-light); box-shadow: var(--shadow-card); border-radius: 14px;">
          <div class="flex items-center justify-between mb-3" style="border-bottom: 1px solid var(--border-light); padding-bottom: 10px;">
            <div>
              <h4 style="font-family: 'Inter', sans-serif; font-size: 1.05rem; font-weight: 800; color: #0f172a;">${t.name}</h4>
              <span style="font-size: 0.78rem; color: #4361EE; font-weight: 700;">👔 Supervisor: ${t.supervisor || 'Não atribuído'}</span>
            </div>
            <div style="display: flex; align-items: center; gap: 8px;">
              <span class="vristo-pill pill-indigo">${t.sellersCount || 0} Vendedor(es)</span>
              ${isManager ? `<button onclick="window.teamManager.deleteTeam('${t.id}', '${t.name}')" title="Excluir Equipe" style="background: none; border: none; cursor: pointer; color: #ef4444; font-size: 0.85rem;">🗑️</button>` : ''}
            </div>
          </div>

          <div style="margin-top: 10px;">
            <span style="font-size: 0.78rem; color: #64748b; font-weight: 700; display: block; margin-bottom: 6px;">Vendedores Integrantes:</span>
            <div style="display: flex; flex-wrap: wrap; gap: 6px;">
              ${sellersList}
            </div>
          </div>
        </div>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }

  renderUsersTable() {
    const tbody = document.getElementById('users-roles-table-body') || document.querySelector('#subtab-users-roles tbody');
    if (!tbody) return;

    const currentUser = window.authService ? window.authService.getCurrentUser() : null;
    const isManager = currentUser && ['MASTER', 'GERENTE'].includes(currentUser.role);

    if (this.users.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted); padding: 24px;">Nenhum membro encontrado.</td></tr>`;
      return;
    }

    const roleBadges = {
      MASTER:     { label: '👑 MASTER', cls: 'bg-purple-100 text-purple-800' },
      GERENTE:    { label: '👑 GERENTE', cls: 'bg-amber-100 text-amber-800' },
      SUPERVISOR: { label: '👔 SUPERVISOR', cls: 'bg-indigo-100 text-indigo-800' },
      VENDEDOR:   { label: '👤 VENDEDOR', cls: 'bg-blue-100 text-blue-800' },
    };

    tbody.innerHTML = this.users.map(u => {
      const badge = roleBadges[u.role] || { label: u.role, cls: 'bg-slate-100 text-slate-800' };
      const avatarStr = u.avatar || (u.name ? u.name.charAt(0).toUpperCase() : '👤');

      return `
        <tr class="hover:bg-slate-50 transition-all">
          <td class="p-3 font-semibold text-slate-900">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                ${avatarStr}
              </div>
              <div>
                <strong class="text-slate-900 font-semibold block">${u.name}</strong>
                <span class="text-[0.72rem] text-slate-500 font-normal">${u.phone || u.city || 'Ativo'}</span>
              </div>
            </div>
          </td>
          <td class="p-3 font-medium text-blue-600">${u.email || '-'}</td>
          <td class="p-3">
            <span class="px-2.5 py-1 rounded-full text-[0.7rem] font-bold ${badge.cls}">
              ${badge.label}
            </span>
          </td>
          <td class="p-3 font-semibold text-slate-700">${u.equipe_name || 'Toda a Empresa'}</td>
          <td class="p-3">
            <span class="px-2 py-0.5 rounded text-[0.68rem] font-semibold ${u.is_active !== false ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}">
              ${u.is_active !== false ? 'Ativo' : 'Inativo'}
            </span>
          </td>
          ${isManager ? `
          <td class="p-3 text-center">
            <div class="flex items-center justify-center gap-1">
              <button onclick="window.teamManager.changeUserRole('${u.id}', '${u.name}', '${u.role}')" class="px-2 py-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded text-[0.7rem] font-semibold" title="Alterar Perfil">
                ⚙️ Cargo
              </button>
              <button onclick="window.teamManager.assignUserTeam('${u.id}', '${u.name}')" class="px-2 py-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded text-[0.7rem] font-semibold" title="Mudar Equipe">
                👥 Equipe
              </button>
            </div>
          </td>` : '<td class="p-3 text-center"><span class="text-slate-400 text-[0.7rem]">-</span></td>'}
        </tr>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.teamManager = new TeamManager();
