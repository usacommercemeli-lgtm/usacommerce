/**
 * Kitchen Projects Manager - NavigatorUSA CRM
 * USA COMMERCE - Solicitação e Gestão de Projetos 3D de Cozinhas Comerciais (Vendedor ➔ Arquiteta ➔ Cliente)
 */

class KitchenProjectsManager {
  constructor() {
    this.projects = [
      {
        id: 'prj-101',
        title: 'Cozinha Industrial Restaurante Sabor Baiano',
        client: 'Antonio Carlos Moreira Figueiredo Filho',
        clientCity: 'Lauro De Freitas/BA',
        dimensions: '10.0m (Comp) x 6.5m (Larg) x 3.2m (Alt)',
        segment: 'Restaurante & Buffet B2B',
        equipments: 'Multiprocessador Pa7pro Skymsen, Refresqueira Venâncio 16L, Cortador Prix Toledo',
        blueprintFile: 'planta_baixa_sabor_baiano.pdf',
        renderUrl: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=600&auto=format&fit=crop&q=60',
        architectStatus: 'concluido',
        architectName: 'Arq. Camila Vasconcelos',
        notes: 'Necessário Ponto de Gás GLP duplo e Coifa Industrial com duto para o telhado.',
        createdDate: '24/07/2026'
      },
      {
        id: 'prj-102',
        title: 'Cozinha Gourmet Hotel Porto Brasil LEM',
        client: 'Hotel Porto Brasil Lem Ltda',
        clientCity: 'Luís Eduardo Magalhães/BA',
        dimensions: '14.0m (Comp) x 8.0m (Larg) x 3.5m (Alt)',
        segment: 'Hotelaria & Eventos',
        equipments: 'Cortador Frios Semi-automático Prix Toledo, Liquidificador Blend Marcpro 2L',
        blueprintFile: 'planta_hotel_porto_brasil.pdf',
        renderUrl: null,
        architectStatus: 'em_elaboracao',
        architectName: 'Arq. Camila Vasconcelos',
        notes: 'Atenção para tomadas 220V trifásicas na bancada principal.',
        createdDate: '25/07/2026'
      }
    ];

    this.init();
  }

  init() {
    this.initFormListeners();
    this.renderProjectsGrid();
  }

  initFormListeners() {
    const form = document.getElementById('form-request-kitchen-project');
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        this.handleRequestSubmit();
      });
    }
  }

  handleRequestSubmit() {
    const title = document.getElementById('prj-title-input').value.trim();
    const clientSelect = document.getElementById('prj-client-select');
    const selectedClientName = clientSelect ? clientSelect.options[clientSelect.selectedIndex].text : 'Cliente Comercial';
    
    const lengthM = document.getElementById('prj-len-input').value;
    const widthM = document.getElementById('prj-width-input').value;
    const heightM = document.getElementById('prj-height-input').value;
    const segment = document.getElementById('prj-segment-select').value;
    const equipments = document.getElementById('prj-equip-input').value.trim();
    const notes = document.getElementById('prj-notes-input').value.trim();

    if (!title || !lengthM || !widthM) {
      if (window.showToast) window.showToast('Campos Obrigatórios', 'Preencha o Nome do Projeto e as Dimensões (Comprimento x Largura).', 'warning');
      return;
    }

    const newProject = {
      id: `prj-${Date.now()}`,
      title,
      client: selectedClientName,
      clientCity: 'Salvador/BA',
      dimensions: `${lengthM}m (Comp) x ${widthM}m (Larg) x ${heightM || 3.0}m (Alt)`,
      segment,
      equipments: equipments || 'Equipamentos Skymsen & Venâncio',
      blueprintFile: 'planta_baixa_anexa.pdf',
      renderUrl: null,
      architectStatus: 'solicitado',
      architectName: 'Arq. Camila Vasconcelos',
      notes,
      createdDate: new Date().toLocaleDateString('pt-BR')
    };

    this.projects.unshift(newProject);
    this.renderProjectsGrid();
    
    const modal = document.getElementById('modal-request-kitchen-project');
    if (modal) modal.classList.remove('open');
    document.getElementById('form-request-kitchen-project').reset();

    if (window.showToast) {
      window.showToast('Solicitação Enviada à Arquiteta!', `Projeto "${title}" enviado com sucesso para dimensionamento 3D.`);
    }
  }

  getArchitectStatusBadge(status) {
    switch (status) {
      case 'solicitado':
        return '<span class="vristo-pill pill-warning">📥 Aguardando Arquiteta</span>';
      case 'em_elaboracao':
        return '<span class="vristo-pill pill-indigo">📐 Em Elaboração 3D</span>';
      case 'concluido':
        return '<span class="vristo-pill pill-success">✅ Projeto 3D Concluído</span>';
      default:
        return '<span class="vristo-pill pill-primary">Em Análise</span>';
    }
  }

  renderProjectsGrid() {
    const container = document.getElementById('kitchen-projects-cards-grid');
    if (!container) return;

    if (this.projects.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 24px;">Nenhuma solicitação de projeto de cozinha comercial cadastrada.</p>`;
      return;
    }

    container.innerHTML = this.projects.map(p => `
      <div class="vristo-panel" style="display: flex; flex-direction: column; gap: 14px; border-left: 5px solid ${p.architectStatus === 'concluido' ? '#10b981' : '#3b82f6'};">
        <div style="display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 1px solid var(--border-light); padding-bottom: 10px;">
          <div>
            <h4 style="font-family: 'Nunito', sans-serif; font-size: 1.1rem; font-weight: 800; color: var(--text-dark);">${p.title}</h4>
            <span style="font-size: 0.82rem; color: var(--primary-blue); font-weight: 800;">👤 Cliente: ${p.client}</span>
          </div>
          ${this.getArchitectStatusBadge(p.architectStatus)}
        </div>

        <div style="display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; background: var(--bg-card-subtle); padding: 12px; border-radius: 8px; font-size: 0.85rem;">
          <div><strong>📐 Dimensões do Espaço:</strong> <span style="color: var(--text-dark); font-weight: 800;">${p.dimensions}</span></div>
          <div><strong>🍽️ Segmento Comercial:</strong> <span style="color: var(--primary-blue); font-weight: 800;">${p.segment}</span></div>
          <div><strong>📄 Planta Baixa Anexa:</strong> <span style="color: #059669; font-weight: 800;">${p.blueprintFile}</span></div>
          <div><strong>👩‍🎨 Arquiteta Responsável:</strong> <span>${p.architectName}</span></div>
        </div>

        <div>
          <strong style="font-size: 0.82rem; color: var(--text-muted); display: block; margin-bottom: 4px;">Equipamentos Solicitados:</strong>
          <span style="font-size: 0.88rem; color: var(--text-dark); font-weight: 700;">${p.equipments}</span>
        </div>

        ${p.notes ? `
          <div style="background: #fffbeeb0; border: 1px solid #fef08a; padding: 10px; border-radius: 6px; font-size: 0.83rem; color: #854d0e;">
            <strong>Observações Técnicas:</strong> ${p.notes}
          </div>
        ` : ''}

        ${p.renderUrl ? `
          <div style="margin-top: 6px; border-radius: 8px; overflow: hidden; border: 1px solid var(--border-light);">
            <img src="${p.renderUrl}" alt="Render 3D Cozinha Comercial" style="width: 100%; height: 160px; object-fit: cover;">
          </div>
        ` : ''}

        <div style="display: flex; justify-content: flex-end; gap: 10px; margin-top: 6px; border-top: 1px dashed var(--border-light); padding-top: 12px;">
          ${p.architectStatus === 'concluido' ? `
            <a href="https://wa.me/5571998412030?text=${encodeURIComponent(`Olá ${p.client}! O seu Projeto 3D de Cozinha Comercial (${p.title}) foi concluído pela nossa Arquiteta com a disposição ideal dos equipamentos Skymsen/Venâncio!`)}" target="_blank" class="vristo-btn vristo-btn-success touch-target" style="background: var(--emerald-gradient); color: #ffffff;">
              <i data-lucide="send"></i> Enviar Projeto 3D ao Cliente (WhatsApp)
            </a>
          ` : `
            <button class="vristo-btn vristo-btn-outline touch-target" style="border-color: var(--primary-blue); color: var(--primary-blue);" onclick="window.showToast('Solicitação Acompanhada', 'Sua solicitação de projeto está em análise pela Arquiteta Camila.')">
              <i data-lucide="clock"></i> Acompanhar com a Arquiteta
            </button>
          `}
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }
}

window.kitchenProjectsManager = new KitchenProjectsManager();
