/**
 * Training & Visit Manager - NavigatorUSA CRM
 * USA COMMERCE - Módulo 4: Agenda & Atividades (Visitas Comerciais & Treinamentos Pós-Venda)
 */

class TrainingManager {
  constructor() {
    this.visitas = [
      {
        id: 'vis-1',
        clientName: 'Hotel Porto Brasil Lem Ltda',
        address: 'Av. Brasil, 500 - Luís Eduardo Magalhães/BA',
        equipment: 'Cortador de Frios Prix Toledo Agile 300s',
        scheduledAt: '2026-07-24T16:00:00.000Z',
        status: 'em_andamento',
        responsible: 'Carlos Andrade (Equipe de Campo)',
        notes: 'Verificar instalação elétrica 220v antes do check-in.'
      },
      {
        id: 'vis-2',
        clientName: 'Ayumi Foods Ltda',
        address: 'SCS Quadra 4 - Brasília/DF',
        equipment: 'Liquidificador Industrial Liquid Blend 2L Marcpro',
        scheduledAt: '2026-07-25T10:30:00.000Z',
        status: 'agendada',
        responsible: 'Carlos Andrade (Equipe de Campo)',
        notes: 'Demonstração de lâmina e limpeza diária.'
      }
    ];

    this.trainings = [
      {
        id: 'trn-1',
        clientName: 'Emersom Silva Andrade',
        city: 'Jequié/BA',
        equipment: 'Multiprocessador De Alimentos Pa7pro Skymsen 7 Discos',
        orderNumber: 'PED-11404',
        trainer: 'Juliana Paes (Especialista Skymsen)',
        scheduledAt: '2026-07-26T14:00:00.000Z',
        presenceConfirmed: true,
        completed: false,
        notes: 'Treinamento presencial de montagem dos 7 discos de corte.'
      },
      {
        id: 'trn-2',
        clientName: 'Lf Alves Restaurante Ltda',
        city: 'São Paulo/SP',
        equipment: 'Mixer Profissional Industrial 220mm 250w',
        orderNumber: 'PED-11410',
        trainer: 'Roberto Faria (Instrutor USA COMMERCE)',
        scheduledAt: '2026-07-24T11:00:00.000Z',
        presenceConfirmed: true,
        completed: true,
        notes: 'Treinamento concluído com certificado de uso expedido.'
      }
    ];
  }

  init() {
    this.renderVisitas();
    this.renderTrainings();
    this.initForms();
  }

  renderVisitas() {
    const container = document.getElementById('visitas-cards-list');
    if (!container) return;

    if (this.visitas.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 24px;">Nenhuma visita agendada.</p>`;
      return;
    }

    container.innerHTML = this.visitas.map(v => {
      const dateStr = new Date(v.scheduledAt).toLocaleDateString('pt-BR') + ' às ' + new Date(v.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
      const statusBadge = this.getVisitStatusBadge(v.status);

      return `
        <div class="agenda-item-card-vristo">
          <div class="agenda-card-left">
            <div class="type-icon-circle reuniao">
              <i data-lucide="map-pin"></i>
            </div>
            <div class="agenda-card-info">
              <h4>${v.clientName} ${statusBadge}</h4>
              <p><strong>Equipamento:</strong> ${v.equipment}</p>
              <p style="color: var(--text-muted); font-size: 0.82rem;"><i data-lucide="navigation" class="icon-sm"></i> ${v.address}</p>
              <div class="agenda-meta-tags">
                <span><i data-lucide="user-check" class="icon-sm"></i> ${v.responsible}</span>
                <span><i data-lucide="clock" class="icon-sm"></i> ${dateStr}</span>
              </div>
            </div>
          </div>

          <div class="agenda-card-actions">
            <button class="vristo-btn vristo-btn-primary touch-target btn-checkin-visit" data-id="${v.id}">
              <i data-lucide="check-square"></i> Check-in Visita
            </button>
          </div>
        </div>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();

    document.querySelectorAll('.btn-checkin-visit').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const vis = this.visitas.find(x => x.id === id);
        if (vis) {
          vis.status = 'realizada';
          this.renderVisitas();
          window.showToast('Check-in Realizado!', `Visita em "${vis.clientName}" marcada como realizada com geolocalização.`);
        }
      });
    });
  }

  getVisitStatusBadge(status) {
    switch (status) {
      case 'agendada': return '<span class="vristo-pill pill-indigo">Agendada</span>';
      case 'em_andamento': return '<span class="vristo-pill pill-warning">Em Andamento</span>';
      case 'realizada': return '<span class="vristo-pill pill-success">Realizada</span>';
      case 'cancelada': return '<span class="vristo-pill pill-danger">Cancelada</span>';
      default: return '<span class="vristo-pill pill-primary">Pendente</span>';
    }
  }

  renderTrainings() {
    const container = document.getElementById('trainings-cards-list');
    if (!container) return;

    if (this.trainings.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 24px;">Nenhum treinamento cadastrado.</p>`;
      return;
    }

    container.innerHTML = this.trainings.map(t => {
      const dateStr = new Date(t.scheduledAt).toLocaleDateString('pt-BR') + ' às ' + new Date(t.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

      return `
        <div class="agenda-item-card-vristo ${t.completed ? 'completed' : ''}">
          <div class="agenda-card-left">
            <div class="type-icon-circle pos_venda">
              <i data-lucide="graduation-cap"></i>
            </div>
            <div class="agenda-card-info">
              <h4>${t.clientName} (${t.city}) ${t.completed ? '<span class="vristo-pill pill-success">Concluído</span>' : '<span class="vristo-pill pill-warning">Em Agendamento</span>'}</h4>
              <p><strong>Treinamento:</strong> ${t.equipment} (Pedido: #${t.orderNumber})</p>
              <p style="color: var(--text-muted); font-size: 0.82rem;"><strong>Instrutor Responsável:</strong> ${t.trainer}</p>
              <div class="agenda-meta-tags">
                <span><i data-lucide="calendar" class="icon-sm"></i> ${dateStr}</span>
                <span><i data-lucide="${t.presenceConfirmed ? 'check-circle' : 'alert-circle'}" class="icon-sm"></i> ${t.presenceConfirmed ? 'Presença Confirmada' : 'Aguardando Confirmação'}</span>
              </div>
            </div>
          </div>

          <div class="agenda-card-actions">
            <button class="btn-toggle-com ${t.completed ? 'done' : 'pending'} touch-target btn-toggle-training" data-id="${t.id}">
              <i data-lucide="${t.completed ? 'check-circle' : 'circle'}"></i>
              <span>${t.completed ? 'Treinado' : 'Concluir Treinamento'}</span>
            </button>
          </div>
        </div>
      `;
    }).join('');

    if (window.lucide) lucide.createIcons();

    document.querySelectorAll('.btn-toggle-training').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const trn = this.trainings.find(x => x.id === id);
        if (trn) {
          trn.completed = !trn.completed;
          this.renderTrainings();
          window.showToast('Status do Treinamento', `Treinamento de "${trn.clientName}" atualizado.`);
        }
      });
    });
  }

  initForms() {
    const btnNewVisit = document.getElementById('btn-new-visit');
    const btnNewTraining = document.getElementById('btn-new-training');

    if (btnNewVisit) {
      btnNewVisit.addEventListener('click', () => {
        window.showToast('Nova Visita Comercial', 'Formulário de agendamento de visita aberto.');
      });
    }

    if (btnNewTraining) {
      btnNewTraining.addEventListener('click', () => {
        window.showToast('Novo Treinamento Pós-Venda', 'Formulário de agendamento de treinamento de equipamento aberto.');
      });
    }
  }
}

window.trainingManager = new TrainingManager();
