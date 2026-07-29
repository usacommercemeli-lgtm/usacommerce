/**
 * Marketplace Leads Conversion Manager - NavigatorUSA CRM
 * USA COMMERCE - Lead Scoring, Motor de Cross-Selling, Central de Pré-Venda e Comparador Técnico
 */

class MarketplaceLeadsManager {
  constructor() {
    this.preSaleQuestions = [
      {
        id: 'q-201',
        buyer: 'Restaurante Sabor & Arte Ltda',
        marketplace: 'Mercado Livre',
        product: 'Multiprocessador De Alimentos 7 Discos Pa7pro Skymsen',
        question: 'Olá! Este processador aceita disco para fatiar tomate sem amassar? Acompanha a lâmina de desfiar queijo?',
        timeAgo: '⏱️ Há 6 min',
        urgent: false,
        suggestedReply: 'Olá! Sim, o PA7PRO Skymsen acompanha 7 discos em inox cirúrgico de altíssima precisão. O disco fatiador de 1mm/3mm faz fatias perfeitas em tomates e vegetais macios sem amassar, e o disco desfiar V2 é ideal para queijo e presunto.'
      },
      {
        id: 'q-202',
        buyer: 'Marcos Vinicius de Souza (Hamburgueria Gourmet)',
        marketplace: 'Mercado Livre',
        product: 'Refresqueira Venâncio Inox 2 Reservatórios 16 Lts Rv216',
        question: 'Qual a potência do compressor? Ele consegue manter o suco trincando de gelado em dias de 38°C na Bahia?',
        timeAgo: '⏱️ Há 14 min (SLA Urgente)',
        urgent: true,
        suggestedReply: 'Olá Marcos! A Refresqueira Venâncio RV216 possui compressor hermético de alta performance com gás ecológico R134a e sistema de agitação por pá. Ela mantém a bebida a 4°C perfeitamente mesmo sob calor extremo de 40°C.'
      }
    ];

    this.crossSellDatabase = {
      '11734': [
        { sku: '675-1', name: 'Refresqueira Venâncio 2 Reservatórios 16L', price: 2569.00, pitch: 'Equipamento essencial para servir sucos naturais enquanto usa o processador.' },
        { sku: 'AGILE-300S', name: 'Cortador De Frios Semi-automático Prix Toledo', price: 5373.79, pitch: 'Aumente em 3x a velocidade de preparo da tábua de frios no seu restaurante.' }
      ],
      '675-1': [
        { sku: '2041', name: 'Batedor De Milk Shake Copo Inox Skymsen 800ml', price: 722.00, pitch: 'Sobremesa de alto valor agregado para complementar a linha de bebidas geladas.' }
      ],
      '17180': [
        { sku: 'MARCPRO-2L', name: 'Liquidificador Industrial Liquid Blend 2L Marcpro', price: 1356.34, pitch: 'Perfeito para sopas, caldos e molhos de alta densidade na sua cozinha.' }
      ]
    };

    this.init();
  }

  init() {
    this.renderPreSaleQueue();
  }

  calculateLeadScore(order) {
    if (!order) return { score: 75, badge: '🔥 Lead Aquecido 75/100', class: 'pill-warning' };

    const amount = parseFloat(order.total_amount || 0);
    const hasDocument = order.client && order.client.document && order.client.document.length > 14; // CNPJ
    
    let score = 50;
    if (amount > 5000) score += 30;
    else if (amount > 2000) score += 20;
    else if (amount > 500) score += 10;

    if (hasDocument) score += 15;
    if (order.stage_kanban === 'visita_agendada' || order.stage_kanban === 'treinamento_marcado') score += 10;

    if (score >= 85) return { score, badge: `🔥 Lead VIP ${score}/100`, class: 'pill-indigo' };
    if (score >= 65) return { score, badge: `⚡ Lead Aquecido ${score}/100`, class: 'pill-warning' };
    return { score, badge: `🌱 Lead Inicial ${score}/100`, class: 'pill-primary' };
  }

  renderPreSaleQueue() {
    const container = document.getElementById('pre-sale-questions-list');
    if (!container) return;

    if (this.preSaleQuestions.length === 0) {
      container.innerHTML = `<p style="color: var(--text-muted); text-align: center; padding: 24px;">Todas as perguntas de marketplace foram respondidas!</p>`;
      return;
    }

    container.innerHTML = this.preSaleQuestions.map(q => `
      <div class="agenda-item-card-vristo mb-3" style="border-left-color: ${q.urgent ? '#e11d48' : '#2563eb'};">
        <div class="agenda-card-left">
          <div class="type-icon-circle ${q.urgent ? 'chamadas' : 'pos_venda'}">
            <i data-lucide="message-square"></i>
          </div>
          <div class="agenda-card-info" style="flex: 1;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <strong style="color: var(--text-dark); font-weight: 800;">${q.buyer}</strong>
              <span class="vristo-pill ${q.urgent ? 'pill-danger' : 'pill-indigo'}">${q.timeAgo}</span>
            </div>

            <span class="vristo-mp-badge ml" style="margin-bottom: 6px; display: inline-block;">${q.marketplace} • ${q.product}</span>
            
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; padding: 10px; border-radius: 8px; margin: 8px 0; font-size: 0.88rem; color: var(--text-dark);">
              💬 <strong>Pergunta do Comprador:</strong> "${q.question}"
            </div>

            <div style="background: #f0fdf4; border: 1px solid #bbf7d0; padding: 10px; border-radius: 8px; font-size: 0.85rem; color: #166534;">
              🤖 <strong>Sugestão Comercial Pronta (1-Clique):</strong> ${q.suggestedReply}
            </div>
          </div>
        </div>

        <div class="agenda-card-actions" style="margin-top: 10px; justify-content: flex-end; width: 100%;">
          <button class="vristo-btn vristo-btn-primary touch-target" onclick="window.marketplaceLeadsManager.replyQuestion('${q.id}')">
            <i data-lucide="send"></i> Responder no Mercado Livre
          </button>
        </div>
      </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
  }

  replyQuestion(id) {
    this.preSaleQuestions = this.preSaleQuestions.filter(q => q.id !== id);
    this.renderPreSaleQueue();
    if (window.showToast) window.showToast('Resposta Enviada ao Mercado Livre!', 'Dúvida do comprador respondida com sucesso.');
  }

  renderCrossSellSuggestions(order) {
    const container = document.getElementById('drawer-cross-sell-box');
    if (!container || !order) return;

    let itemsList = [];
    try {
      itemsList = typeof order.items_json === 'string' ? JSON.parse(order.items_json) : order.items_json;
    } catch(e) {}

    const firstSku = Array.isArray(itemsList) && itemsList.length > 0 ? itemsList[0].sku : '11734';
    const suggestions = this.crossSellDatabase[firstSku] || this.crossSellDatabase['11734'];

    const client = order.client || { name: 'Cliente Marketplace', mobile: '5571998412030' };
    const phone = (client.mobile || client.whatsapp || client.phone || '').replace(/\D/g, '');

    container.innerHTML = `
      <div style="background: var(--bg-card-subtle); border: 1px solid var(--border-light); border-radius: 8px; padding: 12px;">
        <strong style="color: var(--primary-blue); font-size: 0.88rem; font-weight: 800; display: block; margin-bottom: 8px;">
          🛍️ Produtos Recomendados para Cross-Selling:
        </strong>
        ${suggestions.map(s => `
          <div style="background: #ffffff; border: 1px solid #cbd5e1; border-radius: 6px; padding: 10px; margin-bottom: 8px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;">
              <strong style="font-size: 0.85rem; color: var(--text-dark);">${s.name}</strong>
              <strong style="color: #059669; font-size: 0.85rem;">${s.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</strong>
            </div>
            <p style="font-size: 0.78rem; color: var(--text-muted); margin-bottom: 6px;">${s.pitch}</p>
            ${phone ? `
              <a href="https://wa.me/${phone}?text=${encodeURIComponent(`Olá ${client.name}! Notamos que você adquiriu o equipamento na nossa loja USA COMMERCE. Para potencializar sua operação, recomendamos também o ${s.name} por apenas ${s.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}!`)}" target="_blank" class="vristo-btn vristo-btn-outline touch-target" style="padding: 4px 8px; font-size: 0.75rem; border-color: #059669; color: #059669;">
                <i data-lucide="message-circle" style="width: 12px; height: 12px;"></i> Enviar Oferta Complementar
              </a>
            ` : ''}
          </div>
        `).join('')}
      </div>
    `;

    if (window.lucide) lucide.createIcons();
  }
}

window.marketplaceLeadsManager = new MarketplaceLeadsManager();
