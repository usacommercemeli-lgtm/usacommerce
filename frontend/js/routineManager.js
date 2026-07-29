/**
 * Routine Manager - NavigatorUSA CRM
 * USA COMMERCE - Módulo 1: Visão Geral (Minha Rotina & Painel do Gestor)
 */

class RoutineManager {
  constructor() {
    this.dailyTasks = [
      { id: 't1', title: 'Ligação Follow-up: Antonio Carlos', desc: 'Confirmar recebimento das Travessas Bio Latte Porto Brasil', type: 'call', client: 'Antonio Carlos Moreira', time: '14:30', urgent: true, done: false },
      { id: 't2', title: 'Visita Técnica / Comercial: Hotel Porto Brasil', desc: 'Demonstrar operação do Cortador de Frios Prix Toledo 220v', type: 'visit', client: 'Hotel Porto Brasil Lem', time: '16:00', urgent: true, done: false },
      { id: 't3', title: 'Treinamento Pós-Venda: Multiprocessador Skymsen', desc: 'Treinamento presencial de uso e higienização com Emersom Silva', type: 'training', client: 'Emersom Silva Andrade', time: '17:15', urgent: false, done: false }
    ];

    this.goals = {
      individualTarget: 35000.00,
      individualCurrent: 26549.36,
      teamTarget: 100000.00,
      teamCurrent: 78500.00
    };
  }

  init() {
    this.renderRoutineView();
    this.renderManagerPanel();
  }

  renderRoutineView() {
    const tasksContainer = document.getElementById('routine-tasks-list');
    if (!tasksContainer) return;

    tasksContainer.innerHTML = this.dailyTasks.map(t => `
      <div class="agenda-item-card-vristo ${t.done ? 'completed' : ''}">
        <div class="agenda-card-left">
          <div class="type-icon-circle ${t.type === 'visit' ? 'reuniao' : (t.type === 'training' ? 'pos_venda' : 'chamadas')}">
            <i data-lucide="${t.type === 'visit' ? 'map-pin' : (t.type === 'training' ? 'graduation-cap' : 'phone-call')}"></i>
          </div>
          <div class="agenda-card-info">
            <h4>
              ${t.title} 
              ${t.urgent ? '<span class="vristo-pill pill-danger">Urgente</span>' : ''}
            </h4>
            <p>${t.desc}</p>
            <div class="agenda-meta-tags">
              <span><i data-lucide="user" style="width: 14px; height: 14px;"></i> ${t.client}</span>
              <span><i data-lucide="clock" style="width: 14px; height: 14px;"></i> Hoje às ${t.time}</span>
            </div>
          </div>
        </div>

        <div class="agenda-card-actions">
          <button class="btn-toggle-com ${t.done ? 'done' : 'pending'} touch-target btn-task-toggle" data-id="${t.id}">
            <i data-lucide="${t.done ? 'check-circle' : 'circle'}"></i>
            <span>${t.done ? 'Concluída' : 'Concluir'}</span>
          </button>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();

    document.querySelectorAll('.btn-task-toggle').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        const task = this.dailyTasks.find(x => x.id === id);
        if (task) {
          task.done = !task.done;
          this.renderRoutineView();
          if (window.showToast) window.showToast('Rotina Atualizada', `Tarefa "${task.title}" alterada com sucesso!`);
        }
      });
    });

    // Renderizar Meta Individual
    const pct = Math.min(100, Math.round((this.goals.individualCurrent / this.goals.individualTarget) * 100));
    const lblPct = document.getElementById('goal-individual-pct');
    const barFill = document.getElementById('goal-individual-bar');
    if (lblPct) lblPct.textContent = `${pct}%`;
    if (barFill) barFill.style.width = `${pct}%`;
  }

  renderManagerPanel() {
    const elTeamTarget = document.getElementById('manager-team-target');
    const elConversion = document.getElementById('manager-conversion-rate');
    if (elTeamTarget) elTeamTarget.textContent = this.goals.teamCurrent.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    if (elConversion) elConversion.textContent = '78.5%';
  }
}

window.routineManager = new RoutineManager();
